function route(rooms, from, to, blocked) {
    if (!to || from===to) return [];
    var graph={}, id, i, doors;
    for (id in rooms) {
        graph[id]=[];
        doors=rooms[id].doors;
        for (i=0;i<doors.length;i++) graph[id].push(doors[i].to);
    }
    return gd_shortest_path(null,graph,from,to,blocked || []);
}

// A planta so muda nos cortes. Os simbolos usam coordenadas quantizadas do painel.
function chart(room,view) {
    var b=gd_base(null,room.size[0],room.size[1],view.right[0],view.right[1]);
    var m={layout:layout}, floor=gd_piso(m,b,room.solids);
    return {base:b, floor:floor, walls:floor.map(function(line){return [line[0],line[1]];}),
        point:function(x,y){return gd_projetar(m,b,x,y);}};
}
function create(S) {
    var m={comandos:[],layout:layout,pal:pal}, map, doors, due=0, previous, last;
    // Planta e itens so mudam no corte, na coleta ou ao tracar outra rota.
    var roomTail, stamp=-1, dx=layout.Direcional.x-68, dy=layout.Direcional.y-68;
    var symbols, locations=[], marks=[];
    var handle, offset, saved, pending, mx=layout.Mapa.x-70, my=layout.Mapa.y-69;
    function reset(room,view,next,game) {
        handle=game && game.handle;
        roomTail=game && game.roomTail;
        offset=handle && game.roomTail && S.nativeGrab && S.nativeDraw ? game.roomTail(140*138*2) : -1;
        symbols=saved=pending=null;
        stamp=-1;
        locations=[]; marks=[];
        map=chart(room,view);
        doors=[]; last=null; due=0;
        for (var i=0;i<room.doors.length;i++) {
            var d=room.doors[i];
            doors.push(gd_marca(m,map.base,d.at[0],d.at[1],d.to===next?1:0));
        }
    }
    function read(line) {
        m.comandos.length=0;
        gd_leitura(m,line);
        c3dCanvas(S,m.comandos,true);
        return m.comandos;
    }
    // Na S31, separar a atualizacao do mapa do restante do painel.
    function compass(now,hero,items,foes,force,defer) {
        var b=map.base, i, f, p;
        due=now+110;
        var pois=marks, threats=[], actor=gd_jogador(m,b,hero.x,hero.y,hero.yaw);
        for (i=0;i<items.length;i++) {
            p=items[i];
            if (locations[2*i]!==p.x || locations[2*i+1]!==p.y) break;
        }
        if (i<items.length || items.length!==marks.length) {
            locations=[]; marks=pois=[];
            for (i=0;i<items.length;i++) {
                p=items[i];
                locations.push(p.x,p.y);
                pois.push(gd_projetar(m,b,p.x,p.y));
            }
        }
        for (i=0;i<foes.length;i++) {
            f=foes[i];
            if (f.does!=="morta" && f.does!=="espera")
                threats.push(gd_marca(m,b,f.body.x,f.body.y,f.does==="ataca"?1:0));
        }
        var key=[actor,pois,threats];
        if (!force && gdEq(key,last)) return;
        last=key;
        if (defer && saved && gdEq(saved,pois)) {
            symbols=key;
            return;
        }
        if (offset<0) gd_radar(m,b,map.floor,doors,pois,threats,actor);
        else {
            if (!saved || !gdEq(saved,pois) || !S.nativeDraw(handle,offset,mx,my,140,138)) {
                gd_radar_base(m,map.floor,doors,pois);
                c3dCanvas(S,m.comandos,true);
                m.comandos.length=0;
                saved=S.nativeGrab(handle,offset,mx,my,140,138) ? pois : null;
            }
            gd_radar_movel(m,b,threats,actor);
        }
    }
    // Escalonar o desenho dos controles por no maximo um quadro. Avisos
    // de ataque passam imediatamente, mesmo se ha um quadro na fila.
    var queued;
    function flush() {
        if (!queued) return false;
        c3dCanvas(S,queued,true);
        queued=null;
        return true;
    }
    function pulse(now,hero,items,foes) {
        if (flush()) return true;
        if (symbols) {
            m.comandos.length=0;
            gd_radar_movel(m,map.base,symbols[2],symbols[0]);
            pending=m.comandos;
            m.comandos=[];
            symbols=null;
            return true;
        }
        if (pending) {
            var draw=pending;
            pending=null;
            if (S.nativeDraw(handle,offset,mx,my,140,138)) {
                c3dCanvas(S,draw,true);
                return true;
            }
            saved=last=null;
        }
        if (now<due || !last || offset<0) return false;
        m.comandos.length=0;
        compass(now,hero,items,foes,false,true);
        if (m.comandos.length) c3dCanvas(S,m.comandos,true);
        return true;
    }
    function update(s,now,hero,items,foes,all) {
        m.comandos.length=0;
        // Durante a mensagem de coleta nao ha pulse(). Descartar a planta
        // antiga e seus simbolos antes de apresentar o proprio achado.
        var refresh=all || !last || items.length!==marks.length;
        if (refresh) symbols=saved=pending=null;
        if (all) queued=null;
        else flush();
        m.fundo_pronto=false;
        if (all && offset>=0) {
            // Carimbar apenas o fundo ativo antes de pintar o painel inicial.
            // A planta e o direcional ocupam regioes distintas na sobra da sala.
            stamp=roomTail(140*138*2+136*136*2+64);
            if (stamp>=0) {
                gd_base_direcional(m,true);
                c3dCanvas(S,m.comandos,true);
                m.comandos.length=0;
                if (!S.nativeGrab(handle,stamp,dx,dy,136,136)) stamp=-1;
            }
        }
        if (!refresh && stamp>=0 && previous && s.ativo && previous.ativo &&
            s.correndo===previous.correndo && s.mira===previous.mira && !gdEq(s.vetor,previous.vetor))
            m.fundo_pronto=S.nativeDraw(handle,stamp,dx,dy,136,136);
        gd_painel(m,s,previous,all || !previous);
        if (refresh || (offset<0 && (now>=due || s.alerta!==previous.alerta)))
            compass(now,hero,items,foes,refresh);
        if (m.comandos.length) {
            if (!refresh && !m.fundo_pronto && previous && offset>=0 && !s.mensagem && !previous.mensagem &&
                s.alerta===previous.alerta && s.vida===previous.vida && s.toque===previous.toque &&
                s.ativo===previous.ativo && s.mira===previous.mira && s.nome===previous.nome &&
                s.pendente===previous.pendente && (s.tiro===12)===(previous.tiro===12)) {
                queued=m.comandos;
                m.comandos=[];
            } else c3dCanvas(S,m.comandos,true);
        }
        previous=s;
        return m.comandos;
    }
    function stick(x,y,u,v,guided) {
        return gd_manche(m,x,y,u,v,map.base[2],map.base[3],guided);
    }
    function ammo(value,old) {
        if (queued) return false;
        m.comandos.length=0;
        gd_municao(m,value,old<3 || value<3);
        c3dCanvas(S,m.comandos,true);
        return true;
    }
    return {pulse:pulse,reset:reset,read:read,update:update,stick:stick,ammo:ammo};
}
module.exports={layout:layout,palette:pal,route:route,chart:chart,create:create};
