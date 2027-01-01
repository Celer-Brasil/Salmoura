"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const T = require(process.argv[2]+"/torre");
const lines = fs.readFileSync(process.argv[3],"utf8").trim().split("\n");
let m;
const ids = new Set();
for (const [index,line] of lines.entries()) {
    const [id,action,won,a,from,used,error] = JSON.parse(line);
    ids.add(id);
    if (!m || m.id!==id) m=T.create(id);
    let result=false;
    if(action<=-100) m.advance(-100-action); else if(action===-2) m.reset();
    else if (action===-1) m.undo();
    else result=m.play(action);
    assert.deepEqual([result,m.a,m.from,m.used,m.error], [won,a,from,used,error],id+" passo "+index);
}
assert.equal(ids.size,36);
console.log("OK: "+lines.length+" transicoes identicas entre GDScript e ES5 nos 36 desafios");
