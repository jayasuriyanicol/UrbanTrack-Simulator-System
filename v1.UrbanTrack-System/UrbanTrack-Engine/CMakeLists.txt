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
    URL https://github.com/libcpr/cpr/archive/refs/tags/1.10.5.tar.gz
    DOWNLOAD_EXTRACT_TIMESTAMP TRUE
)
FetchContent_MakeAvailable(cpr)

set(JSON_BuildTests OFF CACHE INTERNAL "")
FetchContent_Declare(
    nlohmann_json
    URL https://github.com/nlohmann/json/archive/refs/tags/v3.11.3.tar.gz
    DOWNLOAD_EXTRACT_TIMESTAMP TRUE
)
FetchContent_MakeAvailable(nlohmann_json)

add_executable(UrbanTrackSim main.cpp route.hpp)
target_link_libraries(UrbanTrackSim PRIVATE nlohmann_json::nlohmann_json cpr::cpr)