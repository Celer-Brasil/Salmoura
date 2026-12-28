/** @file farol.cpp
 *  @brief Abertura panoramica do Ilheu Raso no C3D ordenado.
 *  Os dois nucleos constroem o horizonte e a ilha em listas independentes.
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
            const int y=j+((H-292-M)*j*j)/(M*M);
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
                const uint16_t dark=mix(0x4351,0x0865,min(256,52+y));
                auto face=[&](int u,int jitter) {
                    int cx=u-539, dx=u-781;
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
    Point p(float x,float y,float z) const { return project({x,y,z}); }
    void sky(Geometry& r) const {
        for (int y=0;y<300;y+=5) {
            auto color=y<185?mix(0x0845,0x5352,y*256/185):mix(0x5352,0xfd06,(y-185)*256/112);
            r.rect(0,y,W,5,color);
        }
        for(int i=0;i<106;i++) {
            auto n=noise(1082+i);
            r.rect(int(n%W),int(n>>11)%165,1+(i%4==0),1+(i%4==0),i%3?0x6b70:0xc638);
        }
        for(int j=0;j<20;j++) r.ribbonRef(169+j*6,175+j*6,coast.sun[j],539);
        for(int j=0;j<11;++j) {
            int x=int(noise(j+21)%1230)-110 + int(21*sine(time*2+j*2477));
            int y=131+int(noise(j+366)%123);
            for(int i=0;i<7;++i) {
                int l=x+i*26, top=y-4-int(noise(i+9*j)%12);
                auto c=mix(0x394f,0xebce,y-109);
                r.tri({l-45,y},{l,top},{l+71,y},c);
                r.tri({l-34,y},{l+87,y},{l+16,y+2},mix(c,0xff0e,87));
            }
        }
        // Dois planos de costoes e aves atravessando o poente.
        for(int j=0;j<2;j++) {
            Point a{-60,296};
            for(int i=0;i<26;i++) {
                int x=i*46-36-int(cameraX*(12+j*33)), d=x-543;
                int y=301-int(noise(i+37*j)%28)-(d<0?-d:d)/(j?7:5)+j*28;
                Point b{x,min(298,y)};
                r.quad(a,b,{x,301},{a.x,301},j?0x29aa:0x6aaf);
                r.tri(a,{(x+a.x)/2,300},b,j?0x31ca:0x7b0f);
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
            r.ribbonRef(292+coast.edge[i],292+coast.edge[i+1],coast.sea[i],dx);
        }
        for(int i=0;i<123;i++) {
            const unsigned k=noise(i+314);
            int y=301+int(k%290), u=int(k>>14)%1080-28;
            int x=u+int(11*sine(time*10+i*2438));
            int w=2+(y-294)/12+int(k>>8&15);
            uint16_t c=x>476 && x<592 ? (i%2?0xffcd:0xfda5) : mix(0x118b,0x6594,93+int(90*sine(time*22+i*3109)));
            r.tri({x-w,y},{x+w,y},{x,y+1+i%3},c);
        }
        if(age>=0 && age<970 && touchY>300) for(int i=0;i<3;i++) {
            int radius=age/7-i*23;
            if(radius<1) continue;
            for(int j=0;j<20;j++) {
                int a=j*3277;
                int x=touchX+int(radius*cosine(a)), y=touchY+int(radius*.26f*sine(a));
                if(y>300) r.rect(x-4,y,10,2,mix(0x9f9a,0x116b,age/4));
            }
        }
    }
    void rock(Geometry& r,float x,float y,float z,float radius,int seed) const {
        Point a=p(x-radius,y,-.05f), b=p(x-radius*.74f,y,z*.73f), c=p(x+radius*.32f,y,z),
              d=p(x+radius,y,-.05f), e=p(x+radius*.14f,y-radius*.43f,.01f);
        r.tri(a,b,e,0x2949);
        r.tri(b,c,e,seed%2?0x422c:0x51ec);
        r.tri(c,d,e,0x1127);
        r.tri(b,c,p(x-.18f*radius,y-.32f*radius,z*.72f),seed%3?0x7430:0xb36a);
        r.tri(a,e,{a.x-14,a.y-1},0x8635);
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
    void tower(Geometry& r) const {
        const float x=2.94f,y=8.15f;
        const uint16_t red=0xf324, crimson=0x7006;
        band(r,x,y,.62f,.94f,.56f,.52f,0x644e,ink);
        band(r,x,y,.94f,1.62f,.48f,.43f,0xff76,0x5aeb);
        band(r,x,y,1.62f,2.07f,.43f,.40f,red,crimson);
        band(r,x,y,2.07f,2.59f,.40f,.36f,0xff76,0x5aeb);
        band(r,x,y,2.59f,2.98f,.36f,.33f,red,crimson);
        band(r,x,y,2.98f,3.40f,.33f,.31f,0xff76,0x5aeb);
        for(int i=0;i<3;i++) {
            auto q=p(x-.14f,y-.38f,1.36f+i*.91f);
            r.disc(q.x,q.y,8,ink);r.disc(q.x,q.y,6,0xc46a);r.disc(q.x,q.y,4,0x118a);
            r.rect(q.x-2,q.y-3,3,2,0xc77b);
        }
        auto door=p(x+.06f,y-.47f,.79f);
        r.rect(door.x-9,door.y-33,18,33,ink);r.rect(door.x-5,door.y-28,10,10,gold);
        band(r,x,y,3.4f,3.50f,.32f,.52f,0x640c,ink);
        band(r,x,y,3.50f,3.57f,.52f,.52f,0x2948,ink);
        auto q=p(x,y,3.79f);
        r.disc(q.x,q.y,21,0xfd22); r.disc(q.x,q.y,15,0xff70);
        r.disc(q.x+int(11*sine(time*12)),q.y,9,0xffff);
        for(int i=-1;i<=1;i++) r.rect(q.x+i*21-2,q.y-22,4,42,ink);
        for(int i=-5;i<=5;i++) {
            int lift=(25-i*i)/6;
            r.rect(q.x+8*i,q.y+3+lift,2,19,ink);
            if(i<5) r.rect(q.x+i*8,q.y+2+lift,9,2,ink);
        }
        band(r,x,y,4.00f,4.05f,.34f,.36f,0x51ab,ink);
        band(r,x,y,4.05f,4.26f,.36f,.04f,red,crimson);
        r.rect(q.x-1,q.y-59,3,20,ink);
        r.disc(q.x,q.y-58,3,gold);
    }
    void house(Geometry& r) const {
        const float x=3.64f,y=7.51f;
        const auto a=p(x,y,.65f), b=p(x+1.28f,y,.65f), c=p(x+1.28f,y+.75f,.65f);
        const auto d=p(x,y,1.25f), e=p(x+1.28f,y,1.25f), f=p(x+1.28f,y+.75f,1.25f);
        const auto g=p(x+.64f,y,1.68f), h=p(x+.64f,y+.75f,1.68f);
        r.quad(c,b,e,f,0x8bad);
        r.quad(a,b,e,d,0xfe52);r.tri(d,g,e,0xff16);
        r.quad(g,h,f,e,0xb208);
        r.rect(d.x-4,d.y, e.x-d.x+8,4,0x7926);
        r.disc(g.x,g.y+19,7,ink); r.disc(g.x,g.y+19,4,gold);
        r.tri({d.x-9,d.y},g,d,ink);r.tri(e,g,{e.x+9,e.y},ink);
        r.rect(d.x+17,d.y-39,10,23,0x4906);
        for(int i=0;i<3;i++) {
            int u=d.x+12+i*39;
            r.rect(u,d.y+13,16,i==1?41:22,0x2969);
            r.rect(u+3,d.y+16,10,13,gold);
            r.rect(u+7,d.y+16,2,14,0x72a6);
        }
    }
    void paint(Geometry& r,bool front) const {
        r.begin(w,h);
        if(!front) {
            sky(r); ocean(r);
            auto q=p(2.94f,8.15f,3.79f);
            int dx=int(630*sine(time*12));
            int u=q.x+dx, dy=(dx<0?-dx:dx)/9;
            r.tri(q,{u,q.y+dy/4},{u,q.y-dy},0x9370);
            r.tri(q,{u,q.y+dy/6},{u,q.y-2*dy/3},0xd48d);
            r.tri(q,{u,q.y},{u,q.y-dy/3},0xfe11);
        } else {
            for(int i=0;i<14;i++) rock(r,.1f+i*.44f,9.2f,.31f+(noise(i)%60)*.01f,.69f,i);
            r.quad(p(.4f,8,.05f),p(5.8f,8,.05f),p(5.37f,8,.73f),p(1.23f,8,.73f),0x422a);
            r.quad(p(1.23f,8,.73f),p(5.37f,8,.73f),p(5.3f,7.11f,.73f),p(1.2f,7.11f,.73f),0x8490);
            tower(r); house(r);
            for(int i=0;i<17;i++) rock(r,.34f+i*.34f,7.01f+cosine(i*5921)*.3f,.39f+(noise(i+81)%37)*.01f,.51f,i);
            // Embarcadouro. Cada prancha e projetada na sua distancia real.
            for(int i=0;i<15;i++) {
                float y=7.4f-i*.14f;
                r.quad(p(1.12f,y,.28f),p(1.84f,y,.28f),p(1.84f,y-.135f,.28f),p(1.12f,y-.135f,.28f),i%3?0x92e7:0xbbca);
                if(i%4==2) for(int side=0;side<2;side++) {
                    auto a=p(1.12f+.72f*side,y,.51f),b=p(1.12f+.72f*side,y,-.05f);
                    r.rect(a.x-4,a.y,8,b.y-a.y,0x3146); r.rect(a.x-4,a.y,8,3,0xe5ce);
                }
            }
            float z=.055f*sine(time*24);
            band(r,2.02f,4.76f,z,z+.14f,.16f,.18f,0xe2a5,0x7805);
            band(r,2.02f,4.76f,z+.14f,z+.23f,.18f,.11f,0xff74,0x94ad);
            band(r,2.02f,4.76f,z+.23f,z+.43f,.11f,.047f,0xf344,0x9005);
            auto b=p(2.02f,4.76f,z+.52f);
            r.rect(b.x-3,b.y,6,16,ink);r.disc(b.x,b.y,4,glow);
            for(int i=0;i<blocks;++i) {
                const auto& m=masks[i];
                r.rect(m.x,m.y,m.w,m.h,0);
            }
        }
        r.finish();
    }
};

// O menu desenhado uma vez pelo app e guardado em trechos opacos.
// O buffer de captura reutiliza a area DMA antes da primeira troca.
struct Span { uint16_t x,y,n,color; };
static constexpr int maxSpans=12800;
static_assert(Panorama::bytes+maxSpans*sizeof(Span) <= 1664*1024);
static int count, fixedStart=maxSpans;
static bool capture(uint8_t* memory) {
    const auto* pixels=reinterpret_cast<const uint16_t*>(memory+128);
    auto* runs=reinterpret_cast<Span*>(memory+Panorama::bytes);
    count=blocks=0; fixedStart=maxSpans; engine.valid=0;
    for(int y=0;y<H;++y) {
        const auto* row=pixels+y*W;
        for(int x=0;x<W;) {
            if(row[x]==pixels[0]) { ++x; continue; }
            int end=x+1;
            while(end<W && row[end]!=pixels[0]) ++end;
            const bool fixed=protect(x,y,end-x);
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

extern "C" uint32_t core_frame(void* scratch,int32_t time,CelerScreen* screen) {
    using namespace ilheu;
    if(!scratch || !screen || !screen->px || screen->w!=W || screen->h!=H || screen->stride<W) return 0;
    auto* memory=static_cast<uint8_t*>(scratch);
    const unsigned arg=screen->arg;
    if((arg&1) && !capture(memory)) return 0;
    if(!coast.ready) coast.prepare();
    Scene scene{{W,H,294,690,.21f*sine(time*3),1.38f+.024f*sine(time*6)},time,
                int(arg>>1&1023),int(arg>>11&1023),int(arg>>21&1023),false};
    auto stats=engine.render(scratch,screen,scene,Direct,0,0);
    if(stats.dropped || !stats.triangles) return 0;
    overlay(memory,*screen,stats.reuse);
    return stats.triangles | (unsigned(stats.dual)<<15) | (unsigned(stats.swapped)<<16) |
           (unsigned(stats.vectors)<<17) | (unsigned(stats.reuse)<<18);
}
