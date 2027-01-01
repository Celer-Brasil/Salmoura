/** Compara a previa do Inspetor com cada amostra da voz do firmware. */
#include <cassert>
#include <fstream>
#include <iostream>
#include "MusicEngine.h"

int main(int argc, char** argv) {
    assert(argc == 2);
    std::ifstream in(argv[1], std::ios::binary);
    auto read = [&in](auto& v) {
        in.read(reinterpret_cast<char*>(&v), sizeof(v));
        assert(in);
    };
    int total = 0;
    uint32_t count;
    read(count);
    assert(count > 0);
    for (uint32_t i = 0; i < count; ++i) {
        for (uint32_t expected : {16000u, 44100u}) {
            uint32_t rate, n, bytes;
            read(rate); read(n);
            assert(rate == expected);
            MusicEngine::SfxTone tones[MusicEngine::kMaxSfxTones];
            assert(n && n <= MusicEngine::kMaxSfxTones);
            for (unsigned k = 0; k < n; ++k) {
                read(tones[k].freq);
                read(tones[k].ms);
            }
            MusicEngine::SfxVoice voice;
            assert(voice.load(tones, int(n), rate) == int(n));
            read(bytes);
            for (uint32_t k = 0; k < bytes; k += 2) {
                int16_t sample;
                read(sample);
                assert(voice.active() && sample == voice.next()*48);
                ++total;
            }
            assert(!voice.active());
        }
    }
    assert(in.peek() == EOF);
    std::cout << "OK: " << total << " amostras da previa identicas a SfxVoice a 16000 e 44100 Hz\n";
}
