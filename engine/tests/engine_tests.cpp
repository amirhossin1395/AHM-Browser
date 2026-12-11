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
        std::cerr << "FAILED: " << message << '\\n';
        std::exit(1);
    }
}
}

int main() {
    const auto https = NavigationPolicy::validate({"https://example.com", true});
    expect(https.accepted, "accept HTTPS");
    expect(https.normalized_url == "https://example.com", "preserve valid HTTPS");

    expect(NavigationPolicy::validate({"HTTP://example.com/path", false}).accepted,
           "accept uppercase scheme");
    expect(NavigationPolicy::validate({"https://example.com:443/path", false}).accepted,
           "accept valid port");
    expect(NavigationPolicy::validate({"https://[::1]:8443/", false}).accepted,
           "accept bracketed IPv6");

    const auto http = NavigationPolicy::validate({"http://example.com/path", false});
    expect(http.accepted, "accept HTTP");

    const auto javascript = NavigationPolicy::validate({"javascript:alert(1)", true});
    expect(!javascript.accepted, "reject javascript scheme");
    expect(javascript.error == NavigationError::unsupported_scheme,
           "report unsupported scheme");

    expect(!NavigationPolicy::validate({"file:///etc/passwd", false}).accepted,
           "reject file scheme");
    expect(!NavigationPolicy::validate({"https:///missing-host", false}).accepted,
           "reject missing host");
    expect(!NavigationPolicy::validate({"https://example.com:abc/", false}).accepted,
           "reject non-numeric port");
    expect(!NavigationPolicy::validate({"https://example.com:65536/", false}).accepted,
           "reject out-of-range port");
    expect(!NavigationPolicy::validate({"https://example.com:443:444/", false}).accepted,
           "reject multiple unbracketed colons");
    expect(!NavigationPolicy::validate({"https://[::1/", false}).accepted,
           "reject malformed IPv6 authority");
    expect(!NavigationPolicy::validate({"https://user:pass@example.com", false}).accepted,
           "reject credentials embedded in URL");
    expect(!NavigationPolicy::validate({"https://example.com\\\\@evil.test/", false}).accepted,
           "reject backslash authority confusion");
    expect(!NavigationPolicy::validate({"https://exa mple.com/", false}).accepted,
           "reject whitespace in URL");

    const auto empty = NavigationPolicy::validate({"   ", false});
    expect(!empty.accepted, "reject whitespace-only input");
    expect(empty.error == NavigationError::empty_url, "report empty input");

    expect(std::string(ahm_engine_version()) == "1.0.0", "C API version is 1.0.0");
    expect(ahm_engine_is_web_url("https://example.com") == 1, "C API accepts HTTPS");
    expect(ahm_engine_is_web_url("HTTP://example.com") == 1, "C API accepts case-insensitive HTTP");
    expect(ahm_engine_is_web_url("file:///etc/passwd") == 0, "C API rejects file URLs");
    expect(ahm_engine_is_web_url(nullptr) == 0, "C API rejects null input");

    std::cout << "AHM Engine Core tests passed\\n";
    return 0;
}
