cmake_minimum_required(VERSION 3.22)

if(APPLE AND NOT DEFINED CMAKE_OSX_ARCHITECTURES)
    set(CMAKE_OSX_ARCHITECTURES "x86_64;arm64" CACHE STRING "Build Universal Binary for macOS" FORCE)
endif()

project(ABDAxionikVS VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# ============================================================
# Plugin nativo (CLAP + VST3 + VST2 + AUv2 + Standalone)
# vía ABDShared::PluginWrapper (0 % JUCE, ADR-010)
# La definición del target vive en dry/CMakeLists.txt.
# ============================================================
include("${CMAKE_CURRENT_LIST_DIR}/dry/CMakeLists.txt")

add_executable(ABDAxionikVS_DrySmoke
    "${CMAKE_CURRENT_LIST_DIR}/Tests/ABDAxionikVS_DrySmoke.cpp"
)
target_link_libraries(ABDAxionikVS_DrySmoke PRIVATE abdaxionikvs_engine)

add_executable(ABDAxionikVS_CorePureTests
    "${CMAKE_CURRENT_LIST_DIR}/Tests/TestSynthEngineCorePure.cpp"
)
target_link_libraries(ABDAxionikVS_CorePureTests PRIVATE abdaxionikvs_engine ABDShared::DspCore ABDShared::SynthCore)

enable_testing()
add_test(NAME ABDAxionikVS_DrySmoke COMMAND ABDAxionikVS_DrySmoke)
add_test(NAME ABDAxionikVS_CorePureTests COMMAND ABDAxionikVS_CorePureTests)
