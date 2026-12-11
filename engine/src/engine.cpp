// © 2026 AHM Browser
#include "ahm_engine/engine.hpp"

#include <algorithm>
#include <cctype>
#include <string_view>

namespace ahm::engine {
namespace {

bool is_ascii_space(unsigned char c) noexcept {
    return std::isspace(c) != 0;
}

std::string lower_ascii(std::string value) {
    std::transform(value.begin(), value.end(), value.begin(),
        [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
    return value;
}

bool valid_port(std::string_view port) noexcept {
    if (port.empty()) return false;
    unsigned int value = 0;
    for (const unsigned char c : port) {
        if (c < '0' || c > '9') return false;
        value = value * 10U + static_cast<unsigned int>(c - '0');
        if (value > 65535U) return false;
    }
    return true;
}

// Deliberately a conservative pre-filter, not a standards-complete URL parser.
// The production Chromium adapter must parse/canonicalize with Chromium GURL.
bool valid_authority(std::string_view authority) noexcept {
        authority.find(static_cast<char>(92)) != std::string_view::npos ||
        authority.find(static_cast<char>(92)) != std::string_view::npos ||
        authority.find('%') != std::string_view::npos) {
        return false;
    }

    if (authority.front() == '[') {
        const auto close = authority.find(']');
        if (close == std::string_view::npos || close == 1) return false;
        const auto address = authority.substr(1, close - 1);
        for (const unsigned char c : address) {
            if (!((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') ||
                  (c >= 'A' && c <= 'F') || c == ':' || c == '.')) return false;
        }
        const auto suffix = authority.substr(close + 1);
        return suffix.empty() || (suffix.front() == ':' && valid_port(suffix.substr(1)));
    }

        authority.find(static_cast<char>(92)) != std::string_view::npos ||
        authority.find(']') != std::string_view::npos) return false;

    const auto colon = authority.rfind(':');
    const auto host = colon == std::string_view::npos
        ? authority : authority.substr(0, colon);
    if (host.empty()) return false;

    // Unbracketed IPv6 and invalid host delimiters are rejected.
    if (host.find(':') != std::string_view::npos ||
        host.find('/') != std::string_view::npos ||
        host.find('?') != std::string_view::npos ||
        host.find('#') != std::string_view::npos) return false;

    if (colon != std::string_view::npos && !valid_port(authority.substr(colon + 1))) {
        return false;
    }
    return true;
}

} // namespace

NavigationResult NavigationPolicy::validate(const NavigationRequest& request) {
    NavigationResult result;
    const auto& input = request.url;

    if (input.empty() || std::all_of(input.begin(), input.end(),
        [](unsigned char c) { return is_ascii_space(c); })) {
        result.error = NavigationError::empty_url;
        return result;
    }

    if (std::any_of(input.begin(), input.end(),
        [](unsigned char c) {
            return is_ascii_space(c) || c < 0x20 || c == 0x7f || c == static_cast<char>(92);
        })) {
        result.error = NavigationError::malformed_url;
        return result;
    }

    const auto separator = input.find("://");
    if (separator == std::string::npos || separator == 0) {
        result.error = NavigationError::unsupported_scheme;
        return result;
    }

    const auto scheme = lower_ascii(input.substr(0, separator));
    if (scheme != "http" && scheme != "https") {
        result.error = NavigationError::unsupported_scheme;
        return result;
    }

    const auto authority_start = separator + 3;
    const auto authority_end = input.find_first_of("/?#", authority_start);
    const auto authority = std::string_view(input).substr(authority_start,
        authority_end == std::string::npos ? std::string::npos
                                           : authority_end - authority_start);

    if (!valid_authority(authority)) {
        result.error = NavigationError::malformed_url;
        return result;
    }

    result.accepted = true;
    result.normalized_url = scheme + input.substr(separator);
    return result;
}

} // namespace ahm::engine
