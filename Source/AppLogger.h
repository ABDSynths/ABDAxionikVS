// ============================================================================
// ABDAxionikVS — AppLogger.h
// Logger a fichero local junto al ejecutable (ABDAxionikVS.log) - C++20 puro
// ============================================================================

#pragma once

#include <chrono>
#include <ctime>
#include <filesystem>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <mutex>
#include <sstream>
#include <string>
#include <string_view>

namespace abd::axionik {

class AppLogger {
public:
    static void log(std::string_view message, const char* file = __FILE__, int line = __LINE__) {
        static std::mutex logMutex;
        std::lock_guard<std::mutex> lock(logMutex);

        auto now = std::chrono::system_clock::now();
        auto now_time = std::chrono::system_clock::to_time_t(now);
        auto now_ms = std::chrono::duration_cast<std::chrono::milliseconds>(now.time_since_epoch()) % 1000;

        std::tm localTm{};
#ifdef _WIN32
        localtime_s(&localTm, &now_time);
#else
        localtime_r(&now_time, &localTm);
#endif
        std::ostringstream timeStream;
        timeStream << std::put_time(&localTm, "[%Y-%m-%d %H:%M:%S") << "."
                   << std::setfill('0') << std::setw(3) << now_ms.count() << "] ";

        // Extraer solo el nombre base del archivo para legibilidad
        std::string fileName = (file != nullptr)
            ? std::filesystem::path(file).filename().string()
            : std::string("unknown");
        if (fileName.empty() && file != nullptr) fileName = file;

        std::string fullStr = timeStream.str();
        fullStr.append(message);
        fullStr += " [" + fileName + ":" + std::to_string(line) + "]\n";

        // 1. Consola estándar
        std::cout << fullStr;
        std::cout.flush();

        // 2. Archivo de log (omitido en perfil embebido estático sin sistema de ficheros)
#if !defined(ABD_EMBEDDED_STATIC)
        try {
#if defined(JUCE_CORE_H_INCLUDED)
            juce::File exeFile = juce::File::getSpecialLocation(juce::File::currentExecutableFile);
            std::string logPath = exeFile.getParentDirectory().getChildFile("ABDAxionikVS.log").getFullPathName().toStdString();
#else
            std::string logPath = (std::filesystem::current_path() / "ABDAxionikVS.log").string();
#endif
            std::ofstream out(logPath, std::ios::app);
            if (out.is_open()) {
                out << fullStr;
                out.flush();
            } else {
                std::cerr << "[AppLogger] Could not open log file: " << logPath << "\n";
            }
        } catch (const std::exception& e) {
            std::cerr << "[AppLogger Exception] " << e.what() << "\n";
        } catch (...) {
            std::cerr << "[AppLogger Exception] Unknown error while writing log file.\n";
        }
#endif
    }

#if defined(JUCE_CORE_H_INCLUDED)
    static void log(const juce::String& message, const char* file = __FILE__, int line = __LINE__) {
        log(std::string_view(message.toRawUTF8()), file, line);
    }
#endif

    static void log(const char* message, const char* file = __FILE__, int line = __LINE__) {
        log(std::string_view(message != nullptr ? message : ""), file, line);
    }

    static void log(const std::string& message, const char* file = __FILE__, int line = __LINE__) {
        log(std::string_view(message), file, line);
    }
};

#define AX_LOG(msg) ::abd::axionik::AppLogger::log(msg, __FILE__, __LINE__)

} // namespace abd::axionik
