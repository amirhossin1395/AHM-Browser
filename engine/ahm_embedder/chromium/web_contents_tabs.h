// Copyright 2026 AHM
// Per-tab WebContents ownership for the AHM Chromium embedder.

#ifndef AHM_EMBEDDER_CHROMIUM_WEB_CONTENTS_TABS_H_
#define AHM_EMBEDDER_CHROMIUM_WEB_CONTENTS_TABS_H_

#include <cstddef>
#include <cstdint>
#include <map>
#include <memory>

#include "content/public/browser/web_contents.h"

namespace content {
class BrowserContext;
}

namespace ahm {

using TabId = std::uint64_t;

// Owns one independent WebContents per tab. The BrowserContext is supplied by
// the embedder's profile layer and MUST outlive this manager and all its tabs.
class WebContentsTabs final {
 public:
  WebContentsTabs();
  WebContentsTabs(const WebContentsTabs&) = delete;
  WebContentsTabs& operator=(const WebContentsTabs&) = delete;
  ~WebContentsTabs();

  // Creates an empty tab bound to |browser_context|. Returns 0 on invalid
  // input or creation failure. Each call creates a distinct WebContents.
  TabId CreateTab(content::BrowserContext* browser_context);

  // Destroys the WebContents before returning. The associated BrowserContext
  // must remain alive until this call has completed.
  bool CloseTab(TabId id);

  content::WebContents* GetTab(TabId id);
  const content::WebContents* GetTab(TabId id) const;
  std::size_t tab_count() const noexcept;

 private:
  TabId next_tab_id_ = 1;
  std::map<TabId, std::unique_ptr<content::WebContents>> tabs_;
};

}  // namespace ahm

#endif  // AHM_EMBEDDER_CHROMIUM_WEB_CONTENTS_TABS_H_
