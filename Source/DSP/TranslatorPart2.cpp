#include "TranslatorInternal.h"

namespace abd::axionik {
using namespace abd::axionik::detail;

void translatePart2(uint32_t* e, const uint32_t* p, TranslatorScratch& s) {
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

      e[0x36a] = f32_raw((float)dVar18);
      if (dVar19 <= (double)f32_bits(p[abd::axionik::SlotIdx::R1Switch])) {
        e[0xa1] = 1;
      }
      else {
        e[0xa1] = 0;
      }
      fVar1 = (float)k_1030e458;
      e[0x1a5] = f32_raw(((float)k_1030e448 * f32_bits(p[abd::axionik::SlotIdx::R1ModelSizeKeyTrack]) + (float)k_1030e440));
      e[0x1a6] = f32_raw((fVar1 * f32_bits(p[abd::axionik::SlotIdx::R1ModelSizeOffset]) + (float)k_1030e450));
      e[0x1a7] = p[abd::axionik::SlotIdx::R1ModelVelocitySwitch];
      e[0x1a8] = p[abd::axionik::SlotIdx::LFOWaveForm];
      e[0x1b7] = p[abd::axionik::SlotIdx::R1PitchLfoDepth];
      e[0x1b9] = p[abd::axionik::SlotIdx::R1AmpLfoDepth];
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::R1Volume]);
      e[0xa3] = p[abd::axionik::SlotIdx::R1Volume];
      e[0xa4] = f32_raw((fVar1 * fVar1));
      e[0x1aa] = p[abd::axionik::SlotIdx::R1VolumeVelocityDepth];
      e[0x1ba] = p[abd::axionik::SlotIdx::R1AmpKeyTrack];
      e[0x1b8] = p[abd::axionik::SlotIdx::R1PitchKeyTrack];
      e[0x1be] = p[abd::axionik::SlotIdx::R1FreeADSR1PitchDepth];
      e[0x1bf] = p[abd::axionik::SlotIdx::R1FreeADSR2PitchDepth];
      e[0x1c0] = p[abd::axionik::SlotIdx::R1Free4L4TPitchDepth];
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::R1ResEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[0x1bb] = uVar14;
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::R1AmpEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[0x1bc] = uVar14;
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::R1FreeEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[0x1bd] = uVar14;
      dVar19 = k_1030e470;
      e[0xa5] = f32_raw((f32_bits(p[abd::axionik::SlotIdx::R1Octave]) - k_1030e460));
      e[0xa6] = p[abd::axionik::SlotIdx::R1Semi];
      dVar18 = k_1030e468;
      dVar19 = ((double)f32_bits(e[0xa5]) * k_1030e478 + dVar19 * (double)f32_bits(e[0xa6]) +
               (double)f32_bits(p[abd::axionik::SlotIdx::R1Cents])) * k_1030e480;
      e[0xa7] = p[abd::axionik::SlotIdx::R1Cents];
      dVar19 = std::pow(dVar18,dVar19);
      e[0x202] = 0;
      e[0x201] = 0;
      e[0xa2] = f32_raw((f32_bits(e[0x36b]) * f32_bits(e[0x36a]) * (float)dVar19));
      e[0x200] = 0;
      e[0x1ff] = 0;
      e[0x1fe] = 0;
      e[0x1fd] = 0;
      if (f32_bits(p[abd::axionik::SlotIdx::R1L1ContourScape]) == k_1030e4a0) {
        e[0x1fd] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R1L1ContourSphere]) == k_1030e4a8) {
        e[0x1fe] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R1L2ContourScape]) == k_1030e4b0) {
        e[0x1ff] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R1L2ContourSphere]) == k_1030e4b8) {
        e[0x200] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R1L3ContourScape]) == k_1030e4c0) {
        e[0x201] = 0x3f800000;
      }
      if (f32_bits(p[abd::axionik::SlotIdx::R1L3ContourSphere]) == k_1030e4c8) {
        e[0x202] = 0x3f800000;
      }
      e[0x1a9] = p[abd::axionik::SlotIdx::R1ParaEnvVelocityDepth];
      e[0x1ab] = f32_raw((f32_bits(e[0x1fd]) * f32_bits(p[abd::axionik::SlotIdx::R1L1Scape1EnvDepth])));
      e[0x1ac] = f32_raw((f32_bits(e[0x1fd]) * f32_bits(p[abd::axionik::SlotIdx::R1L1Scape2EnvDepth])));
      e[0x1ad] = f32_raw((f32_bits(e[0x1fe]) * f32_bits(p[abd::axionik::SlotIdx::R1L1Sphere1EnvDepth])));
      e[0x1ae] = f32_raw((f32_bits(e[0x1fe]) * f32_bits(p[abd::axionik::SlotIdx::R1L1Sphere2EnvDepth])));
      e[0x1af] = f32_raw((f32_bits(e[0x1ff]) * f32_bits(p[abd::axionik::SlotIdx::R1L2Scape1EnvDepth])));
      e[0x1b0] = f32_raw((f32_bits(e[0x1ff]) * f32_bits(p[abd::axionik::SlotIdx::R1L2Scape2EnvDepth])));
      e[0x1b1] = f32_raw((f32_bits(e[0x200]) * f32_bits(p[abd::axionik::SlotIdx::R1L2Sphere1EnvDepth])));
      e[0x1b2] = f32_raw((f32_bits(e[0x200]) * f32_bits(p[abd::axionik::SlotIdx::R1L2Sphere2EnvDepth])));
      e[0x1b3] = f32_raw((f32_bits(e[0x201]) * f32_bits(p[abd::axionik::SlotIdx::R1L3Scape1EnvDepth])));
      e[0x1b4] = f32_raw((f32_bits(e[0x201]) * f32_bits(p[abd::axionik::SlotIdx::R1L3Scape2EnvDepth])));
      e[0x1b5] = f32_raw((f32_bits(e[0x202]) * f32_bits(p[abd::axionik::SlotIdx::R1L3Sphere1EnvDepth])));
      e[0x1b6] = f32_raw((f32_bits(e[0x202]) * f32_bits(p[abd::axionik::SlotIdx::R1L3Sphere2EnvDepth])));
      e[0x1c1] = p[abd::axionik::SlotIdx::R1L1Scape1LfoDepth];
      e[0x1c2] = p[abd::axionik::SlotIdx::R1L1Scape2LfoDepth];
      e[0x1c3] = p[abd::axionik::SlotIdx::R1L1Sphere1LfoDepth];
      e[0x1c4] = p[abd::axionik::SlotIdx::R1L1Sphere2LfoDepth];
      e[0x1c5] = p[abd::axionik::SlotIdx::R1L2Scape1LfoDepth];
      e[0x1c6] = p[abd::axionik::SlotIdx::R1L2Scape2LfoDepth];
      e[0x1c7] = p[abd::axionik::SlotIdx::R1L2Sphere1LfoDepth];
      e[0x1c8] = p[abd::axionik::SlotIdx::R1L2Sphere2LfoDepth];
      e[0x1c9] = p[abd::axionik::SlotIdx::R1L3Scape1LfoDepth];
      e[0x1ca] = p[abd::axionik::SlotIdx::R1L3Scape2LfoDepth];
      e[0x1cb] = p[abd::axionik::SlotIdx::R1L3Sphere1LfoDepth];
      e[0x1cc] = p[abd::axionik::SlotIdx::R1L3Sphere2LfoDepth];
      e[0x1cd] = p[abd::axionik::SlotIdx::R1L1Scape1VelocityDepth];
      e[0x1ce] = p[abd::axionik::SlotIdx::R1L1Scape2VelocityDepth];
      e[0x1cf] = p[abd::axionik::SlotIdx::R1L1Sphere1VelocityDepth];
      e[0x1d0] = p[abd::axionik::SlotIdx::R1L1Sphere2VelocityDepth];
      e[0x1d1] = p[abd::axionik::SlotIdx::R1L2Scape1VelocityDepth];
      e[0x1d2] = p[abd::axionik::SlotIdx::R1L2Scape2VelocityDepth];
      e[0x1d3] = p[abd::axionik::SlotIdx::R1L2Sphere1VelocityDepth];
      e[0x1d4] = p[abd::axionik::SlotIdx::R1L2Sphere2VelocityDepth];
      e[0x1d5] = p[abd::axionik::SlotIdx::R1L3Scape1VelocityDepth];
      e[0x1d6] = p[abd::axionik::SlotIdx::R1L3Scape2VelocityDepth];
      e[0x1d7] = p[abd::axionik::SlotIdx::R1L3Sphere1VelocityDepth];
      e[0x1d8] = p[abd::axionik::SlotIdx::R1L3Sphere2VelocityDepth];
      e[0x1d9] = p[abd::axionik::SlotIdx::R1L1Scape1KeyTrack];
      dVar19 = k_1030e4d8;
      e[0x1da] = p[abd::axionik::SlotIdx::R1L1Scape2KeyTrack];
      e[0x1db] = p[abd::axionik::SlotIdx::R1L1Sphere1KeyTrack];
      e[0x1dc] = p[abd::axionik::SlotIdx::R1L1Sphere2KeyTrack];
      e[0x1dd] = p[abd::axionik::SlotIdx::R1L2Scape1KeyTrack];
      e[0x1de] = p[abd::axionik::SlotIdx::R1L2Scape2KeyTrack];
      e[0x1df] = p[abd::axionik::SlotIdx::R1L2Sphere1KeyTrack];
      e[0x1e0] = p[abd::axionik::SlotIdx::R1L2Sphere2KeyTrack];
      e[0x1e1] = p[abd::axionik::SlotIdx::R1L3Scape1KeyTrack];
      e[0x1e2] = p[abd::axionik::SlotIdx::R1L3Scape2KeyTrack];
      e[0x1e3] = p[abd::axionik::SlotIdx::R1L3Sphere1KeyTrack];
      e[0x1e4] = p[abd::axionik::SlotIdx::R1L3Sphere2KeyTrack];
      dVar18 = k_1030e500;
      dVar19 = dVar19 * (double)f32_bits(p[abd::axionik::SlotIdx::R1L1Scape1Value]) + k_1030e4d0;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e4e0 <= fVar17) {
        if ((long double)k_1030eda8 < fVar17) {
          fVar17 = (long double)k_1030edb0;
        }
      }
      else {
        fVar17 = (long double)k_1030e4e8;
      }
      e[0x1e5] = f32_raw((float)(fVar17 * (long double)k_1030e4f0));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R1L1Scape2Value]) + k_1030e4f8;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e508 <= fVar17) {
        if ((long double)k_1030ed98 < fVar17) {
          fVar17 = (long double)k_1030eda0;
        }
      }
      else {
        fVar17 = (long double)k_1030e510;
      }
      fVar1 = (float)k_1030e528;
      e[0x1e6] = f32_raw((float)(fVar17 * (long double)k_1030e518));
      fVar2 = (float)k_1030e520;
      e[0x1e8] = f32_raw((fVar1 - f32_bits(e[0x1e6])));
      e[0x1e7] = f32_raw((fVar2 - f32_bits(e[0x1e5])));
      dVar18 = k_1030e560;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R1L2Scape1Value]) * (float)k_1030e538 + (float)k_1030e530);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e540 <= fVar17) {
        if ((long double)k_1030ed88 < fVar17) {
          fVar17 = (long double)k_1030ed90;
        }
      }
      else {
        fVar17 = (long double)k_1030e548;
      }
      e[0x1e9] = f32_raw((float)(fVar17 * (long double)k_1030e550));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R1L2Scape2Value]) + k_1030e558;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e568 <= fVar17) {
        if ((long double)k_1030ed78 < fVar17) {
          fVar17 = (long double)k_1030ed80;
        }
      }
      else {
        fVar17 = (long double)k_1030e570;
      }
      fVar1 = (float)k_1030e588;
      e[0x1ea] = f32_raw((float)(fVar17 * (long double)k_1030e578));
      fVar2 = (float)k_1030e580;
      e[0x1ec] = f32_raw((fVar1 - f32_bits(e[0x1ea])));
      e[0x1eb] = f32_raw((fVar2 - f32_bits(e[0x1e9])));
      dVar18 = k_1030e5c0;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R1L3Scape1Value]) * (float)k_1030e598 + (float)k_1030e590);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e5a0 <= fVar17) {
        if ((long double)k_1030ed68 < fVar17) {
          fVar17 = (long double)k_1030ed70;
        }
      }
      else {
        fVar17 = (long double)k_1030e5a8;
      }
      e[0x1ed] = f32_raw((float)(fVar17 * (long double)k_1030e5b0));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R1L3Scape2Value]) + k_1030e5b8;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e5c8 <= fVar17) {
        if ((long double)k_1030ed58 < fVar17) {
          fVar17 = (long double)k_1030ed60;
        }
      }
      else {
        fVar17 = (long double)k_1030e5d0;
      }
      fVar11 = (long double)k_1030e5d8;
      fVar1 = (float)k_1030e5e0;
      e[0x1f0] = f32_raw(((float)k_1030e5e8 - f32_bits(e[0x1f0])));
      e[0x1ef] = f32_raw((fVar1 - f32_bits(e[0x1ed])));
      e[0x1ee] = f32_raw((float)(fVar17 * fVar11));
      dVar18 = k_1030e620;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R1L1Sphere1Value]) * (float)k_1030e5f8 + (float)k_1030e5f0);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e600 <= fVar17) {
        if ((long double)k_1030ed48 < fVar17) {
          fVar17 = (long double)k_1030ed50;
        }
      }
      else {
        fVar17 = (long double)k_1030e608;
      }
      e[0x1f1] = f32_raw((float)(fVar17 * (long double)k_1030e610));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R1L1Sphere2Value]) + k_1030e618;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e628 <= fVar17) {
        if ((long double)k_1030ed38 < fVar17) {
          fVar17 = (long double)k_1030ed40;
        }
      }
      else {
        fVar17 = (long double)k_1030e630;
      }
      fVar1 = (float)k_1030e648;
      e[0x1f2] = f32_raw((float)(fVar17 * (long double)k_1030e638));
      fVar2 = (float)k_1030e640;
      e[500] = f32_raw((fVar1 - f32_bits(e[0x1f2])));
}

} // namespace abd::axionik
