// Compara os controles do pacote com os eixos gravados para o renderizador.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const dir = process.argv[2];
const movement = require(dir + "/movimento").create();
const rooms = require(dir + "/models").rooms;
function steer(view, x, y, digitalRadius, ms=22) {
    const p = {};
    movement.read(p, x, y, digitalRadius);
    movement.update(p, view, ms);
    return p;
}
function close(a, b) { assert.ok(Math.abs(a - b) < 1e-5, a + " != " + b); }
let count = 0;
for (const [name, room] of Object.entries(rooms)) {
    const bin = fs.readFileSync(dir + "/" + name + ".bin");
    room.views.forEach((view, i) => {
        const base = 16 + 580*i;
        const axis = k => [bin.readFloatLE(base + k*4), bin.readFloatLE(base + k*4 + 4)];
        for (const [x, y, k] of [[1,0,3], [0,-1,9], [-1,0,3], [0,1,9]]) {
            movement.reset();
            const p = steer(view,x,y);
            const [a,b] = axis(k);
            close((p.wx*a + p.wy*b)/Math.hypot(a,b), x-y);
            close(Math.hypot(p.wx,p.wy), 1);
        }
        const diagonal = steer(view,1,1);
        close(Math.hypot(diagonal.wx,diagonal.wy), 1);
        close(diagonal.radius, 1);
        count++;
    });
}
assert.equal(count, 27);
// O corredor nao cruza o eixo nem volta para o enquadramento anterior.
for (const [i,v] of rooms.corredor.views.entries()) {
    close(v.right[0],1); close(v.right[1],0);
    assert.equal(v.zone.length,1);
    if (i<2) assert.ok(v.signs.some(([j])=>j===1),"porta do alojamento");
}
{
    const [west,east] = rooms.atrio.views;
    assert.ok(west.zone[0][2] > east.zone[0][0]);
    for (const view of [west,east]) {
        movement.reset();
        close(steer(view,-1,0).wx,-1);
        steer(view,0,0);
        close(steer(view,1,0).wx,1);
        steer(view,0,0);
        close(steer(view,0,-1).wx,0);
    }
}
const [a,b] = rooms.vigia.views;
movement.reset();
const start = steer(a,0,-1);
const dot = p => p.wx*start.wx + p.wy*start.wy;
close(dot(steer(b,0,-1)),1);
assert.ok(dot(steer(b,.09,-.95)) > .99);
assert.ok(!steer(b,.1,.1).on);
assert.ok(dot(steer(b,0,-1)) < -.8);
// Redirecionamento progressivo depois de uma troca de quase 180 graus.
for (const ms of [16,22,33,50,100]) {
    movement.reset();
    let prev = steer(b,0,-1);
    for (let i=0;i<50;i++) close(dot(steer(a,.04,-1)),dot(prev)/Math.hypot(1,.04));
    prev = steer(a,0,-1);
    for (let t=0;t<160;t+=ms) {
        const next = steer(a,1,0,0,ms);
        assert.ok(next.wx*prev.wx+next.wy*prev.wy >= Math.cos(Math.PI*ms/120)-1e-6);
        close(Math.hypot(next.wx,next.wy),1);
        prev = next;
    }
    close(prev.wx,a.right[0]); close(prev.wy,a.right[1]);
}
movement.reset();
movement.arrive(steer(a,.6,.8),Math.PI/2);
const through = steer(b,.6,.8);
close(through.wx,0); close(through.wy,1);
assert.ok(through.guided);
steer(b,0,0);
const changed = steer(a,1,0);
close(changed.wx,a.right[0]);
close(changed.wy,a.right[1]);
assert.ok(steer(a,.81,0).run);
assert.ok(!steer(a,.74,0).run);
assert.ok(!steer(a,.81,0).run);
assert.ok(!steer(a,1,1,.68).run);
assert.ok(steer(a,1,1,1).run);
console.log("OK: 27 cameras, cortes, diagonais, zona morta e corrida.");
