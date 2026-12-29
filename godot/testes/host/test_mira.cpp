/** Confere tambem a interpolacao entre quadros depois de quantizar os angulos. */
#include "host.h"
#include <cassert>
#include <cmath>
#include <iostream>

int main(int argc, char** argv) {
    assert(argc == 2);
    Host host(704, 528);
    assert(host.file(argv[1], c3d::kArena) && host.set(1, c3d::kArena));
    auto& s = c3d::state(host.memory.data());
    auto& ator = s.object[0];
    ator.scale = 1;
    ator.parent = -1;
    ator.mode = c3d::AsPacked;
    int direita, esquerda, ombro, ms, total = 0, clipes = 0;
    std::cin >> ator.mesh >> direita >> esquerda >> ombro;
    std::string nome;
    while (std::cin >> nome >> ator.clip >> ms) {
        float recuo = 0;
        for (int i = 0; i <= ms; ++i) {
            ator.time = i * 0.001f;
            c3d::pose(s, 0);
            const auto& arma = s.joint[0][direita];
            const auto& livre = s.joint[0][esquerda].o;
            // Na C3D a altura e Z. O cano segue -Z local da mao, rumo a +X.
            assert(livre.z < s.joint[0][ombro].o.z - 0.36f && livre.y > 0.18f);
            assert(arma.o.x > 0.45f && std::abs(arma.z.y) < 0.01f);
            assert(-arma.z.x > (nome == "atira" ? 0.78f : 0.99f));
            recuo = std::max(recuo, -arma.z.z);
            ++total;
        }
        if (nome == "atira") assert(recuo > 0.25f);
        ++clipes;
    }
    assert(clipes == 6);
    std::cout << "OK: " << total << " amostras da mira de uma mao em models.bin no nucleo C3D\n";
}
