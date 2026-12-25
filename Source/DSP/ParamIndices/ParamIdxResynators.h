#pragma once

#include <cstdint>

namespace abd::axionik::ParamIdx {

// ============================================================================
// Sound Header
// ============================================================================
inline constexpr uint32_t SoundVersionMajor = 0;
inline constexpr uint32_t SoundVersionMinor = 1;
inline constexpr uint32_t SoundVersionBuild  = 2;
inline constexpr uint32_t SoundPan          = 3;
inline constexpr uint32_t SoundPanKeyTrack  = 4;
inline constexpr uint32_t SoundNumVoices    = 5;

// Sound Name (6..21)
inline constexpr uint32_t SoundNameC00 = 6;
inline constexpr uint32_t SoundNameC01 = 7;
inline constexpr uint32_t SoundNameC02 = 8;
inline constexpr uint32_t SoundNameC03 = 9;
inline constexpr uint32_t SoundNameC04 = 10;
inline constexpr uint32_t SoundNameC05 = 11;
inline constexpr uint32_t SoundNameC06 = 12;
inline constexpr uint32_t SoundNameC07 = 13;
inline constexpr uint32_t SoundNameC08 = 14;
inline constexpr uint32_t SoundNameC09 = 15;
inline constexpr uint32_t SoundNameC10 = 16;
inline constexpr uint32_t SoundNameC11 = 17;
inline constexpr uint32_t SoundNameC12 = 18;
inline constexpr uint32_t SoundNameC13 = 19;
inline constexpr uint32_t SoundNameC14 = 20;
inline constexpr uint32_t SoundNameC15 = 21;

// ============================================================================
// Resynator 1 (R1)
// ============================================================================
inline constexpr uint32_t R1ModellIndex        = 22;
inline constexpr uint32_t R1Switch             = 23;
inline constexpr uint32_t R1Type               = 24;
inline constexpr uint32_t R1ParamLevel         = 25;
inline constexpr uint32_t R1SelectStickPar     = 26;
inline constexpr uint32_t R1Volume             = 27;
inline constexpr uint32_t R1AmpLfoDepth        = 28;
inline constexpr uint32_t R1AmpKeyTrack        = 29;
inline constexpr uint32_t R1VolumeVelocityDepth= 30;
inline constexpr uint32_t R1ModelSizeKeyTrack  = 31;
inline constexpr uint32_t R1ModelSizeOffset    = 32;
inline constexpr uint32_t R1Octave             = 33;
inline constexpr uint32_t R1Semi               = 34;
inline constexpr uint32_t R1Cents              = 35;
inline constexpr uint32_t R1PitchLfoDepth      = 36;
inline constexpr uint32_t R1PitchKeyTrack      = 37;
inline constexpr uint32_t R1FreeADSR1PitchDepth= 38;
inline constexpr uint32_t R1FreeADSR2PitchDepth= 39;
inline constexpr uint32_t R1Free4L4TPitchDepth = 40;
inline constexpr uint32_t R1ModelVelocitySwitch= 41;

// R1 Layer 1
inline constexpr uint32_t R1L1Sphere1Value      = 42;
inline constexpr uint32_t R1L1Sphere2Value      = 43;
inline constexpr uint32_t R1L1ContourSphere     = 44;
inline constexpr uint32_t R1L1Sphere1KeyTrack   = 45;
inline constexpr uint32_t R1L1Sphere2KeyTrack   = 46;
inline constexpr uint32_t R1L1Sphere1LfoDepth   = 47;
inline constexpr uint32_t R1L1Sphere2LfoDepth   = 48;
inline constexpr uint32_t R1L1Sphere1VelocityDepth= 49;
inline constexpr uint32_t R1L1Sphere2VelocityDepth= 50;
inline constexpr uint32_t R1L1SphereStickPlayback= 51;
inline constexpr uint32_t R1L1Scape1Value       = 52;
inline constexpr uint32_t R1L1Scape2Value       = 53;
inline constexpr uint32_t R1L1ContourScape      = 54;
inline constexpr uint32_t R1L1Scape1KeyTrack    = 55;
inline constexpr uint32_t R1L1Scape2KeyTrack    = 56;
inline constexpr uint32_t R1L1Scape1LfoDepth    = 57;
inline constexpr uint32_t R1L1Scape2LfoDepth    = 58;
inline constexpr uint32_t R1L1Scape1VelocityDepth= 59;
inline constexpr uint32_t R1L1Scape2VelocityDepth= 60;
inline constexpr uint32_t R1L1ScapeStickPlayback= 61;

// R1 Layer 2
inline constexpr uint32_t R1L2Sphere1Value      = 62;
inline constexpr uint32_t R1L2Sphere2Value      = 63;
inline constexpr uint32_t R1L2ContourSphere     = 64;
inline constexpr uint32_t R1L2Sphere1KeyTrack   = 65;
inline constexpr uint32_t R1L2Sphere2KeyTrack   = 66;
inline constexpr uint32_t R1L2Sphere1LfoDepth   = 67;
inline constexpr uint32_t R1L2Sphere2LfoDepth   = 68;
inline constexpr uint32_t R1L2Sphere1VelocityDepth= 69;
inline constexpr uint32_t R1L2Sphere2VelocityDepth= 70;
inline constexpr uint32_t R1L2SphereStickPlayback= 71;
inline constexpr uint32_t R1L2Scape1Value       = 72;
inline constexpr uint32_t R1L2Scape2Value       = 73;
inline constexpr uint32_t R1L2ContourScape      = 74;
inline constexpr uint32_t R1L2Scape1KeyTrack    = 75;
inline constexpr uint32_t R1L2Scape2KeyTrack    = 76;
inline constexpr uint32_t R1L2Scape1LfoDepth    = 77;
inline constexpr uint32_t R1L2Scape2LfoDepth    = 78;
inline constexpr uint32_t R1L2Scape1VelocityDepth= 79;
inline constexpr uint32_t R1L2Scape2VelocityDepth= 80;
inline constexpr uint32_t R1L2ScapeStickPlayback= 81;

// R1 Layer 3
inline constexpr uint32_t R1L3Sphere1Value      = 82;
inline constexpr uint32_t R1L3Sphere2Value      = 83;
inline constexpr uint32_t R1L3ContourSphere     = 84;
inline constexpr uint32_t R1L3Sphere1KeyTrack   = 85;
inline constexpr uint32_t R1L3Sphere2KeyTrack   = 86;
inline constexpr uint32_t R1L3Sphere1LfoDepth   = 87;
inline constexpr uint32_t R1L3Sphere2LfoDepth   = 88;
inline constexpr uint32_t R1L3Sphere1VelocityDepth= 89;
inline constexpr uint32_t R1L3Sphere2VelocityDepth= 90;
inline constexpr uint32_t R1L3SphereStickPlayback= 91;
inline constexpr uint32_t R1L3Scape1Value       = 92;
inline constexpr uint32_t R1L3Scape2Value       = 93;
inline constexpr uint32_t R1L3ContourScape      = 94;
inline constexpr uint32_t R1L3Scape1KeyTrack    = 95;
inline constexpr uint32_t R1L3Scape2KeyTrack    = 96;
inline constexpr uint32_t R1L3Scape1LfoDepth    = 97;
inline constexpr uint32_t R1L3Scape2LfoDepth    = 98;
inline constexpr uint32_t R1L3Scape1VelocityDepth= 99;
inline constexpr uint32_t R1L3Scape2VelocityDepth= 100;
inline constexpr uint32_t R1L3ScapeStickPlayback= 101;

// ============================================================================
// Resynator 2 (R2)
// ============================================================================
inline constexpr uint32_t R2ModellIndex        = 102;
inline constexpr uint32_t R2Switch             = 103;
inline constexpr uint32_t R2Type               = 104;
inline constexpr uint32_t R2ParamLevel         = 105;
inline constexpr uint32_t R2SelectStickPar     = 106;
inline constexpr uint32_t R2Volume             = 107;
inline constexpr uint32_t R2AmpLfoDepth        = 108;
inline constexpr uint32_t R2AmpKeyTrack        = 109;
inline constexpr uint32_t R2VolumeVelocityDepth= 110;
inline constexpr uint32_t R2ModelSizeKeyTrack  = 111;
inline constexpr uint32_t R2ModelSizeOffset    = 112;
inline constexpr uint32_t R2Octave             = 113;
inline constexpr uint32_t R2Semi               = 114;
inline constexpr uint32_t R2Cents              = 115;
inline constexpr uint32_t R2PitchLfoDepth      = 116;
inline constexpr uint32_t R2PitchKeyTrack      = 117;
inline constexpr uint32_t R2FreeADSR1PitchDepth= 118;
inline constexpr uint32_t R2FreeADSR2PitchDepth= 119;
inline constexpr uint32_t R2Free4L4TPitchDepth = 120;
inline constexpr uint32_t R2ModelVelocitySwitch= 121;

// R2 Layer 1
inline constexpr uint32_t R2L1Sphere1Value      = 122;
inline constexpr uint32_t R2L1Sphere2Value      = 123;
inline constexpr uint32_t R2L1ContourSphere     = 124;
inline constexpr uint32_t R2L1Sphere1KeyTrack   = 125;
inline constexpr uint32_t R2L1Sphere2KeyTrack   = 126;
inline constexpr uint32_t R2L1Sphere1LfoDepth   = 127;
inline constexpr uint32_t R2L1Sphere2LfoDepth   = 128;
inline constexpr uint32_t R2L1Sphere1VelocityDepth= 129;
inline constexpr uint32_t R2L1Sphere2VelocityDepth= 130;
inline constexpr uint32_t R2L1SphereStickPlayback= 131;
inline constexpr uint32_t R2L1Scape1Value       = 132;
inline constexpr uint32_t R2L1Scape2Value       = 133;
inline constexpr uint32_t R2L1ContourScape      = 134;
inline constexpr uint32_t R2L1Scape1KeyTrack    = 135;
inline constexpr uint32_t R2L1Scape2KeyTrack    = 136;
inline constexpr uint32_t R2L1Scape1LfoDepth    = 137;
inline constexpr uint32_t R2L1Scape2LfoDepth    = 138;
inline constexpr uint32_t R2L1Scape1VelocityDepth= 139;
inline constexpr uint32_t R2L1Scape2VelocityDepth= 140;
inline constexpr uint32_t R2L1ScapeStickPlayback= 141;

// R2 Layer 2
inline constexpr uint32_t R2L2Sphere1Value      = 142;
inline constexpr uint32_t R2L2Sphere2Value      = 143;
inline constexpr uint32_t R2L2ContourSphere     = 144;
inline constexpr uint32_t R2L2Sphere1KeyTrack   = 145;
inline constexpr uint32_t R2L2Sphere2KeyTrack   = 146;
inline constexpr uint32_t R2L2Sphere1LfoDepth   = 147;
inline constexpr uint32_t R2L2Sphere2LfoDepth   = 148;
inline constexpr uint32_t R2L2Sphere1VelocityDepth= 149;
inline constexpr uint32_t R2L2Sphere2VelocityDepth= 150;
inline constexpr uint32_t R2L2SphereStickPlayback= 151;
inline constexpr uint32_t R2L2Scape1Value       = 152;
inline constexpr uint32_t R2L2Scape2Value       = 153;
inline constexpr uint32_t R2L2ContourScape      = 154;
inline constexpr uint32_t R2L2Scape1KeyTrack    = 155;
inline constexpr uint32_t R2L2Scape2KeyTrack    = 156;
inline constexpr uint32_t R2L2Scape1LfoDepth    = 157;
inline constexpr uint32_t R2L2Scape2LfoDepth    = 158;
inline constexpr uint32_t R2L2Scape1VelocityDepth= 159;
inline constexpr uint32_t R2L2Scape2VelocityDepth= 160;
inline constexpr uint32_t R2L2ScapeStickPlayback= 161;

// R2 Layer 3
inline constexpr uint32_t R2L3Sphere1Value      = 162;
inline constexpr uint32_t R2L3Sphere2Value      = 163;
inline constexpr uint32_t R2L3ContourSphere     = 164;
inline constexpr uint32_t R2L3Sphere1KeyTrack   = 165;
inline constexpr uint32_t R2L3Sphere2KeyTrack   = 166;
inline constexpr uint32_t R2L3Sphere1LfoDepth   = 167;
inline constexpr uint32_t R2L3Sphere2LfoDepth   = 168;
inline constexpr uint32_t R2L3Sphere1VelocityDepth= 169;
inline constexpr uint32_t R2L3Sphere2VelocityDepth= 170;
inline constexpr uint32_t R2L3SphereStickPlayback= 171;
inline constexpr uint32_t R2L3Scape1Value       = 172;
inline constexpr uint32_t R2L3Scape2Value       = 173;
inline constexpr uint32_t R2L3ContourScape      = 174;
inline constexpr uint32_t R2L3Scape1KeyTrack    = 175;
inline constexpr uint32_t R2L3Scape2KeyTrack    = 176;
inline constexpr uint32_t R2L3Scape1LfoDepth    = 177;
inline constexpr uint32_t R2L3Scape2LfoDepth    = 178;
inline constexpr uint32_t R2L3Scape1VelocityDepth= 179;
inline constexpr uint32_t R2L3Scape2VelocityDepth= 180;
inline constexpr uint32_t R2L3ScapeStickPlayback= 181;

} // namespace abd::axionik::ParamIdx
