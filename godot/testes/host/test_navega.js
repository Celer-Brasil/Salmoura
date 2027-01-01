// Percorre todas as combinacoes do mapa real e as bases de movimento do pacote.
const assert = require("node:assert/strict");
const dir = process.argv[2];
const {rooms} = require(dir+"/models");
const {route,chart} = require(dir+"/navega");
const {createDodge} = require(dir+"/movimento");
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+" != "+b);
let routes=0;
for (const [name, room] of Object.entries(rooms)) {
    for (const dest of Object.keys(rooms)) {
        const path=route(rooms,name,dest);
        assert.deepEqual(path,route(rooms,dest,name).reverse().slice(1).concat(name===dest ? [] : [dest]));
        assert.equal(new Set(path).size,path.length);
        let at=name;
        for (const step of path) {
            assert.ok(rooms[at].doors.some(d=>d.to===step));
            at=step;
        }
        assert.equal(at,dest); routes++;
    }
    for (const view of room.views) {
        const map=chart({...room,name},view), [cx,cy]=room.size.map(d=>d/2);
        for(const [x,y] of map.walls) assert.ok(x>=25 && x<=135 && y>=206 && y<=316);
        const [a,b]=view.right;
        const right=map.point(cx+a,cy+b), up=map.point(cx-b,cy+a);
        assert.ok(right[0]>80 && up[1]<261);
        assert.equal(right[1],261); assert.equal(up[0],80);
    }
}
assert.deepEqual(route(rooms,"estufa","cupula",["telegrafo"]),["fundicao","doca","aquario","cupula"]);
assert.deepEqual(route(rooms,"estufa","cupula",[]),["telegrafo","cupula"]);
assert.deepEqual(route(rooms,"atrio",undefined),[]);
assert.deepEqual(route(rooms,"atrio","inexistente"),[]);
assert.deepEqual(route(rooms,"atrio","alojamento"),["maquinas","corredor","alojamento"]);
for (const ms of [16,33,50,73,100]) {
    const d=createDodge();
    let x=0, y=0;
    const advance=(dx,dy)=>{assert.ok(Math.hypot(dx,dy)<=.181); x+=dx; y+=dy;};
    assert.ok(!d.safe() && d.start(1000,Math.PI/3));
    assert.equal(d.charge(1000),0);
    for (let t=0;t<300;t+=ms) {
        assert.ok(d.move(ms,advance));
        assert.equal(d.safe(),t+ms<=200);
    }
    close(x,.66); close(y,1.32*Math.sin(Math.PI/3));
    assert.ok(!d.move(ms,advance) && !d.active());
    assert.ok(!d.start(2799,0));
    assert.equal(d.charge(2800),12);
    assert.ok(d.start(2800,0));
}
console.log("OK:", routes, "rotas, minimapa e esquiva de 16 a 100 ms por quadro.");
