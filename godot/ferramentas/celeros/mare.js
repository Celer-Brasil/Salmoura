// Os emissores e as curvas acima vem da cena e dos recursos do Godot.
module.exports = function (g) {
    var shells = [];
    var floor, trail, lit, splash, lastX, lastY, lastYaw, flash, burst, beacon;
    var source, start, lastLight, actor, energy;
    function illuminate() {
        if (!source || g.now-lastLight<50) return;
        lastLight=g.now;
        if (source===fx.Reflexo) beacon=point(source,actor);
        beacon.power=source.power*gd_pulsar(fx,g.now-start,source===fx.Reflexo);
        g.light(4,beacon);
    }
    function ring(hero) {
        return g.spawn("piso",{x:hero.x,y:hero.y,z:fx.nivel}).shader("water",fx.agua);
    }
    function point(source,hero) {
        return {at:gd_place(fx,source.at,hero.x,hero.y,hero.yaw*Math.PI/180),
            color:source.color,power:source.power};
    }
    function clearFlash() {
        if (!flash) return;
        flash.remove();
        flash = burst = null;
        g.torchFlash(0);
        g.light(5,g.data.lights[5]);
    }
    function aim(hero,on) {
        if (on) {
            // Nao reenvia o cone por oscilacoes menores que um grau.
            if (lit && hero.x===lastX && hero.y===lastY && Math.abs(hero.yaw-lastYaw)<1) return;
            lastX=hero.x; lastY=hero.y; lastYaw=hero.yaw;
            var l=point(fx.Mira,hero);
            l.type="spot"; l.inner=fx.Mira.inner; l.outer=fx.Mira.outer;
            l.direction=gd_place(fx,fx.Mira.direction,0,0,hero.yaw*Math.PI/180);
            g.light(3,l);
        } else if (lit) g.light(3,g.data.lights[3]);
        lit=on;
    }
    return {
        room: function (wet,hero,returning,tower) {
            // g.clear() e g.room() ja liberaram os objetos e repuseram as seis luzes.
            shells = [];
            energy=-1;
            g.torchFlash(0);
            g.torch(hero,fx.lanterna);
            lit=false; splash=0; trail=flash=burst=null;
            floor=wet ? ring(hero) : null;
            actor=hero; start=lastLight=g.now;
            source=returning ? (tower ? null : fx.Retorno) : (wet ? fx.Reflexo : null);
            beacon=source ? point(source,hero) : returning ? fx.Farol : null;
            if (beacon) g.light(4,beacon);
        },
        ignite: function () { source=null; beacon=fx.Farol; g.light(4,beacon); },
        suspend: function () { aim(null,false); clearFlash(); },
        drain: function () {
            if (trail) { trail.remove(); trail=null; }
            if (floor) { floor.remove(); floor=null; }
            clearFlash(); lit=false;
            if (source===fx.Reflexo) { source=beacon=null; g.light(4,g.data.lights[4]); }
            if (beacon) g.light(4,beacon);
        },
        step: function (hero,offset) {
            if (!floor) return;
            var p=gd_place(fx,[offset[0],offset[1],0],hero.x,hero.y,hero.yaw*Math.PI/180);
            if (splash>g.now) {
                var next=trail || ring(hero);
                trail=floor; trail.end=splash; floor=next;
            }
            splash=g.now+fx.duracao_onda;
            floor.move(p[0],p[1]).ripple(p[0],p[1],fx.impulso);
        },
        wake: function (hero) {
            if (!floor) return;
            if (trail) {
                if (trail.end<=g.now) { trail.remove(); trail=null; }
                else trail.scale(gd_escala(fx,g.now+fx.duracao_onda-trail.end));
            }
            if (splash>g.now) floor.scale(gd_escala(fx,g.now+fx.duracao_onda-splash));
            else floor.move(hero.x,hero.y).scale(fx.escala_repouso);
        },
        aim: aim,
        fire: function (hero) {
            clearFlash();
            if (shells.length===3) shells.shift().remove();
            shells.push(g.spawn("estojo",{x:hero.x,y:hero.y,yaw:hero.yaw,clip:"voo"}));
            var b=fx.boca, p=b.at;
            flash=g.spawn("clarao",{slot:21,x:p[0],y:p[1],z:p[2],yaw:b.yaw,scale:b.scale});
            flash.tilt(b.pitch,b.roll).attach(hero,"maoD");
            flash.start=g.now;
            burst=point(fx.Disparo,hero);
            g.light(5,burst);
            g.torchFlash(gd_estrobo(fx,0));
        },
        update: function () {
            illuminate();
            // A lente ofusca a camera quando Dalva olha para ela. O halo parte do quadril, a 0,93 m.
            var r=g.data.views && g.current>=0 && g.data.views[g.current].right, a=actor.yaw*Math.PI/180;
            var k=r ? gd_ofuscar(fx,Math.cos(a)*r[1]-Math.sin(a)*r[0]) : 0;
            actor.halo(k ? 0x6b5636 : 0,k,0.70);
            while (shells.length && shells[0].done()) shells.shift().remove();
            if (!flash || flash.start===g.now) return;
            var pulse=gd_pulso(fx,g.now-flash.start);
            if (pulse<=0) clearFlash();
            else {
                g.lightPower(5,fx.Disparo.color,fx.Disparo.power*pulse);
                g.torchFlash(gd_estrobo(fx,g.now-flash.start));
            }
        },
        // Cada degrau refaz a paleta e a tela. Enviar apenas mudancas.
        lamps: function (k) {
            if (k===energy) return;
            energy=k;
            g.night(fx.penumbra,k);
        },
        hit: function (body) { body.tint(fx.impacto).halo(fx.impacto,44,0.15); return g.now+fx.duracao_impacto; }
    };
};
