#include "ahm_engine/browser_window.hpp"

#include <algorithm>
#include <utility>

namespace ahm::engine {

BrowserWindow::BrowserWindow(EngineBackend& engine) noexcept : engine_(engine) {}

BrowserWindow::~BrowserWindow() {
    for (auto& tab : tabs_) {
        if (tab.session) {
            tab.session->stop();
        }
    }
}

std::uint64_t BrowserWindow::create_tab() {
    auto session = engine_.create_session();
    if (!session || session->id() == 0 || find_tab(session->id()) != tabs_.size()) {
        return 0;
    }

    const auto id = session->id();
    tabs_.push_back({std::move(session)});
    if (active_tab_id_ == 0) {
        active_tab_id_ = id;
    }
    return id;
}

std::uint64_t BrowserWindow::create_tab(const NavigationRequest& initial_request) {
    const auto validation = NavigationPolicy::validate(initial_request);
    if (!validation.accepted) {
        return 0;
    }

    auto session = engine_.create_session();
    if (!session || session->id() == 0 || find_tab(session->id()) != tabs_.size()) {
        return 0;
    }
    if (!session->navigate({validation.normalized_url, initial_request.user_gesture})) {
        session->stop();
        return 0;
    }

    const auto id = session->id();
    tabs_.push_back({std::move(session)});
    if (active_tab_id_ == 0) {
        active_tab_id_ = id;
    }
    return id;
}

bool BrowserWindow::close_tab(std::uint64_t tab_id) {
    const auto index = find_tab(tab_id);
    if (index == tabs_.size()) {
        return false;
    }

    tabs_[index].session->stop();
    tabs_.erase(tabs_.begin() + static_cast<std::ptrdiff_t>(index));

    if (active_tab_id_ == tab_id) {
        if (tabs_.empty()) {
            active_tab_id_ = 0;
        } else {
            const auto next_index = std::min(index, tabs_.size() - 1);
            active_tab_id_ = tabs_[next_index].session->id();
        }
    }
    return true;
}

bool BrowserWindow::activate_tab(std::uint64_t tab_id) {
    if (find_tab(tab_id) == tabs_.size()) {
        return false;
    }
    active_tab_id_ = tab_id;
    return true;
}

std::uint64_t BrowserWindow::active_tab_id() const noexcept {
    return active_tab_id_;
}

std::vector<TabInfo> BrowserWindow::tabs() const {
    std::vector<TabInfo> result;
    result.reserve(tabs_.size());
    for (const auto& tab : tabs_) {
        const auto id = tab.session->id();
        result.push_back({id, id == active_tab_id_});
    }
    return result;
}

std::size_t BrowserWindow::tab_count() const noexcept {
    return tabs_.size();
}

bool BrowserWindow::navigate_active(const NavigationRequest& request) {
    auto* session = active_session();
    if (!session) {
        return false;
    }
    const auto validation = NavigationPolicy::validate(request);
    if (!validation.accepted) {
        return false;
    }
    return session->navigate({validation.normalized_url, request.user_gesture});
}

bool BrowserWindow::go_back_active() noexcept {
    if (auto* session = active_session()) {
        session->go_back();
        return true;
    }
    return false;
}

bool BrowserWindow::go_forward_active() noexcept {
    if (auto* session = active_session()) {
        session->go_forward();
        return true;
    }
    return false;
}

bool BrowserWindow::reload_active() noexcept {
    if (auto* session = active_session()) {
        session->reload();
        return true;
    }
    return false;
}

bool BrowserWindow::stop_active() noexcept {
    if (auto* session = active_session()) {
        session->stop();
        return true;
    }
    return false;
}

BrowserSession* BrowserWindow::active_session() noexcept {
    const auto index = find_tab(active_tab_id_);
    return index == tabs_.size() ? nullptr : tabs_[index].session.get();
}

const BrowserSession* BrowserWindow::active_session() const noexcept {
    const auto index = find_tab(active_tab_id_);
    return index == tabs_.size() ? nullptr : tabs_[index].session.get();
}

std::size_t BrowserWindow::find_tab(std::uint64_t tab_id) const noexcept {
    const auto it = std::find_if(tabs_.begin(), tabs_.end(),
        [tab_id](const TabEntry& tab) { return tab.session->id() == tab_id; });
    return static_cast<std::size_t>(std::distance(tabs_.begin(), it));
}

} // namespace ahm::engine
