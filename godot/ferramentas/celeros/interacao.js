    function practiceAction(door,check) {
        var action = session.acao_treino(door,!!state.clear,!!state.power,!!state.complete);
        if (check) {
            pad.destination = session.dica_treino(action,!!state.complete);
            return action;
        }
        if (action === "MENU") { mode = "titulo"; screenTitle(); }
        else if (action) mechanism(action === "LENTE");
    }

    // Geometria serializada por author.gd: nome, centro XY, alcance, raio
    // livre, prioridade, indice de porta e indice persistente do item.
    var selection = {}, targets, roles = [], hints = [], targeting = T.targeting;
    var leak, foam, pressure={tempo:0,aviso:""}, alarm={color:0xff5324};
    function refreshTargets() {
        targets = T.targets[state.room];
        var i, a, p, size, s = progress();
        if (leak) { foam.remove(); g.light(2,g.data.lights[2]); }
        leak=null; pressure.aviso="";
        syncProps(s.feitos);
        while (hints.length) hints.pop().star.remove();
        roles.length = targets.length;
        for (i=0; i<targets.length; i++) {
            a = targets[i];
            roles[i] = a[6]>=0 ? "porta" : state.practice ? "" :
                a[7]>=0 && !state.took[a[7]] ? "item" : P.papel(perfil,s,a[0]);
            if (T.drenos[roles[i]]) {
                leak=g.data.spots[a[0]];
                foam=g.spawn("piso",{x:leak[0],y:leak[1],z:0.04,scale:0.75});
                alarm.at=leak;
                alarm.power=1;
                g.light(2,alarm);
            }
            size=P.destaque(perfil,s.feitos,roles[i]);
            if (size>0) {
                p=g.data.spots[a[0]];
                hints.push({x:p[0],y:p[1],star:g.spawn("brilho",{
                    x:p[0],y:p[1],z:p[2]+perfil.altura_indicio,scale:size,yaw:spin
                }).halo(0x603711,17,0)});
            }
        }
    }

    function interact(check) {
        var i, a, d, dx, dy, door, id, j, dist;
        targeting.begin(selection,hero.yaw*RAD);
        for (i=0; i<targets.length; i++) {
            if (!roles[i]) continue;
            a=targets[i]; dx=a[1]-hero.x; dy=a[2]-hero.y;
            door = a[6]>=0;
            dist=dx*dx+dy*dy;
            if (dist>a[3]*a[3] && (!door || dist>selection.exit_distance)) continue;
            if (door && !g.clearLine(hero.x,hero.y,a[1],a[2])) continue;
            targeting.offer(selection,i,dx,dy,a[3],state.practice ? a[3] : a[4],a[5],door);
        }
        if (state.practice) return practiceAction(selection.selected>=0,check);
        if (selection.selected<0) {
            for (i=0; i<foes.length; i++) if (foes[i].does==="morta") {
                targeting.inspect_object(selection,targets.length+i,foes[i].body.x-hero.x,foes[i].body.y-hero.y);
            }
        }
        i=selection.selected;
        j=selection.exit_index;
        if (check && j>=0 && (i<0 || i===j)) {
            d=g.data.doors[targets[j][6]];
            pad.exit=d.to;
            pad.destination=P.aviso_porta(perfil,state.room,d.to,rooms[d.to]);
        }
        if (i<0) return;
        id=i<roles.length ? roles[i] : P.vestigio(perfil,state.tower,T.checkpoint.perfil.ids[foes[i-roles.length].id]);
        d=id==="porta" ? g.data.doors[targets[i][6]] : null;
        if (check) return P.rotulo(perfil,progress(),id,d ? d.to : "",d && d.lock || "");
        if (d) return gate(d);
        if (id==="item") return take(targets[i][7]);
        explore(id);
    }

    function take(index) {
        var l = LOOT[index], id = l[2];
        hero.play("pega", { restart: true, fade: 90 }); hero.busy = "pega"; support.clipe = "";
        state.took[index] = 1; give(id, l[3]); save(); arm(); sfx("coleta");
        refreshTargets();
        say(P.achado(perfil,id,UI.catalog.nomes[id],l[3],"Toque em MIRA para travar ou segure para mirar. Use ATIRAR para disparar."));
    }
