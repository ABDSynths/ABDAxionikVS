#include "TranslatorInternal.h"

namespace abd::axionik {
using namespace abd::axionik::detail;

void translatePart5(uint32_t* e, const uint32_t* p, TranslatorScratch& s) {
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

      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030ea60 <= fVar17) {
        if ((long double)k_1030ec68 < fVar17) {
          fVar17 = (long double)k_1030ec70;
        }
      }
      else {
        fVar17 = (long double)k_1030ea68;
      }
      e[0x357] = f32_raw((float)(fVar17 * (long double)k_1030ea70));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R2L2Sphere2Value]) + k_1030ea78;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030ea88 <= fVar17) {
        if ((long double)k_1030ec58 < fVar17) {
          fVar17 = (long double)k_1030ec60;
        }
      }
      else {
        fVar17 = (long double)k_1030ea90;
      }
      fVar1 = (float)k_1030eaa8;
      e[0x358] = f32_raw((float)(fVar17 * (long double)k_1030ea98));
      fVar2 = (float)k_1030eaa0;
      e[0x35a] = f32_raw((fVar1 - f32_bits(e[0x358])));
      e[0x359] = f32_raw((fVar2 - f32_bits(e[0x357])));
      dVar18 = k_1030eae0;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R2L3Sphere1Value]) * (float)k_1030eab8 + (float)k_1030eab0);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030eac0 <= fVar17) {
        if ((long double)k_1030ec48 < fVar17) {
          fVar17 = (long double)k_1030ec50;
        }
      }
      else {
        fVar17 = (long double)k_1030eac8;
      }
      e[0x35b] = f32_raw((float)(fVar17 * (long double)k_1030ead0));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R2L3Sphere2Value]) + k_1030ead8;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030eae8 <= fVar17) {
        if ((long double)k_1030ec38 < fVar17) {
          fVar17 = (long double)k_1030ec40;
        }
      }
      else {
        fVar17 = (long double)k_1030eaf0;
      }
      fVar1 = (float)k_1030eb08;
      e[0x35c] = f32_raw((float)(fVar17 * (long double)k_1030eaf8));
      fVar2 = (float)k_1030eb00;
      e[0x35e] = f32_raw((fVar1 - f32_bits(e[0x35c])));
      e[0x35d] = f32_raw((fVar2 - f32_bits(e[0x35b])));
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::R2AmpEnvA]);
      fVar2 = f32_bits(p[abd::axionik::SlotIdx::R2AmpEnvD]);
      fVar3 = f32_bits(p[abd::axionik::SlotIdx::R2AmpEnvS]);
      fVar4 = f32_bits(p[abd::axionik::SlotIdx::R2AmpEnvR]);
      if ((char)e[0x24a] == '\0') {
        *(undefined1 *)(e + 0x24a) = 1;
      }
      dVar19 = (double)(fVar1 * fVar1 * fVar1 * k_1030eb10);
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0x20e] = uVar14;
      fVar5 = (float)k_1030eb18;
      e[0x210] = 0x36a7c5ac;
      fVar1 = fVar2 * fVar2 * k_1030eb2c;
      e[0x211] = 4;
      dVar19 = (double)fVar1;
      e[0x212] = 1;
      e[0x213] = 0;
      e[0x20f] = f32_raw((fVar5 / (float)(int)uVar14));
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0x215] = f32_raw(((float)k_1030eb30 / (float)(int)uVar14));
      fVar1 = (fVar3 + fVar3) - fVar3 * fVar3;
      e[0x214] = uVar14;
      e[0x218] = 0;
      e[0x216] = 0x3f800000;
      e[0x219] = 0;
      fVar2 = (float)k_1030eb48;
      e[0x217] = 4;
      if (fVar1 < fVar2) {
        fVar1 = k_1030eb50;
      }
      e[0x21c] = f32_raw(fVar1);
      fVar1 = fVar4 * fVar4 * k_1030eb58;
      e[0x21f] = 0;
      e[0x21e] = 0;
      dVar19 = (double)fVar1;
      e[0x21a] = 0;
      e[0x21b] = 0;
      e[0x21d] = 2;
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 0x80) {
        uVar14 = 0x80;
      }
      fVar1 = (float)k_1030eb60;
      e[0x224] = 0;
      e[0x225] = e[0x31e];
      e[0x223] = 3;
      e[0x220] = uVar14;
      e[0x222] = 0;
      e[0x221] = f32_raw((fVar1 / (float)(int)uVar14));
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::R2ResEnvA]);
      fVar2 = f32_bits(p[abd::axionik::SlotIdx::R2ResEnvD]);
      fVar3 = f32_bits(p[abd::axionik::SlotIdx::R2ResEnvS]);
      fVar4 = f32_bits(p[abd::axionik::SlotIdx::R2ResEnvR]);
      if ((char)e[0x28b] == '\0') {
        *(undefined1 *)(e + 0x28b) = 1;
      }
      dVar19 = (double)(fVar1 * fVar1 * fVar1 * k_1030eb74);
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0x24f] = uVar14;
      fVar5 = (float)k_1030eb78;
      e[0x251] = 0x36a7c5ac;
      fVar1 = fVar2 * fVar2 * k_1030eb8c;
      e[0x252] = 4;
      dVar19 = (double)fVar1;
      e[0x253] = 1;
      e[0x254] = 0;
      e[0x250] = f32_raw((fVar5 / (float)(int)uVar14));
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0x256] = f32_raw(((float)k_1030eb90 / (float)(int)uVar14));
      fVar1 = (fVar3 + fVar3) - fVar3 * fVar3;
      e[0x255] = uVar14;
      e[0x259] = 0;
      e[599] = 0x3f800000;
      e[0x25a] = 0;
      fVar2 = (float)k_1030eba8;
      e[600] = 4;
      if (fVar1 < fVar2) {
        fVar1 = k_1030ebb0;
      }
      e[0x25d] = f32_raw(fVar1);
      fVar1 = fVar4 * fVar4 * k_1030ebb8;
      e[0x260] = 0;
      e[0x25f] = 0;
      dVar19 = (double)fVar1;
      e[0x25b] = 0;
      e[0x25c] = 0;
      e[0x25e] = 2;
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 0x80) {
        uVar14 = 0x80;
      }
      fVar1 = (float)k_1030ebc0;
      e[0x265] = 0;
      e[0x266] = e[0x31d];
      e[0x264] = 3;
      e[0x261] = uVar14;
      e[0x263] = 0;
      e[0x262] = f32_raw((fVar1 / (float)(int)uVar14));
      e[0x2c9] = p[abd::axionik::SlotIdx::R2FreeEnvDepth];
      if (e[0xf] == 0) {
        fVar1 = f32_bits(p[abd::axionik::SlotIdx::R2FreeEnvA]);
        fVar2 = f32_bits(p[abd::axionik::SlotIdx::R2FreeEnvD]);
        fVar3 = f32_bits(p[abd::axionik::SlotIdx::R2FreeEnvS]);
        fVar4 = f32_bits(p[abd::axionik::SlotIdx::R2FreeEnvR]);
        if ((char)e[0x306] == '\0') {
          *(undefined1 *)(e + 0x306) = 1;
        }
        dVar19 = (double)(fVar1 * fVar1 * fVar1 * k_1030ebd4);
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 1) {
          uVar14 = 1;
        }
        e[0x2ca] = uVar14;
        fVar5 = (float)k_1030ebd8;
        e[0x2cc] = 0x36a7c5ac;
        fVar1 = fVar2 * fVar2 * k_1030ebec;
        e[0x2cd] = 4;
        dVar19 = (double)fVar1;
        e[0x2ce] = 1;
        e[0x2cf] = 0;
        e[0x2cb] = f32_raw((fVar5 / (float)(int)uVar14));
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 1) {
          uVar14 = 1;
        }
        e[0x2d1] = f32_raw(((float)k_1030ebf0 / (float)(int)uVar14));
        fVar1 = (fVar3 + fVar3) - fVar3 * fVar3;
        e[0x2d0] = uVar14;
        e[0x2d4] = 0;
        e[0x2d2] = 0x3f800000;
        e[0x2d5] = 0;
        fVar2 = (float)k_1030ec08;
        e[0x2d3] = 4;
        if (fVar1 < fVar2) {
          fVar1 = k_1030ec10;
        }
        e[0x2d8] = f32_raw(fVar1);
        fVar1 = fVar4 * fVar4 * k_1030ec18;
        e[0x2db] = 0;
        e[0x2da] = 0;
        dVar19 = (double)fVar1;
        e[0x2d6] = 0;
        e[0x2d7] = 0;
        e[0x2d9] = 2;
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 0x80) {
          uVar14 = 0x80;
        }
        fVar1 = (float)k_1030ec20;
        e[0x2dc] = uVar14;
        e[0x2e1] = e[799];
        e[0x2de] = 0;
        e[0x2df] = 3;
        e[0x2e0] = 0;
        e[0x2dd] = f32_raw((fVar1 / (float)(int)uVar14));
      }
      pcVar10 = (char *)(uintptr_t)e[0xd94];
}

} // namespace abd::axionik
