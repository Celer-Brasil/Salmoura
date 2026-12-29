// Exercita o mesmo adaptador ES5 que vai para o microSD, sem simular a visada.
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm");
const root = process.argv[2], {rooms} = require(root+"/models");
const src = fs.readFileSync(process.argv[3]+"/platforms/godot/navigation.js","utf8");
assert.ok(fs.readFileSync(root+"/main.js","utf8").includes(src));
const engine = {};
vm.runInNewContext(src,engine);
let count=0;
for (const [name,room] of Object.entries(rooms)) {
    const map=room.navigation, points=map.corners;
    assert.equal(map.cost.length,points.length*points.length);
    for (const [x,y] of [...room.foes,...points]) {
        for (const [tx,ty] of [...room.doors.map(d=>d.at),...points]) {
            let u=x, v=y;
            const agent={cost:[]}, visited=new Set();
            for (;;) {
                engine.navNext(map,agent,u,v,tx,ty);
                assert.ok(!agent.blocked,name+" sem passagem");
                if (!agent.turn) break;
                assert.ok(engine.navLine(map,u,v,agent.x,agent.y),name+" cruzou uma parede");
                const key=agent.x+","+agent.y;
                assert.ok(!visited.has(key),name+" voltou a "+key);
                visited.add(key);
                u=agent.x; v=agent.y;
            }
            ++count;
        }
    }
}
// Replanejar ainda na primeira perna quando Dalva mudar de lado.
const map=rooms.galpao.navigation, guard={cost:[]};
engine.navNext(map,guard,3.2,5.5,3.3,1.9);
assert.ok(guard.turn && guard.x<2.03);
engine.navNext(map,guard,3.2,5.5,7,5.5);
assert.ok(!guard.turn && !guard.blocked);
console.log("OK: "+count+" caminhos no ES5, portas, quinas, sem ciclos e troca de alvo");

// Mesmo protocolo de carga do dispositivo. Conferir tambem o bit 31 no C++.
if (process.argv[4]) {
    const calls=[];
    engine.System={nativeCall(h,op,k,v) {
        if (op===1 && k===21) return 32;
        assert.equal(op,0);
        calls.push([op,k,v,1].join(" "));
        return 1;
    }};
    for (const room of Object.values(rooms)) {
        const grid=room.navigation;
        if (!grid.corners.length) continue;
        engine.navPrepare(grid,1);
        assert.equal(grid.handle,1);
        delete grid.handle;
        const check=(x,y)=>calls.push([1,22,engine.navPoint(x,y),engine.navMask(grid,x,y)].join(" "));
        for (const p of grid.corners) check(...p);
        for (let u=400;u<grid.bounds[1]*1000;u+=241)
            for (let v=400;v<grid.bounds[2]*1000;v+=213)
                check(u/1000,v/1000);
    }
    require("node:child_process").execFileSync(process.argv[4],[],{
        input:calls.join("\n")+"\n",stdio:["pipe","inherit","inherit"]});
}
