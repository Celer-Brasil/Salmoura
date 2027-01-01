    function titleState() {
        return {salvo:!!saved,sala:saved ? rooms[saved.room] : "",vida:saved ? saved.life : 100,
            indice:titleAt,aviso:slot.warning,confirmar:confirmNew,caixa:UI.pages.Confirmacao};
    }
    function titleButtons() {
        S.fillScreen(1);
        UI.draw("Menu",titleState());
        title.menu();
    }
    var watch;
    function titleInput() {
        if (pad.dx || pad.dy) {
            titleAt=UI.navigate(titleState(),pad.dx||0,pad.dy||0);
            titleButtons();
        }
        var selected=pad.hitAction ? titleAt : UI.menu(titleState(),pad.tap);
        if (pad.hitQuit) selected=4;
        else if (!confirmNew && pad.hitBag) selected=2;
        else if (!confirmNew && pad.reset) selected=3;
        var next=session.selecionar(selected,confirmNew,!!saved,slot.invalid,!!pad.back);
        if (next==="sair") return false;
        if (next==="confirmar" || next==="titulo") {
            confirmNew=next==="confirmar"; titleAt=0; titleButtons();
        } else if (next==="nova") begin(fresh());
        else if (next==="continuar") begin(saved);
        else if (next) demo(next);
        return true;
    }
    function demo(mode) {
        startSession(mode,P.preparar_modo(perfil,mode));
    }
    function startSession(mode,initial) {
        var s=fresh(), i;
        s.visit=mode==="visita"; s.practice=mode==="treino";
        s.room=initial.sala; s.x=initial.posicao[0]; s.y=initial.posicao[1]; s.yaw=initial.angulo;
        s.bag=initial.itens; s.ammo=initial.municao; s.took.start=1;
        s.tower=initial.feitos; s.tower.seen=initial.visitados;
        s.opened=!!s.tower.armario; s.power=!!s.tower.reles; s.unlocked=!!s.tower.seen.maquinas;
        for (i=0;i<initial.coletados.length;i++) s.took[initial.coletados[i]]=1;
        begin(s,initial.aviso ? [initial.aviso] : null);
    }
    function screenBoard() {
        UI.draw("Quadro",{mares:perfil.mares}); S.present();
    }
    function screenEnd(won) {
        UI.draw("Resultado",session.resumo(sessionMode(),won,state.life,state.time/1000,
            Object.keys(state.tower.seen).length,Object.keys(state.dead).length));
        S.present();
    }
    var bagAt=0, bagItem=null, sea=null, BAG=UI.preview(), spin=0;
    function bagState() {
        var items=P.inventario(perfil,progress());
        bagAt=clamp(bagAt,0,Math.max(0,items.length-1));
        return {itens:items,indice:bagAt,mochila:state.bag,municao:state.ammo,vida:state.life,
            treino:!!state.practice,bilhete:perfil.bilhete};
    }
    function clearPreview() {
        if (sea) { sea.remove(); sea=null; g.light(3,g.data.lights[3]); }
        if (bagItem) { bagItem.remove(); bagItem=null; }
        orbit=null;
    }
    function disturb(x,y) {
        var point=g.plane(x,y,0);
        if (point) sea.ripple(point.x,point.y,.12);
    }
    function screenBag() {
        var s=bagState(), item=s.itens[bagAt];
        clearPreview();
        UI.draw("Pertences",s);
        if (item && item!=="bilhete") {
            bagItem=g.spawn(UI.catalog.modelos[item] || item,{slot:20,x:0,y:0,z:0});
            if (item==="farol") {
                bagItem.reflectionMesh("espelho").play("facho",{mode:"repeat",fade:0});
                // Na miniatura de 384 x 288, manter as ondas e a iluminacao por
                // vertice. O ruido por pixel custa uma sincronizacao na S31.
                sea=g.spawn("mar",{slot:22,scale:4}).shader("water",
                    {color:0x071b35,accent:0x188992,height:.055,frequency:1.3,foam:.65,detail:0}).reflection(.8);
                g.light(3,{type:"directional",direction:[.5,1,-1],color:0xffe2c2,power:1.35});
            }
            if (item==="sinalizador") bagItem.move(-.12,0).tilt(-65).lift(.07);
            if (sea) g.sky(0x101d42,0xffad74); else g.sky(0x0a1720,0x224553);
            orbit=require("orbit")(!!sea,g,disturb,UI.catalog,BAG);
            g.light(5,{at:[-1.2,-1.6,1.8],color:0xfff2dc,power:6});
            g.only(sea ? [bagItem,sea] : bagItem);
        }
        S.present();
    }
    function bagInput(ms) {
        if (pad.hitBag || pad.back) { closeBag(); return; }
        if (pad.tap || pad.dy || pad.dx || pad.hitAction || pad.reset) {
            var s=bagState(), n=s.itens.length, op=UI.item(s,pad.tap,pad.hitAction);
            if (op===-1) { closeBag(); return; }
            if (!state.practice && (pad.reset || op===-2)) { clearPreview(); openMap(true); return; }
            if (op===-4) {
                sfx("tecla"); mode="bilhete"; UI.draw("Leitura",s); S.present(); return;
            }
            if (op===-5) drink();
            else if (op>=0) { bagAt=op; sfx("tecla"); screenBag(); }
            else if ((pad.dy || pad.dx) && n) { bagAt=(bagAt+(pad.dy||pad.dx)+n)%n; screenBag(); }
        }
        if (bagItem) {
            orbit.update(fingers,ms);
            if (!g.frame(ms,BAG)) throw new Error("O painel recusou o item");
        } else S.delay(20);
    }
