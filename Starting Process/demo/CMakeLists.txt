cmake_minimum_required(VERSION 3.11) 
project(UrbanTrackSim)

set(CMAKE_CXX_STANDARD 17)

# Libreria CPR direttamente da GitHub
include(FetchContent)
FetchContent_Declare(
    cpr
    GIT_REPOSITORY https://github.com/libcpr/cpr.git
    GIT_TAG 1.10.x
)
FetchContent_MakeAvailable(cpr)

#Carico la libreria nlohmann_json dato che viene richiesta nello scambio di dati CPR.
find_package(nlohmann_json REQUIRED)

add_executable(UrbanTrackSim mainMarcoSimone.cpp route.hpp)

#Collegamento della libreria con il target ovvero il file
target_link_libraries(UrbanTrackSim PRIVATE 
    nlohmann_json::nlohmann_json 
    cpr::cpr
)
