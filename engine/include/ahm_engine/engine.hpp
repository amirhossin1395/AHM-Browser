// © 2026 AHM Browser
#pragma once

#include <cstdint>
#include <memory>
#include <string>

namespace ahm::engine {

enum class EngineState : std::uint8_t {
    uninitialized, ready, shutting_down, stopped, failed
};

enum class NavigationError : std::uint8_t {
    none, empty_url, unsupported_scheme, malformed_url
};

struct NavigationRequest {
    std::string url;
    bool user_gesture{false};
};

struct NavigationResult {
    bool accepted{false};
    NavigationError error{NavigationError::none};
    std::string normalized_url;
};

struct EngineInfo {
    std::string product_name{"AHM Engine Core"};
    std::string version{"0.1.0"};
    bool has_renderer_backend{false};
    bool has_network_backend{false};
    bool has_gpu_backend{false};
};

class NavigationPolicy final {
public:
    // Initial safe policy: only HTTP and HTTPS are accepted.
    [[nodiscard]] static NavigationResult validate(const NavigationRequest& request);
};

class BrowserSession {
public:
    virtual ~BrowserSession() = default;
    [[nodiscard]] virtual std::uint64_t id() const noexcept = 0;
    [[nodiscard]] virtual bool navigate(const NavigationRequest& request) = 0;
    virtual void go_back() = 0;
    virtual void go_forward() = 0;
    virtual void reload() = 0;
    virtual void stop() = 0;
};

class EngineBackend {
public:
    virtual ~EngineBackend() = default;
    [[nodiscard]] virtual EngineInfo info() const = 0;
    [[nodiscard]] virtual EngineState state() const noexcept = 0;
    [[nodiscard]] virtual bool initialize() = 0;
    [[nodiscard]] virtual std::unique_ptr<BrowserSession> create_session() = 0;
    virtual void shutdown() noexcept = 0;
};

// A real CEF/Chromium adapter must implement EngineBackend. This core does
// not claim a renderer exists until such a backend is linked and tested.

} // namespace ahm::engine
