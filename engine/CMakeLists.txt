cmake_minimum_required(VERSION 3.20)
project(AHMEngineCore VERSION 0.1.0 LANGUAGES CXX)

add_library(ahm_engine_core src/engine.cpp)
target_include_directories(ahm_engine_core PUBLIC include)
target_compile_features(ahm_engine_core PUBLIC cxx_std_20)

if(MSVC)
    target_compile_options(ahm_engine_core PRIVATE /W4 /permissive-)
else()
    target_compile_options(ahm_engine_core PRIVATE -Wall -Wextra -Wpedantic -Werror)
endif()

enable_testing()
add_executable(ahm_engine_core_tests tests/engine_tests.cpp)
target_link_libraries(ahm_engine_core_tests PRIVATE ahm_engine_core)
add_test(NAME ahm_engine_core_tests COMMAND ahm_engine_core_tests)
