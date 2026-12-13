// Copyright 2026 AHM

#include "web_contents_tabs.h"

#include <utility>

namespace ahm {

WebContentsTabs::WebContentsTabs() = default;
WebContentsTabs::~WebContentsTabs() = default;

TabId WebContentsTabs::CreateTab(content::BrowserContext* browser_context) {
  if (!browser_context || next_tab_id_ == 0) {
    return 0;
  }

  content::WebContents::CreateParams params(browser_context);
  std::unique_ptr<content::WebContents> contents =
      content::WebContents::Create(params);
  if (!contents) {
    return 0;
  }

  const TabId id = next_tab_id_++;
  tabs_.emplace(id, std::move(contents));
  return id;
}

bool WebContentsTabs::CloseTab(TabId id) {
  return tabs_.erase(id) == 1;
}

content::WebContents* WebContentsTabs::GetTab(TabId id) {
  const auto it = tabs_.find(id);
  return it == tabs_.end() ? nullptr : it->second.get();
}

const content::WebContents* WebContentsTabs::GetTab(TabId id) const {
  const auto it = tabs_.find(id);
  return it == tabs_.end() ? nullptr : it->second.get();
}

std::size_t WebContentsTabs::tab_count() const noexcept {
  return tabs_.size();
}

}  // namespace ahm
