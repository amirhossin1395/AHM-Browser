// Copyright 2026 AHM

#include "profile_manager.h"

#include <utility>

#include "content/public/browser/browser_context.h"
#include "profile_context.h"
#include "url/gurl.h"

namespace ahm {

ProfileManager::ProfileManager() : ProfileManager(CreateAHMProfileContext) {}

ProfileManager::ProfileManager(ProfileContextFactory factory)
    : factory_(std::move(factory)) {}

ProfileManager::~ProfileManager() {
  tabs_.CloseAll();
  for (auto& entry : profiles_) {
    ShutdownProfile(entry.second);
  }
  profiles_.clear();
}

bool ProfileManager::CreateProfile(ProfileId id,
                                   base::FilePath data_path,
                                   bool off_the_record) {
  if (!factory_ || id.empty() || profiles_.find(id) != profiles_.end() ||
      (!off_the_record && (data_path.empty() || !data_path.IsAbsolute()))) {
    return false;
  }

  if (!off_the_record) {
    for (const auto& entry : profiles_) {
      if (!entry.second.off_the_record && entry.second.data_path == data_path) {
        return false;
      }
    }
  }

  std::unique_ptr<content::BrowserContext> context =
      factory_(data_path, off_the_record);
  if (!context || context->GetPath().empty() ||
      !context->GetPath().IsAbsolute() ||
      (!off_the_record && context->GetPath() != data_path) ||
      context->IsOffTheRecord() != off_the_record) {
    return false;
  }

  Profile profile;
  profile.data_path = context->GetPath();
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

  tabs_.CloseTabsForProfile(id);
  ShutdownProfile(it->second);
  profiles_.erase(it);
  return true;
}

TabId ProfileManager::CreateTab(const ProfileId& profile_id) {
  const auto it = profiles_.find(profile_id);
  if (it == profiles_.end() || !it->second.context) {
    return 0;
  }
  return tabs_.CreateTab(profile_id, it->second.context.get());
}

bool ProfileManager::NavigateTab(TabId tab_id, const GURL& url) {
  return tabs_.NavigateTab(tab_id, url);
}

bool ProfileManager::CloseTab(TabId tab_id) {
  return tabs_.CloseTab(tab_id);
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

content::WebContents* ProfileManager::GetTab(TabId id) {
  return tabs_.GetTab(id);
}

const ProfileId* ProfileManager::GetTabProfileId(TabId id) const {
  return tabs_.GetProfileId(id);
}

bool ProfileManager::Contains(const ProfileId& id) const {
  return profiles_.find(id) != profiles_.end();
}

bool ProfileManager::IsOffTheRecord(const ProfileId& id) const {
  const auto it = profiles_.find(id);
  return it != profiles_.end() && it->second.off_the_record;
}

std::size_t ProfileManager::profile_count() const noexcept {
  return profiles_.size();
}

std::size_t ProfileManager::tab_count() const noexcept {
  return tabs_.tab_count();
}

void ProfileManager::ShutdownProfile(Profile& profile) {
  if (!profile.context) {
    return;
  }
  profile.context->NotifyWillBeDestroyed();
  profile.context->ShutdownStoragePartitions();
  profile.context.reset();
}

}  // namespace ahm
