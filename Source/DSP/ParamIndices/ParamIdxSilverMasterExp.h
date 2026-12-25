#pragma once

#include <cstdint>

namespace abd::axionik::ParamIdx {

// ============================================================================
// Silver Rack / Filter / FX
// ============================================================================
inline constexpr uint32_t SilverSwitch   = 271;
inline constexpr uint32_t SilverParamLevel = 272;
inline constexpr uint32_t FilterType      = 273;
inline constexpr uint32_t FilterFreq      = 274;
inline constexpr uint32_t FilterReso      = 275;
inline constexpr uint32_t FilterLfoDepth  = 276;
inline constexpr uint32_t FilterKeyTrack  = 277;
inline constexpr uint32_t FilterCutoffVelocityDepth = 278;

// Silver L1 Contour / StickPlayback (279..280)
inline constexpr uint32_t SilverL1Contour = 279;
inline constexpr uint32_t SilverL1StickPlayback = 280;
inline constexpr uint32_t FreqFXSwitch = 281;
inline constexpr uint32_t CurFreqFX    = 282;

// Silver L2 Contour / StickPlayback (283..284)
inline constexpr uint32_t SilverL2Contour = 283;
inline constexpr uint32_t SilverL2StickPlayback = 284;
// FreqFX: EQ 4-Band & Compressor (285..305)
inline constexpr uint32_t EQ_Switch          = 285;
inline constexpr uint32_t EQ_LowShelfSwitch  = 286;
inline constexpr uint32_t EQ_LowShelfGain    = 287;
inline constexpr uint32_t EQ_LowShelfFreq    = 288;
inline constexpr uint32_t EQ_LowShelfSlope   = 289;
inline constexpr uint32_t EQ_Band1Switch     = 290;
inline constexpr uint32_t EQ_Band1Gain       = 291;
inline constexpr uint32_t EQ_Band1Freq       = 292;
inline constexpr uint32_t EQ_Band1Q          = 293;
inline constexpr uint32_t EQ_Band2Switch     = 294;
inline constexpr uint32_t EQ_Band2Gain       = 295;
inline constexpr uint32_t EQ_Band2Freq       = 296;
inline constexpr uint32_t EQ_Band2Q          = 297;
inline constexpr uint32_t EQ_HighShelfSwitch = 298;
inline constexpr uint32_t EQ_HighShelfGain   = 299;
inline constexpr uint32_t EQ_HighShelfFreq   = 300;
inline constexpr uint32_t EQ_HighShelfSlope  = 301;
inline constexpr uint32_t CR_Switch          = 302;
inline constexpr uint32_t CR_Threshold       = 303;
inline constexpr uint32_t CR_OutGain         = 304;
inline constexpr uint32_t CR_Responsiveness  = 305;

// FreqFX: Distortion (306..309)
inline constexpr uint32_t DS_InGain          = 306;
inline constexpr uint32_t DS_PreFilter       = 307;
inline constexpr uint32_t DS_ClipCurveType   = 308;
inline constexpr uint32_t DS_OutGain         = 309;

// FreqFX: Ring Modulator (310..317)
inline constexpr uint32_t RM_Mix             = 310;
inline constexpr uint32_t RM_Speed           = 311;
inline constexpr uint32_t RM_Depth           = 312;
inline constexpr uint32_t RM_WaveForm        = 313;
inline constexpr uint32_t RM_ModFreq         = 314;
inline constexpr uint32_t RM_XoverDelay      = 315;
inline constexpr uint32_t RM_XoverTime       = 316;
inline constexpr uint32_t RM_XoverDelayFeedback = 317;

// FreqFX: Spectral Warp (318..323)
inline constexpr uint32_t SW_Mix             = 318;
inline constexpr uint32_t SW_Frequency       = 319;
inline constexpr uint32_t SW_Tilt            = 320;
inline constexpr uint32_t SW_Damping         = 321;
inline constexpr uint32_t SW_Speed           = 322;
inline constexpr uint32_t SW_Depth           = 323;

// FreqFX: Decimator (324..326)
inline constexpr uint32_t DC_Mix             = 324;
inline constexpr uint32_t DC_SHFactor        = 325;
inline constexpr uint32_t DC_PreFilterCutoff = 326;

inline constexpr uint32_t TimeFXSwitch = 327;
inline constexpr uint32_t CurTimeFX    = 328;

// Silver L3 Contour / StickPlayback (329..330)
inline constexpr uint32_t SilverL3Contour = 329;
inline constexpr uint32_t SilverL3StickPlayback = 330;
// TimeFX: Stereo Spread (331..332)
inline constexpr uint32_t SS_ChanDelay       = 331;
inline constexpr uint32_t SS_Feedback        = 332;

// TimeFX: L/R Delay (333..335)
inline constexpr uint32_t LRD_Mix            = 333;
inline constexpr uint32_t LRD_Time           = 334;
inline constexpr uint32_t LRD_Feedback       = 335;

// TimeFX: Flanger (336..341)
inline constexpr uint32_t FL_Mix             = 336;
inline constexpr uint32_t FL_Depth           = 337;
inline constexpr uint32_t FL_Speed           = 338;
inline constexpr uint32_t FL_WaveForm        = 339;
inline constexpr uint32_t FL_Feedback        = 340;
inline constexpr uint32_t FL_StereoPhase     = 341;

// TimeFX: Phaser (342..347)
inline constexpr uint32_t PH_Mix             = 342;
inline constexpr uint32_t PH_Depth           = 343;
inline constexpr uint32_t PH_Speed           = 344;
inline constexpr uint32_t PH_WaveForm        = 345;
inline constexpr uint32_t PH_Feedback        = 346;
inline constexpr uint32_t PH_StereoPhase     = 347;

// TimeFX: Chorus (348..354)
inline constexpr uint32_t CH_Mix             = 348;
inline constexpr uint32_t CH_Depth           = 349;
inline constexpr uint32_t CH_Speed           = 350;
inline constexpr uint32_t CH_WaveForm        = 351;
inline constexpr uint32_t CH_Feedback        = 352;
inline constexpr uint32_t CH_StereoPhase     = 353;
inline constexpr uint32_t CH_PreDelay        = 354;

// Filter Env
inline constexpr uint32_t FilterEnvA = 355;
inline constexpr uint32_t FilterEnvD = 356;
inline constexpr uint32_t FilterEnvS = 357;
inline constexpr uint32_t FilterEnvR = 358;
inline constexpr uint32_t FilterEnvMode = 359;
inline constexpr uint32_t FilterEnvDepth = 360;

// FilterEnv velocity + Shaper3 + asignaciones Aftertouch/Controller/FootSwitch (361..411)
inline constexpr uint32_t FilterEnvVelocityDepth = 361;
inline constexpr uint32_t Shaper3Status = 362;
inline constexpr uint32_t AftertouchDest1 = 363;
inline constexpr uint32_t AftertouchDest2 = 364;
inline constexpr uint32_t AftertouchDest3 = 365;
inline constexpr uint32_t AftertouchDest4 = 366;
inline constexpr uint32_t AftertouchDestDepth1 = 367;
inline constexpr uint32_t AftertouchDestDepth2 = 368;
inline constexpr uint32_t AftertouchDestDepth3 = 369;
inline constexpr uint32_t AftertouchDestDepth4 = 370;
inline constexpr uint32_t Controller1UpDest1 = 371;
inline constexpr uint32_t Controller1UpDest2 = 372;
inline constexpr uint32_t Controller1UpDest3 = 373;
inline constexpr uint32_t Controller1UpDest4 = 374;
inline constexpr uint32_t Controller1UpDestDepth1 = 375;
inline constexpr uint32_t Controller1UpDestDepth2 = 376;
inline constexpr uint32_t Controller1UpDestDepth3 = 377;
inline constexpr uint32_t Controller1UpDestDepth4 = 378;
inline constexpr uint32_t Controller1DnDest1 = 379;
inline constexpr uint32_t Controller1DnDest2 = 380;
inline constexpr uint32_t Controller1DnDest3 = 381;
inline constexpr uint32_t Controller1DnDest4 = 382;
inline constexpr uint32_t Controller1DnDestDepth1 = 383;
inline constexpr uint32_t Controller1DnDestDepth2 = 384;
inline constexpr uint32_t Controller1DnDestDepth3 = 385;
inline constexpr uint32_t Controller1DnDestDepth4 = 386;
inline constexpr uint32_t Controller2Dest1 = 387;
inline constexpr uint32_t Controller2Dest2 = 388;
inline constexpr uint32_t Controller2Dest3 = 389;
inline constexpr uint32_t Controller2Dest4 = 390;
inline constexpr uint32_t Controller2DestDepth1 = 391;
inline constexpr uint32_t Controller2DestDepth2 = 392;
inline constexpr uint32_t Controller2DestDepth3 = 393;
inline constexpr uint32_t Controller2DestDepth4 = 394;
inline constexpr uint32_t Controller3Dest1 = 395;
inline constexpr uint32_t Controller3Dest2 = 396;
inline constexpr uint32_t Controller3Dest3 = 397;
inline constexpr uint32_t Controller3Dest4 = 398;
inline constexpr uint32_t Controller3DestDepth1 = 399;
inline constexpr uint32_t Controller3DestDepth2 = 400;
inline constexpr uint32_t Controller3DestDepth3 = 401;
inline constexpr uint32_t Controller3DestDepth4 = 402;
inline constexpr uint32_t Controller4Dest1 = 403;
inline constexpr uint32_t Controller4Dest2 = 404;
inline constexpr uint32_t Controller4Dest3 = 405;
inline constexpr uint32_t Controller4Dest4 = 406;
inline constexpr uint32_t Controller4DestDepth1 = 407;
inline constexpr uint32_t Controller4DestDepth2 = 408;
inline constexpr uint32_t Controller4DestDepth3 = 409;
inline constexpr uint32_t Controller4DestDepth4 = 410;
inline constexpr uint32_t FootSwitchDest = 411;
// Modulation basics
inline constexpr uint32_t PitchBendRange = 412;

// Dest/Depth de modulación MIDI, Knobs y SlicerSwitchBackup (413..429)
inline constexpr uint32_t AftertouchDest = 413;
inline constexpr uint32_t AftertouchDepth = 414;
inline constexpr uint32_t ModulationDest = 415;
inline constexpr uint32_t ModulationDepth = 416;
inline constexpr uint32_t BreathDest = 417;
inline constexpr uint32_t BreathDepth = 418;
inline constexpr uint32_t CC03Dest = 419;
inline constexpr uint32_t CC03Depth = 420;
inline constexpr uint32_t FootDest = 421;
inline constexpr uint32_t FootDepth = 422;
inline constexpr uint32_t ExpressionDest = 423;
inline constexpr uint32_t ExpressionDepth = 424;
inline constexpr uint32_t Knob1R1Select = 425;
inline constexpr uint32_t Knob2R1Select = 426;
inline constexpr uint32_t Knob3R1Select = 427;
inline constexpr uint32_t Knob4R1Select = 428;
inline constexpr uint32_t SlicerSwitchBackup = 429;
// ============================================================================
// Master FX
// ============================================================================
inline constexpr uint32_t SoundMFXSwitch       = 430;
inline constexpr uint32_t SoundMFXDelaySwitch  = 431;
inline constexpr uint32_t SoundMFXDelayMix     = 432;
inline constexpr uint32_t SoundMFXDelayLTime   = 433;
inline constexpr uint32_t SoundMFXDelayRTime   = 434;
inline constexpr uint32_t SoundMFXDelayFeedback= 435;
inline constexpr uint32_t SoundMFXDelayFdbkDamp= 436;
inline constexpr uint32_t SoundMFXReverbSwitch = 437;
inline constexpr uint32_t SoundMFXReverbMix    = 438;
inline constexpr uint32_t SoundMFXReverbRoom   = 439;
inline constexpr uint32_t SoundMFXRevDecayTime = 440;
inline constexpr uint32_t SoundMFXRevDiffusion = 441;
inline constexpr uint32_t SoundMFXRevHFDamp    = 442;
inline constexpr uint32_t SoundMFXRevDetune    = 443;
inline constexpr uint32_t SoundMFXRevSpeed     = 444;

// ============================================================================
// Expanded Mode Parameters [445..478]
// ============================================================================
// R1 Sonic Matter v2 (445..453)
inline constexpr uint32_t R1V2_Stiffness        = 445;
inline constexpr uint32_t R1V2_CombNotch        = 446;
inline constexpr uint32_t R1V2_EvenOdd          = 447;
inline constexpr uint32_t R1V2_SpectralTilt     = 448;
inline constexpr uint32_t R1V2_FormantShift     = 449;
inline constexpr uint32_t R1V2_Warp             = 450;
inline constexpr uint32_t R1V2_Purity           = 451;
inline constexpr uint32_t R1V2_ResidualScale    = 452;
inline constexpr uint32_t R1V2_TransientGain    = 453;

// R2 Sonic Matter v2 (454..462)
inline constexpr uint32_t R2V2_Stiffness        = 454;
inline constexpr uint32_t R2V2_CombNotch        = 455;
inline constexpr uint32_t R2V2_EvenOdd          = 456;
inline constexpr uint32_t R2V2_SpectralTilt     = 457;
inline constexpr uint32_t R2V2_FormantShift     = 458;
inline constexpr uint32_t R2V2_Warp             = 459;
inline constexpr uint32_t R2V2_Purity           = 460;
inline constexpr uint32_t R2V2_ResidualScale    = 461;
inline constexpr uint32_t R2V2_TransientGain    = 462;

// Expanded Multi-FX Algorithms & Macros (463..478)
inline constexpr uint32_t Exp_FreqFXAlg         = 463;
inline constexpr uint32_t Exp_TimeFXAlg         = 464;
inline constexpr uint32_t Exp_MasterDelayAlg    = 465;
inline constexpr uint32_t Exp_MasterRevAlg      = 466;
inline constexpr uint32_t Exp_FreqFXMacro1      = 467;
inline constexpr uint32_t Exp_FreqFXMacro2      = 468;
inline constexpr uint32_t Exp_FreqFXMacro3      = 469;
inline constexpr uint32_t Exp_FreqFXMacro4      = 470;
inline constexpr uint32_t Exp_TimeFXMacro1      = 471;
inline constexpr uint32_t Exp_TimeFXMacro2      = 472;
inline constexpr uint32_t Exp_TimeFXMacro3      = 473;
inline constexpr uint32_t Exp_TimeFXMacro4      = 474;
inline constexpr uint32_t Exp_MasterFXMacro1    = 475;
inline constexpr uint32_t Exp_MasterFXMacro2    = 476;
inline constexpr uint32_t Exp_MasterFXMacro3    = 477;
inline constexpr uint32_t Exp_MasterFXMacro4    = 478;

} // namespace abd::axionik::ParamIdx
