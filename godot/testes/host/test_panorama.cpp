/** @file test_panorama.cpp
 *  @brief Exercita o arquivo C3P1 do pacote, inclusive as duas paginas retidas e um menu sobre a ilha.
 */
#include <cassert>
#include <algorithm>
#include <chrono>
#include <fstream>
#include <cstdio>
#include <vector>
#include "../../ferramentas/s31/farol.cpp"

int main(int argc,char** argv) {
    using namespace ilheu;
    assert(argc==3);
    constexpr int stride=W+16;
    std::vector<uint32_t> scratch((offset+capacity)/4);
    auto* bytes=reinterpret_cast<uint8_t*>(scratch.data());
    auto* header=reinterpret_cast<uint16_t*>(bytes+offset);
    std::ifstream file(argv[1],std::ios::binary);
    file.read(reinterpret_cast<char*>(header),capacity);
    assert(file.gcount()>26 && file.gcount()==26+int(header[2])+(header[3]<<16));
    auto size=unsigned(file.gcount())-26;
    c3d::Postcard broken;
    assert(!broken.open(header+13,size-2,W,H));
    uint16_t over[]={1023,0,2,1,1};
    assert(!broken.open(over,sizeof(over),W,H));
    assert(load(header));
    assert(island.bottom>island.top && island.right>island.left);
    std::vector<uint16_t> frames[2],ref(stride*H,0x7777);
    for(auto& f:frames) f.assign(stride*H,0x1234);
    unsigned peak=0, kept=0;
    double ms=0;
    for(int step=0;step<96;++step) {
        auto& frame=frames[step%2];
        bool grab=step==0 || step==21 || step==37;
        if(grab) {
            auto* menu=reinterpret_cast<uint16_t*>(bytes+128);
            std::fill_n(menu,W*H,0);
            if (step==21) for(int y=110;y<135;++y) std::fill_n(menu+W*y+620,270,0xface);
        }
        const int t=(step*981)&65535, age=step*41%1024, x=650, y=527;
        int sweep=step<48 ? int(1024+1024*cosine(t*16)) : 3000+184+(step%3)*328;
        unsigned arg=unsigned(grab)|(x<<1)|(y<<11)|(unsigned(age)<<21);
        CelerScreen panel{frame.data(),stride,W,H,int(arg),CELER_SCREEN_SWAP|(step>=2?CELER_SCREEN_RETAINED:2),nullptr,nullptr};
        auto start=std::chrono::steady_clock::now();
        unsigned r=core_frame(bytes,t+(sweep<<16),&panel);
        ms+=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-start).count();
        assert(r);
        peak=std::max(peak,r&32767);
        kept+=(r>>18)&1;
        CelerScreen check{ref.data(),stride,W,H,0,0,nullptr,nullptr};
        Scene scene{{W,H,palette.water,690,.21f*sine(t*3),1.38f+.024f*sine(t*6)},t,x,y,age,false,sweep};
        Panorama raw;
        auto stats=raw.render(bytes,&check,scene,Single,0,0);
        assert(!stats.dropped);
        island.paint(check);
        light(check,sweep);
        overlay(bytes,check);
        for(int row=0;row<H;++row) {
            for(int col=0;col<W;++col) assert(frame[row*stride+col]==ref[row*stride+col]);
            for(int col=W;col<stride;++col) assert(frame[row*stride+col]==0x1234);
        }
        if (step>=21 && step<37) assert(frame[126*stride+726]==0xface);
        if (step==1) {
            FILE* f=fopen(argv[2],"wb"); assert(f);
            fprintf(f,"P6 %d %d 255\n",W,H);
            for(int row=0;row<H;++row) for(int col=0;col<W;++col) {
                auto v=swap565(frame[row*stride+col]);
                fputc((v>>11)*255/31,f); fputc((v>>5&63)*255/63,f); fputc((v&31)*255/31,f);
            }
            fclose(f);
        }
    }
    assert(kept==90);
    printf("OK: 96 quadros do panorama, %u retidos, maximo de %u triangulos, %.2f ms/quadro no host\n",kept,peak,ms/96);
}
