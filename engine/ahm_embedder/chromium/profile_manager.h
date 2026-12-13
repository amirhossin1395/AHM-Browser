// Copyright 2026 AHM
// Profile ownership and lifecycle for the AHM Chromium embedder.

#ifndef AHM_EMBEDDER_CHROMIUM_PROFILE_MANAGER_H_
#define AHM_EMBEDDER_CHROMIUM_PROFILE_MANAGER_H_

#include <cstddef>
#include <functional>
#include <map>
#include <memory>
#include <string>

#include "base/files/file_path.h"
#include "web_contents_tabs.h"

namespace content {
class BrowserContext;
class WebContents;
}

namespace ahm {

// Creates a fully initialized BrowserContext for a profile. Implementations
// must use |data_path| as the context's own GetPath(), and honor
// |off_the_record| without persisting private browsing data.
using ProfileContextFactory = std::function<
    std::unique_ptr<content::BrowserContext>(const base::FilePath& data_path,
                                             bool off_the_record)>;

// Owns profile BrowserContexts and all tabs attached to them. All methods,
// including destruction, must run on Chromium's UI thread.
class ProfileManager final {
 public:
  ProfileManager();
  explicit ProfileManager(ProfileContextFactory factory);
  ProfileManager(const ProfileManager&) = delete;
  ProfileManager& operator=(const ProfileManager&) = delete;
  ~ProfileManager();

  // Creates a profile and its BrowserContext. Profile ids are opaque stable
  // identifiers; paths must be absolute and unique across persistent profiles.
  bool CreateProfile(ProfileId id,
                     base::FilePath data_path,
                     bool off_the_record = false);

  // Closes tabs, shuts down storage partitions, then destroys the context.
  bool RemoveProfile(const ProfileId& id);

  TabId CreateTab(const ProfileId& profile_id);
  bool NavigateTab(TabId tab_id, const GURL& url);
  bool CloseTab(TabId tab_id);

  content::BrowserContext* GetContext(const ProfileId& id);
  const content::BrowserContext* GetContext(const ProfileId& id) const;
  content::WebContents* GetTab(TabId id);
  const ProfileId* GetTabProfileId(TabId id) const;

  bool Contains(const ProfileId& id) const;
  bool IsOffTheRecord(const ProfileId& id) const;
  std::size_t profile_count() const noexcept;
  std::size_t tab_count() const noexcept;

 private:
  struct Profile {
    base::FilePath data_path;
    bool off_the_record = false;
    std::unique_ptr<content::BrowserContext> context;
  };

  void ShutdownProfile(Profile& profile);

  ProfileContextFactory factory_;
  std::map<ProfileId, Profile> profiles_;
  // Declared after profiles_: tabs are destroyed before their BrowserContexts.
  WebContentsTabs tabs_;
};

}  // namespace ahm

#endif  // AHM_EMBEDDER_CHROMIUM_PROFILE_MANAGER_H_
