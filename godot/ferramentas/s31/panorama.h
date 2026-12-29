#pragma once
/** @file panorama.h
 *  @brief Ceu, mar, boia e composicao de menus da abertura do Salmoura.
 */
#include "ordered.h"
#include "core/water.h"

namespace ilheu {
using namespace c3d::ordered;
using c3d::sine;
using c3d::cosine;
using c3d::Vec;
using c3d::water::displace;
using Panorama = Renderer<>;
static Panorama engine;
static constexpr int W=1024, H=600;
static constexpr uint16_t ink=0x08c5, gold=0xfe64, glow=0xffd7;
static uint16_t mix(uint16_t a, uint16_t b, int t) {
    t=max(0,min(t,256));
    auto channel=[&](int shift,int mask) {
        return ((((a>>shift)&mask)*(256-t)+((b>>shift)&mask)*t)>>8)<<shift;
    };
    return uint16_t(channel(11,31)|channel(5,63)|channel(0,31));
}
// O Salmoura original usa estes valores. O projeto Godot exporta seu perfil.
struct Colors {
    int water=292, sunX=539, sunY=229, island=781;
    uint16_t sky=0x0845, haze=0x5352, sunset=0xfd06, sea=0x4351, deep=0x0865;
};
static Colors palette;
static unsigned noise(unsigned n) {
    n = (n^(n>>16))*0x7feb352du;
    return n^(n>>15);
}

// Malha em perspectiva: cada fileira do mar cobre uma faixa mais proxima.
// Duas faces por celula, com reflexos do sol e da torre na propria paleta.
struct Costa {
    static constexpr int N=26, M=78;
    Geometry::PreparedRibbon<N+1> sea[M];
    int edge[M+1];
    Geometry::PreparedRibbon<19> sun[20];
    bool ready;
    void prepare() {
        for (int j=0;j<=M;++j) {
            const int y=j+((H-palette.water-M)*j*j)/(M*M);
            edge[j]=y;
            const float depth=940.f/(y+4);
            for (int i=0;i<=N;++i) {
                const unsigned k=noise(j*419+i);
                const int x=-73+i*45+int(k%28);
                if (j) sea[j-1].row[i].lower=int16_t(x);
                if (j==M) continue;
                auto& p=sea[j].row[i];
                p.upper=int16_t(x);
                if (i==N) continue;
                Vec pos{(x-512)*depth/700,depth,0};
                auto wave=displace(pos,0,.049f,1.43f);
                const int l=int(c3d::water::reflected(c3d::unit({-pos.x,-pos.y,1.4f}),wave));
                const uint16_t dark=mix(palette.sea,palette.deep,min(256,52+y));
                auto face=[&](int u,int jitter) {
                    int cx=u-palette.sunX, dx=u-palette.island;
                    int beam=240-(cx<0?-cx:cx)*440/(76+y/3)+jitter;
                    int island=240-(dx<0?-dx:dx)*210/(81+y/4);
                    auto c=mix(dark,0x2534,36+l+jitter/3);
                    c=mix(c,0x0905,island);
                    c=mix(c,0xfb68,beam);
                    return mix(c,0xffb2,2*(beam-143));
                };
                p.a=face(x+12,int(k>>8&127)-67);
                p.b=face(x+32,int(k>>16&127)-67);
            }
        }
        for (auto& row:sea) row.prepare();
        for (int y=0;y<=20;y++) {
            const int r=int(c3d::root(float(3600-(y-10)*(y-10)*36)));
            for(int i=0;i<=18;i++) {
                int x=r*(i-9)/9;
                if(y) sun[y-1].row[i].lower=int16_t(x);
                if(y<20) {
                    auto& p=sun[y].row[i];
                    p.upper=int16_t(x);
                    p.a=mix(0xfff9,0xfca6,y*11+(i-9)*(i-9)/3);
                    p.b=mix(0xfff9,0xfca6,y*11+(i-9)*(i-9)/3+9);
                }
            }
        }
        for(auto& row:sun) row.prepare();
        ready=true;
    }
};
static Costa coast{};

// A cor zero no modo ordenado reserva os pixels sem gravar no painel.
// Depois de preencher as duas paginas, o menu fica protegido nessas faixas.
struct Mask { int16_t x,y,w,h; };
static Mask masks[384];
static int blocks;
static bool protect(int x,int y,int w) {
    if(w<80) return false;
    for(int i=blocks-1;i>=0 && i>=blocks-4;--i) {
        auto& m=masks[i];
        if(m.x==x && m.w==w && m.y+m.h==y) { ++m.h; return true; }
    }
    if(blocks>=384) return false;
    masks[blocks++]={int16_t(x),int16_t(y),int16_t(w),1};
    return true;
}

struct Scene:Camera {
    int time, touchX, touchY, age;
    bool ppa;
    int sweep=0;
    Point p(float x,float y,float z) const { return project({x,y,z}); }
    void sky(Geometry& r) const {
        const int shift=palette.water-292;
        for (int y=0;y<palette.water+8;y+=5) {
            auto color=y<185?mix(palette.sky,palette.haze,y*256/185):mix(palette.haze,palette.sunset,(y-185)*256/(112+shift));
            r.rect(0,y,W,5,color ? color : 1);
        }
        for(int i=0;i<106;i++) {
            auto n=noise(1082+i);
            r.rect(int(n%W),int(n>>11)%165,1+(i%4==0),1+(i%4==0),i%3?0x6b70:0xc638);
        }
        for(int j=0;j<20;j++) r.ribbonRef(palette.sunY-60+j*6,palette.sunY-54+j*6,coast.sun[j],palette.sunX);
        for(int j=0;j<11;++j) {
            int x=int(noise(j+21)%1230)-110 + int(21*sine(time*2+j*2477));
            int y=131+shift+int(noise(j+366)%123);
            for(int i=0;i<7;++i) {
                int l=x+i*26, top=y-4-int(noise(i+9*j)%12);
                auto c=mix(0x394f,0xebce,y-109);
                r.tri({l-45,y},{l,top},{l+71,y},c);
                r.tri({l-34,y},{l+87,y},{l+16,y+2},mix(c,0xff0e,87));
            }
        }
        // Dois planos de costoes e aves atravessando o poente.
        for(int j=0;j<2;j++) {
            Point a{-60,296+shift};
            for(int i=0;i<26;i++) {
                int x=i*46-36-int(cameraX*(12+j*33)), d=x-palette.sunX-4;
                int y=301-int(noise(i+37*j)%28)-(d<0?-d:d)/(j?7:5)+j*28;
                Point b{x,min(298,y)+shift};
                r.quad(a,b,{x,301+shift},{a.x,301+shift},j?0x29aa:0x6aaf);
                r.tri(a,{(x+a.x)/2,300+shift},b,j?0x31ca:0x7b0f);
                a=b;
            }
        }
        for(int i=0;i<7;i++) {
            int x=478+i*33+int(50*sine(time*2+i*352)), y=81+int(noise(i+21)%75);
            int dy=int(7*sine(time*36+i*2150));
            for(int side=-1;side<=1;side+=2) r.tri({x,y},{x+7*side,y-4},{x+15*side,y+dy},ink);
        }
    }
    void ocean(Geometry& r) const {
        for(int i=0;i<Costa::M;i++) {
            int dx=int((4+i*.126f)*sine(i*3271+time*9)+8*sine(i*513-time*4)-cameraX*i);
            r.ribbonRef(palette.water+coast.edge[i],palette.water+coast.edge[i+1],coast.sea[i],dx);
        }
        for(int i=0;i<123;i++) {
            const unsigned k=noise(i+314);
            int y=palette.water+9+int(k%(H-palette.water-18)), u=int(k>>14)%1080-28;
            int x=u+int(11*sine(time*10+i*2438));
            int w=2+(y-palette.water-2)/12+int(k>>8&15);
            uint16_t c=x>palette.sunX-63 && x<palette.sunX+53 ? (i%2?0xffcd:0xfda5) : mix(0x118b,0x6594,93+int(90*sine(time*22+i*3109)));
            r.tri({x-w,y},{x+w,y},{x,y+1+i%3},c);
        }
        if(age>=0 && age<970 && touchY>palette.water) for(int i=0;i<3;i++) {
            int radius=age/7-i*23;
            if(radius<1) continue;
            for(int j=0;j<20;j++) {
                int a=j*3277;
                int x=touchX+int(radius*cosine(a)), y=touchY+int(radius*.26f*sine(a));
                if(y>palette.water) r.rect(x-4,y,10,2,mix(0x9f9a,0x116b,age/4));
            }
        }
    }
    // Faixas conicas. Os gomos do lado do sol recebem luz quente.
    void band(Geometry& r,float x,float y,float z,float top,float a,float b,uint16_t color,uint16_t shade) const {
        Point u{},v{};
        for(int i=0;i<=12;i++) {
            int t=19600+i*2731;
            float dx=-sine(t),dy=cosine(t);
            auto k=p(x+a*dx,y+a*dy,z), l=p(x+b*dx,y+b*dy,top);
            if(i) r.quad(u,v,l,k,mix(color,shade,min(256,i*i*3)));
            u=k; v=l;
        }
    }
    void rock(Geometry& r,float x,float y,float z,float radius,int seed) const;
    void tower(Geometry& r) const;
    void house(Geometry& r) const;
    void paint(Geometry& r,bool front) const;

};

// O menu desenhado uma vez pelo app e guardado em trechos opacos.
// O buffer de captura reutiliza a area DMA antes da primeira troca.
struct Span { uint16_t x,y,n,color; };
static constexpr int maxSpans=12800;
static_assert(Panorama::bytes+maxSpans*sizeof(Span) <= 1664*1024);
static int count, fixedStart=maxSpans;
static bool capture(uint8_t* memory, int top=0, int bottom=0) {
    const auto* pixels=reinterpret_cast<const uint16_t*>(memory+128);
    auto* runs=reinterpret_cast<Span*>(memory+Panorama::bytes);
    count=blocks=0; fixedStart=maxSpans; engine.valid=0;
    for(int y=0;y<H;++y) {
        const auto* row=pixels+y*W;
        for(int x=0;x<W;) {
            if(row[x]==pixels[0]) { ++x; continue; }
            int end=x+1;
            while(end<W && row[end]!=pixels[0]) ++end;
            const bool fixed=(y<top || y>=bottom) && protect(x,y,end-x);
            while(x<end) {
                int start=x; uint16_t c=row[x++];
                while(x<end && row[x]==c) ++x;
                if(count>=fixedStart) return false;
                runs[fixed ? --fixedStart : count++]={uint16_t(start),uint16_t(y),uint16_t(x-start),c};
            }
        }
    }
    return true;
}
static void overlay(uint8_t* memory,CelerScreen& screen,bool reuse=false) {
    const auto* runs=reinterpret_cast<const Span*>(memory+Panorama::bytes);
    const int total=count+(reuse ? 0 : maxSpans-fixedStart);
    for(int i=0;i<total;++i) {
        auto& s=runs[i<count ? i : i-count+fixedStart];
        auto* dst=screen.px+s.y*screen.stride+s.x;
        unsigned n=s.n;
        if((uintptr_t(dst)&2) && n) { *dst++=s.color; --n; }
        uint32_t pair=s.color|(uint32_t(s.color)<<16);
        for(;n>=2;n-=2,dst+=2) *reinterpret_cast<uint32_t*>(dst)=pair;
        if(n) *dst=s.color;
    }
}
} // namespace ilheu
