#include "ahm/protocol.h"

#include <algorithm>
#include <cctype>
#include <string>
#include <string_view>

namespace ahm {
namespace {

bool StartsWithCaseInsensitive(std::string_view value, std::string_view prefix) {
    if (value.size() < prefix.size()) return false;
    for (std::size_t i = 0; i < prefix.size(); ++i) {
        const auto a = static_cast<unsigned char>(value[i]);
        const auto b = static_cast<unsigned char>(prefix[i]);
        if (std::tolower(a) != std::tolower(b)) return false;
    }
    return true;
}

bool IsAllowedPath(std::string_view name, std::string_view path) {
    if (path == "/") {
        return name == "home" || name == "search" || name == "settings" ||
               name == "history" || name == "downloads" || name == "bookmarks" ||
               name == "extensions" || name == "passwords" || name == "vault" ||
               name == "shield" || name == "linkguard" || name == "diagnostics" ||
               name == "about";
    }
    return name == "settings" &&
           (path == "/general" || path == "/privacy" ||
            path == "/security" || path == "/appearance");
}

}  // namespace

std::optional<InternalPage> ParseInternalPage(std::string_view input) {
    constexpr std::string_view kScheme = "ahmprotocol://";
    if (!StartsWithCaseInsensitive(input, kScheme)) return std::nullopt;
    if (input.size() <= kScheme.size()) return std::nullopt;

    // Reject characters that can change URL interpretation or hide a route.
    for (const unsigned char ch : input) {
        if (std::isspace(ch) || ch == '%' || ch == '?' || ch == '#' ||
            ch == '@' || ch == '\\' || ch < 0x20 || ch >= 0x7f) {
            return std::nullopt;
        }
    }

    const auto remainder = input.substr(kScheme.size());
    const auto slash = remainder.find('/');
    const auto authority = remainder.substr(0, slash);
    if (authority.empty() || authority.find_first_of(".:") != std::string_view::npos) {
        return std::nullopt;  // no DNS names, ports, or IPv6 authorities
    }

    std::string name;
    name.reserve(authority.size());
    for (const unsigned char ch : authority) {
        if (!(std::isalnum(ch) || ch == '-')) return std::nullopt;
        name.push_back(static_cast<char>(std::tolower(ch)));
    }

    const std::string_view path = slash == std::string_view::npos
                                      ? std::string_view("/")
                                      : remainder.substr(slash);
    if (path.empty() || path.front() != '/' || path.find("//") != std::string_view::npos) {
        return std::nullopt;
    }

    // Reject dot segments before any path normalization.
    std::size_t start = 1;
    while (start <= path.size()) {
        const auto end = path.find('/', start);
        const auto segment = path.substr(start, end == std::string_view::npos
                                                    ? path.size() - start
                                                    : end - start);
        if (segment == "." || segment == "..") return std::nullopt;
        if (end == std::string_view::npos) break;
        start = end + 1;
    }

    if (!IsAllowedPath(name, path)) return std::nullopt;
    return InternalPage{std::move(name), std::string(path)};
}

}  // namespace ahm
