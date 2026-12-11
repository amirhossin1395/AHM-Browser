// © 2026 AHM Browser
#include "ahm_engine/c_api.h"
#include <stddef.h>
#include <string.h>

const char* ahm_engine_version(void) { return "1.0.0"; }

static int ascii_equal_ci(const char* value, const char* expected, size_t length) {
    size_t i;
    for (i = 0; i < length; ++i) {
        char c = value[i];
        if (c >= 'A' && c <= 'Z') c = (char)(c - 'A' + 'a');
        if (c != expected[i]) return 0;
    }
    return 1;
}

int ahm_engine_is_web_url(const char* url) {
    size_t length;
    if (url == NULL) return 0;
    length = strlen(url);
    if (length < 7) return 0;
    return (length >= 8 && ascii_equal_ci(url, "https://", 8)) ||
           ascii_equal_ci(url, "http://", 7);
}
