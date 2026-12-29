// Falhas de NVS injetadas somente no host.
"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const app = process.argv[2], C = require(app+"/torre").checkpoint;
const code = fs.readFileSync(__dirname+"/../ferramentas/celeros/persistencia.js","utf8");
assert.ok(fs.readFileSync(app+"/main.js","utf8").includes(code.trim()));
const create = vm.runInNewContext(code+"\ncampaignStorage");
let disk, writes=0, mode="";
const device = {
    get(key,other) {
        assert.equal(key,"jogo");
        if (mode==="read") throw Error("leitura");
        return disk || other;
    },
    set(key,value) {
        assert.equal(key,"jogo");
        writes++;
        if (mode==="full") return false;
        if (mode==="exception" || Buffer.byteLength(value)>4096) throw RangeError();
        if (mode!=="unchanged") disk=value;
        return true;
    },
    remove(key) { assert.equal(key,"jogo"); if (!mode) disk=null; }
};
const slot=create(C,device);
for (const raw of ["{","null","[]",'{"versao":2}','{"room":"galpao"}']) {
    disk=raw;
    assert.equal(slot.open(),null);
    assert.ok(slot.warning && slot.invalid && !slot.retry());
    assert.equal(disk,raw);
}
const old=JSON.stringify({room:"galpao",x:2,y:3,yaw:20,life:77,ammo:8,bag:["sinalizador"],
    took:{start:1,0:1},time:4300,dead:{corredor0:[4,2,90]},tower:{seen:{galpao:1}}});
disk=old;
const s=create(C,device), player=s.open();
assert.equal(player.ammo,8);
assert.equal(writes,0);
for (const variant of [{practice:true},{visit:true},{life:0}]) s.write({...player,...variant});
assert.equal(writes,0);
player.ammo=6;
for (mode of ["full","exception","unchanged"]) {
    s.write(player);
    assert.ok(s.warning);
    assert.equal(disk,old);
    assert.equal(s.retry().ammo,6);
    assert.equal(s.open().ammo,6);
    assert.equal(create(C,device).open().ammo,8);
}
mode="";
s.write(player);
assert.ok(!s.warning);
const before=writes, data=JSON.parse(disk);
s.write(player);
assert.equal(writes,before);
assert.equal(data.versao,1);
assert.deepEqual(data.mortos["corredor/Guarda1"],[4,-2,Math.PI/2]);
assert.equal(create(C,device).open().ammo,6);
for (const id of Object.keys(C.perfil.ids)) player.dead[id]=[4.123456789012345,2.98765432101234,-151.3345678909876];
for (const id of C.perfil.marcos) player.tower[id]=true;
for (const id of Object.keys(C.perfil.salas)) player.tower.seen[id]=1;
for (const id of Object.keys(C.perfil.pontos)) player.took[id]=1;
player.bag=C.perfil.itens.slice();
s.write(player);
assert.ok(!s.warning);
assert.equal(Object.keys(create(C,device).open().dead).length,20);
const bytes=Buffer.byteLength(disk);
mode="read";
assert.ok(!s.open() && s.invalid);
mode="unchanged";
s.finish();
assert.ok(s.warning && disk);
mode="";
s.finish();
assert.ok(!s.warning && !s.retry() && !disk);
console.log("OK: migracao, NVS recusada, retomada em RAM e resgate. Campanha de teste com "+bytes+" bytes");

// Mesmo formato do Linux, sem depender de uma gravacao na NVS.
const files = new Map(), dir="/local/data/local.c3d.salmouragodot/", path=dir+"campanha.json";
let fault="";
const fsApp = {
    appData() { return dir; },
    exists(p) { return files.has(p); },
    readTextFile(p) { return files.get(p) || null; },
    writeTextFile(p,value) {
        assert.ok(p===path || p===path+".bak");
        if (fault===p) return false;
        if (fault==="err") throw Error("disco");
        if (fault!=="omit") files.set(p,value);
        return true;
    },
    deleteFile(p) { return files.delete(p); }
};
const start=()=>create(C,device,fsApp);
disk=old;
mode="full";
const a=start(), run=a.open();
assert.equal(run.ammo,8);
run.room="atrio"; run.x=8.55; run.y=3.3; run.ammo=10;
a.write(run);
assert.equal(a.warning,"");
assert.equal(start().open().room,"atrio");
assert.equal(JSON.parse(files.get(path)).municao,10);
assert.equal(disk,old);
run.ammo=9;
for (fault of [path+".bak",path,"err","omit"]) {
    const b=start();
    b.open();
    b.write(run);
    assert.ok(b.warning.includes("memória"));
    assert.equal(b.open().ammo,9);
    assert.equal(start().open().ammo,10);
}
fault="";
a.write(run);
assert.equal(start().open().ammo,9);
assert.equal(JSON.parse(files.get(path+".bak")).municao,10);
files.set(path,'{"versao":2}');
const future=start();
assert.ok(!future.open() && future.invalid);
files.set(path,"{");
const recovered=start();
assert.equal(recovered.open().ammo,10);
assert.ok(recovered.warning);
recovered.write(run,true);
assert.equal(start().open().ammo,9);
assert.ok(!files.has(path+".bak"));
recovered.write({...run,x:-9});
assert.ok(recovered.warning.includes("inválidos"));
assert.equal(start().open().ammo,9);
mode="";
recovered.finish();
assert.ok(!disk && !files.size && !recovered.open());
console.log("OK: campanha do Atrio, NVS cheia, arquivo privado, falha, menu, copia e formato futuro");
