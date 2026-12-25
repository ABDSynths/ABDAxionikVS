#include "TranslatorInternal.h"

namespace abd::axionik {
using namespace abd::axionik::detail;

void translatePart4(uint32_t* e, const uint32_t* p, TranslatorScratch& s) {
    auto& cVar13 = s.cVar13;
    auto& dVar18 = s.dVar18; auto& dVar19 = s.dVar19;
    auto& fVar1 = s.fVar1; auto& fVar11 = s.fVar11; auto& fVar12 = s.fVar12; auto& fVar17 = s.fVar17;
    auto& fVar2 = s.fVar2; auto& fVar3 = s.fVar3; auto& fVar4 = s.fVar4; auto& fVar5 = s.fVar5;
    auto& fVar6 = s.fVar6; auto& fVar7 = s.fVar7; auto& fVar8 = s.fVar8;
    auto& local_4c = s.local_4c; auto& local_54 = s.local_54;
    auto& pcVar10 = s.pcVar10;
    auto& uVar14 = s.uVar14; auto& uVar15 = s.uVar15; auto& uVar16 = s.uVar16;
    (void)cVar13; (void)dVar18; (void)dVar19; (void)fVar1; (void)fVar11; (void)fVar12; (void)fVar17;
    (void)fVar2; (void)fVar3; (void)fVar4; (void)fVar5; (void)fVar6; (void)fVar7; (void)fVar8;
    (void)local_4c; (void)local_54; (void)pcVar10; (void)uVar14; (void)uVar15; (void)uVar16;

      if ((float)k_1030e838 <= f32_bits(p[abd::axionik::SlotIdx::R2Switch])) {
        e[0x203] = 1;
      }
      else {
        e[0x203] = 0;
      }
      fVar1 = (float)k_1030e858;
      e[0x307] = f32_raw(((float)k_1030e848 * f32_bits(p[abd::axionik::SlotIdx::R2ModelSizeKeyTrack]) + (float)k_1030e840));
      e[0x308] = f32_raw((fVar1 * f32_bits(p[abd::axionik::SlotIdx::R2ModelSizeOffset]) + (float)k_1030e850));
      e[0x309] = p[abd::axionik::SlotIdx::R2ModelVelocitySwitch];
      e[0x30a] = p[abd::axionik::SlotIdx::LFOWaveForm];
      e[0x319] = p[abd::axionik::SlotIdx::R2PitchLfoDepth];
      e[0x31b] = p[abd::axionik::SlotIdx::R2AmpLfoDepth];
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::R2Volume]);
      e[0x205] = p[abd::axionik::SlotIdx::R2Volume];
      e[0x206] = f32_raw((fVar1 * fVar1));
      e[0x30c] = p[abd::axionik::SlotIdx::R2VolumeVelocityDepth];
      e[0x31c] = p[abd::axionik::SlotIdx::R2AmpKeyTrack];
      e[0x31a] = p[abd::axionik::SlotIdx::R2PitchKeyTrack];
      e[0x321] = p[abd::axionik::SlotIdx::R2FreeADSR2PitchDepth];
      e[0x321] = p[abd::axionik::SlotIdx::R2FreeADSR2PitchDepth];
      e[0x322] = p[abd::axionik::SlotIdx::R2Free4L4TPitchDepth];
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::R2ResEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[0x31d] = uVar14;
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::R2AmpEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[0x31e] = uVar14;
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::R2FreeEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[799] = uVar14;
      dVar19 = k_1030e870;
      e[0x207] = f32_raw((f32_bits(p[abd::axionik::SlotIdx::R2Octave]) - k_1030e860));
      e[0x208] = p[abd::axionik::SlotIdx::R2Semi];
      dVar18 = k_1030e868;
      dVar19 = ((double)f32_bits(e[0x207]) * k_1030e878 + dVar19 * (double)f32_bits(e[0x208])
               + (double)f32_bits(p[abd::axionik::SlotIdx::R2Cents])) * k_1030e880;
      e[0x209] = p[abd::axionik::SlotIdx::R2Cents];
      dVar19 = std::pow(dVar18,dVar19);
      e[0x364] = 0;
      e[0x363] = 0;
      e[0x204] = f32_raw((f32_bits(e[0x36b]) * f32_bits(e[0x36a]) * (float)dVar19));
      e[0x362] = 0;
      e[0x361] = 0;
      e[0x360] = 0;
      e[0x35f] = 0;
      if (f32_bits(p[abd::axionik::SlotIdx::R2L1ContourScape]) == k_1030e8a0) {
        e[0x35f] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R2L1ContourSphere]) == k_1030e8a8) {
        e[0x360] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R2L2ContourScape]) == k_1030e8b0) {
        e[0x361] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R2L2ContourSphere]) == k_1030e8b8) {
        e[0x362] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R2L3ContourScape]) == k_1030e8c0) {
        e[0x363] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R2L3ContourSphere]) == k_1030e8c8) {
        e[0x364] = 0x3f800000;
      }
      e[0x30b] = p[abd::axionik::SlotIdx::R2ParaEnvVelocityDepth];
      e[0x30d] = f32_raw((f32_bits(e[0x35f]) * f32_bits(p[abd::axionik::SlotIdx::R2L1Scape1EnvDepth])));
      e[0x30e] = f32_raw((f32_bits(e[0x35f]) * f32_bits(p[abd::axionik::SlotIdx::R2L1Scape2EnvDepth])));
      e[0x30f] = f32_raw((f32_bits(e[0x360]) * f32_bits(p[abd::axionik::SlotIdx::R2L1Sphere1EnvDepth])));
      e[0x310] = f32_raw((f32_bits(e[0x360]) * f32_bits(p[abd::axionik::SlotIdx::R2L1Sphere2EnvDepth])));
      e[0x311] = f32_raw((f32_bits(e[0x361]) * f32_bits(p[abd::axionik::SlotIdx::R2L2Scape1EnvDepth])));
      e[0x312] = f32_raw((f32_bits(e[0x361]) * f32_bits(p[abd::axionik::SlotIdx::R2L2Scape2EnvDepth])));
      e[0x313] = f32_raw((f32_bits(e[0x362]) * f32_bits(p[abd::axionik::SlotIdx::R2L2Sphere1EnvDepth])));
      e[0x314] = f32_raw((f32_bits(e[0x362]) * f32_bits(p[abd::axionik::SlotIdx::R2L2Sphere2EnvDepth])));
      e[0x315] = f32_raw((f32_bits(e[0x363]) * f32_bits(p[abd::axionik::SlotIdx::R2L3Scape1EnvDepth])));
      e[0x316] = f32_raw((f32_bits(e[0x363]) * f32_bits(p[abd::axionik::SlotIdx::R2L3Scape2EnvDepth])));
      e[0x317] = f32_raw((f32_bits(e[0x364]) * f32_bits(p[abd::axionik::SlotIdx::R2L3Sphere1EnvDepth])));
      e[0x318] = f32_raw((f32_bits(e[0x364]) * f32_bits(p[abd::axionik::SlotIdx::R2L3Sphere2EnvDepth])));
      e[0x323] = p[abd::axionik::SlotIdx::R2L1Scape1LfoDepth];
      e[0x324] = p[abd::axionik::SlotIdx::R2L1Scape2LfoDepth];
      e[0x325] = p[abd::axionik::SlotIdx::R2L1Sphere1LfoDepth];
      e[0x326] = p[abd::axionik::SlotIdx::R2L1Sphere2LfoDepth];
      e[0x327] = p[abd::axionik::SlotIdx::R2L2Scape1LfoDepth];
      e[0x328] = p[abd::axionik::SlotIdx::R2L2Scape2LfoDepth];
      e[0x329] = p[abd::axionik::SlotIdx::R2L2Sphere1LfoDepth];
      e[0x32a] = p[abd::axionik::SlotIdx::R2L2Sphere2LfoDepth];
      e[0x32b] = p[abd::axionik::SlotIdx::R2L3Scape1LfoDepth];
      e[0x32c] = p[abd::axionik::SlotIdx::R2L3Scape2LfoDepth];
      e[0x32d] = p[abd::axionik::SlotIdx::R2L3Sphere1LfoDepth];
      e[0x32e] = p[abd::axionik::SlotIdx::R2L3Sphere2LfoDepth];
      e[0x32f] = p[abd::axionik::SlotIdx::R2L1Scape1VelocityDepth];
      e[0x330] = p[abd::axionik::SlotIdx::R2L1Scape2VelocityDepth];
      e[0x331] = p[abd::axionik::SlotIdx::R2L1Sphere1VelocityDepth];
      e[0x332] = p[abd::axionik::SlotIdx::R2L1Sphere2VelocityDepth];
      e[0x333] = p[abd::axionik::SlotIdx::R2L2Scape1VelocityDepth];
      e[0x334] = p[abd::axionik::SlotIdx::R2L2Scape2VelocityDepth];
      e[0x335] = p[abd::axionik::SlotIdx::R2L2Sphere1VelocityDepth];
      e[0x336] = p[abd::axionik::SlotIdx::R2L2Sphere2VelocityDepth];
      e[0x337] = p[abd::axionik::SlotIdx::R2L3Scape1VelocityDepth];
      e[0x338] = p[abd::axionik::SlotIdx::R2L3Scape2VelocityDepth];
      e[0x339] = p[abd::axionik::SlotIdx::R2L3Sphere1VelocityDepth];
      e[0x33a] = p[abd::axionik::SlotIdx::R2L3Sphere2VelocityDepth];
      e[0x33b] = p[abd::axionik::SlotIdx::R2L1Scape1KeyTrack];
      dVar19 = k_1030e8d8;
      e[0x33c] = p[abd::axionik::SlotIdx::R2L1Scape2KeyTrack];
      e[0x33d] = p[abd::axionik::SlotIdx::R2L1Sphere1KeyTrack];
      e[0x33e] = p[abd::axionik::SlotIdx::R2L1Sphere2KeyTrack];
      e[0x33f] = p[abd::axionik::SlotIdx::R2L2Scape1KeyTrack];
      e[0x340] = p[abd::axionik::SlotIdx::R2L2Scape2KeyTrack];
      e[0x341] = p[abd::axionik::SlotIdx::R2L2Sphere1KeyTrack];
      e[0x342] = p[abd::axionik::SlotIdx::R2L2Sphere2KeyTrack];
      e[0x343] = p[abd::axionik::SlotIdx::R2L3Scape1KeyTrack];
      e[0x344] = p[abd::axionik::SlotIdx::R2L3Scape2KeyTrack];
      e[0x345] = p[abd::axionik::SlotIdx::R2L3Sphere1KeyTrack];
      e[0x346] = p[abd::axionik::SlotIdx::R2L3Sphere2KeyTrack];
      dVar18 = k_1030e900;
      dVar19 = dVar19 * (double)f32_bits(p[abd::axionik::SlotIdx::R2L1Scape1Value]) + k_1030e8d0;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e8e0 <= fVar17) {
        if ((long double)k_1030ece8 < fVar17) {
          fVar17 = (long double)k_1030ecf0;
        }
      }
      else {
        fVar17 = (long double)k_1030e8e8;
      }
      e[0x347] = f32_raw((float)(fVar17 * (long double)k_1030e8f0));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R2L1Scape2Value]) + k_1030e8f8;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e908 <= fVar17) {
        if ((long double)k_1030ecd8 < fVar17) {
          fVar17 = (long double)k_1030ece0;
        }
      }
      else {
        fVar17 = (long double)k_1030e910;
      }
      fVar1 = (float)k_1030e928;
      e[0x348] = f32_raw((float)(fVar17 * (long double)k_1030e918));
      fVar2 = (float)k_1030e920;
      e[0x34a] = f32_raw((fVar1 - f32_bits(e[0x348])));
      e[0x349] = f32_raw((fVar2 - f32_bits(e[0x347])));
      dVar18 = k_1030e960;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R2L2Scape1Value]) * (float)k_1030e938 + (float)k_1030e930);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e940 <= fVar17) {
        if ((long double)k_1030ecc8 < fVar17) {
          fVar17 = (long double)k_1030ecd0;
        }
      }
      else {
        fVar17 = (long double)k_1030e948;
      }
      e[0x34b] = f32_raw((float)(fVar17 * (long double)k_1030e950));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R2L2Scape2Value]) + k_1030e958;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e968 <= fVar17) {
        if ((long double)k_1030ecb8 < fVar17) {
          fVar17 = (long double)k_1030ecc0;
        }
      }
      else {
        fVar17 = (long double)k_1030e970;
      }
      fVar1 = (float)k_1030e988;
      e[0x34c] = f32_raw((float)(fVar17 * (long double)k_1030e978));
      fVar2 = (float)k_1030e980;
      e[0x34e] = f32_raw((fVar1 - f32_bits(e[0x34c])));
      e[0x34d] = f32_raw((fVar2 - f32_bits(e[0x34b])));
      dVar18 = k_1030e9c0;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R2L3Scape1Value]) * (float)k_1030e998 + (float)k_1030e990);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e9a0 <= fVar17) {
        if ((long double)k_1030eca8 < fVar17) {
          fVar17 = (long double)k_1030ecb0;
        }
      }
      else {
        fVar17 = (long double)k_1030e9a8;
      }
      e[0x34f] = f32_raw((float)(fVar17 * (long double)k_1030e9b0));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R2L3Scape2Value]) + k_1030e9b8;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e9c8 <= fVar17) {
        if ((long double)k_1030ec98 < fVar17) {
          fVar17 = (long double)k_1030eca0;
        }
      }
      else {
        fVar17 = (long double)k_1030e9d0;
      }
      fVar1 = (float)k_1030e9e8;
      e[0x350] = f32_raw((float)(fVar17 * (long double)k_1030e9d8));
      fVar2 = (float)k_1030e9e0;
      e[0x352] = f32_raw((fVar1 - f32_bits(e[0x350])));
      e[0x351] = f32_raw((fVar2 - f32_bits(e[0x34f])));
      dVar18 = k_1030ea20;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R2L1Sphere1Value]) * (float)k_1030e9f8 + (float)k_1030e9f0);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030ea00 <= fVar17) {
        if ((long double)k_1030ec88 < fVar17) {
          fVar17 = (long double)k_1030ec90;
        }
      }
      else {
        fVar17 = (long double)k_1030ea08;
      }
      e[0x353] = f32_raw((float)(fVar17 * (long double)k_1030ea10));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R2L1Sphere2Value]) + k_1030ea18;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030ea28 <= fVar17) {
        if ((long double)k_1030ec78 < fVar17) {
          fVar17 = (long double)k_1030ec80;
        }
      }
      else {
        fVar17 = (long double)k_1030ea30;
      }
      fVar1 = (float)k_1030ea48;
      e[0x354] = f32_raw((float)(fVar17 * (long double)k_1030ea38));
      fVar2 = (float)k_1030ea40;
      e[0x356] = f32_raw((fVar1 - f32_bits(e[0x354])));
      e[0x355] = f32_raw((fVar2 - f32_bits(e[0x353])));
      dVar18 = k_1030ea80;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R2L2Sphere1Value]) * (float)k_1030ea58 + (float)k_1030ea50);
      uVar14 = trunc_i32(dVar19);
}

} // namespace abd::axionik
