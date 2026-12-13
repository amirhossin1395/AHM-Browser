// Copyright 2026 AHM

#include "web_contents_tabs.h"

#include <string>
#include <utility>

#include "content/public/browser/navigation_controller.h"
#include "content/public/common/referrer.h"
#include "ui/base/page_transition_types.h"
#include "url/gurl.h"

namespace ahm {

WebContentsTabs::WebContentsTabs() = default;
WebContentsTabs::~WebContentsTabs() = default;

TabId WebContentsTabs::CreateTab(
    const ProfileId& profile_id,
    content::BrowserContext* browser_context) {
  if (profile_id.empty() || !browser_context || next_tab_id_ == 0) {
    return 0;
  }

  content::WebContents::CreateParams params(browser_context);
  std::unique_ptr<content::WebContents> contents =
      content::WebContents::Create(params);
  if (!contents) {
    return 0;
  }

  const TabId id = next_tab_id_++;
  Tab tab;
  tab.profile_id = profile_id;
  tab.contents = std::move(contents);
  tabs_.emplace(id, std::move(tab));
  return id;
}

bool WebContentsTabs::NavigateTab(TabId id, const GURL& url) {
  auto it = tabs_.find(id);
  if (it == tabs_.end() || !url.is_valid()) {
    return false;
  }

  const bool is_blank = url == GURL("about:blank");
  if (!is_blank && (!url.SchemeIsHTTPOrHTTPS() || url.has_username() ||
                    url.has_password())) {
    return false;
  }

  it->second.contents->GetController().LoadURL(
      url, content::Referrer(), ui::PAGE_TRANSITION_TYPED, std::string());
  return true;
}

bool WebContentsTabs::CloseTab(TabId id) {
  return tabs_.erase(id) == 1;
}

std::size_t WebContentsTabs::CloseTabsForProfile(
    const ProfileId& profile_id) {
  std::size_t closed = 0;
  for (auto it = tabs_.begin(); it != tabs_.end();) {
    if (it->second.profile_id == profile_id) {
      it = tabs_.erase(it);
      ++closed;
    } else {
      ++it;
    }
  }
  return closed;
}

void WebContentsTabs::CloseAll() {
  tabs_.clear();
}

content::WebContents* WebContentsTabs::GetTab(TabId id) {
  const auto it = tabs_.find(id);
  return it == tabs_.end() ? nullptr : it->second.contents.get();
}

const content::WebContents* WebContentsTabs::GetTab(TabId id) const {
  const auto it = tabs_.find(id);
  return it == tabs_.end() ? nullptr : it->second.contents.get();
}

const ProfileId* WebContentsTabs::GetProfileId(TabId id) const {
  const auto it = tabs_.find(id);
  return it == tabs_.end() ? nullptr : &it->second.profile_id;
}

std::size_t WebContentsTabs::tab_count() const noexcept {
  return tabs_.size();
}

}  // namespace ahm
