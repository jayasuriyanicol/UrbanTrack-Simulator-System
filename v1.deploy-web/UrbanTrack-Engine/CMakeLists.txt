cmake_minimum_required(VERSION 3.20)
project(UrbanTrackSim)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_POLICY_VERSION_MINIMUM 3.5)

include(FetchContent)
set(CPR_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(CPR_BUILD_TESTS_SSL OFF CACHE BOOL "" FORCE)
if(UNIX)
    find_package(CURL QUIET)
    if(CURL_FOUND)
        set(CPR_USE_SYSTEM_CURL ON CACHE BOOL "Use system curl when available" FORCE)
    else()
        set(CPR_USE_SYSTEM_CURL OFF CACHE BOOL "Build pinned curl when system curl is unavailable" FORCE)
    endif()
endif()

FetchContent_Declare(
    cpr
    GIT_REPOSITORY https://github.com/libcpr/cpr.git
    GIT_TAG 1.10.5
    GIT_SHALLOW TRUE
)
FetchContent_MakeAvailable(cpr)

set(JSON_BuildTests OFF CACHE INTERNAL "")
FetchContent_Declare(
    nlohmann_json
    GIT_REPOSITORY https://github.com/nlohmann/json.git
    GIT_TAG v3.11.3
    GIT_SHALLOW TRUE
)
FetchContent_MakeAvailable(nlohmann_json)

add_executable(UrbanTrackSim main.cpp route.hpp)
if(WIN32)
    target_compile_definitions(UrbanTrackSim PRIVATE NOMINMAX WIN32_LEAN_AND_MEAN)
endif()
target_link_libraries(UrbanTrackSim PRIVATE nlohmann_json::nlohmann_json cpr::cpr)