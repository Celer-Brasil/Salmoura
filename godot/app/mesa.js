// Telas da torre. A mesma geometria atende ao toque e ao direcional.
var T = require("torre");
function create(ui) {
    var S = System, text = ui.text, line = ui.stroke, hit = ui.hit, button = ui.button;
    var ink = ui.ink, salt = ui.salt, sea = ui.sea, dim = ui.dim, gold = ui.gold, rim = ui.rim, panel = ui.panel, teal = ui.teal;
    var letters = "NLSO", stars = [[363,367],[363,245],[661,245],[661,367],[512,161]];
    function at(m,i) {
        if (m.id==="pedido") return [359+i*306,321,133,74];
        if (m.id==="recife") return [392+i%4*80,167+(i>>2)*80,38,38];
        if (m.id==="lastro") return [182+i*132,324,58,81];
        if (m.id === "tubos") return [420+i%3*92,190+Math.floor(i/3)*92,44,44];
        if (m.id === "estrelas") return stars[i].concat([39,39]);
        if (m.id === "rumo") return [[322,183],[430,285],[322,387],[214,285]][i].concat([48,47]);
        return [274+i*238,295,105,125];
    }
    function draw(m) {
        var spec=T.games[m.id], i,j,x,y,v,c,p,q,k,flow,a=m.a, tip="";
        ui.sheet(spec[0]); text(spec[2],512,111,salt,1,5);
        if (m.id==="pedido") {
            for(j=0;j<9;j++) {
                x=208+j*72+Math.floor(j/3)*18;
                S.fillRoundRect(x-32,167,64,46,8,panel);
                if (j<a.length) {
                    if(a[j]) S.fillRoundRect(x-23,185,46,10,4,gold);
                    else S.fillSmoothCircle(x,190,8,sea);
                }
            }
            tip="Transmissão    /    "+a.length+" de 9";
        } else if (m.id==="lastro") {
            text(T.weight(a)+" kg",512,184,T.weight(a)>24 ? gold : salt,2,5);
            tip="Toque novamente para remover um peso.";
        } else if (m.id==="recife") {
            text("SAL",230,258,dim,1,5); text("ÁGUA",792,258,sea,1,5);
            tip="Sem diagonais    /    "+a.length+" de 14";
        } else if (m.id==="estrelas") {
            for (i=0;i<T.edges.length;i++) {
                p=stars[T.edges[i][0]]; q=stars[T.edges[i][1]];
                line(p[0],p[1],q[0],q[1],5,m.used & (1<<i) ? gold : rim);
            }
            tip="Luz atual   /   " + "ABCDE".charAt(a[a.length-1]) + "     " + (a.length-1) + " de 8";
        } else if (m.id==="rumo") {
            for(i=0;i<3;i++) S.drawCircle(322,285,72+i,sea);
            S.fillTriangle(322,222,308,285,336,285,gold);
            S.fillTriangle(322,348,308,285,336,285,teal);
            text("DIÁRIO DE BORDO",719,210,dim,1,5);
            for(i=0;i<5;i++) {
                x=565+i*77;
                S.fillRoundRect(x-32,239,64,86,8,panel);
                text(i<a.length ? letters.charAt(a[i]) : "-",x,282,i<a.length ? gold : rim,2,5);
            }
            tip="Norte, leste, sul e oeste";
        } else if (m.id==="tubos") {
            flow=T.flow(a);
            line(308,190,376,190,17,sea); text("ENTRADA",231,190,sea,1,5);
            line(648,374,716,374,17,flow.ok ? sea : rim); text("SAÍDA",786,374,salt,1,5);
            tip="A água percorre os tubos azuis.";
        } else if (m.id==="portao") tip="Cada giro recua a agulha seguinte. C afeta A.";
        else tip=m.from<0 ? "Escolha a origem." : "Agora escolha o destino.";
        for(i=0;i<m.count;i++) {
            p=at(m,i); x=p[0]; y=p[1]; v=a[i];
            c=i===m.from ? sea : i===m.cursor ? gold : rim;
            if (m.id==="pedido") {
                S.fillRoundRect(x-133,y-74,266,148,14,c);
                S.fillRoundRect(x-129,y-70,258,140,12,teal);
                if (i) S.fillRoundRect(x-54,y-29,108,16,7,gold);
                else S.fillSmoothCircle(x,y-20,12,sea);
                text(i ? "LONGO" : "BREVE",x,y+31,salt,1,5);
            } else if (m.id==="lastro") {
                S.fillRoundRect(x-58,y-80,116,160,12,c);
                S.fillRoundRect(x-54,y-76,108,152,10,a.indexOf(i)>=0 ? gold : panel);
                v=a.indexOf(i)>=0 ? ink : salt;
                S.drawCircle(x,y-40,17,v); S.drawCircle(x,y-40,16,v);
                S.fillRoundRect(x-39,y-27,78,70,7,v);
                text(""+T.weights[i],x,y+7,a.indexOf(i)>=0 ? gold : ink,1,5);
            } else if (m.id==="recife") {
                S.fillRoundRect(x-38,y-38,76,76,8,c);
                S.fillRoundRect(x-34,y-34,68,68,6,i===5 || i===6 ? dim : a.indexOf(i)>=0 ? sea : teal);
                if (i===5 || i===6) S.fillTriangle(x-21,y+14,x,y-20,x+21,y+14,ink);
                else if (i===4) text("X",x,y,gold,1,5);
                else if (a.indexOf(i)>=0) text(""+(a.indexOf(i)+1),x,y,ink,1,5);
            } else if (m.id==="estrelas" || m.id==="rumo") {
                S.fillSmoothCircle(x,y,p[2]-5,c);
                S.fillSmoothCircle(x,y,p[2]-9,panel);
                if (m.id==="estrelas") {
                    if(a[a.length-1]===i) S.fillSmoothCircle(x,y,27,sea);
                    text("ABCDE".charAt(i),x,y,a[a.length-1]===i ? ink : salt,1,5);
                } else text(letters.charAt(i),x,y,salt,2,5);
            } else if (m.id==="tubos") {
                S.fillRoundRect(x-44,y-44,88,88,9,c); S.fillRoundRect(x-41,y-41,82,82,7,panel);
                for(j=0;j<4;j++) if(v & (1<<j)) {
                    q=x+[0,38,0,-38][j]; k=y+[-38,0,38,0][j];
                    line(x,y,q,k,24,rim); line(x,y,q,k,15,flow.wet[i] ? sea : dim);
                }
                S.fillSmoothCircle(x,y,12,flow.wet[i] ? sea : dim);
            } else {
                S.fillRoundRect(x-105,167,210,247,14,c); S.fillRoundRect(x-101,171,202,239,11,panel);
                if (m.id==="portao") {
                    S.fillSmoothCircle(x,y-10,86,rim);
                    S.fillSmoothCircle(x,y-10,79,ink);
                    for(j=0;j<8;j++) {
                        q=j*Math.PI/4;
                        S.fillCircle(x+Math.round(68*Math.sin(q)),y-10-Math.round(68*Math.cos(q)),j?4:7,j?dim:gold);
                    }
                    q=v*Math.PI/4;
                    line(x,y-10,x+Math.round(56*Math.sin(q)),y-10-Math.round(56*Math.cos(q)),8,v?sea:gold);
                    S.fillCircle(x,y-10,10,salt);
                    text("ABC".charAt(i),x,392,salt,1,5);
                } else if (m.id==="tanques") {
                    S.fillRoundRect(x-67,192,134,153,10,ink);
                    k=T.capacities[i];
                    for(j=0;j<k;j++) S.fillRect(x-59,320-j*17,118,14,j<v ? sea : rim);
                    text(v+" / "+k+" L",x,375,salt,1,5);
                } else {
                    S.fillRect(x-6,201,12,136,dim); S.fillRect(x-90,337,180,9,dim);
                    for(j=2,k=0;j>=0;j--) if(a[j]===i) {
                        q=41+j*21;
                        S.fillRoundRect(x-q,300-41*k,2*q,34,8,[gold,sea,0x539a][j]);
                        text(""+(j+1),x,317-41*k,ink,1,5); k++;
                    }
                    text("ABC".charAt(i),x,375,salt,1,5);
                }
            }
        }
        text(m.error || tip,512,463,m.error ? gold : dim,1,5);
        button(151,512,220,"VOLTAR"); button(402,512,220,"DESFAZER"); button(653,512,220,"REINICIAR");
        S.present();
    }
    function input(m,pad) {
        var d=pad.dx || pad.dy*(m.id==="tubos" ? 3 : m.id==="recife" ? 4 : 1), i,p,sel=-1;
        if (pad.back || hit(151,512,220,54)) return -1;
        if (pad.reset || hit(653,512,220,54)) m.reset();
        else if (pad.hitBag || hit(402,512,220,54)) m.undo();
        else if (d) m.cursor=(m.cursor+d+m.count)%m.count;
        else if (pad.hitAction) sel=m.cursor;
        else if (pad.tap) {
            for(i=0;i<m.count;i++) {
                p=at(m,i);
                if(hit(p[0]-p[2],p[1]-p[3],2*p[2],2*p[3])) sel=i;
            }
        } else { S.delay(20); return 0; }
        var won=sel>=0 && m.play(sel);
        draw(m); return won ? 2 : 1;
    }
    var nodes = {lanterna:[512,121], vigia:[512,178], radio:[512,235], atrio:[512,292],
        cartas:[116,292], arquivo:[314,292], oficina:[710,292], bombas:[908,292],
        maquinas:[512,349], corredor:[512,406], alojamento:[277,406], galpao:[747,406]};
    var cursor;
    function map(state,goal,path,reset) {
        var f=state.tower,i,x,y,r,c,p,q,prev=state.room;
        if (reset) cursor=state.route || state.room;
        ui.sheet("MAPA DO ILHÉU");
        S.fillRoundRect(42,111,328,132,14,panel);
        var labels=["Você está aqui","Caminho marcado","Sala visitada"];
        for(i=0;i<3;i++) {
            S.fillRoundRect(64,130+i*38,18,18,4,[gold,sea,teal][i]);
            text(labels[i],100,139+i*38,salt,1,4);
        }
        text("TRAÇAR ROTA",810,124,sea,1,5);
        text("Toque na sala ou use A",810,164,salt,1,5);
        text("Repita para limpar",810,198,dim,1,5);
        text("X abre as pistas",810,231,dim,1,5);
        line(512,121,512,406,6,rim); line(116,292,908,292,6,rim); line(277,406,747,406,6,rim);
        for(i=0;i<path.length;i++) {
            p=nodes[prev]; q=nodes[path[i]];
            line(p[0],p[1],q[0],q[1],6,sea);
            prev=path[i];
        }
        for(r in nodes) {
            x=nodes[r][0]; y=nodes[r][1];
            c=r===state.room ? gold : r===state.route ? sea : f.seen[r] ? teal : panel;
            S.fillRoundRect(x-92,y-22,184,44,9,c);
            if (path.indexOf(r)>=0) S.drawRoundRect(x-91,y-21,182,42,9,sea);
            if (r===cursor) S.drawRoundRect(x-95,y-25,190,50,12,salt);
            text(T.rooms[r],x,y,c===gold || c===sea ? ink : f.seen[r] || path.indexOf(r)>=0 ? salt : dim,1,5);
        }
        text(path.length ? "Destino   "+T.rooms[state.route]+"     /     Próxima   "+T.rooms[path[0]] : goal,512,462,path.length ? sea : gold,1,5);
        text(f.luz ? "Carta "+(f.recife?"9":"?")+"   Oficina "+(f.lastro?"4":"?")+"   Rádio "+(f.pedido?"2":"?") : "Bombas "+(f.tanques?"6":"?")+"    Cartas "+(f.rumo?"8":"?")+"    Rádio "+(f.canal?"4":"?"),320,542,salt,1,5);
        button(611,515,166,"PISTAS"); button(793,515,183,"VOLTAR"); S.present();
    }
    function selectRoom(pad) {
        var r, p, q=nodes[cursor], best=Infinity;
        if (pad.hitAction) return cursor;
        for (r in nodes) {
            p=nodes[r];
            if (hit(p[0]-94,p[1]-27,188,54)) { cursor=r; return r; }
            var dx=p[0]-q[0], dy=p[1]-q[1];
            if ((pad.dx*dx>0 && !dy || pad.dy*dy>0 && !dx) && dx*dx+dy*dy<best) {
                best=dx*dx+dy*dy; cursor=r;
            }
        }
        return "";
    }
    function notes(s,page) {
        var a=[], id, n, l, i, y=180;
        for(id in T.notes) if(s.tower[id]) a.push(T.notes[id]);
        if(s.tower.lastro) a.push(["Guincho","Use o setor da carta, a marca na oficina e o número da resposta de rádio. Confira o mapa."]);
        if(s.tower.estrelas) a.push(["Constelação","Na ordem da luz, leia as placas das bombas, da sala de cartas e do rádio."]);
        if(s.bag.indexOf("bilhete")>=0) a.push(["Bilhete do Anselmo",ui.note]);
        if(!a.length) a.push(["Caderno vazio","Leia os papéis da estação para anotar as pistas."]);
        n=a[(page%a.length+a.length)%a.length];
        ui.sheet("PISTAS   /   "+((page%a.length+a.length)%a.length+1)+" DE "+a.length);
        text(n[0],106,125,gold,1,4);
        for(i=1;i<n.length;i++) {
            l=ui.wrap(n[i],44);
            for(var j=0;j<l.length;j++) { text(l[j],106,y,salt); y+=34; }
            y+=15;
        }
        button(144,511,220,"VOLTAR"); button(402,511,220,"ANTERIOR"); button(660,511,220,"PRÓXIMA",true); S.present();
    }
    return {draw:draw,input:input,map:map,selectRoom:selectRoom,notes:notes};
}
module.exports = {create:create};
