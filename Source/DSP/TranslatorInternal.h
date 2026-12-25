#pragma once

#include <cmath>
#include <cstdint>
#include "Translator.h"
#include "AxionikParamIndices.h"
#include "TranslatorConstantsA.h"
#include "TranslatorConstantsB.h"

namespace abd::axionik {
using uint = uint32_t;
using undefined1 = uint8_t;
using undefined4 = uint32_t;
using byte = uint8_t;

struct TranslatorScratch {
    char cVar13 = 0;
    double dVar18 = 0.0, dVar19 = 0.0;
    double fVar1 = 0.0, fVar11 = 0.0, fVar12 = 0.0, fVar17 = 0.0;
    double fVar2 = 0.0, fVar3 = 0.0, fVar4 = 0.0, fVar5 = 0.0, fVar6 = 0.0, fVar7 = 0.0, fVar8 = 0.0;
    uint32_t local_4c = 0, local_54 = 0;
    char* pcVar10 = nullptr;
    uint32_t uVar14 = 0, uVar15 = 0, uVar16 = 0;
};

void translatePart1(uint32_t* e, const uint32_t* p, TranslatorScratch& s);
void translatePart2(uint32_t* e, const uint32_t* p, TranslatorScratch& s);
void translatePart3(uint32_t* e, const uint32_t* p, TranslatorScratch& s);
void translatePart4(uint32_t* e, const uint32_t* p, TranslatorScratch& s);
void translatePart5(uint32_t* e, const uint32_t* p, TranslatorScratch& s);
void translatePart6(uint32_t* e, const uint32_t* p, TranslatorScratch& s);
} // namespace abd::axionik
