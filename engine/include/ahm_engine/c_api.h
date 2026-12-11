// © 2026 AHM Browser
#ifndef AHM_ENGINE_C_API_H
#define AHM_ENGINE_C_API_H
#ifdef __cplusplus
extern "C" {
#endif
const char* ahm_engine_version(void);
/* Scheme gate only; not a complete URL parser or security validator. */
int ahm_engine_is_web_url(const char* url);
#ifdef __cplusplus
}
#endif
#endif
