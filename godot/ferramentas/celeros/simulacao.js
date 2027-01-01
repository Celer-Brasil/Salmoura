    var RADIUS = 0.27, lastTime = 0, support = {clipe:"",fase:-1};
    function advance(moveX, moveY) {
        var p = g.slide(hero.x + moveX, hero.y + moveY, RADIUS);
        for (var i = 0; i < foes.length; i++) if (foes[i].does !== "morta") {
            var dx = p.x - foes[i].body.x, dy = p.y - foes[i].body.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < 0.5 && d > 0.01) p = g.slide(foes[i].body.x + dx * 0.5 / d, foes[i].body.y + dy * 0.5 / d, RADIUS);
        }
        hero.move(p.x, p.y);
    }
    // Reaproveitar os campos de consulta entre quadros, sem copiar o elenco.
    var aimQuery = {};
    function measureTarget(i,q) {
        var f = foes[i];
        if (f.life <= 0) return false;
        q.dx = f.body.x-hero.x; q.dy = f.body.y-hero.y;
        return true;
    }
    function targetVisible(i) {
        var b = foes[i].body;
        return g.clearLine(hero.x,hero.y,b.x,b.y);
    }
    function closest() {
        var i = A.selecionar(cfg,aimQuery,foes.length,false,0,measureTarget,targetVisible);
        return i >= 0 ? foes[i].body : null;
    }
    function shoot() {
        if (state.ammo < 1) { sfx("vazio"); return; }
        state.ammo--; hero.play("atira", { restart: true });
        shotAt=g.now; mare.fire(hero);
        var hit = A.selecionar(cfg,aimQuery,foes.length,true,hero.yaw*RAD,measureTarget,targetVisible);
        for (var i = 0; i < foes.length; i++) foes[i].wake = true;
        sfx(hit >= 0 ? "acerto" : "disparo");
        if (hit >= 0) wound(foes[hit],aimQuery.dano);
    }
    function wound(f, n) {
        A.ferir(cfg,f,n);
        freeze=A.pausa(cfg,f);
        if (f.contra) countered=state.time+900;
        f.glow = mare.hit(f.body);
        if (f.life > 0) { f.body.play("dor", { restart: true }); return; }
        if (pad.aim) pad.locked=!!closest();
        f.body.play("cai", { restart: true }); f.body.shadow(0);
        state.dead[f.id] = [f.body.x, f.body.y, f.body.yaw];
        if (state.practice && state.dead.corredor0 && state.dead.corredor1) {
            state.clear = true; sight = {}; gatilho.ate = -1;
        }
    }

    function surge(ms) {
        var dx=hero.x-leak[0], dy=hero.y-leak[1];
        var burn=P.vazamento(perfil,pressure,ms,dx*dx+dy*dy,dodge.safe());
        var energy=1+Math.floor(5*pressure.tempo/perfil.intervalo_jato);
        if (energy!==alarm.power) {
            alarm.power=energy;
            g.lightPower(2,alarm.color,energy);
            foam.scale(0.75+(energy-1)*0.35);
        }
        warning=pressure.aviso;
        if (burn) struck(Math.atan2(dy,dx)/RAD,burn);
    }
    var haunt, ghost, circle;
    function apparition(ms) {
        var s = haunt;
        if (!s.ativa) return;
        A.reflexo(cfg,s,ms,hero.x,hero.y,dodge.safe(),state.life,state.ammo);
        state.life += s.cura - s.dano;
        state.ammo += s.bonus;
        if (s.concluiu) state.tower[s.marco] = true;
        if (s.som) sfx(s.som);
        if (!warning) warning = s.aviso;
        if (!s.visivel) {
            if (ghost) { ghost.remove(); circle.remove(); ghost = circle = null; }
            return;
        }
        if (!ghost) {
            ghost = g.spawn("outra",{x:s.gx,y:s.gy}).play(s.fugir?"saltar":"ouvir",{fade:0,speed:0,mode:"once"});
            circle = g.spawn(s.fugir?"cerco":"silencio",{x:s.tx,y:s.ty});
        }
        ghost.move(s.gx,s.gy,s.giro/RAD).lift(s.altura).seek(s.pose*1000).halo(s.halo,s.raio,1.47);
        circle.move(s.tx,s.ty,s.angulo/RAD).scale(s.anel).lift(s.etapa===3?-0.3:0.045);
    }
    function tick(ms) {
        var dt = ms / 1000, i;
        state.time += ms; warning = "";
        if (state.time<countered) warning="CONTRAGOLPE!";
        walk(dt);
        if (mode !== "jogo" || message) return;
        tensao.nivel=0;
        if (leak) surge(ms);
        for (i = 0; i < foes.length && state.life > 0; i++) hunt(foes[i], dt);
        if (state.life <= 0) { transition("morte"); return; }
        apparition(ms);
        mare.lamps(A.oscilar(cfg,lamps,ms,tensao.nivel,!!haunt.visivel));
        if (!state.practice) {
            var som=A.escutar(cfg,tensao,ms,state.room);
            if (som && !haunt.aviso) sfx(som);
            if (!warning) warning=tensao.aviso;
        }
        mare.wake(hero);
        mare.aim(hero,!!(pad.aim && gun && !hero.busy && !dodge.active()));
        spin = (spin + perfil.giro_indicio * dt) % 360;
        for (i = 0; i < hints.length; i++) hints[i].star.move(hints[i].x, hints[i].y, spin);
        mare.update();
        frameRoom();
    }
    function begin(s,lines) {
        if (!g) {
            title.close();
            g = C3D.open({ dir: S.appDir(), pack: "models", kb: 2560, x: X, y: Y, w: W, h: H, gain: 0.66 });
            mare = require("mare")(g);
        }
        state = s; dodge = A.createDodge();
        restoreProgress();
        mode = "jogo"; S.fillScreen(INK); g.fade(0); g.crop(H);
        enter(state.room, state.x, state.y, state.yaw); frameHud(true);
        if (!state.took.start) { state.took.start = 1; save(true); lines = session.paginas(); }
        transition("entrada",null,lines);
    }
