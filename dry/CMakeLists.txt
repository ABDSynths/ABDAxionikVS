cmake_minimum_required(VERSION 3.22)
project(ABDAxionikVS VERSION 1.0.0 LANGUAGES C CXX)

if(MSVC)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
endif()

if(DEFINED ENV{ABDSHARED_CODE_DIR} AND NOT DEFINED ABDSHARED_CODE_DIR)
    set(ABDSHARED_CODE_DIR "$ENV{ABDSHARED_CODE_DIR}")
endif()
if(NOT DEFINED ABDSHARED_CODE_DIR)
    set(ABDSHARED_CODE_DIR "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code")
endif()
set(ABDSHARED_CODE_DIR "${ABDSHARED_CODE_DIR}" CACHE PATH "Path to ABDShared Code directory")

include("${ABDSHARED_CODE_DIR}/PluginWrapper/PluginWrapper.cmake")
abd_init_dry_project()
add_subdirectory("${ABDSHARED_CODE_DIR}" "${CMAKE_BINARY_DIR}/ABDShared_build")
include("${ABDSHARED_CODE_DIR}/PluginWrapper/SynthFactory.cmake")

set(AX_ROOT "${CMAKE_CURRENT_LIST_DIR}/..")
include("${AX_ROOT}/DspSources.cmake")

add_library(abdaxionikvs_engine STATIC
    ${AXIONIK_DSP_SOURCES}
    "${AX_ROOT}/Source/ABDAxionikVSPluginAdapter.cpp"
    "${AX_ROOT}/Source/ABDAxionikVSPluginBridge.cpp"
)
target_compile_definitions(abdaxionikvs_engine PUBLIC AXIONIK_TARGET_MODEL=2 ABDAXIONIKVS_DISABLE_SCOPE=1)
target_include_directories(abdaxionikvs_engine PUBLIC
    ${AXIONIK_DSP_INCLUDE_DIRS}
    "${ABDSHARED_CODE_DIR}"
    "${ABDSHARED_CODE_DIR}/../SDKs/choc"
)
target_link_libraries(abdaxionikvs_engine PUBLIC ABDShared::DspCore ABDShared::SynthCore ABDShared::DspEffects ABDShared::PluginWrapper)

abd_declare_synth_plugin_from_manifest(
    TARGET ABDAxionikVS
    ROOT_DIR "${AX_ROOT}"
    ENGINE_LIB abdaxionikvs_engine
    VERSION "1.0.0"
)

enable_testing()
abd_add_synth_tier1_gate(
    TARGET ABDAxionikVS_Tier1Gate
    PLUGIN_TARGET ABDAxionikVS
    ENGINE_LIB abdaxionikvs_engine
    GOLDEN_FILE "${AX_ROOT}/Tests/fixtures/golden_audio.json"
)
