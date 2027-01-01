/** Distância entre o esqueleto do Godot e o mesmo ciclo no núcleo nativo. */
#include "host.h"
#include <cassert>
#include <cmath>
#include <fstream>
#include <iostream>
#include <string>

int main(int argc, char **argv) {
    assert(argc == 3);
    Host host(704, 528);
    assert(host.file(argv[1], c3d::kArena) && host.set(1, c3d::kArena));
    auto& s = c3d::state(host.memory.data());
    auto& actor = s.object[0];
    actor.scale = 1;
    actor.parent = -1;
    actor.mode = c3d::AsPacked;
    std::ifstream trace(argv[2]);
    std::cin >> actor.mesh;
    std::string name, reference;
    int samples, clips = 0;
    while (trace >> name >> samples) {
        assert(std::cin >> reference >> actor.clip);
        assert(reference == name && samples > 0);
        float peak = 0, sum = 0;
        int count = 0;
        for (int i=0; i<=samples; ++i) {
            const int ms = (i*1000+60)/120;
            actor.time = ms*0.001f;
            c3d::pose(s, 0);
            for (int b=0; b<16; ++b) {
                const auto& j = s.joint[0][b];
                for (float offset : {0.f, -0.2f}) {
                    float x, y, z;
                    int t, id;
                    assert(trace >> t >> id >> x >> y >> z);
                    assert(t==ms && id==b);
                    const float dx=j.o.x+offset*j.z.x-x, dy=j.o.y+offset*j.z.y-y, dz=j.o.z+offset*j.z.z-z;
                    const float mm=1000*std::sqrt(dx*dx+dy*dy+dz*dz);
                    assert(std::isfinite(mm));
                    peak=std::max(peak,mm);
                    sum+=mm;
                    ++count;
                }
            }
        }
        // A esquiva e a corrida cruzam angulos maiores entre amostras.
        const float limit = name=="esquiva" ? 8.f : name=="corre" ? 5.f : 3.f;
        assert(peak < limit && sum/count < 1.f);
        std::cout << "OK: C3D " << name << ", " << count << " pontos, erro medio " << sum/count << " mm, maximo " << peak << " mm" << std::endl;
        ++clips;
    }
    assert(clips == 10);
}
