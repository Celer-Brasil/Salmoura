
function gdEq(a,b) {
    if(a===b) return true;
    if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length) return false;
    for(var i=0;i<a.length;i++) if(!gdEq(a[i],b[i])) return false;
    return true;
}
function gdFind(a,b) {
    for(var i=0;i<a.length;i++) if(gdEq(a[i],b)) return i;
    return -1;
}
function gdHas(a,b) {
    if(Array.isArray(a)) return gdFind(a,b)>=0;
    if(typeof a==="string") return a.indexOf(b)>=0;
    return Object.prototype.hasOwnProperty.call(a,b);
}
function gdErase(a,b) { var i=gdFind(a,b); if(i>=0) a.splice(i,1); }
function gdGet(a,k,b) { return Object.prototype.hasOwnProperty.call(a,k)?a[k]:b; }
function gdAdd(a,b) { return Array.isArray(a)?[a[0]+b[0],a[1]+b[1]]:a+b; }
function gdMul(a,b) { return Array.isArray(a)?[a[0]*b,a[1]*b]:a*b; }
function gdInside(x,y,w,h,p) { return p[0]>=x&&p[1]>=y&&p[0]<x+w&&p[1]<y+h; }
function gdInt(x) { return x<0?Math.ceil(x):Math.floor(x); }

var gdConst={};
function gd_place(m,_offset,_px,_py,_angle){var _c,_s;
_c=Math.cos(_angle);
_s=Math.sin(_angle);
return [((_px+(_offset[0]*_c))-(_offset[1]*_s)),((_py+(_offset[0]*_s))+(_offset[1]*_c)),_offset[2]];
}
function gd_pulso(m,_ms){var _t;
_t=Math.max(0.0,Math.min((_ms/m.duracao_clarao),1.0));
return (1.0-(_t*_t));
}
function gd_progresso(m,_ms){
return Math.max(0.0,Math.min((_ms/m.duracao_onda),1.0));
}
function gd_escala(m,_ms){
return (m.escala_inicial+((m.escala_final-m.escala_inicial)*gd_progresso(m,_ms)));
}
function gd_pulsar(m,_ms,_agua_viva){var _periodo,_t;
_periodo=(_agua_viva?m.periodo_agua:m.periodo_farol);
_t=(0.5+(0.5*Math.cos((((_ms*2.0)*Math.PI)/_periodo))));
if(_agua_viva){
return (0.54+(0.46*_t));
}
return (m.piso_farol+((((1.0-m.piso_farol)*_t)*_t)*_t));
}
var fx={"periodo_farol":3200,"periodo_agua":1450,"piso_farol":0.38,"duracao_clarao":90,"duracao_impacto":140,"impacto":10506264,"duracao_onda":650,"nivel":0.068,"escala_inicial":0.43,"escala_final":1.6,"escala_repouso":0.75,"agua":{"color":1795695,"accent":8512475,"speed":1.0,"height":0.014,"frequency":2.0,"foam":0.26,"detail":0},"impulso":0.06,"boca":{"at":[0.019999999552965164,0.0,-0.2720000147819519],"scale":1.0,"roll":0.0,"pitch":90.00000250447816,"yaw":0.0},"Mira":{"color":16768940,"power":10.0,"at":[0.3199999928474426,-0.1340000033378601,1.340000033378601],"direction":[0.9889363646507263,7.466262275102054e-08,-0.14834050834178925],"type":"spot","outer":24.0,"inner":10.000000139077503},"Disparo":{"color":16758880,"power":7.0,"at":[0.8759999871253967,-0.1340000033378601,1.3660000562667847]},"Retorno":{"color":16746576,"power":4.0,"at":[0.0,0.0,2.5]},"Reflexo":{"color":3066357,"power":1.75,"at":[0.2199999988079071,0.0,0.30000001192092896]},"Farol":{"color":16766868,"power":6.0,"at":[4.699999809265137,4.150000095367432,2.4000000953674316]}};
// Os emissores e as curvas acima vem da cena e dos recursos do Godot.
module.exports = function (g) {
    var shells = [];
    var floor, trail, lit, splash, lastX, lastY, lastYaw, flash, burst, beacon;
    var source, start, lastLight, actor;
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
        },
        update: function () {
            illuminate();
            while (shells.length && shells[0].done()) shells.shift().remove();
            if (!flash || flash.start===g.now) return;
            var energy=gd_pulso(fx,g.now-flash.start);
            if (energy<=0) clearFlash();
            else g.lightPower(5,fx.Disparo.color,fx.Disparo.power*energy);
        },
        hit: function (body) { body.tint(fx.impacto); return g.now+fx.duracao_impacto; }
    };
};
