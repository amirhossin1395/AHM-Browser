// Copyright 2026 AHM
// AHM's minimal Content BrowserContext with isolated on-disk and ephemeral
// off-the-record storage roots.

#ifndef AHM_EMBEDDER_CHROMIUM_PROFILE_CONTEXT_H_
#define AHM_EMBEDDER_CHROMIUM_PROFILE_CONTEXT_H_

#include <memory>

#include "base/files/file_path.h"
#include "base/files/scoped_temp_dir.h"
#include "content/public/browser/browser_context.h"

namespace ahm {

// Provides the mandatory BrowserContext contract. Optional browser services
// are deliberately unavailable until AHM implements their UI/policy delegates;
// Chromium's default permission behavior therefore remains deny-by-default.
class AHMProfileContext final : public content::BrowserContext {
 public:
  // For persistent profiles, |profile_path| must be an absolute dedicated
  // directory. For off-the-record profiles, it is ignored and a unique
  // temporary directory is created and deleted with this context.
  AHMProfileContext(const base::FilePath& profile_path, bool off_the_record);
  AHMProfileContext(const AHMProfileContext&) = delete;
  AHMProfileContext& operator=(const AHMProfileContext&) = delete;
  ~AHMProfileContext() override;

  bool is_valid() const noexcept { return valid_; }

  std::unique_ptr<content::ZoomLevelDelegate> CreateZoomLevelDelegate(
      const base::FilePath& partition_path) override;
  base::FilePath GetPath() const override;
  bool IsOffTheRecord() override;
  content::DownloadManagerDelegate* GetDownloadManagerDelegate() override;
  content::BrowserPluginGuestManager* GetGuestManager() override;
  storage::SpecialStoragePolicy* GetSpecialStoragePolicy() override;
  content::PlatformNotificationService* GetPlatformNotificationService()
      override;
  content::PushMessagingService* GetPushMessagingService() override;
  content::StorageNotificationService* GetStorageNotificationService()
      override;
  content::SSLHostStateDelegate* GetSSLHostStateDelegate() override;
  content::PermissionControllerDelegate* GetPermissionControllerDelegate()
      override;
  content::ClientHintsControllerDelegate* GetClientHintsControllerDelegate()
      override;
  content::BackgroundFetchDelegate* GetBackgroundFetchDelegate() override;
  content::BackgroundSyncController* GetBackgroundSyncController() override;
  content::BrowsingDataRemoverDelegate* GetBrowsingDataRemoverDelegate()
      override;

 private:
  base::FilePath path_;
  bool off_the_record_ = false;
  bool valid_ = false;
  base::ScopedTempDir off_the_record_directory_;
};

// Factory suitable for ProfileManager. Returns nullptr if the profile storage
// root cannot be created.
std::unique_ptr<content::BrowserContext> CreateAHMProfileContext(
    const base::FilePath& profile_path, bool off_the_record);

}  // namespace ahm

#endif  // AHM_EMBEDDER_CHROMIUM_PROFILE_CONTEXT_H_
