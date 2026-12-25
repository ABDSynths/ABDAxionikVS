#include "TranslatorInternal.h"

namespace abd::axionik {
using namespace abd::axionik::detail;

void translatePart1(uint32_t* e, const uint32_t* p, TranslatorScratch& s) {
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

      e[0x10] = *p;
      e[0x11] = p[abd::axionik::SlotIdx::SoundPanKeyTrack];
      e[9] = p[abd::axionik::SlotIdx::FreeADSR1VelocityDepth];
      e[10] = p[abd::axionik::SlotIdx::FreeADSR2VelocityDepth];
      e[0xb] = p[abd::axionik::SlotIdx::Free4Level4TimeVelocityDepth];
      e[0xc] = p[abd::axionik::SlotIdx::TLFreeEnvDepth];
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::TLFreeEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[0xd] = uVar14;
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::FilterEnvMode]);
      uVar14 = trunc_i32(dVar19);
      e[0xe] = uVar14;
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::FreeEnvType]);
      uVar14 = trunc_i32(dVar19);
      e[0xf] = uVar14;
      e[2] = p[abd::axionik::SlotIdx::PitchBendRange];
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::BlenderType]);
      uVar14 = trunc_i32(dVar19);
      *e = uVar14;
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::BlenderAmount]);
      fVar2 = (float)k_1030e2c0;
      e[3] = p[abd::axionik::SlotIdx::BlenderAmount];
      if (fVar1 < fVar2) {
        e[3] = 0x322bcc77;
        fVar1 = f32_bits(e[3]);
      }
      e[4] = f32_raw(((float)k_1030e2d0 - fVar1));
      e[6] = p[abd::axionik::SlotIdx::BlenderFreeADSR1Depth];
      e[7] = p[abd::axionik::SlotIdx::BlenderFreeADSR2Depth];
      e[8] = p[abd::axionik::SlotIdx::BlenderFree4L4TDepth];
      e[5] = p[abd::axionik::SlotIdx::BlenderLfoDepth];
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::SilverSwitch]);
      uVar14 = trunc_i32(dVar19);
      e[1] = uVar14;
      fVar1 = k_1030e2d8;
      if (f32_bits(p[abd::axionik::SlotIdx::SilverL1Contour]) == k_1030e2dc) {
        fVar1 = k_1030e2e0;
      }
      e[0x13] = p[abd::axionik::SlotIdx::FilterKeyTrack];
      e[0x9e] = f32_raw((fVar1 * f32_bits(p[abd::axionik::SlotIdx::FilterEnvDepth])));
      e[0x9c] = p[abd::axionik::SlotIdx::FilterCutoffVelocityDepth];
      e[0x9d] = p[abd::axionik::SlotIdx::FilterLfoDepth];
      e[0x12] = p[abd::axionik::SlotIdx::FilterEnvVelocityDepth];
      e[0x9a] = p[abd::axionik::SlotIdx::FilterFreq];
      e[0x9b] = p[abd::axionik::SlotIdx::FilterReso];
      if (e[0xf] == 1) {
        fVar1 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvLevel3]);
        fVar2 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvTime1]);
        fVar3 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvLevel1]);
        fVar4 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvTime2]);
        fVar5 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvLevel2]);
        fVar6 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvTime3]);
        fVar7 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvTime4]);
        fVar8 = f32_bits(p[abd::axionik::SlotIdx::FreeEnvLevel4]);
        if ((char)e[0x91] == '\0') {
          *(undefined1 *)(e + 0x91) = 1;
        }
        dVar19 = (double)(fVar2 * fVar2 * k_1030e2e4);
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 1) {
          uVar14 = 1;
        }
        fVar12 = (float)k_1030e2e8;
        e[0x55] = uVar14;
        fVar2 = (float)k_1030e2f8;
        dVar19 = (double)(fVar4 * fVar4 * k_1030e300);
        e[0x56] = f32_raw((fVar12 / (float)(int)uVar14));
        e[0x58] = 4;
        e[0x59] = 0;
        e[0x5a] = 0;
        e[0x57] = f32_raw((fVar3 + fVar2));
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 1) {
          uVar14 = 1;
        }
        fVar12 = (float)k_1030e308;
        e[0x5b] = uVar14;
        fVar4 = (float)k_1030e318;
        dVar19 = (double)(fVar6 * fVar6 * k_1030e320);
        e[0x5c] = f32_raw((fVar12 / (float)(int)uVar14));
        e[0x5d] = f32_raw((fVar5 + fVar4));
        e[0x5e] = 4;
        e[0x5f] = 0;
        e[0x60] = 0;
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 1) {
          uVar14 = 1;
        }
        fVar5 = (float)k_1030e328;
        fVar4 = (float)k_1030e340;
        e[99] = f32_raw(((float)k_1030e338 + fVar1));
        e[0x61] = uVar14;
        e[0x65] = 0;
        e[0x62] = f32_raw((fVar5 / (float)(int)uVar14));
        e[100] = 4;
        e[0x66] = 0;
        if ((fVar8 < fVar4) && (k_1030e348 < (double)fVar8)) {
          fVar8 = k_1030e350;
        }
        fVar1 = fVar7 * fVar7 * k_1030e358;
        e[0x69] = f32_raw(fVar8);
        e[0x6c] = 0;
        e[0x6b] = 0;
        e[0x67] = 0;
        e[0x68] = 0;
        e[0x6a] = 2;
        dVar19 = (double)fVar1;
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 0x80) {
          uVar14 = 0x80;
        }
        e[0x6f] = f32_raw((fVar3 + fVar2));
        fVar1 = (float)k_1030e360;
        e[0x6d] = uVar14;
        e[0x72] = e[0xd];
        e[0x70] = 3;
        e[0x71] = 0;
        e[0x6e] = f32_raw((fVar1 / (float)(int)uVar14));
      }
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::FilterEnvA]);
      fVar2 = f32_bits(p[abd::axionik::SlotIdx::FilterEnvD]);
      fVar3 = f32_bits(p[abd::axionik::SlotIdx::FilterEnvS]);
      fVar4 = f32_bits(p[abd::axionik::SlotIdx::FilterEnvR]);
      if ((char)e[0x54] == '\0') {
        *(undefined1 *)(e + 0x54) = 1;
      }
      dVar19 = (double)(fVar1 * fVar1 * fVar1 * k_1030e370);
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0x18] = uVar14;
      fVar5 = (float)k_1030e378;
      e[0x1a] = 0x36a7c5ac;
      fVar1 = fVar2 * fVar2 * k_1030e38c;
      e[0x1b] = 4;
      dVar19 = (double)fVar1;
      e[0x1c] = 1;
      e[0x1d] = 0;
      e[0x19] = f32_raw((fVar5 / (float)(int)uVar14));
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0x1f] = f32_raw(((float)k_1030e390 / (float)(int)uVar14));
      fVar1 = (fVar3 + fVar3) - fVar3 * fVar3;
      e[0x1e] = uVar14;
      e[0x22] = 0;
      e[0x20] = 0x3f800000;
      e[0x23] = 0;
      fVar2 = (float)k_1030e3a8;
      e[0x21] = 4;
      if (fVar1 < fVar2) {
        fVar1 = k_1030e3b0;
      }
      e[0x26] = f32_raw(fVar1);
      fVar1 = fVar4 * fVar4 * k_1030e3b8;
      e[0x29] = 0;
      e[0x28] = 0;
      dVar19 = (double)fVar1;
      e[0x24] = 0;
      e[0x25] = 0;
      e[0x27] = 2;
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 0x80) {
        uVar14 = 0x80;
      }
      fVar1 = (float)k_1030e3c0;
      e[0x2e] = 0;
      e[0x2f] = e[0xe];
      e[0x2d] = 3;
      e[0x2a] = uVar14;
      e[0x2c] = 0;
      e[0x2b] = f32_raw((fVar1 / (float)(int)uVar14));
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::FilterType]);
      uVar14 = trunc_i32(dVar19);
      if (e[0x9f] != uVar14) {
        e[0xa0] = 1;
        dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::FilterType]);
        uVar14 = trunc_i32(dVar19);
        e[0x9f] = uVar14;
      }
      if ((float)k_1030e3d8 <= f32_bits(e[0x9a])) {
        if ((float)k_1030edc8 < f32_bits(e[0x9a])) {
          e[0x9a] = 0x3f800000;
        }
      }
      else {
        e[0x9a] = 0;
      }
      if ((float)k_1030e3e8 <= f32_bits(e[0x9b])) {
        if ((float)k_1030edb8 < f32_bits(e[0x9b])) {
          e[0x9b] = 0x3f800000;
        }
      }
      else {
        e[0x9b] = 0;
      }
      uVar14 = p[abd::axionik::SlotIdx::LFORate];
      uVar15 = p[abd::axionik::SlotIdx::LFODepth];
      dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::LFOWaveForm]);
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::LFOSwitch]);
      fVar2 = f32_bits(p[abd::axionik::SlotIdx::LFODelay]);
      if ((char)e[0x99] == '\0') {
        *(undefined1 *)(e + 0x99) = 1;
      }
      local_54 = 0x3f800000;
      if (fVar2 < k_1030e3f8) {
        local_54 = 0xbf800000;
      }
      dVar18 = (double)(fVar2 * fVar2 * k_1030e400);
      local_4c = trunc_i32(dVar18);
      if ((int)local_4c < 1) {
        local_4c = 1;
      }
      dVar18 = (double)fVar1;
      uVar16 = trunc_i32(dVar18);
      e[0x92] = uVar16;
      e[0x93] = local_4c;
      fVar1 = (float)k_1030e408;
      e[0x96] = uVar14;
      e[0x97] = local_54;
      e[0x95] = uVar15;
      e[0x94] = f32_raw((fVar1 / (float)(int)local_4c));
      uVar14 = trunc_i32(dVar19);
      e[0x98] = uVar14;
      dVar18 = std::pow(k_1030e418,
                   (k_1030e420 * (double)f32_bits(e[0x369]) - k_1030e428) * k_1030e430 *
                   (double)f32_bits(e[2]));
      dVar19 = k_1030e438;
}

} // namespace abd::axionik
