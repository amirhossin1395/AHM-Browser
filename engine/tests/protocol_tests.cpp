#include "ahm/protocol.h"

#include <cstdlib>
#include <iostream>
#include <string_view>

namespace {

int failures = 0;

void ExpectAccepted(std::string_view input, std::string_view name,
                    std::string_view path) {
    const auto result = ahm::ParseInternalPage(input);
    if (!result || result->name != name || result->path != path) {
        std::cerr << "FAIL: expected accepted route: " << input << '\n';
        ++failures;
    }
}

void ExpectRejected(std::string_view input) {
    if (ahm::ParseInternalPage(input)) {
        std::cerr << "FAIL: expected rejected route: " << input << '\n';
        ++failures;
    }
}

}  // namespace

int main() {
    ExpectAccepted("ahmprotocol://home", "home", "/");
    ExpectAccepted("AHMPROTOCOL://settings/privacy", "settings", "/privacy");
    ExpectAccepted("ahmprotocol://settings/security", "settings", "/security");
    ExpectAccepted("ahmprotocol://vault/", "vault", "/");
    ExpectAccepted("ahmprotocol://diagnostics", "diagnostics", "/");

    for (const auto input : {
             "https://example.com",
             "file:///etc/passwd",
             "javascript:alert(1)",
             "ahm://home",
             "ahmprotocol://unknown",
             "ahmprotocol://settings/unknown",
             "ahmprotocol://settings/../",
             "ahmprotocol://settings/%2e%2e/",
             "ahmprotocol://home:8080",
             "ahmprotocol://user@home",
             "ahmprotocol://home/?next=https://example.com",
             "ahmprotocol://home#fragment",
             "ahmprotocol:home",
             "ahmprotocol://home//settings",
             "ahmprotocol://home\\settings",
             "ahmprotocol://home/./",
         }) {
        ExpectRejected(input);
    }

    if (failures != 0) {
        std::cerr << failures << " protocol test(s) failed.\n";
        return EXIT_FAILURE;
    }
    std::cout << "AHM internal protocol tests passed.\n";
    return EXIT_SUCCESS;
}
