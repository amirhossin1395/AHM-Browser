#pragma once

#include <optional>
#include <string>
#include <string_view>

namespace ahm {

// A browser-owned internal page. It never resolves to a file or network URL.
struct InternalPage {
    std::string name;
    std::string path;
};

// Parses only the explicit ahmprotocol:// allowlist. Unknown and ambiguous
// inputs are rejected rather than normalized into a privileged route.
std::optional<InternalPage> ParseInternalPage(std::string_view input);

}  // namespace ahm
