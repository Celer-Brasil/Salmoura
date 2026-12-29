// O GDScript controla a chamada e o desenho. Aqui so ligamos as APIs da placa.
module.exports=function(S,title,sfx) {
    var m={turnos:calls,comandos:[],pal:palette};
    gd_iniciar(m,0);
    function draw() {
        m.comandos.length=0;
        gd_desenhar(m);
        S.fillScreen(1);
        c3dCanvas(S,m.comandos);
        title.aim(gd_feixe(m)<0 ? -2 : gd_feixe(m));
        title.menu();
    }
    function tick(ms,pad) {
        var op=pad.back || pad.hitQuit ? -2 : pad.hitBag || pad.reset ? -3 :
            pad.tap ? gd_alvo(m,pad.tap.x,pad.tap.y) : -1;
        if (op===-2) { title.aim(-1); return false; }
        if (gd_passo(m,ms,op,pad.dx||pad.dy||0,!!pad.hitAction)) {
            if (m.s.som) sfx(m.s.som);
            draw();
        } else title.frame(ms,op===-1 ? pad.tap : null);
        return true;
    }
    draw();
    return {tick:tick,radio:m,hit:function(x,y){return gd_alvo(m,x,y);}};
};
