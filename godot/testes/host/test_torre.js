// Prova os mecanismos pelo mesmo estado usado pelo app. Nao precisa de Blender.
"use strict";
const assert = require("node:assert/strict");
const T = require(process.argv[2]+"/torre");
const {rooms} = require(process.argv[2]+"/models");
assert.equal(Object.keys(rooms).length,23);
const seen = new Set();
function visit(name) {
    if (seen.has(name)) return;
    seen.add(name);
    for (const {to,spawn:[x,y]} of rooms[name].doors) {
        const back = rooms[to].doors.find(d => d.to===name);
        assert.ok(back, name+" -> "+to);
        assert.ok(Math.hypot(x-back.at[0],y-back.at[1]) < 1, "chegada longe da porta em "+to);
        for (const [a,b,c,d] of rooms[to].solids)
            assert.ok(Math.hypot(Math.max(a-x,0,x-c), Math.max(b-y,0,y-d)) >= .27, "colisao em "+to);
        visit(to);
    }
}
visit("galpao");
assert.equal(seen.size,23);
const routes = {tubos:"0122333455678", aneis:"02012102101202", tanques:"01122012011220",
    estrelas:"12302413", rumo:"01210", pedido:"000111000", lastro:"035", portao:"0011111",
    recife:[1,2,3,7,11,15,14,10,9,13,12,8,4]};
for (const [id,seq] of Object.entries(routes)) {
    const m=T.create(id);
    const snapshot=()=>JSON.stringify([m.a,m.from,m.used]);
    const start=snapshot();
    for(let j=0;j<seq.length;j++) {
        const before=snapshot(), won=m.play(+seq[j]);
        assert.equal(won,j===seq.length-1,id+" passo "+j);
        if (m.from<0 && (id==="tanques" || id==="aneis")) {
            m.undo(); m.play(+seq[j-1]);
        } else m.undo();
        assert.equal(snapshot(),before,id);
        m.play(+seq[j]);
    }
    m.reset(); assert.equal(snapshot(),start);
}
const reef=T.create("recife");
for(const i of [0,4,5,6,7,15]) assert.equal(reef.play(i),false);
assert.deepEqual(reef.a,[0]);
const rings=T.create("aneis");
for(const i of [0,1,0,1]) rings.play(i);
assert.deepEqual(rings.a,[1,0,0]);
const stars=T.create("estrelas");
stars.play(1); stars.play(0);
assert.deepEqual(stars.a,[0,1]);
const tank=T.create("tanques");
for(let i=0;i<200;i++) {
    tank.play((i+Math.floor(i/7))%3);
    assert.equal(tank.a.reduce((x,y)=>x+y),8);
    assert.ok(tank.a.every((v,j)=>v>=0 && v<=T.capacities[j]));
}
// A soma dos quatro totais de cada eixo deve determinar uma unica grade.
let solutions=0;
for(let mask=0;mask<65536;mask++) {
    const counts=[0,0,0,0,0,0,0,0];
    for(let i=0;i<16;i++) if(mask & (1<<i)) {
        counts[i>>2]++;
        counts[4+i%4]++;
    }
    if(counts.every((n,i)=>n===T.sal.totais[i])) solutions++;
}
assert.equal(solutions,1);
console.log("OK: portas reciprocas, 23 ambientes, desfazer, reiniciar e solucao unica dos cristais.");
