// Copyright 2026 AHM
// Per-profile, per-tab WebContents ownership for the AHM Chromium embedder.

#ifndef AHM_EMBEDDER_CHROMIUM_WEB_CONTENTS_TABS_H_
#define AHM_EMBEDDER_CHROMIUM_WEB_CONTENTS_TABS_H_

#include <cstddef>
#include <cstdint>
#include <map>
#include <memory>
#include <string>

#include "content/public/browser/web_contents.h"

class GURL;

namespace content {
class BrowserContext;
}

namespace ahm {

using TabId = std::uint64_t;
using ProfileId = std::string;

// Owns one independent WebContents per tab. BrowserContext instances are
// owned by ProfileManager and must outlive every WebContents created from them.
class WebContentsTabs final {
 public:
  WebContentsTabs();
  WebContentsTabs(const WebContentsTabs&) = delete;
  WebContentsTabs& operator=(const WebContentsTabs&) = delete;
  ~WebContentsTabs();

  // Creates an empty tab for an already-registered profile.
  // Returns 0 on invalid input or creation failure.
  TabId CreateTab(const ProfileId& profile_id,
                  content::BrowserContext* browser_context);

  // Only HTTP(S) and about:blank are accepted by this low-level navigation
  // entry point. User input must be normalized by AHM's URL policy first.
  bool NavigateTab(TabId id, const GURL& url);

  bool CloseTab(TabId id);
  std::size_t CloseTabsForProfile(const ProfileId& profile_id);
  void CloseAll();

  content::WebContents* GetTab(TabId id);
  const content::WebContents* GetTab(TabId id) const;
  const ProfileId* GetProfileId(TabId id) const;
  std::size_t tab_count() const noexcept;

 private:
  struct Tab {
    ProfileId profile_id;
    std::unique_ptr<content::WebContents> contents;
  };

  TabId next_tab_id_ = 1;
  std::map<TabId, Tab> tabs_;
};

}  // namespace ahm

#endif  // AHM_EMBEDDER_CHROMIUM_WEB_CONTENTS_TABS_H_
