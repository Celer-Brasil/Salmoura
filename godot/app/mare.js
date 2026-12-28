// Perturbacoes na agua e luz direcional do sinalizador na campanha.
module.exports = function (g) {
    var floor, trail, lit, splash, lastX, lastY, lastYaw, foot;
    function ring(hero) {
        return g.spawn("piso",{x:hero.x,y:hero.y,z:.068}).shader("water",
            {color:0x1b666f,accent:0x81e3db,height:.014,frequency:2,foam:.26,detail:0});
    }
    return {
        room: function (wet,hero) {
            lit=false; splash=0; trail=null; foot=.115;
            floor=wet ? ring(hero) : null;
        },
        drain: function () {
            if (trail) { trail.remove(); trail=null; }
            if (floor) { floor.remove(); floor=null; }
        },
        step: function (hero) {
            if (!floor) return;
            // Alternar os pes. O anel anterior permanece no ponto do impacto.
            var a=hero.yaw*Math.PI/180, x=hero.x-foot*Math.sin(a), y=hero.y+foot*Math.cos(a);
            foot=-foot;
            if (splash>g.now) {
                var next=trail || ring(hero);
                trail=floor; trail.end=splash; floor=next;
            }
            splash=g.now+650;
            floor.move(x,y).ripple(x,y,.06);
        },
        wake: function (hero) {
            if (!floor) return;
            var left=splash-g.now;
            if (trail) {
                if (trail.end<=g.now) { trail.remove(); trail=null; }
                else trail.scale(1.6-(trail.end-g.now)*.0018);
            }
            if (left>0) floor.scale(1.6-left*.0018);
            else floor.move(hero.x,hero.y).scale(.75);
        },
        aim: function (hero,on) {
            if (on) {
                // Nao reenvia o cone por oscilacoes menores que um grau.
                if (lit && hero.x===lastX && hero.y===lastY && Math.abs(hero.yaw-lastYaw)<1) return;
                lastX=hero.x; lastY=hero.y; lastYaw=hero.yaw;
                var a=hero.yaw*Math.PI/180, x=Math.cos(a), y=Math.sin(a);
                g.light(3,{type:"spot",at:[hero.x+.32*x,hero.y+.32*y,1.34],direction:[x,y,-.15],
                    inner:10,outer:24,color:0xffdfac,power:10});
            } else if (lit) g.light(3,g.data.lights[3]);
            lit=on;
        }
    };
};
