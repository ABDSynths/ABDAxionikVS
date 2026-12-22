cmake_minimum_required(VERSION 3.22)

if(APPLE AND NOT DEFINED CMAKE_OSX_ARCHITECTURES)
    set(CMAKE_OSX_ARCHITECTURES "x86_64;arm64" CACHE STRING "Build Universal Binary for macOS" FORCE)
endif()

project(ABDAxionikVS VERSION 1.0.0 LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(MSVC)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
endif()

# 1. ABDShared (100% JUCE-free modules + PluginWrapper)
set(ABDSHARED_BUILD_AUTOUPDATER OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_HARDWAREDRIVERS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_BANKMANAGER OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_AUDIOCOMPARATOR OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_PLUGINWRAPPER ON CACHE BOOL "" FORCE)

add_subdirectory("${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code" "${CMAKE_BINARY_DIR}/ABDShared_build")

# 2. ABDAxionikVS Pure C++20 DSP + PluginAdapter (0% JUCE)
set(AX_ROOT "${CMAKE_CURRENT_LIST_DIR}/..")
include("${AX_ROOT}/DspSources.cmake")

add_library(abdaxionikvs_engine STATIC
    ${AXIONIK_DSP_SOURCES}
    "${AX_ROOT}/Source/ABDAxionikVSPluginAdapter.cpp"
)

target_compile_definitions(abdaxionikvs_engine PUBLIC
    AXIONIK_TARGET_MODEL=2
    ABDAXIONIKVS_DISABLE_SCOPE=1
)

target_include_directories(abdaxionikvs_engine PUBLIC
    ${AXIONIK_DSP_INCLUDE_DIRS}
    "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code"
    "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/SDKs/choc"
)

target_link_libraries(abdaxionikvs_engine PUBLIC
    ABDShared::DspCore
    ABDShared::SynthCore
    ABDShared::DspEffects
    ABDShared::PluginWrapper
)

# 3. Emit CLAP, VST3, VST2, AUv2 (macOS), and Standalone
abd_add_synth_plugin(
    TARGET ABDAxionikVS
    OUTPUT_NAME "ABDAxionikVS"
    ENGINE_LIB abdaxionikvs_engine
    WEBUI_DIST_DIR "${AX_ROOT}/WebUI/dist"
    WEBUI_SOURCE_DIR "${AX_ROOT}/WebUI"
    BUNDLE_IDENTIFIER "com.abdsynths.abdaxionikvs"
    BUNDLE_VERSION "1.0.0"
    VST3_TUID "414244534158494F0000000000000007"
    AU_MANUFACTURER_NAME "ABD Synths"
    AU_MANUFACTURER_CODE "ABDS"
    AU_SUBTYPE_CODE "AXVS"
)

if(WIN32 AND TARGET ABDAxionikVS_Standalone AND EXISTS "${AX_ROOT}/Assets/icons/abdaxionikvs.rc")
    target_sources(ABDAxionikVS_Standalone PRIVATE "${AX_ROOT}/Assets/icons/abdaxionikvs.rc")
endif()
