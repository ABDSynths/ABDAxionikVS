#include "TranslatorInternal.h"

namespace abd::axionik {
using namespace abd::axionik::detail;

void translatePart3(uint32_t* e, const uint32_t* p, TranslatorScratch& s) {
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

      e[499] = f32_raw((fVar2 - f32_bits(e[0x1f1])));
      dVar18 = k_1030e680;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R1L2Sphere1Value]) * (float)k_1030e658 + (float)k_1030e650);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e660 <= fVar17) {
        if ((long double)k_1030ed28 < fVar17) {
          fVar17 = (long double)k_1030ed30;
        }
      }
      else {
        fVar17 = (long double)k_1030e668;
      }
      e[0x1f5] = f32_raw((float)(fVar17 * (long double)k_1030e670));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R1L2Sphere2Value]) + k_1030e678;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e688 <= fVar17) {
        if ((long double)k_1030ed18 < fVar17) {
          fVar17 = (long double)k_1030ed20;
        }
      }
      else {
        fVar17 = (long double)k_1030e690;
      }
      fVar1 = (float)k_1030e6a8;
      e[0x1f6] = f32_raw((float)(fVar17 * (long double)k_1030e698));
      fVar2 = (float)k_1030e6a0;
      e[0x1f8] = f32_raw((fVar1 - f32_bits(e[0x1f6])));
      e[0x1f7] = f32_raw((fVar2 - f32_bits(e[0x1f5])));
      dVar18 = k_1030e6e0;
      dVar19 = (double)(f32_bits(p[abd::axionik::SlotIdx::R1L3Sphere1Value]) * (float)k_1030e6b8 + (float)k_1030e6b0);
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e6c0 <= fVar17) {
        if ((long double)k_1030ed08 < fVar17) {
          fVar17 = (long double)k_1030ed10;
        }
      }
      else {
        fVar17 = (long double)k_1030e6c8;
      }
      e[0x1f9] = f32_raw((float)(fVar17 * (long double)k_1030e6d0));
      dVar19 = dVar18 * (double)f32_bits(p[abd::axionik::SlotIdx::R1L3Sphere2Value]) + k_1030e6d8;
      uVar14 = trunc_i32(dVar19);
      fVar17 = (long double)(int)uVar14;
      if ((long double)k_1030e6e8 <= fVar17) {
        if ((long double)k_1030ecf8 < fVar17) {
          fVar17 = (long double)k_1030ed00;
        }
      }
      else {
        fVar17 = (long double)k_1030e6f0;
      }
      fVar1 = (float)k_1030e708;
      e[0x1fa] = f32_raw((float)(fVar17 * (long double)k_1030e6f8));
      fVar2 = (float)k_1030e700;
      e[0x1fc] = f32_raw((fVar1 - f32_bits(e[0x1fa])));
      e[0x1fb] = f32_raw((fVar2 - f32_bits(e[0x1f9])));
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::R1AmpEnvA]);
      fVar2 = f32_bits(p[abd::axionik::SlotIdx::R1AmpEnvD]);
      fVar3 = f32_bits(p[abd::axionik::SlotIdx::R1AmpEnvS]);
      fVar4 = f32_bits(p[abd::axionik::SlotIdx::R1AmpEnvR]);
      if ((char)e[0xe8] == '\0') {
        *(undefined1 *)(e + 0xe8) = 1;
      }
      dVar19 = (double)(fVar1 * fVar1 * fVar1 * k_1030e710);
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0xac] = uVar14;
      fVar5 = (float)k_1030e718;
      e[0xae] = 0x36a7c5ac;
      fVar1 = fVar2 * fVar2 * k_1030e72c;
      e[0xaf] = 4;
      dVar19 = (double)fVar1;
      e[0xb0] = 1;
      e[0xb1] = 0;
      e[0xad] = f32_raw((fVar5 / (float)(int)uVar14));
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0xb3] = f32_raw(((float)k_1030e730 / (float)(int)uVar14));
      fVar1 = (fVar3 + fVar3) - fVar3 * fVar3;
      e[0xb2] = uVar14;
      e[0xb6] = 0;
      e[0xb4] = 0x3f800000;
      e[0xb7] = 0;
      fVar2 = (float)k_1030e748;
      e[0xb5] = 4;
      if (fVar1 < fVar2) {
        fVar1 = k_1030e750;
      }
      e[0xba] = f32_raw(fVar1);
      fVar1 = fVar4 * fVar4 * k_1030e758;
      e[0xbd] = 0;
      e[0xbc] = 0;
      dVar19 = (double)fVar1;
      e[0xb8] = 0;
      e[0xb9] = 0;
      e[0xbb] = 2;
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 0x80) {
        uVar14 = 0x80;
      }
      fVar1 = (float)k_1030e760;
      e[0xc2] = 0;
      e[0xc3] = e[0x1bc];
      e[0xc1] = 3;
      e[0xbe] = uVar14;
      e[0xc0] = 0;
      e[0xbf] = f32_raw((fVar1 / (float)(int)uVar14));
      fVar1 = f32_bits(p[abd::axionik::SlotIdx::R1ResEnvA]);
      fVar2 = f32_bits(p[abd::axionik::SlotIdx::R1ResEnvD]);
      fVar3 = f32_bits(p[abd::axionik::SlotIdx::R1ResEnvS]);
      fVar4 = f32_bits(p[abd::axionik::SlotIdx::R1ResEnvR]);
      if ((char)e[0x129] == '\0') {
        *(undefined1 *)(e + 0x129) = 1;
      }
      dVar19 = (double)(fVar1 * fVar1 * fVar1 * k_1030e774);
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0xed] = uVar14;
      fVar5 = (float)k_1030e778;
      e[0xef] = 0x36a7c5ac;
      fVar1 = fVar2 * fVar2 * k_1030e78c;
      e[0xf0] = 4;
      dVar19 = (double)fVar1;
      e[0xf1] = 1;
      e[0xf2] = 0;
      e[0xee] = f32_raw((fVar5 / (float)(int)uVar14));
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 1) {
        uVar14 = 1;
      }
      e[0xf4] = f32_raw(((float)k_1030e790 / (float)(int)uVar14));
      fVar1 = (fVar3 + fVar3) - fVar3 * fVar3;
      e[0xf3] = uVar14;
      e[0xf7] = 0;
      e[0xf5] = 0x3f800000;
      e[0xf8] = 0;
      fVar2 = (float)k_1030e7a8;
      e[0xf6] = 4;
      if (fVar1 < fVar2) {
        fVar1 = k_1030e7b0;
      }
      e[0xfb] = f32_raw(fVar1);
      fVar1 = fVar4 * fVar4 * k_1030e7b8;
      e[0xfe] = 0;
      e[0xfd] = 0;
      dVar19 = (double)fVar1;
      e[0xf9] = 0;
      e[0xfa] = 0;
      e[0xfc] = 2;
      uVar14 = trunc_i32(dVar19);
      if ((int)uVar14 < 0x80) {
        uVar14 = 0x80;
      }
      fVar1 = (float)k_1030e7c0;
      e[0x103] = 0;
      e[0x104] = e[0x1bb];
      e[0x102] = 3;
      e[0xff] = uVar14;
      e[0x101] = 0;
      e[0x100] = f32_raw((fVar1 / (float)(int)uVar14));
      e[0x167] = p[abd::axionik::SlotIdx::R1FreeEnvDepth];
      if (e[0xf] == 0) {
        fVar1 = f32_bits(p[abd::axionik::SlotIdx::R1FreeEnvA]);
        fVar2 = f32_bits(p[abd::axionik::SlotIdx::R1FreeEnvD]);
        fVar3 = f32_bits(p[abd::axionik::SlotIdx::R1FreeEnvS]);
        fVar4 = f32_bits(p[abd::axionik::SlotIdx::R1FreeEnvR]);
        if ((char)e[0x1a4] == '\0') {
          *(undefined1 *)(e + 0x1a4) = 1;
        }
        dVar19 = (double)(fVar1 * fVar1 * fVar1 * k_1030e7d4);
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 1) {
          uVar14 = 1;
        }
        e[0x168] = uVar14;
        fVar5 = (float)k_1030e7d8;
        e[0x16a] = 0x36a7c5ac;
        fVar1 = fVar2 * fVar2 * k_1030e7ec;
        e[0x16b] = 4;
        dVar19 = (double)fVar1;
        e[0x16c] = 1;
        e[0x16d] = 0;
        e[0x169] = f32_raw((fVar5 / (float)(int)uVar14));
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 1) {
          uVar14 = 1;
        }
        e[0x16f] = f32_raw(((float)k_1030e7f0 / (float)(int)uVar14));
        fVar1 = (fVar3 + fVar3) - fVar3 * fVar3;
        e[0x16e] = uVar14;
        e[0x172] = 0;
        e[0x170] = 0x3f800000;
        e[0x173] = 0;
        fVar2 = (float)k_1030e808;
        e[0x171] = 4;
        if (fVar1 < fVar2) {
          fVar1 = k_1030e810;
        }
        e[0x176] = f32_raw(fVar1);
        fVar1 = fVar4 * fVar4 * k_1030e818;
        e[0x179] = 0;
        e[0x178] = 0;
        dVar19 = (double)fVar1;
        e[0x174] = 0;
        e[0x175] = 0;
        e[0x177] = 2;
        uVar14 = trunc_i32(dVar19);
        if ((int)uVar14 < 0x80) {
          uVar14 = 0x80;
        }
        fVar1 = (float)k_1030e820;
        e[0x17a] = uVar14;
        e[0x17f] = e[0x1bd];
        e[0x17c] = 0;
        e[0x17d] = 3;
        e[0x17e] = 0;
        e[0x17b] = f32_raw((fVar1 / (float)(int)uVar14));
      }
}

} // namespace abd::axionik
