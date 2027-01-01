// Adaptador de entrada e desenho. A cena fornece todas as areas e os comandos.
var T = require("torre");
function create(ui) {
    var S=System, hit=ui.hit;
    function frame(m) {
        if (!m.tela) {
            m.tela=boards[m.id];
            m.comandos=[];
            m.rodas=[0,0,0];
            m.cores=colors;
        }
        m.cores.ouro=m.tela.ouro;
        m.cores.agua=m.tela.agua;
        gd_desenhar(m,m.a,m.dados,m.used,m.from,m.error,m.id==="tubos" ? T.wet(m) : [],
                    m.id==="lastro" ? T.weight(m.a) : 0,m.id==="otica" ? T.beam(m) : []);
        return m.comandos;
    }
    function draw(m) { c3dCanvas(S,frame(m)); S.present(); }
    function input(m,pad,ms) {
        if (pad.back) return -1;
        var point=pad.tap, won=false, op;
        if (pad.reset) op=-3;
        else if (pad.hitBag && !m.segredo) op=-2;
        else op=gd_agir(m,pad.dx,pad.dy,pad.hitAction,point?point.x:-1,point?point.y:-1);
        if (op===-1) return -1;
        // O tempo desde o último quadro também conta na hora de acionar a peça.
        var changed=false;
        if (ms && (m.id==="pulso" || m.dados.correio.ciclos[m.id])) {
            var index=m.id==="pulso" ? 0 : 1, channel=m.a[index];
            m.advance(ms);
            changed=channel!==m.a[index];
        }
        if (op===-6) {
            if (changed) draw(m);
            else S.delay(20);
            return 0;
        }
        m.lastOp=op;
        if (op===-2) m.undo();
        if (op===-3) { m.reset(); m.rodas=[0,0,0]; }
        if (op===-4) {
            var cursor=m.cursor; m.reset();
            for (var j=0;j<3;j++) won=m.play(m.rodas[j]);
            m.cursor=cursor;
            if (won) return 2;
        }
        if (op===-5 && m.segredo) m.error="";
        if (op>=0) won=m.play(op);
        draw(m);
        return won ? 2 : 1;
    }
    // Posicao, tamanho e vizinhos do direcional vem da cena mapa.tscn.
    var nodes=layout.botoes, cursor;
    function map(state,goal,path,reset) {
        if (reset || !nodes[cursor]) cursor=nodes[state.route] ? state.route : state.room;
        ui.telas.draw("Mapa",{sala:state.room,nomes:T.rooms,visitados:state.tower.seen,cursor:cursor,
            destino:state.route || "",rota:path,objetivo:goal,placas:T.progress.placas(T.progress.perfil,state.tower)});
        S.present();
    }
    function selectRoom(pad) {
        var r,p;
        if (pad.hitAction) return cursor;
        for (r in nodes) {
            p=nodes[r];
            if (hit(p[2],p[3],p[4],p[5])) { cursor=r; return r; }
        }
        if (pad.dx || pad.dy) cursor=layout.vizinhos[cursor][pad.dx ? (pad.dx<0 ? 0 : 1) : pad.dy<0 ? 2 : 3];
        return "";
    }
    function notes(s,page) {
        var a=T.progress.pistas(T.progress.perfil,s.tower,s.bag), i=(page%a.length+a.length)%a.length;
        ui.telas.draw("Pistas",{nota:a[i],indice:i,total:a.length});
        S.present();
    }
    return {draw:draw,frame:frame,input:input,map:map,selectRoom:selectRoom,notes:notes};
}
module.exports={create:create};
