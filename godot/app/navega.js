// O trajeto usa as mesmas passagens que o jogo. Marcar nao libera fechaduras.
function route(rooms, from, to) {
    if (!to || to === from || !rooms[to]) return [];
    var queue = [from], prev = {}, i, j, r, d, path = [];
    prev[from] = from;
    for (i = 0; i < queue.length; i++) {
        r = queue[i];
        for (j = 0; j < rooms[r].doors.length; j++) {
            d = rooms[r].doors[j].to;
            if (prev[d]) continue;
            prev[d] = r;
            if (d === to) {
                while (d !== from) { path.unshift(d); d = prev[d]; }
                return path;
            }
            queue.push(d);
        }
    }
    return [];
}

// Projecao ortografica usando os mesmos eixos que o direcional.
function chart(room, view) {
    var w = room.size[0], h = room.size[1], rx = view.right[0], ry = view.right[1];
    var scale = 110 / Math.max(Math.abs(rx)*w + Math.abs(ry)*h, Math.abs(ry)*w + Math.abs(rx)*h);
    function point(x,y) {
        x -= w/2; y -= h/2;
        return [80+Math.round(scale*(x*rx+y*ry)),261+Math.round(scale*(x*ry-y*rx))];
    }
    var walls = [point(0,0),point(w,0),point(w,h)];
    if (room.name === "corredor") walls.push(point(9.6,h),point(9.6,2.4),point(0,2.4));
    else walls.push(point(0,h));
    return {point:point, walls:walls, rx:rx, ry:ry};
}

function create(ui) {
    var S = System, sea = ui.sea, rim = ui.rim, gold = ui.gold, ink = ui.ink;
    var map, last, due, doors, items, threats, tracked;
    function reset(room, view, next) {
        map = chart(room,view);
        doors = []; items = []; threats = []; last = ""; due = 0; tracked = next;
        for (var i=0; i<room.doors.length; i++) {
            var d=room.doors[i];
            doors.push({p:map.point(d.at[0],d.at[1]), route:d.to===next});
        }
    }
    function update(now, hero, props, foes, force, practice) {
        if (!force && now < due) return;
        due = now + 90;
        var h = map.point(hero.x,hero.y), i, p, q, e, turn = Math.round(hero.yaw/12);
        var key = h.join(",")+":"+turn;
        items.length = threats.length = 0;
        for (i=0; i<props.length; i++) {
            p=map.point(props[i].x,props[i].y);
            items.push(p); key+="i"+p.join(",");
        }
        for (i=0; i<foes.length; i++) {
            e=foes[i];
            if (e.does==="morta" || e.does==="espera") continue;
            p=map.point(e.body.x,e.body.y);
            p.push(e.does==="ataca" ? 1 : 0);
            threats.push(p); key+="f"+p.join(",");
        }
        if (!force && key===last) return;
        var caption = force || !last;
        last=key;
        S.fillRoundRect(10,192,140,138,16,rim);
        S.fillRoundRect(12,194,136,134,14,ui.panel);
        S.drawCircle(80,261,54,0x19a7);
        S.drawLine(18,261,142,261,0x19a7); S.drawLine(80,201,80,321,0x19a7);
        for (i=0; i<map.walls.length; i++) {
            p=map.walls[i]; q=map.walls[(i+1)%map.walls.length];
            ui.stroke(p[0],p[1],q[0],q[1],2,ui.dim);
        }
        for (i=0; i<items.length; i++) {
            p=items[i]; S.fillRect(p[0]-3,p[1]-1,7,3,ui.salt); S.fillRect(p[0]-1,p[1]-3,3,7,ui.salt);
        }
        for (i=0; i<doors.length; i++) {
            p=doors[i].p;
            S.fillRect(p[0]-5,p[1]-5,11,11,ink);
            S.fillRect(p[0]-3,p[1]-3,7,7,doors[i].route ? sea : gold);
            if (doors[i].route) S.drawCircle(p[0],p[1],9,sea);
        }
        for (i=0; i<threats.length; i++) {
            p=threats[i]; S.fillCircle(p[0],p[1],4,ui.red);
            if (p[2]) S.drawCircle(p[0],p[1],8,ui.red);
        }
        var a=turn*Math.PI/15, x=Math.cos(a), y=Math.sin(a);
        var dx=x*map.rx+y*map.ry, dy=x*map.ry-y*map.rx;
        S.fillCircle(h[0],h[1],6,ink);
        S.fillTriangle(h[0]+9*dx,h[1]+9*dy,h[0]-5*dx-5*dy,h[1]-5*dy+5*dx,
            h[0]-5*dx+5*dy,h[1]-5*dy-5*dx,0xffff);
        if (caption) {
            S.fillRoundRect(20,334,120,34,10,ui.teal);
            ui.text(practice ? "TREINO" : tracked ? "ROTA" : "MAPA",80,351,ui.salt,1,5);
        }
    }
    return {reset:reset, update:update};
}
module.exports = {route:route,chart:chart,create:create};
