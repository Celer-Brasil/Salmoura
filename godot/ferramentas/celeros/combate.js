    // Aplicacao dos resultados de acoes.gd aos objetos e ao audio da C3D.
    function contact(x,y) {
        var cycle = cfg.marcas.passos[hero.clip];
        if (!cycle) { support.clipe = ""; return; }
        var dx = hero.x-x, dy = hero.y-y;
        var point = A.contato(cfg,support,hero.clip,Math.round(hero.elapsed()%cycle.duration),dx*dx+dy*dy>0.0000001);
        if (point.length) { sfx(state.room==="bombas" && !state.tower.tanques ? "agua" : "passo"); mare.step(hero,point); }
    }
    var tensao, corridaAudivel, dazzled, countered=0, freeze=0, lamps={fase:0}, kept={};
    function walk(dt) {
        corridaAudivel=false; dazzled=null;
        var x = hero.x, y = hero.y;
        if (hero.busy) { if (hero.done()) hero.busy = null; else return; }
        if (pad.dodge && !dodge.active()) {
            var threat = pad.on ? null : closest();
            var dir = A.rumo_esquiva(cfg,pad.on ? pad.wx : 0,pad.on ? pad.wy : 0,hero.yaw*RAD,
                threat ? hero.x-threat.x : 0,threat ? hero.y-threat.y : 0);
            if (dodge.start(state.time,dir)) {
                hero.move(hero.x,hero.y,dir/RAD);
                hero.play("esquiva",{restart:true});
                support.clipe=""; gatilho.ate=-1; sfx(state.room==="bombas" && !state.tower.tanques ? "agua" : "passo"); mare.step(hero,[0,0]);
            }
        }
        if (dodge.move(dt*1000,advance)) return;
        var aiming = !!(pad.aim && gun), yaw = hero.yaw, direction = Math.atan2(pad.wy || 0,pad.wx || 0);
        var speed = A.velocidade(cfg,pad.on ? pad.radius : 0,!!pad.run,aiming,state.life);
        if (pad.on) yaw = A.girar(cfg,yaw*RAD,direction,cfg.giro,dt)/RAD;
        advance(pad.on ? pad.wx*speed*dt : 0,pad.on ? pad.wy*speed*dt : 0);
        var target = dazzled = aiming ? closest() : null;
        if (target) yaw = C3D.heading(hero.x,hero.y,target.x,target.y);
        hero.move(hero.x,hero.y,yaw);
        var clip = A.postura(cfg,aiming,!!pad.on,!!pad.run,C3D.delta(yaw,direction/RAD)*RAD);
        corridaAudivel=clip==="corre" && (hero.x!==x || hero.y!==y);
        // Soltar a mira nao deve baixar a mao enquanto o clarao segue o cano.
        if (hero.clip !== clip && (hero.clip !== "atira" || hero.elapsed() >= cfg.intervalo_tiro)) hero.play(clip);
        if (aiming) {
            pad.locked = !!target;
            if ((pad.hitAction || gatilho.ate>=0) && A.gatilho(cfg,gatilho,state.time,!!pad.hitAction,!!target,state.ammo)) shoot();
            contact(x,y);
            return;
        }
        gatilho.ate = -1;
        contact(x,y);
        if (pad.hitAction) interact(false);
    }

    // O inventario e os dialogos ainda desenham quadros. Conservar a fase do ataque.
    function pauseHunt(paused) {
        for (var i=0; i<foes.length; i++) {
            var b=foes[i].body;
            if (foes[i].life>0) b.play(b.clip,{speed:paused ? 0 : 1});
        }
    }

    function probe(f,dx,dy) {
        var b = f.body;
        return g.clearLine(b.x,b.y,b.x+dx,b.y+dy);
    }

    // O exportador verificou as paredes. Se outro corpo bloquear, espere no trecho.
    function patrol(f,dt) {
        var b = f.body, phase = f.fase;
        A.ronda(cfg,f,f.route,dt);
        for (var i=0; i<foes.length; i++) if (foes[i] !== f && foes[i].life > 0) {
            var x = f.rx-foes[i].body.x, y = f.ry-foes[i].body.y;
            if (x*x+y*y < .56*.56) { f.fase = phase; return; }
        }
        var dx = f.rx-b.x, dy = f.ry-b.y;
        if (dx*dx+dy*dy < 1e-8) return;
        var yaw = A.girar(cfg,b.yaw*RAD,Math.atan2(dy,dx),cfg.giro_criatura,dt)/RAD;
        b.move(f.rx,f.ry,yaw);
        if (b.clip !== "anda") b.play("anda");
    }

    function hunt(f,dt) {
        var b = f.body, dx = hero.x-b.x, dy = hero.y-b.y;
        if (f.glow && g.now > f.glow) { f.glow = 0; b.tint(0).halo(0,0); }
        if (f.does === "morta") return;
        var d2=dx*dx+dy*dy;
        if (state.practice ? f.does==="espera" && !f.wake && d2>=f.raio*f.raio :
            !A.perceber(cfg,f,d2,corridaAudivel,!!(pad.aim && gun),tensao)) {
            if (f.route) patrol(f,dt);
            return;
        }
        var prev = f.does, way = C3D.heading(b.x,b.y,hero.x,hero.y);
        var dist = Math.sqrt(d2), timed = prev === "ataca" || prev === "dor";
        var ms = timed ? b.elapsed() : 0, done = timed && ms >= b.info.clips[b.clip].ms;
        var clear = prev !== "dor" && (prev !== "espera" || dist < f.raio) && g.clearLine(b.x,b.y,hero.x,hero.y);
        if (prev === "espera" && f.route) {
            if (!f.wake && !clear) { patrol(f,dt); return; }
            if (b.clip === "anda") b.play("parada");
        }
        f.ofusca = dazzled===b;
        A.perseguir(cfg,f,dt,dist,C3D.delta(b.yaw,way)*RAD,clear,ms,done);
        if (f.alerta && !warning) warning = f.ray ? "Bote da Arraia! Esquive" : "Golpe do Crosta! Esquive";
        if (prev !== f.does) {
            if (f.does === "ataca") b.play("ataca",{restart:true});
            if (prev === "espera") sfx("despertar");
        }
        var yaw = b.yaw, steering;
        if (f.andar) {
            var heading = way*RAD;
            if (f.agent && f.passo > 0) {
                navNext(g.data.navigation,f.agent,b.x,b.y,hero.x,hero.y);
                if (f.agent.turn) {
                    dx=f.agent.x-b.x; dy=f.agent.y-b.y;
                    heading=Math.atan2(dy,dx);
                    f.passo=Math.min(f.passo,Math.sqrt(dx*dx+dy*dy));
                } else if (f.agent.blocked) f.passo=0;
                steering=heading;
            } else if (!clear) heading=A.contornar(cfg,f,way*RAD,probe);
            yaw = A.girar(cfg,b.yaw*RAD,heading,cfg.giro_criatura,dt)/RAD;
        }
        if (f.andar || f.passo !== 0) {
            if (steering === undefined) steering=yaw*RAD;
            var p = g.slide(b.x+Math.cos(steering)*f.passo,b.y+Math.sin(steering)*f.passo,.28);
            if (f.andar) for (var i=0;i<foes.length;i++) if (foes[i] !== f && foes[i].does !== "morta") {
                var ex = p.x-foes[i].body.x, ey = p.y-foes[i].body.y, m = Math.sqrt(ex*ex+ey*ey);
                if (m < .6 && m > .01) p = g.slide(p.x+ex/m*.02,p.y+ey/m*.02,.28);
            }
            b.move(p.x,p.y,yaw);
            if (f.andar && b.clip !== "anda") b.play("anda");
        }
        if (f.acertou) struck(way);
    }

    function struck(way,burn) {
        var safe = dodge.safe(), hp = burn ? Math.max(0,state.life-burn) : A.ferimento(cfg,state.life,safe,hero.busy === "dor" || hero.busy === "cai");
        if (safe) evaded = state.time+850;
        if (hp === state.life) return;
        state.life = hp; sfx("golpe");
        var p = g.slide(hero.x+Math.cos(way*RAD)*cfg.recuo,hero.y+Math.sin(way*RAD)*cfg.recuo,RADIUS);
        hero.move(p.x,p.y); support.clipe = ""; hero.busy = hp ? "dor" : "cai"; hero.play(hero.busy,{restart:true});
    }
