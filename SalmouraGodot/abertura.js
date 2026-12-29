var panorama={"lens":[734,97],"sun":[582,260],"horizon":309,"palette":[4391,60459,13134,196],"period":4000,"sweep":[0.9510565400123596,0.9767608046531677,0.9930727481842041,0.9998077750205994,0.9969173669815063,0.9844307899475098,0.9624520540237427,0.931206226348877,0.891006588935852,0.8422302007675171,0.7853243350982666,0.7208370566368103,0.649448037147522,0.5718076825141907,0.4886525273323059,0.400726854801178,0.3090170621871948,0.21433226764202118,0.11750149726867676,0.019609689712524414,-0.07845910638570786,-0.1757725477218628,-0.2714518904685974,-0.36449292302131653,-0.45399072766304016,-0.5391183495521545,-0.6190847158432007,-0.6931048035621643,-0.7604060173034668,-0.8203877806663513,-0.8724784255027771,-0.916197657585144,-0.9510564804077148,-0.976760745048523,-0.9930726885795593,-0.9998077154159546,-0.9969173669815063,-0.9844308495521545,-0.9624521136283875,-0.9312062859535217,-0.891006588935852,-0.8422301411628723,-0.785324215888977,-0.7208369970321655,-0.6494480967521667,-0.5718077421188354,-0.48865264654159546,-0.40072715282440186,-0.3090169429779053,-0.21433261036872864,-0.11750201880931854,-0.0196096021682024,0.07845890522003174,0.17577272653579712,0.2714519500732422,0.36449265480041504,0.4539904296398163,0.539118230342865,0.6190845966339111,0.6931045055389404,0.760405957698822,0.8203878402709961,0.8724785447120667,0.9161975383758545],"bytes":148858};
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
            if (S.nativeLoadFile(h,1664*1024,require("dados").dir+"/panorama.bin")!==panorama.bytes)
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
