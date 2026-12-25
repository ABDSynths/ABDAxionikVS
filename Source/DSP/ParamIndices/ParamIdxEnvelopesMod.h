#pragma once

#include <cstdint>

namespace abd::axionik::ParamIdx {

// ============================================================================
// Envelopes
// ============================================================================
inline constexpr uint32_t R1ResEnvA = 182;
inline constexpr uint32_t R1ResEnvD = 183;
inline constexpr uint32_t R1ResEnvS = 184;
inline constexpr uint32_t R1ResEnvR = 185;
inline constexpr uint32_t R1ResEnvMode = 186;

// R1: ParaEnv/Layer EnvDepth & VelocityDepth (187..199)
inline constexpr uint32_t R1ParaEnvVelocityDepth = 187;
inline constexpr uint32_t R1L1Scape1EnvDepth = 188;
inline constexpr uint32_t R1L1Scape2EnvDepth = 189;
inline constexpr uint32_t R1L1Sphere1EnvDepth = 190;
inline constexpr uint32_t R1L1Sphere2EnvDepth = 191;
inline constexpr uint32_t R1L2Scape1EnvDepth = 192;
inline constexpr uint32_t R1L2Scape2EnvDepth = 193;
inline constexpr uint32_t R1L2Sphere1EnvDepth = 194;
inline constexpr uint32_t R1L2Sphere2EnvDepth = 195;
inline constexpr uint32_t R1L3Scape1EnvDepth = 196;
inline constexpr uint32_t R1L3Scape2EnvDepth = 197;
inline constexpr uint32_t R1L3Sphere1EnvDepth = 198;
inline constexpr uint32_t R1L3Sphere2EnvDepth = 199;
inline constexpr uint32_t R1AmpEnvA = 200;
inline constexpr uint32_t R1AmpEnvD = 201;
inline constexpr uint32_t R1AmpEnvS = 202;
inline constexpr uint32_t R1AmpEnvR = 203;
inline constexpr uint32_t R1AmpEnvMode = 204;

// R1 Free Env & VelocityDepth (205..211)
inline constexpr uint32_t R1FreeEnvA = 205;
inline constexpr uint32_t R1FreeEnvD = 206;
inline constexpr uint32_t R1FreeEnvS = 207;
inline constexpr uint32_t R1FreeEnvR = 208;
inline constexpr uint32_t R1FreeEnvMode = 209;
inline constexpr uint32_t R1FreeEnvDepth = 210;
inline constexpr uint32_t FreeADSR1VelocityDepth = 211;
inline constexpr uint32_t R2ResEnvA = 212;
inline constexpr uint32_t R2ResEnvD = 213;
inline constexpr uint32_t R2ResEnvS = 214;
inline constexpr uint32_t R2ResEnvR = 215;
inline constexpr uint32_t R2ResEnvMode = 216;

// R2: ParaEnv/Layer EnvDepth & VelocityDepth (217..229)
inline constexpr uint32_t R2ParaEnvVelocityDepth = 217;
inline constexpr uint32_t R2L1Scape1EnvDepth = 218;
inline constexpr uint32_t R2L1Scape2EnvDepth = 219;
inline constexpr uint32_t R2L1Sphere1EnvDepth = 220;
inline constexpr uint32_t R2L1Sphere2EnvDepth = 221;
inline constexpr uint32_t R2L2Scape1EnvDepth = 222;
inline constexpr uint32_t R2L2Scape2EnvDepth = 223;
inline constexpr uint32_t R2L2Sphere1EnvDepth = 224;
inline constexpr uint32_t R2L2Sphere2EnvDepth = 225;
inline constexpr uint32_t R2L3Scape1EnvDepth = 226;
inline constexpr uint32_t R2L3Scape2EnvDepth = 227;
inline constexpr uint32_t R2L3Sphere1EnvDepth = 228;
inline constexpr uint32_t R2L3Sphere2EnvDepth = 229;
inline constexpr uint32_t R2AmpEnvA = 230;
inline constexpr uint32_t R2AmpEnvD = 231;
inline constexpr uint32_t R2AmpEnvS = 232;
inline constexpr uint32_t R2AmpEnvR = 233;
inline constexpr uint32_t R2AmpEnvMode = 234;

// R2 Free Env (235..241) + Free Env 4L4T / Shaper (242..255)
inline constexpr uint32_t R2FreeEnvA = 235;
inline constexpr uint32_t R2FreeEnvD = 236;
inline constexpr uint32_t R2FreeEnvS = 237;
inline constexpr uint32_t R2FreeEnvR = 238;
inline constexpr uint32_t R2FreeEnvMode = 239;
inline constexpr uint32_t R2FreeEnvDepth = 240;
inline constexpr uint32_t FreeADSR2VelocityDepth = 241;
inline constexpr uint32_t FreeEnvLevel1 = 242;
inline constexpr uint32_t FreeEnvLevel2 = 243;
inline constexpr uint32_t FreeEnvLevel3 = 244;
inline constexpr uint32_t FreeEnvLevel4 = 245;
inline constexpr uint32_t FreeEnvTime1 = 246;
inline constexpr uint32_t FreeEnvTime2 = 247;
inline constexpr uint32_t FreeEnvTime3 = 248;
inline constexpr uint32_t FreeEnvTime4 = 249;
inline constexpr uint32_t TLFreeEnvMode = 250;
inline constexpr uint32_t TLFreeEnvDepth = 251;
inline constexpr uint32_t Free4Level4TimeVelocityDepth = 252;
inline constexpr uint32_t Shaper12Status = 253;
inline constexpr uint32_t FreeEnvType = 254;
inline constexpr uint32_t ShaperResySelect = 255;

// ============================================================================
// Global LFO / Blender / Slicer
// ============================================================================
inline constexpr uint32_t LFOSwitch   = 256;
inline constexpr uint32_t LFODepth    = 257;
inline constexpr uint32_t LFORate     = 258;
inline constexpr uint32_t LFODelay    = 259;
inline constexpr uint32_t LFOWaveForm = 260;

inline constexpr uint32_t BlenderType   = 261;
inline constexpr uint32_t BlenderAmount = 262;
inline constexpr uint32_t BlenderLfoDepth = 263;

// Blender Free ADSR / 4L4T depths (264..266)
inline constexpr uint32_t BlenderFreeADSR1Depth = 264;
inline constexpr uint32_t BlenderFreeADSR2Depth = 265;
inline constexpr uint32_t BlenderFree4L4TDepth = 266;
inline constexpr uint32_t SlicerSwitchType = 267;
inline constexpr uint32_t SlicerDepth      = 268;
inline constexpr uint32_t SlicerRate       = 269;
inline constexpr uint32_t SlicerWaveForm   = 270;

} // namespace abd::axionik::ParamIdx
