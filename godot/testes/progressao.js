// Confere os arquivos finais contra as cenas independentes do Godot.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const dir = process.argv[2], trace = process.argv[3];
const rooms = require(dir+"/models").rooms, nav = require(dir+"/navega");
const [doors,routes,layout,targets] = JSON.parse(fs.readFileSync(trace+".mapa","utf8"));
assert.deepEqual(Object.keys(rooms).sort(),Object.keys(doors).sort());
let count=0, paths=0;
for (const [name,list] of Object.entries(doors)) {
    const actual=rooms[name].doors;
    assert.equal(actual.length,list.length,name);
    list.forEach(([to,key,...points],i)=>{
        const d=actual[i];
        assert.equal(d.to,to,name);
        assert.equal(d.lock || "",key,name+" -> "+to);
        const output=d.at.concat(d.spawn);
        points.forEach((value,j)=>assert.ok(Math.abs(output[j]-value)<0.0001,name+" -> "+to));
        count++;
    });
    for (const [dest,route] of Object.entries(routes[name])) {
        assert.deepEqual(nav.route(rooms,name,dest),route,name+" -> "+dest);
        paths++;
    }
}
const vm = require("node:vm");
const T = require(dir+"/torre");
assert.deepEqual(T.targets,targets);
console.log("OK: "+Object.values(targets).flat().length+" areas de interacao das cenas");
let touch=null, lines=[], labels={};
const System = {fillRect(){},fillRoundRect(){},setTextSize(){},setTextColor(){},setTextDatum(){},present(){},
    drawString(name,x,y){labels[name]=[x,y];},drawWideLine(x,y,a,b,w){if (w===6) lines.push([x,y,a,b]);}};
const pages={module:{},System};
vm.runInNewContext(fs.readFileSync(dir+"/telas.js","utf8"),pages);
const context={module:{},System,require(name){assert.equal(name,"torre"); return T;}};
vm.runInNewContext(fs.readFileSync(dir+"/mesa.js","utf8"),context);
const desk=context.module.exports.create({telas:pages.module.exports,
    hit(x,y,w,h){return touch && touch[0]>=x && touch[0]<x+w && touch[1]>=y && touch[1]<y+h;}});
const pad=[[-1,0],[1,0],[0,-1],[0,1]];
for (const [id,p] of Object.entries(layout.botoes)) {
    const state={room:id,tower:{seen:{}}};
    labels={}; lines=[];
    desk.map(state,"",[],true);
    assert.deepEqual(labels[T.rooms[id]],p.slice(0,2));
    assert.deepEqual(lines,layout.linhas.map(([a,b])=>layout.botoes[a].slice(0,2).concat(layout.botoes[b].slice(0,2))));
    for (touch of [[p[2],p[3]],[p[2]+p[4]-1,p[3]+p[5]-1]]) assert.equal(desk.selectRoom({}),id);
    touch=null;
    pad.forEach(([dx,dy],i)=>{
        desk.map(state,"",[],true);
        desk.selectRoom({dx,dy});
        assert.equal(desk.selectRoom({hitAction:true}),layout.vizinhos[id][i]);
    });
}
console.log("OK: desenho, toque e direcional no mapa exportado");
console.log("OK: "+count+" portas e "+paths+" rotas do Godot no pacote");
process.argv[4]="progressao";
require("./acoes.js");
