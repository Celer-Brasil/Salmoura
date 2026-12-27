"use strict";
const assert = require("node:assert/strict");
const panel = require("./app/painel");
for (const lens of [false, true]) {
    const m = panel.create(lens), start = m.bits;
    const solutions = [];
    for (let moves = 0; moves < 1 << m.count; moves++) {
        m.reset();
        assert.equal(m.bits, start);
        let done = false;
        for (let i = 0; i < m.count; i++) {
            const initial = m.bits;
            m.turn(i); m.turn(i);
            assert.equal(m.bits, initial);
            if (moves & 1 << i) done = m.turn(i);
        }
        if (done) solutions.push(moves);
    }
    assert.deepEqual(solutions, [lens ? 15 : 43]);
}
console.log("OK: todos os 64 estados dos reles e 16 dos espelhos, solucao unica e reversivel.");
