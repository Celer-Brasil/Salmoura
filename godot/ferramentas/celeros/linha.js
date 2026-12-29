// Um modulo sob demanda. Sem arena 3D ou escrita no armazenamento.
module.exports = function(S,sfx,index,rescue) {
    if (rescue) index=tow;
    var m={resgate:!!rescue,rotas:index<0 ? routes : [routes[index]],comandos:[],pal:palette};
    function draw() {
        m.comandos.length=0;
        gd_desenhar(m);
        c3dCanvas(S,m.comandos);
        S.present();
    }
    function tick(ms,pad) {
        var op=pad.tap ? gd_alvo(m,pad.tap.x,pad.tap.y) : pad.hitAction ? 5 :
            pad.dx ? (pad.dx>0 ? 2 : 1) : pad.dy ? (pad.dy>0 ? 3 : 4) : 0;
        if ((rescue && op===5 && m.s.fase==="salvo") || op===-2 || pad.back || pad.hitQuit) return false;
        if (gd_passo(m,ms,op)) {
            if (m.s.som) sfx(m.s.som);
            draw();
        } else S.delay(12);
        return true;
    }
    gd_iniciar(m,0);
    draw();
    return {tick:tick,modelo:m,hit:function(x,y){return gd_alvo(m,x,y);}};
};
