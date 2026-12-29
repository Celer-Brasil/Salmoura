/** @file farol.cpp
 *  @brief Ceu e mar dinamicos sob a camada da camera Godot e os controles da Vigilia.
 */
#include "panorama.h"
#include "platforms/godot/postcard.h"

namespace ilheu {
static constexpr unsigned offset=1664*1024, capacity=320*1024;
static c3d::Postcard island;
static Point beacon;

static bool load(const uint16_t* p) {
    if (p[0]!=0x3343 || p[1]!=0x3150) return false;
    unsigned bytes=p[2]+(unsigned(p[3])<<16);
    if (bytes>capacity-26 || p[4]>=W || p[5]>=H || p[6]>=W || p[7]>=H || p[8]<265 || p[8]>335) return false;
    if (!island.open(p+13,bytes,W,H)) return false;
    beacon={p[4],p[5]};
    palette={p[8],p[6],p[7],p[4],p[9],mix(p[9],p[10],98),p[10],p[11],p[12]};
    coast.prepare();
    return true;
}

// A luz dirigida aos barcos passa a frente da ilha. So misturamos os pixels
// opacos, que a camada restaura em cada quadro mesmo com tela retida.
static void light(CelerScreen& screen,int sweep) {
    if (sweep<3000 || beacon.y>=412) return;
    const int dx=sweep-3000-beacon.x, height=412-beacon.y;
    for(auto* p=island.begin; p!=island.end; p+=3+p[2]) {
        int y=p[1], dy=y-beacon.y;
        if (dy<0 || dy>=height) continue;
        int center=beacon.x+dx*dy/height, radius=4+dy*28/height;
        auto* row=screen.px+y*screen.stride;
        for (int x=max(int(p[0]),center-radius);x<min(p[0]+p[2],center+radius);++x) {
            int d=x>center ? x-center : center-x;
            row[x]=swap565(mix(swap565(row[x]),0xffd4,172-d*160/radius));
        }
    }
}

void Scene::paint(Geometry& r,bool front) const {
    r.begin(w,h);
    if (!front) {
        sky(r);
        ocean(r);
        const bool signal=sweep>=3000;
        int x=signal ? sweep-3000 : beacon.x+(sweep==2049 ? 0 : sweep-1024)*630/1024;
        int y=signal ? 412 : beacon.y;
        int wide=signal ? 32 : (x>beacon.x ? x-beacon.x : beacon.x-x)/9;
        for(int j=3;j>0;--j) {
            int a=wide*j/3;
            Point b=signal ? Point{x-a,y} : Point{x,y+a/4};
            Point c=signal ? Point{x+a,y} : Point{x,y-a};
            r.tri(beacon,b,c,j==3?0x9370:j==2?0xd48d:0xfe11);
        }
    } else {
        if (sweep<=2048) {
            float z=.055f*sine(time*24);
            band(r,2.02f,4.76f,z,z+.14f,.16f,.18f,0xe2a5,0x7805);
            band(r,2.02f,4.76f,z+.14f,z+.23f,.18f,.11f,0xff74,0x94ad);
            band(r,2.02f,4.76f,z+.23f,z+.43f,.11f,.047f,0xf344,0x9005);
            auto b=p(2.02f,4.76f,z+.52f);
            r.rect(b.x-3,b.y,6,16,ink); r.disc(b.x,b.y,4,glow);
        }
        for(int i=0;i<blocks;++i) {
            const auto& m=masks[i];
            r.rect(m.x,m.y,m.w,m.h,0);
        }
    }
    r.finish();
}
} // namespace ilheu

extern "C" uint32_t core_frame(void* scratch,int32_t clock,CelerScreen* screen) {
    using namespace ilheu;
    if (!scratch || !screen || !screen->px || screen->w!=W || screen->h!=H || screen->stride<W) return 0;
    auto* ext=celer_video_ext(screen);
    if (ext && ext->scratchSize<offset+capacity) return 0;
    auto* memory=static_cast<uint8_t*>(scratch);
    if (!coast.ready && !load(reinterpret_cast<uint16_t*>(memory+offset))) return 0;
    const unsigned arg=screen->arg;
    if ((arg&1) && !capture(memory,island.top,island.bottom)) return 0;
    const int time=clock&65535;
    Scene scene{{W,H,palette.water,690,.21f*sine(time*3),1.38f+.024f*sine(time*6)},time,
        int(arg>>1&1023),int(arg>>11&1023),int(arg>>21&1023),false,int(unsigned(clock)>>16)};
    auto stats=engine.render(scratch,screen,scene,Direct,0,0);
    if (stats.dropped || !stats.triangles) return 0;
    island.paint(*screen);
    light(*screen,scene.sweep);
    overlay(memory,*screen,stats.reuse);
    return stats.triangles | (unsigned(stats.dual)<<15) | (unsigned(stats.swapped)<<16) |
        (unsigned(stats.vectors)<<17) | (unsigned(stats.reuse)<<18);
}

#if !__STDC_HOSTED__
// O compilador pode limpar agregados inteiros no caminho do rasterizador.
extern "C" void* memset(void* ptr,int value,size_t bytes) {
    auto* p=static_cast<volatile unsigned char*>(ptr);
    while(bytes--) *p++=static_cast<unsigned char>(value);
    return ptr;
}
#endif
