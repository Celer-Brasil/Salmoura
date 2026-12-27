// Compara os controles do pacote com os eixos gravados para o renderizador.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const dir = process.argv[2];
const movement = require(dir + "/movimento").create();
const rooms = require(dir + "/models").rooms;
function steer(view, x, y, digitalRadius) {
    const p = {};
    movement.read(p, x, y, digitalRadius);
    movement.update(p, view);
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
const [a,b] = rooms.corredor.views;
movement.reset();
const start = steer(a,0,-1);
const dot = p => p.wx*start.wx + p.wy*start.wy;
close(dot(steer(b,0,-1)),1);
assert.ok(dot(steer(b,.09,-.95)) > .99);
assert.ok(!steer(b,.1,.1).on);
assert.ok(dot(steer(b,0,-1)) < -.8);
const changed = steer(a,1,0);
close(changed.wx,a.right[0]);
close(changed.wy,a.right[1]);
assert.ok(steer(a,.81,0).run);
assert.ok(!steer(a,.74,0).run);
assert.ok(!steer(a,.81,0).run);
assert.ok(!steer(a,1,1,.68).run);
assert.ok(steer(a,1,1,1).run);
console.log("OK: 27 cameras, cortes, diagonais, zona morta e corrida.");
