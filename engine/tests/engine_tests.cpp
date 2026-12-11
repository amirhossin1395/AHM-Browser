// © 2026 AHM Browser
#include "ahm_engine/engine.hpp"
#include "ahm_engine/c_api.h"

#include <cstdlib>
#include <iostream>
#include <string>

using ahm::engine::NavigationError;
using ahm::engine::NavigationPolicy;

namespace {
void expect(bool condition, const char* message) {
    if (!condition) {
        std::cerr << "FAILED: " << message << '\n';
        std::exit(1);
    }
}
}

int main() {
    const auto https = NavigationPolicy::validate({"https://example.com", true});
    expect(https.accepted, "accept HTTPS");
    expect(https.normalized_url == "https://example.com", "preserve valid HTTPS");

    const auto http = NavigationPolicy::validate({"http://example.com/path", false});
    expect(http.accepted, "accept HTTP");

    const auto javascript = NavigationPolicy::validate({"javascript:alert(1)", true});
    expect(!javascript.accepted, "reject javascript scheme");
    expect(javascript.error == NavigationError::unsupported_scheme,
           "report unsupported scheme");

    const auto file = NavigationPolicy::validate({"file:///etc/passwd", false});
    expect(!file.accepted, "reject file scheme");

    const auto empty = NavigationPolicy::validate({"   ", false});
    expect(!empty.accepted, "reject whitespace-only input");
    expect(empty.error == NavigationError::empty_url, "report empty input");

    const auto credentials = NavigationPolicy::validate(
        {"https://user:pass@example.com", false});
    expect(!credentials.accepted, "reject credentials embedded in URL");

    expect(std::string(ahm_engine_version()) == "1.0.0", "C API version is 1.0.0");
    expect(ahm_engine_is_web_url("https://example.com") == 1, "C API accepts HTTPS");
    expect(ahm_engine_is_web_url("HTTP://example.com") == 1, "C API accepts case-insensitive HTTP");
    expect(ahm_engine_is_web_url("file:///etc/passwd") == 0, "C API rejects file URLs");
    expect(ahm_engine_is_web_url(nullptr) == 0, "C API rejects null input");

    std::cout << "AHM Engine Core tests passed\n";
    return 0;
}
