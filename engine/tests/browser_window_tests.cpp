#include "ahm_engine/browser_window.hpp"

#include <cstdlib>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

using namespace ahm::engine;

namespace {
void expect(bool condition, const char* message) {
    if (!condition) {
        std::cerr << "FAILED: " << message << '\n';
        std::exit(1);
    }
}

struct SessionState {
    std::uint64_t id;
    bool stopped{false};
    int back_count{0};
    int forward_count{0};
    int reload_count{0};
    int navigate_count{0};
    std::string last_url;
};

class FakeSession final : public BrowserSession {
public:
    explicit FakeSession(std::shared_ptr<SessionState> state) : state_(std::move(state)) {}
    std::uint64_t id() const noexcept override { return state_->id; }
    bool navigate(const NavigationRequest& request) override {
        ++state_->navigate_count;
        state_->last_url = request.url;
        return true;
    }
    void go_back() override { ++state_->back_count; }
    void go_forward() override { ++state_->forward_count; }
    void reload() override { ++state_->reload_count; }
    void stop() override { state_->stopped = true; }
private:
    std::shared_ptr<SessionState> state_;
};

class FakeEngine final : public EngineBackend {
public:
    EngineInfo info() const override { return {}; }
    EngineState state() const noexcept override { return EngineState::ready; }
    bool initialize() override { return true; }
    std::unique_ptr<BrowserSession> create_session() override {
        auto state = std::make_shared<SessionState>();
        state->id = next_id++;
        states.push_back(state);
        return std::make_unique<FakeSession>(state);
    }
    void shutdown() noexcept override {}
    std::vector<std::shared_ptr<SessionState>> states;
private:
    std::uint64_t next_id{1};
};
}

int main() {
    FakeEngine engine;
    {
        BrowserWindow window(engine);
        expect(window.tab_count() == 0, "window starts without tabs");
        expect(window.active_tab_id() == 0, "window starts without active tab");
        expect(!window.go_back_active(), "back fails without active tab");

        const auto first = window.create_tab();
        const auto second = window.create_tab({ "https://example.com", true });
        expect(first == 1 && second == 2, "create two tabs");
        expect(window.tab_count() == 2, "tab count increments");
        expect(window.active_tab_id() == first, "first tab becomes active");
        expect(engine.states[1]->last_url == "https://example.com", "initial URL navigates");

        expect(window.activate_tab(second), "activate second tab");
        expect(window.active_tab_id() == second, "active tab changes");
        expect(window.navigate_active({ "HTTP://example.org/path", false }),
               "active tab navigates");
        expect(engine.states[1]->last_url == "http://example.org/path",
               "navigation scheme is normalized");
        expect(!window.navigate_active({ "javascript:alert(1)", true }),
               "unsafe scheme is rejected");

        expect(window.go_back_active(), "back dispatches to active tab");
        expect(window.go_forward_active(), "forward dispatches to active tab");
        expect(window.reload_active(), "reload dispatches to active tab");
        expect(engine.states[1]->back_count == 1, "back called once");
        expect(engine.states[1]->forward_count == 1, "forward called once");
        expect(engine.states[1]->reload_count == 1, "reload called once");

        const auto listed = window.tabs();
        expect(listed.size() == 2 && !listed[0].active && listed[1].active,
               "tab listing reports active state");
        expect(!window.activate_tab(999), "unknown tab cannot be activated");
        expect(!window.close_tab(999), "unknown tab cannot be closed");

        expect(window.close_tab(second), "close active tab");
        expect(window.active_tab_id() == first, "closing active tab selects remaining tab");
        expect(engine.states[1]->stopped, "closed tab is stopped");
        expect(window.close_tab(first), "close last tab");
        expect(window.active_tab_id() == 0, "closing last tab clears active tab");
    }

    {
        BrowserWindow window(engine);
        expect(window.create_tab({ "file:///etc/passwd", false }) == 0,
               "invalid initial URL does not create a tab");
        expect(window.tab_count() == 0, "rejected initial URL leaves window empty");
    }

    std::cout << "AHM BrowserWindow tests passed\n";
    return 0;
}
