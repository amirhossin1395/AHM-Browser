// © 2026 AHM Browser
#include "ahm_engine/engine.hpp"

#include <algorithm>
#include <cctype>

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
        [](unsigned char c) { return is_ascii_space(c) || c < 0x20; })) {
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
    const auto authority = input.substr(authority_start,
        authority_end == std::string::npos ? std::string::npos
                                           : authority_end - authority_start);

    if (authority.empty() || authority.find('@') != std::string::npos) {
        result.error = NavigationError::malformed_url;
        return result;
    }

    result.accepted = true;
    result.normalized_url = scheme + input.substr(separator);
    return result;
}

} // namespace ahm::engine
