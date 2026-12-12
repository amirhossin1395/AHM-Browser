#pragma once

#include "ahm_engine/engine.hpp"

#include <cstdint>
#include <memory>
#include <vector>

namespace ahm::engine {

struct TabInfo {
    std::uint64_t id{0};
    bool active{false};
};

// UI-independent tab/window controller. The EngineBackend supplies one
// BrowserSession per tab; a Chromium embedder can implement that backend.
class BrowserWindow final {
public:
    explicit BrowserWindow(EngineBackend& engine) noexcept;
    ~BrowserWindow();

    BrowserWindow(const BrowserWindow&) = delete;
    BrowserWindow& operator=(const BrowserWindow&) = delete;
    BrowserWindow(BrowserWindow&&) = delete;
    BrowserWindow& operator=(BrowserWindow&&) = delete;

    [[nodiscard]] std::uint64_t create_tab();
    [[nodiscard]] std::uint64_t create_tab(const NavigationRequest& initial_request);
    [[nodiscard]] bool close_tab(std::uint64_t tab_id);
    [[nodiscard]] bool activate_tab(std::uint64_t tab_id);

    [[nodiscard]] std::uint64_t active_tab_id() const noexcept;
    [[nodiscard]] std::vector<TabInfo> tabs() const;
    [[nodiscard]] std::size_t tab_count() const noexcept;

    [[nodiscard]] bool navigate_active(const NavigationRequest& request);
    [[nodiscard]] bool go_back_active() noexcept;
    [[nodiscard]] bool go_forward_active() noexcept;
    [[nodiscard]] bool reload_active() noexcept;
    [[nodiscard]] bool stop_active() noexcept;

private:
    struct TabEntry {
        std::unique_ptr<BrowserSession> session;
    };

    [[nodiscard]] BrowserSession* active_session() noexcept;
    [[nodiscard]] const BrowserSession* active_session() const noexcept;
    [[nodiscard]] std::size_t find_tab(std::uint64_t tab_id) const noexcept;

    EngineBackend& engine_;
    std::vector<TabEntry> tabs_;
    std::uint64_t active_tab_id_{0};
};

} // namespace ahm::engine
