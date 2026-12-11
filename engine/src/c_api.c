#include "ahm_engine/c_api.h"
#include <stddef.h>
#include <string.h>

const char* ahm_engine_version(void) { return "1.0.0"; }

int ahm_engine_is_web_url(const char* url) {
    if (url == NULL) return 0;
    return strncmp(url, "https://", 8) == 0 ||
           strncmp(url, "http://", 7) == 0 ||
           strncmp(url, "HTTPS://", 8) == 0 ||
           strncmp(url, "HTTP://", 7) == 0;
}
