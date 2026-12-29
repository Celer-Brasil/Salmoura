/** Verifica no nucleo do app as consultas emitidas por test_navegacao.js. */
#include "../../ferramentas/s31/background.h"
#include "host.h"
#include <cassert>
#include <iostream>

int main() {
    Host host(704,528);
    auto* m = host.memory.data();
    assert(core_get(m,21,0) == 32);
    assert(!core_set(m,70,33) && !core_set(m,70 | (97<<8),0));
    assert(core_set(m,70,32) && !core_set(m,73 | (32<<8),0));
    for (int i=0;i<32;i++) assert(core_set(m,73 | (i<<8),i));
    assert(core_get(m,22,0) == 0xffffffffu);
    int op,key,value,expected,total=0;
    while (std::cin >> op >> key >> value >> expected) {
        uint32_t got = op ? core_get(m,key,value) : core_set(m,key,value);
        if (got != uint32_t(expected)) {
            std::cerr << "Divergencia em " << key << " ponto " << int16_t(value) << "," << (value>>16)
                      << " mascara " << got << " esperada " << uint32_t(expected) << "\n";
            return 1;
        }
        total += op;
    }
    assert(std::cin.eof() && total>1000);
    std::cout << "OK: " << total << " consultas de navegacao C3D e ES5\n";
}
