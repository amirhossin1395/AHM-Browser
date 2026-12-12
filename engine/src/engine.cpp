#include "ahm_engine/engine.hpp"

#include <algorithm>
#include <cctype>
#include <string>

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

bool valid_port(const std::string& value) noexcept {
    if (value.empty()) return false;
    unsigned int port = 0;
    for (const unsigned char c : value) {
        if (c < '0' || c > '9') return false;
        port = port * 10U + static_cast<unsigned int>(c - '0');
        if (port > 65535U) return false;
    }
    return port > 0U;
}

bool valid_dns_host(const std::string& host) noexcept {
    if (host.empty() || host.size() > 253 || host.front() == '.' ||
        host.back() == '.' || host.find("..") != std::string::npos) {
        return false;
    }

    std::size_t label_length = 0;
    bool previous_was_hyphen = false;
    for (const unsigned char c : host) {
        if (c == '.') {
            if (label_length == 0 || previous_was_hyphen) return false;
            label_length = 0;
            previous_was_hyphen = false;
            continue;
        }
        const bool alphanumeric = (c >= 'a' && c <= 'z') ||
            (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9');
        if (!alphanumeric && c != '-') return false;
        if (label_length == 0 && c == '-') return false;
        ++label_length;
        if (label_length > 63) return false;
        previous_was_hyphen = c == '-';
    }
    return label_length > 0 && !previous_was_hyphen;
}

bool valid_authority(const std::string& authority) noexcept {
    if (authority.empty() || authority.find('@') != std::string::npos ||
        authority.find('\\') != std::string::npos ||
        authority.find('%') != std::string::npos) {
        return false;
    }

    if (authority.front() == '[') {
        const auto close = authority.find(']');
        if (close == std::string::npos || close <= 1) return false;
        const auto address = authority.substr(1, close - 1);
        if (address.find(':') == std::string::npos) return false;
        for (const unsigned char c : address) {
            const bool hex = (c >= '0' && c <= '9') ||
                (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F');
            if (!hex && c != ':' && c != '.') return false;
        }
        const auto suffix = authority.substr(close + 1);
        return suffix.empty() ||
            (suffix.front() == ':' && valid_port(suffix.substr(1)));
    }

    const auto colon = authority.find(':');
    if (colon != std::string::npos) {
        if (authority.find(':', colon + 1) != std::string::npos ||
            !valid_port(authority.substr(colon + 1))) {
            return false;
        }
        return valid_dns_host(authority.substr(0, colon));
    }
    return valid_dns_host(authority);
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
            return is_ascii_space(c) || c < 0x20 || c == 0x7f;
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
    const auto authority = input.substr(authority_start,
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
