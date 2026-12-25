#include "TranslatorInternal.h"

namespace abd::axionik {

void translateParametersToEngine(uint32_t* engineState, const float* pFloat) {
    if (engineState == nullptr || pFloat == nullptr) return;
    const uint32_t* p = reinterpret_cast<const uint32_t*>(pFloat);
    uint32_t* e = engineState;
    if ((char)e[0x366] == '\0') return;

    TranslatorScratch s;
    translatePart1(e, p, s);
    translatePart2(e, p, s);
    translatePart3(e, p, s);
    translatePart4(e, p, s);
    translatePart5(e, p, s);
    translatePart6(e, p, s);
}

} // namespace abd::axionik
