#include "TranslatorInternal.h"

namespace abd::axionik {
using namespace abd::axionik::detail;

void translatePart6(uint32_t* e, const uint32_t* p, TranslatorScratch& s) {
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

      if (pcVar10 != nullptr && *pcVar10 != '\0') {
        *(uint *)(pcVar10 + 4) = p[abd::axionik::SlotIdx::SlicerSwitchType];
        dVar19 = (double)f32_bits(p[abd::axionik::SlotIdx::SlicerWaveForm]);
        uVar14 = trunc_i32(dVar19);
        *(uint *)(pcVar10 + 8) = uVar14;
        *(uint *)(pcVar10 + 0xc) = p[abd::axionik::SlotIdx::SlicerDepth];
        *(uint *)(pcVar10 + 0x10) = p[abd::axionik::SlotIdx::SlicerRate];
      }
      translateSubObject((void*)(uintptr_t)e[0xd95], p);
      cVar13 = validateEngineState(e);
      if (cVar13 != '\0') {
        *(undefined1 *)((uintptr_t)e + 0xd99) = 1;
      }
}

} // namespace abd::axionik
