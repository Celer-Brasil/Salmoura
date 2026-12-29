// So o panorama ou a campanha ocupa a arena nativa, nunca os dois.
module.exports = function (S) {
    var h=0, clock=0, target=-1, time=0, age=1023, touch=0, windows=0, n=0, start, last, low, high, late;
    function frame(dt,tap,grab) {
        time=(time+dt)%65536;
        age=Math.min(1023,age+dt);
        if (tap && tap.y>panorama.horizon) { touch=tap.x*2+tap.y*2048; age=0; }
        clock=(clock+dt)%panorama.period;
        var f=clock*64/panorama.period, i=Math.floor(f), a=panorama.sweep;
        var beam=target===-2 ? 2049 : target>=0 ? 3000+target : 1024+Math.round(1024*(a[i]+(f-i)*(a[(i+1)%64]-a[i])));
        var r=S.nativeScreen(h,0,time+beam*65536,touch+age*2097152+(grab?1:0),0,0,1024,600);
        if (!r || r===4294967295) throw new Error("Falha no panorama");
        if (!(r&65536)) S.present();
        var now=S.millis(), triangles=r&32767;
        if (grab) { start=last=now; n=late=high=0; low=32767; return; }
        if (windows>=4) return;
        n++; low=Math.min(low,triangles); high=Math.max(high,triangles);
        if (now-last>25) late++;
        last=now;
        if (now-start>=5000) {
            S.print("SALMOURA farol 1024x600 n="+n+" ms="+(now-start)+" fps="+(n*1000/(now-start)).toFixed(2)+
                " tris="+low+"/"+high+" lentos="+late+" simd="+((r>>17)&1)+" delta="+((r>>18)&1));
            windows++; n=late=high=0; low=32767; start=now;
        }
    }
    return {
        open:function () {
            h=S.nativeLoad(S.appDir()+"/farol.bin",1984);
            if (h<1) throw new Error("Sem memória para o panorama");
            if (S.nativeLoadFile(h,1664*1024,S.appDir()+"/panorama.bin")!==panorama.bytes)
                throw new Error("Panorama incompleto");
            clock=time=0; target=-1; age=1023; touch=0; windows=0;
        },
        menu:function () {
            // Cor do pixel (0,0) = transparente. Recapturar so ao mudar a selecao.
            if (!S.nativeGrab(h,128,0,0,1024,600)) throw new Error("Falha ao capturar o menu");
            frame(0,null,true);
        },
        aim:function(x) { target=x; },
        frame:frame,
        close:function () { if (h>0) S.nativeFree(h); h=0; }
    };
};
