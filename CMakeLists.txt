cmake_minimum_required(VERSION 3.22)

if(APPLE AND NOT DEFINED CMAKE_OSX_ARCHITECTURES)
    set(CMAKE_OSX_ARCHITECTURES "x86_64;arm64" CACHE STRING "Build Universal Binary for macOS" FORCE)
endif()

project(ABDAxionikVS VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

set(AXIONIK_TARGET_MODEL 2 CACHE STRING "0=classic (100% legacy NeuronVS), 1=plus (4K upgraded), 2=expanded (Unified Spectral Surface v2)")
add_compile_definitions(AXIONIK_TARGET_MODEL=${AXIONIK_TARGET_MODEL})

if(MSVC)
    add_compile_options(/MP4)
endif()

# ============================================================================
# 1. Localización de JUCE y WebView2
# ============================================================================
if(WIN32)
    set(JUCE_USE_WIN_WEBVIEW2 ON CACHE BOOL "Use WebView2 on Windows" FORCE)
    if(NOT DEFINED JUCE_WEBVIEW2_PACKAGE_LOCATION)
        if(DEFINED WEBVIEW2_PACKAGE_DIR AND EXISTS "${WEBVIEW2_PACKAGE_DIR}")
            set(JUCE_WEBVIEW2_PACKAGE_LOCATION "${WEBVIEW2_PACKAGE_DIR}" CACHE PATH "WebView2 package location")
        elseif(DEFINED ENV{WEBVIEW2_PACKAGE_DIR} AND EXISTS "$ENV{WEBVIEW2_PACKAGE_DIR}")
            set(JUCE_WEBVIEW2_PACKAGE_LOCATION "$ENV{WEBVIEW2_PACKAGE_DIR}" CACHE PATH "WebView2 package location")
        elseif(DEFINED ENV{WEBVIEW2_PACKAGE_LOCATION} AND EXISTS "$ENV{WEBVIEW2_PACKAGE_LOCATION}")
            set(JUCE_WEBVIEW2_PACKAGE_LOCATION "$ENV{WEBVIEW2_PACKAGE_LOCATION}" CACHE PATH "WebView2 package location")
        elseif(DEFINED ENV{USERPROFILE} AND EXISTS "$ENV{USERPROFILE}/AppData/Local/PackageManagement/NuGet/Packages")
            set(JUCE_WEBVIEW2_PACKAGE_LOCATION "$ENV{USERPROFILE}/AppData/Local/PackageManagement/NuGet/Packages" CACHE PATH "WebView2 package location")
        endif()
    endif()
    add_compile_definitions(
        JUCE_USE_WIN_WEBVIEW2=1
        JUCE_USE_WIN_WEBVIEW2_WITH_STATIC_LINKING=1
    )
endif()

if(NOT DEFINED JUCE_PATH)
    if(DEFINED ENV{JUCE_PATH} AND EXISTS "$ENV{JUCE_PATH}/CMakeLists.txt")
        set(JUCE_PATH "$ENV{JUCE_PATH}")
    elseif(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/../ABDEep/JUCE/CMakeLists.txt")
        set(JUCE_PATH "${CMAKE_CURRENT_SOURCE_DIR}/../ABDEep/JUCE")
    elseif(EXISTS "C:/JUCE/CMakeLists.txt")
        set(JUCE_PATH "C:/JUCE")
    endif()
endif()

if(EXISTS "${JUCE_PATH}/CMakeLists.txt")
    add_subdirectory(${JUCE_PATH} juce)
else()
    message(FATAL_ERROR "JUCE no encontrado. Defina la variable de CMake JUCE_PATH, la variable de entorno JUCE_PATH o coloque JUCE en ../ABDEep/JUCE o C:/JUCE")
endif()

# ============================================================================
# 2. Ecosistema ABDShared (ABDShared/Code)
# ============================================================================
if(NOT DEFINED ABDSHARED_CODE_DIR)
    if(DEFINED ENV{ABDSHARED_CODE_DIR} AND EXISTS "$ENV{ABDSHARED_CODE_DIR}/CMakeLists.txt")
        set(ABDSHARED_CODE_DIR "$ENV{ABDSHARED_CODE_DIR}")
        message(STATUS "ABDShared: Usando variable de entorno ABDSHARED_CODE_DIR en ${ABDSHARED_CODE_DIR}")
    elseif(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/../ABDShared/Code/CMakeLists.txt")
        set(ABDSHARED_CODE_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../ABDShared/Code")
        message(STATUS "ABDShared: Usando repositorio en ${ABDSHARED_CODE_DIR}")
    elseif(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/../ABDSharedCode/CMakeLists.txt")
        set(ABDSHARED_CODE_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../ABDSharedCode")
        message(STATUS "ABDShared: Usando legacy en ${ABDSHARED_CODE_DIR}")
    endif()
endif()

# Desactivar tests internos de los módulos compartidos
set(ABDSHARED_BUILD_DSPCORE_TESTS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_SYNTHCORE_TESTS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_DSPEFFECTS_TESTS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_AUTOUPDATER OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_AUDIOCOMPARATOR OFF CACHE BOOL "" FORCE)

if(DEFINED ABDSHARED_CODE_DIR)
    add_subdirectory("${ABDSHARED_CODE_DIR}" "${CMAKE_BINARY_DIR}/ABDShared_build")
else()
    message(FATAL_ERROR "ABDShared no encontrado en ../ABDShared/Code ni ../ABDSharedCode. Verifique la estructura del workspace ABDSynths.")
endif()

# ============================================================================
# 3. Lista Única Anti-Drift de Fuentes DSP
# ============================================================================
include("${CMAKE_CURRENT_SOURCE_DIR}/DspSources.cmake")

# Librería C++20 pura del motor DSP (0 dependencias JUCE)
add_library(abdaxionikvs_core_pure STATIC ${AXIONIK_DSP_SOURCES})
axionik_dsp_configure(abdaxionikvs_core_pure PUBLIC)
target_link_libraries(abdaxionikvs_core_pure PUBLIC
    ABDShared::DspCore
    ABDShared::SynthCore
    ABDShared::DspEffects
)

set(AXIONIK_PLUGIN_SOURCES
    Source/PluginProcessor.cpp
    Source/PluginEditor.cpp
)

# ============================================================================
# 4. Target del Plugin Nativo (JUCE 9 Standalone + VST3)
# ============================================================================
juce_add_plugin(ABDAxionikVS
    COMPANY_NAME "ABDSynths"
    IS_SYNTH TRUE
    NEEDS_MIDI_INPUT TRUE
    NEEDS_MIDI_OUTPUT FALSE
    IS_MIDI_EFFECT FALSE
    EDITOR_WANTS_KEYBOARD_FOCUS FALSE
    PLUGIN_MANUFACTURER_CODE "ABDS"
    PLUGIN_CODE "AxVS"
    FORMATS Standalone VST3
    PRODUCT_NAME "ABDAxionikVS"
    NEEDS_WEBVIEW2 TRUE
)

target_sources(ABDAxionikVS PRIVATE ${AXIONIK_PLUGIN_SOURCES})
target_include_directories(ABDAxionikVS PUBLIC
    Source
    Source/DSP
    Source/Generated
    "${ABDSHARED_CODE_DIR}"
)
target_compile_definitions(ABDAxionikVS PUBLIC
    JUCE_WEB_BROWSER=1
    JUCE_USE_WIN_WEBVIEW2=1
    JUCE_USE_WIN_WEBVIEW2_WITH_STATIC_LINKING=1
    JUCE_VST3_CAN_REPLACE_VST2=0
)
target_link_libraries(ABDAxionikVS PUBLIC
    abdaxionikvs_core_pure
    juce::juce_audio_utils
    juce::juce_audio_processors
    juce::juce_gui_extra
    ABDShared::WebView2Bridge
)

# Configurar Standalone
if(TARGET ABDAxionikVS_Standalone)
    target_compile_definitions(ABDAxionikVS_Standalone PRIVATE
        JUCE_WEB_BROWSER=1
        JUCE_USE_WIN_WEBVIEW2=1
        JUCE_USE_WIN_WEBVIEW2_WITH_STATIC_LINKING=1
        JUCE_VST3_CAN_REPLACE_VST2=0
    )
endif()

# Configurar VST3
if(TARGET ABDAxionikVS_VST3)
    target_compile_definitions(ABDAxionikVS_VST3 PRIVATE
        JUCE_WEB_BROWSER=1
        JUCE_USE_WIN_WEBVIEW2=1
        JUCE_USE_WIN_WEBVIEW2_WITH_STATIC_LINKING=1
        JUCE_VST3_CAN_REPLACE_VST2=0
    )
endif()

# ============================================================================
# 5. Bancada Ligera WebPilot Host (E2E & Selftest)
# ============================================================================
juce_add_gui_app(ABDAxionikVS_WebPilot
    PRODUCT_NAME "ABDAxionikVS WebPilot Host"
    VERSION "1.0.0"
    NEEDS_WEBVIEW2 TRUE
)

target_sources(ABDAxionikVS_WebPilot PRIVATE
    Source/WebPilotHost.cpp
    Source/PluginProcessor.cpp
    Source/PluginEditor.cpp
)

target_include_directories(ABDAxionikVS_WebPilot PRIVATE "${ABDSHARED_CODE_DIR}")

target_compile_definitions(ABDAxionikVS_WebPilot PRIVATE
    JUCE_WEB_BROWSER=1
    JUCE_USE_WIN_WEBVIEW2=1
    JUCE_USE_WIN_WEBVIEW2_WITH_STATIC_LINKING=1
)

target_link_libraries(ABDAxionikVS_WebPilot PRIVATE
    abdaxionikvs_core_pure
    juce::juce_audio_utils
    juce::juce_audio_processors
    juce::juce_gui_extra
    ABDShared::WebView2Bridge
)

# ============================================================================
# 5b. WebUI embebida en BinaryData (T7.2b / S11.6)
# ----------------------------------------------------------------------------
# Release no lee WebUI/dist del disco: index.html, assets/ y las dos copias de
# wasm/ (4,2 MB) viajan en el binario y el provider los sirve desde el catálogo.
# WebUI/src, WebUI/public y WebUI/tests quedan fuera: solo se usan en Debug.
# ============================================================================
set(AXIONIK_EMBEDDED_WEBUI 0)
if(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/WebUI/dist/index.html")
    file(GLOB_RECURSE AXIONIK_WEBUI_ASSETS LIST_DIRECTORIES FALSE "WebUI/dist/*")
    list(LENGTH AXIONIK_WEBUI_ASSETS AXIONIK_WEBUI_ASSET_COUNT)
    if(AXIONIK_WEBUI_ASSET_COUNT GREATER 0)
        juce_add_binary_data(ABDAxionikVS_WebUI
            HEADER_NAME "AxionikWebUIAssets.h"
            NAMESPACE "AxionikWebUIAssets"
            SOURCES ${AXIONIK_WEBUI_ASSETS}
        )

        # juceaide escribe solo el basename en originalFilenames[], asi que
        # `wasm/x.wasm` y `src/wasm/x.wasm` son indistinguibles y ganaba el primero
        # del catalogo. Se genera la tabla de rutas relativas a WebUI/dist en el
        # MISMO orden que AXIONIK_WEBUI_ASSETS.
        set(AXIONIK_WEBUI_PATHS_DIR "${CMAKE_CURRENT_BINARY_DIR}/axionik_webui_paths")
        file(MAKE_DIRECTORY "${AXIONIK_WEBUI_PATHS_DIR}")
        set(AXIONIK_WEBUI_PATHS_H "// Generado por CMake: rutas relativas a WebUI/dist en el mismo orden\n// que AxionikWebUIAssets::namedResourceList y originalFilenames.\n#pragma once\n\nnamespace AxionikWebUIAssetPaths\n{\n    inline const char* const paths[] =\n    {\n")
        foreach(AXIONIK_WEBUI_ASSET IN LISTS AXIONIK_WEBUI_ASSETS)
            file(RELATIVE_PATH AXIONIK_WEBUI_ASSET_REL
                 "${CMAKE_CURRENT_SOURCE_DIR}/WebUI/dist" "${AXIONIK_WEBUI_ASSET}")
            file(TO_CMAKE_PATH "${AXIONIK_WEBUI_ASSET_REL}" AXIONIK_WEBUI_ASSET_REL)
            string(APPEND AXIONIK_WEBUI_PATHS_H "        \"${AXIONIK_WEBUI_ASSET_REL}\",\n")
        endforeach()
        string(APPEND AXIONIK_WEBUI_PATHS_H "    };\n}\n")
        file(WRITE "${AXIONIK_WEBUI_PATHS_DIR}/AxionikWebUIAssetPaths.h" "${AXIONIK_WEBUI_PATHS_H}")
        target_include_directories(ABDAxionikVS_WebUI INTERFACE "${AXIONIK_WEBUI_PATHS_DIR}")
        set(AXIONIK_EMBEDDED_WEBUI 1)
        message(STATUS "Axionik WebUI: ${AXIONIK_WEBUI_ASSET_COUNT} ficheros de WebUI/dist embebidos")
    endif()
else()
    message(WARNING
        "WebUI/dist/index.html no existe: la UI no se embebe y Release solo "
        "podria servirla del payload. Genera el bundle antes de configurar.")
endif()

foreach(AXIONIK_WEBUI_TARGET IN ITEMS ABDAxionikVS ABDAxionikVS_WebPilot)
    if(TARGET ${AXIONIK_WEBUI_TARGET})
        target_compile_definitions(${AXIONIK_WEBUI_TARGET} PRIVATE
            AXIONIK_EMBEDDED_WEBUI=${AXIONIK_EMBEDDED_WEBUI}
        )
        if(TARGET ABDAxionikVS_WebUI)
            target_link_libraries(${AXIONIK_WEBUI_TARGET} PRIVATE ABDAxionikVS_WebUI)
        endif()
    endif()
endforeach()

# ============================================================================
# 6. Arnés de Verificación Offline contra Vectores Áureos (Sin GUI / CLI Puro)
# ============================================================================
add_executable(GoldenParityTest
    Tests/GoldenParityTest.cpp
)

target_include_directories(GoldenParityTest PRIVATE Tests)

if(MSVC)
    target_link_options(GoldenParityTest PRIVATE "/STACK:8388608")
endif()

target_link_libraries(GoldenParityTest PRIVATE
    abdaxionikvs_core_pure
)

# ============================================================================
# 7. Pruebas Unitarias del Motor DSP (DspEngineFacadeTests)
# ============================================================================
add_executable(DspEngineFacadeTests
    Tests/DspEngineFacadeTests.cpp
)

target_include_directories(DspEngineFacadeTests PRIVATE Tests)

if(MSVC)
    target_link_options(DspEngineFacadeTests PRIVATE "/STACK:8388608")
endif()

target_link_libraries(DspEngineFacadeTests PRIVATE
    abdaxionikvs_core_pure
)

# ============================================================================
# 7a. Pruebas Puras C++20 del Núcleo Desacoplado (0 JUCE: Full & Embedded)
# ============================================================================
add_executable(ABDAxionikVS_CorePureSmokeTest
    Tests/TestSynthEngineCorePure.cpp
)

target_link_libraries(ABDAxionikVS_CorePureSmokeTest PRIVATE
    abdaxionikvs_core_pure
)

if(MSVC)
    target_link_options(ABDAxionikVS_CorePureSmokeTest PRIVATE "/STACK:8388608")
endif()

add_executable(ABDAxionikVS_CoreEmbeddedTest
    Tests/TestSynthEngineCorePure.cpp
    ${AXIONIK_DSP_SOURCES}
)

axionik_dsp_configure(ABDAxionikVS_CoreEmbeddedTest)
target_compile_definitions(ABDAxionikVS_CoreEmbeddedTest PRIVATE
    ABD_EMBEDDED_FLOAT32=1
    ABD_EMBEDDED_STATIC=1
    ABDAXIONIKVS_FX_PROFILE=0
    NEURON_MAX_SYNTH_VOICES=4
    AXIONIK_MAX_EXPANDED_VOICES=1
    AXIONIK_MAX_EXPANDED_PARTIALS=64
    ABDAXIONIKVS_DISABLE_SCOPE=1
)

target_link_libraries(ABDAxionikVS_CoreEmbeddedTest PRIVATE
    ABDShared::DspCore
    ABDShared::SynthCore
    ABDShared::DspEffects
)

if(MSVC)
    target_link_options(ABDAxionikVS_CoreEmbeddedTest PRIVATE "/STACK:8388608")
endif()

# ============================================================================
# 7b. Gestos de automatización del procesador (consola, sin host ni GUI)
#
# Cuenta los begin/end que el procesador entrega a los listeners de parámetro
# (el mismo canal que usa el wrapper VST3 para avisar al host), así que verifica
# el contrato sin abrir un DAW.
# ============================================================================
juce_add_console_app(ParameterGestureTests
    PRODUCT_NAME "ParameterGestureTests"
    NEEDS_WEBVIEW2 TRUE
)

target_sources(ParameterGestureTests PRIVATE
    tests/ParameterGestureTests.cpp
    Source/PluginProcessor.cpp
    # createEditor() instancia el editor: se enlaza para no dejar el símbolo suelto.
    Source/PluginEditor.cpp
)

# El procesador construye tablas grandes; sin esto el arranque revienta la pila
# (0xC00000FD), igual que en DspEngineFacadeTests y GoldenParityTest.
if(MSVC)
    target_link_options(ParameterGestureTests PRIVATE "/STACK:8388608")
endif()

target_include_directories(ParameterGestureTests PRIVATE
    tests
    Source
    Source/DSP
    Source/Generated
    "${ABDSHARED_CODE_DIR}"
)

target_compile_definitions(ParameterGestureTests PRIVATE
    JUCE_WEB_BROWSER=1
    JUCE_USE_WIN_WEBVIEW2=1
    JUCE_USE_WIN_WEBVIEW2_WITH_STATIC_LINKING=1
)

target_link_libraries(ParameterGestureTests PRIVATE
    abdaxionikvs_core_pure
    juce::juce_audio_utils
    juce::juce_audio_processors
    juce::juce_gui_extra
    ABDShared::WebView2Bridge
)

# ============================================================================
# 8. Suite CTest (DspEngineFacadeTests + GoldenParityTest + CorePure/Embedded)
# ============================================================================
enable_testing()

add_test(
    NAME DspEngineFacadeTests
    COMMAND $<TARGET_FILE:DspEngineFacadeTests>
    WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
)

add_test(
    NAME GoldenParityTest_Zones
    COMMAND $<TARGET_FILE:GoldenParityTest> --zones
    WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
)

add_test(
    NAME GoldenParityTest_Matrix
    COMMAND $<TARGET_FILE:GoldenParityTest> --matrix
    WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
)

add_test(
    NAME ParameterGestureTests
    COMMAND $<TARGET_FILE:ParameterGestureTests>
    WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
)

add_test(
    NAME ABDAxionikVS_CorePureSmokeTest
    COMMAND $<TARGET_FILE:ABDAxionikVS_CorePureSmokeTest>
    WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
)

add_test(
    NAME ABDAxionikVS_CoreEmbeddedTest
    COMMAND $<TARGET_FILE:ABDAxionikVS_CoreEmbeddedTest>
    WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
)
