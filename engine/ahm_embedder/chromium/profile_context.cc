// Copyright 2026 AHM

#include "profile_context.h"

#include "base/files/file_util.h"
#include "content/public/browser/zoom_level_delegate.h"

namespace ahm {

AHMProfileContext::AHMProfileContext(const base::FilePath& profile_path,
                                     bool off_the_record)
    : off_the_record_(off_the_record) {
  if (off_the_record_) {
    valid_ = off_the_record_directory_.CreateUniqueTempDir();
    if (valid_) {
      path_ = off_the_record_directory_.GetPath();
    }
    return;
  }

  if (profile_path.empty() || !profile_path.IsAbsolute()) {
    return;
  }

  path_ = profile_path;
  valid_ = base::CreateDirectory(path_);
}

AHMProfileContext::~AHMProfileContext() = default;

std::unique_ptr<content::ZoomLevelDelegate>
AHMProfileContext::CreateZoomLevelDelegate(const base::FilePath& partition_path) {
  static_cast<void>(partition_path);
  // AHM has not implemented persisted per-origin zoom preferences yet.
  return nullptr;
}

base::FilePath AHMProfileContext::GetPath() const {
  return path_;
}

bool AHMProfileContext::IsOffTheRecord() {
  return off_the_record_;
}

content::DownloadManagerDelegate* AHMProfileContext::GetDownloadManagerDelegate() {
  return nullptr;
}

content::BrowserPluginGuestManager* AHMProfileContext::GetGuestManager() {
  return nullptr;
}

storage::SpecialStoragePolicy* AHMProfileContext::GetSpecialStoragePolicy() {
  return nullptr;
}

content::PlatformNotificationService*
AHMProfileContext::GetPlatformNotificationService() {
  return nullptr;
}

content::PushMessagingService* AHMProfileContext::GetPushMessagingService() {
  return nullptr;
}

content::StorageNotificationService*
AHMProfileContext::GetStorageNotificationService() {
  return nullptr;
}

content::SSLHostStateDelegate* AHMProfileContext::GetSSLHostStateDelegate() {
  return nullptr;
}

content::PermissionControllerDelegate*
AHMProfileContext::GetPermissionControllerDelegate() {
  return nullptr;
}

content::ClientHintsControllerDelegate*
AHMProfileContext::GetClientHintsControllerDelegate() {
  return nullptr;
}

content::BackgroundFetchDelegate* AHMProfileContext::GetBackgroundFetchDelegate() {
  return nullptr;
}

content::BackgroundSyncController*
AHMProfileContext::GetBackgroundSyncController() {
  return nullptr;
}

content::BrowsingDataRemoverDelegate*
AHMProfileContext::GetBrowsingDataRemoverDelegate() {
  return nullptr;
}

std::unique_ptr<content::BrowserContext> CreateAHMProfileContext(
    const base::FilePath& profile_path, bool off_the_record) {
  auto context = std::make_unique<AHMProfileContext>(profile_path, off_the_record);
  if (!context->is_valid()) {
    return nullptr;
  }
  return context;
}

}  // namespace ahm
