/** Compara a troca parcial do panorama com uma pintura completa. */
#include <cstdio>
#include <cassert>
#include <algorithm>
#include <vector>
#include "farol.cpp"
int main(int argc,char** argv) {
    using namespace ilheu;
    constexpr int stride=W+16;
    std::vector<uint32_t> memory(1664*256);
    std::vector<uint16_t> frames[2], ref(stride*H,0x8765);
    for (auto& b:frames) b.assign(stride*H,0x1234);
    unsigned least=65535,peak=0;
    int step=0;
    for(int ms=0;ms<36000;ms+=337) {
        auto& frame=frames[step%2];
        bool captureMenu=step==0 || step==41 || step==57;
        if(captureMenu) {
            std::fill_n(memory.data()+32,W*H/2,0);
            if(step==41) for(int y=118;y<180;++y) {
                auto* row=memory.data()+32+W*y/2;
                std::fill_n(row,137,0xfabcfabcu);
                std::fill_n(row+137,20,0xe3bde3bdu);
                std::fill_n(row+380,60,0x13571357u);
            }
        }
        const int arg=captureMenu | (703<<1) | (515<<11) | ((ms%1024)<<21);
        CelerScreen target{frame.data(),stride,W,H,arg,CELER_SCREEN_SWAP | (step>=2?CELER_SCREEN_RETAINED:2),nullptr,nullptr};
        auto stats=core_frame(memory.data(),ms,&target);
        assert(stats && (step<3 || captureMenu || step==42 || step==58 || (stats & (1<<18))));
        least=std::min(least,stats&32767); peak=std::max(peak,stats&32767);
        Scene scene{{W,H,294,690,.21f*sine(ms*3),1.38f+.024f*sine(ms*6)},ms,703,515,ms%1024,false};
        CelerScreen check{ref.data(),stride,W,H,0,0,nullptr,nullptr};
        Panorama raw;
        auto r=raw.render(memory.data(),&check,scene,Single,0,0);
        assert(!r.dropped);
        overlay(reinterpret_cast<uint8_t*>(memory.data()),check);
        for(int y=0;y<H;y++) {
            for(int x=0;x<W;x++) assert(frame[y*stride+x]==ref[y*stride+x]);
            for(int x=W;x<stride;x++) assert(frame[y*stride+x]==0x1234);
        }
        if (step>=41 && step<57) assert(frame[118*stride+87]==0xfabc);
        if(step++==3 && argc==2) {
            FILE* f=fopen(argv[1],"wb"); assert(f);
            fprintf(f,"P6 %d %d 255\n",W,H);
            for(int y=0;y<H;y++) for(int x=0;x<W;x++) {
                auto v=swap565(frame[y*stride+x]);
                fputc((v>>11)*255/31,f); fputc((v>>5&63)*255/63,f); fputc((v&31)*255/31,f);
            }
            fclose(f);
        }
    }
    printf("Farol: %d quadros 1024x600, %u a %u triangulos, sem divergencias\n",step,least,peak);
}
