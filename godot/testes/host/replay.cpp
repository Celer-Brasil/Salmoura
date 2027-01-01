/** Reproduz no PC as chamadas gravadas por campanha.js, com o mesmo nucleo.
 *  Tambem prova que o redesenho parcial equivale ao completo. */
#include "../../ferramentas/s31/background.h"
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
    int minified = 0, reflected = 0, mapped = 0, water = 0, fallback = 0, wet = 0;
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
            int ms, w, t, scale; in >> ms >> w >> t >> scale;
            if (w != h->w || t != h->h) { h->w = w; h->h = t; for (auto& b : h->buffer) b.assign(size_t(w) * t, 0x1234); h->frame = 0; }
            auto draw = [&](uint16_t* pixels, int dt, bool keep) {
                CelerVideo v{sizeof(CelerVideo), 0, nullptr, nullptr, 0, 0};
                CelerScreen target{pixels, w, w, t, scale, CELER_SCREEN_SWAP | CELER_SCREEN_VIDEO |
                    (keep ? CELER_SCREEN_RETAINED : 2), nullptr, &v};
                return core_frame(h->memory.data(), dt, &target);
            };
            if (!draw(h->buffer[h->frame & 1].data(), ms, h->frame > 1)) return 4;
            ++h->frame;
            ++frames;
            const int tris = int(core_get(h->memory.data(), 0, 0));
            tiles += core_get(h->memory.data(), 1, 0);
            if (tris > most) most = tris;
            dropped += int(core_get(h->memory.data(), 2, 0));
            const auto stat = [&](int i) { return int(core_get(h->memory.data(), i, 0)); };
            mapped += stat(10); fallback += stat(11); water += stat(12);
            if (w == 704 && stat(12)) ++wet;
            if (stat(14) || (w != 384 && stat(13))) return 6;
            reflected += stat(13); minified += stat(20);
            // Comparar também a extinção dos halos nos dois buffers.
            const auto& scene = c3d::state(h->memory.data());
            static int check_after = 0;
            if (scene.haloCount) check_after = 3;
            bool sample = check_after>0 && (scene.haloCount==0 || frames%31==0);
            if (check_after) --check_after;
            if (frames % 97 == 0 || w == 384 || sample) {
                // Mesmo estado, tela limpa: precisa sair identico.
                auto partial = h->buffer[(h->frame - 1) & 1];
                auto full = std::vector<uint16_t>(size_t(w) * t, 0x4321);
                auto saved = h->memory;
                if (!draw(full.data(), 0, false)) return 4;
                h->memory = saved;
                ++checked;
                if (full != partial) { ++bad; if (bad == 1) printf("quadro %d difere do redesenho completo\n", frames); }
            }
        }
    }
    printf("C3D: %d com textura, %d sem textura por limite, %d com shader, %d quadros alagados\n",
           mapped, fallback, water, wet);
    printf("Maquete: %d triangulos refletidos, %d com mipmaps\n",reflected,minified);
    if (!mapped || fallback || !water || !wet || !reflected || !minified) return 5;
    printf("%s: %d quadros, %d comparados, %d diferentes, max %d triangulos, %d descartes, media de %.0f blocos de %d\n", bad || dropped || wrong > asked / 1000 ? "FALHOU" : "OK", frames, checked, bad, most, dropped, tiles / frames, 704/c3d::kTile * (528/c3d::kStrip));
    printf("colisao: %d consultas, %d divergentes da referencia (fronteira de arredondamento)\n", asked, wrong);
    return bad || dropped || wrong > asked / 1000;
}
