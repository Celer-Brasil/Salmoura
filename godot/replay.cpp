/** Reproduz no PC as chamadas gravadas por test.js, com o mesmo nucleo.
 *  Tambem prova que o redesenho parcial equivale ao completo. */
#include "background.h"
#include "host.h"
#include <fstream>
#include <iostream>
int main(int argc, char** argv) {
    if (argc == 1) { printf("%u\n", c3d::kArena); return 0; }
    const std::string pack = argv[1], out = argv[3];
    auto h = std::make_unique<Host>(704, 528);
    std::ifstream in(argv[2]);
    char kind;
    int frames = 0, checked = 0, most = 0, dropped = 0, bad = 0, asked = 0, wrong = 0;
    double tiles = 0;
    std::string name;
    while (in >> kind) {
        if (kind == 'F') { uint32_t at; in >> at >> name; if (!h->file(pack + "/" + name, at)) return 2; }
        else if (kind == 'S') { int k, v; in >> k >> v; if (!core_set(h->memory.data(), k, v)) { printf("recusou %d (%d) = %d\n", k & 255, k >> 8, v); return 3; } }
        else if (kind == 'Q') {
            int fn, a, b; int64_t want; in >> fn >> a >> b >> want;
            ++asked;
            if (fn == 4) { wrong += int64_t(core_sight(h->memory.data(), a, b)) != want; continue; }
            const uint32_t got = core_slide(h->memory.data(), a, b);
            wrong += abs(int16_t(got) - int16_t(want)) > 2 || abs(int16_t(got >> 16) - int16_t(want >> 16)) > 2;
        }
        else if (kind == 'P') { in >> name; if (frames) h->save((out + "/" + name + ".ppm").c_str()); }
        else if (kind == 'D') {
            int ms, w, t; in >> ms >> w >> t;
            if (w != h->w || t != h->h) { h->w = w; h->h = t; for (auto& b : h->buffer) b.assign(size_t(w) * t, 0x1234); h->frame = 0; }
            if (!h->draw(ms)) return 4;
            ++frames;
            const int tris = int(core_get(h->memory.data(), 0, 0));
            tiles += core_get(h->memory.data(), 1, 0);
            if (tris > most) most = tris;
            dropped += int(core_get(h->memory.data(), 2, 0));
            if (frames % 97 == 0 && w == 704) {
                // Mesmo estado, tela limpa: precisa sair identico.
                auto partial = h->buffer[(h->frame - 1) & 1];
                auto full = std::vector<uint16_t>(size_t(w) * t, 0x4321);
                auto saved = h->memory;
                CelerVideo v{sizeof(CelerVideo), 0, nullptr, nullptr, 0, 0};
                CelerScreen s{full.data(), w, w, t, 0, CELER_SCREEN_SWAP | CELER_SCREEN_VIDEO | 2, nullptr, &v};
                core_frame(h->memory.data(), 0, &s);
                h->memory = saved;
                ++checked;
                if (full != partial) { ++bad; if (bad == 1) printf("quadro %d difere do redesenho completo\n", frames); }
            }
        }
    }
    printf("%s: %d quadros, %d comparados, %d diferentes, max %d triangulos, %d descartes, media de %.0f blocos de 2904\n", bad || dropped || wrong > asked / 1000 ? "FALHOU" : "OK", frames, checked, bad, most, dropped, tiles / frames);
    printf("colisao: %d consultas, %d divergentes da referencia (fronteira de arredondamento)\n", asked, wrong);
    return bad || dropped || wrong > asked / 1000;
}
