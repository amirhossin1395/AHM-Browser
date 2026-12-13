// Copyright 2026 AHM

#include "profile_manager.h"

#include <utility>

#include "content/public/browser/browser_context.h"

namespace ahm {

ProfileManager::ProfileManager() = default;
ProfileManager::~ProfileManager() = default;

bool ProfileManager::AddProfile(
    ProfileId id,
    base::FilePath data_path,
    bool off_the_record,
    std::unique_ptr<content::BrowserContext> context) {
  if (id.empty() || !context || data_path.empty() || !data_path.IsAbsolute() ||
      profiles_.find(id) != profiles_.end()) {
    return false;
  }

  Profile profile;
  profile.data_path = std::move(data_path);
  profile.off_the_record = off_the_record;
  profile.context = std::move(context);
  profiles_.emplace(std::move(id), std::move(profile));
  return true;
}

bool ProfileManager::RemoveProfile(const ProfileId& id) {
  const auto it = profiles_.find(id);
  if (it == profiles_.end()) {
    return false;
  }

  // BrowserContext shutdown is intentionally not initiated here. The owner
  // must first close all WebContents and then perform Chromium's required
  // NotifyWillBeDestroyed()/ShutdownStoragePartitions() sequence on the UI
  // thread before transferring/destroying the context.
  profiles_.erase(it);
  return true;
}

content::BrowserContext* ProfileManager::GetContext(const ProfileId& id) {
  const auto it = profiles_.find(id);
  return it == profiles_.end() ? nullptr : it->second.context.get();
}

const content::BrowserContext* ProfileManager::GetContext(
    const ProfileId& id) const {
  const auto it = profiles_.find(id);
  return it == profiles_.end() ? nullptr : it->second.context.get();
}

const base::FilePath* ProfileManager::GetDataPath(const ProfileId& id) const {
  const auto it = profiles_.find(id);
  return it == profiles_.end() ? nullptr : &it->second.data_path;
}

bool ProfileManager::IsOffTheRecord(const ProfileId& id) const {
  const auto it = profiles_.find(id);
  return it != profiles_.end() && it->second.off_the_record;
}

bool ProfileManager::Contains(const ProfileId& id) const {
  return profiles_.find(id) != profiles_.end();
}

std::size_t ProfileManager::profile_count() const noexcept {
  return profiles_.size();
}

}  // namespace ahm
