// Copyright 2026 AHM
// Profile ownership and lifecycle for the AHM Chromium embedder.

#ifndef AHM_EMBEDDER_CHROMIUM_PROFILE_MANAGER_H_
#define AHM_EMBEDDER_CHROMIUM_PROFILE_MANAGER_H_

#include <map>
#include <memory>
#include <string>

#include "base/files/file_path.h"

namespace content {
class BrowserContext;
}

namespace ahm {

using ProfileId = std::string;

// Owns BrowserContext instances supplied by the embedder's profile factory.
// The factory is responsible for constructing a fully initialized
// BrowserContext with the requested on-disk path and off-the-record policy.
// ProfileManager guarantees one live context per ProfileId and stable lifetime
// until RemoveProfile() is called.
class ProfileManager final {
 public:
  ProfileManager();
  ProfileManager(const ProfileManager&) = delete;
  ProfileManager& operator=(const ProfileManager&) = delete;
  ~ProfileManager();

  // Takes ownership of |context| on success. A profile path must be absolute.
  // Off-the-record profiles must use a temporary/in-memory-backed context and
  // must not persist user browsing data across browser restarts.
  bool AddProfile(ProfileId id,
                  base::FilePath data_path,
                  bool off_the_record,
                  std::unique_ptr<content::BrowserContext> context);

  // The caller must close every WebContents using this context first.
  bool RemoveProfile(const ProfileId& id);

  content::BrowserContext* GetContext(const ProfileId& id);
  const content::BrowserContext* GetContext(const ProfileId& id) const;
  const base::FilePath* GetDataPath(const ProfileId& id) const;
  bool IsOffTheRecord(const ProfileId& id) const;
  bool Contains(const ProfileId& id) const;
  std::size_t profile_count() const noexcept;

 private:
  struct Profile {
    base::FilePath data_path;
    bool off_the_record = false;
    std::unique_ptr<content::BrowserContext> context;
  };

  std::map<ProfileId, Profile> profiles_;
};

}  // namespace ahm

#endif  // AHM_EMBEDDER_CHROMIUM_PROFILE_MANAGER_H_
