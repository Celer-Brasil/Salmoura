// Joga Salmoura do inicio ao fim no Node, so com toques, e grava as chamadas
// nativas para replay.cpp redesenhar no PC. node test.js <pacote> <saida>
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const dir = process.argv[2], out = process.argv[3], ARENA = +process.argv[4];
let view = -1, clock = 0, touches = [], log = [], frames = 0, store = {}, objs = {}, prints = [], room = "", texts = [];
const assert = require("node:assert/strict");
const visit = process.argv[5] === "visita";
const practice = process.argv[5] === "treino";
const previous = JSON.stringify({room:"galpao", x:3.3, y:1.9, yaw:20, life:78, ammo:3, bag:["sinalizador"], took:{start:1,0:1}, dead:{}, opened:false, unlocked:false, power:false, time:12000});
if (practice || visit) store.jogo = previous;
const index = JSON.parse(fs.readFileSync(dir + "/models.js", "utf8").slice(15, -2));
let handle=0, waves=0;
const S = {
    getInfo: () => ({ board: "guition-s31", hasNative: true }), setNativeCanvas: () => true, screenWidth: () => 1024, screenHeight: () => 600,
    appDir: () => dir, millis: () => clock, delay: ms => { clock += ms; }, keepAwake() {}, exitApp() {}, print: m => prints.push(m),
    getTouches: () => { clock += 22; bot(); return touches; }, sfx: m => { for (const n of m) if (n[0] && (n[0] < 20 || n[1] > 1000)) throw Error("nota"); return m.length; },
    nativeLoad: (file, kb) => {
        assert.equal(handle,0);
        if (file.endsWith("/farol.bin")) {
            assert.equal(kb,1664);
            assert.ok(fs.existsSync(file));
            return handle=2;
        }
        const start = (ARENA + fs.statSync(dir + "/models.bin").size + 63) & ~63;
        for (const name of [...Object.keys(index.rooms),"alagada"]) assert.ok(start + fs.statSync(dir + "/" + name + ".bin").size < kb*1024, name);
        return handle=1;
    },
    nativeFree(h) { assert.equal(handle,h); handle=0; objs={}; },
    nativeGrab(h,offset,x,y,w,t) {
        assert.deepEqual([h,offset,x,y,w,t],[2,128,0,0,1024,600]);
        return true;
    },
    nativeLoadFile: (h, off, f) => { log.push("F " + off + " " + path.basename(f)); if (f.endsWith("/alagada.bin")) room = "bombas"; else if (index.rooms[path.basename(f, ".bin")]) room = path.basename(f, ".bin"); return fs.statSync(f).size; },
    nativeCall: (h, fn, k, v) => {
        if (fn === 1) {
            if ((k & 255) === 16) {
                assert.equal(v,0);
                assert.equal(objs[22].mesh,index.meshes.mar.id);
                return 16384 + (16384-2*512)*32768;
            }
            if ((k & 255) === 9) return Math.round(objs[k>>8].time);
            return 0;
        }
        if (fn === 3 || fn === 4) { const v2 = fn === 3 ? slide(k / 1000, spot(v)) : sight(spot(k), spot(v)); log.push("Q " + fn + " " + k + " " + v + " " + v2); return v2; }
        if (!Number.isInteger(v) || !Number.isInteger(k)) throw Error("valor nao inteiro em " + (k & 255));
        log.push("S " + k + " " + v);
        const op = k & 255, i = k >> 8, o = objs[i] = objs[i] || {};
        if (op === 0) return ARENA;
        if (op === 3) view = v;
        if (op === 32 && v < 0) { delete objs[i]; return 1; }
        if (op === 32) { objs[i] = { mesh: v, time: 0, rate: 1, x: 0, y: 0, yaw: 0 }; }
        if (op === 33) { o.x = (v << 16 >> 16) / 256; o.y = (v >> 16) / 256; }
        if (op === 35) o.yaw = v * 360 / 65536;
        if (op === 38) { o.clip = v & 255; o.time = 0; }
        if (op === 39) o.time = v;
        if (op === 40) o.rate = v / 1000;
        return 1;
    },
    nativeScreen: (h, fn, ms, a, x, y, w, hh) => {
        assert.equal(handle,h);
        if (h===2) {
            assert.deepEqual([fn,x,y,w,hh],[0,0,0,1024,600]);
            if ((a>>21)===0 && (a>>1&1023)===780 && (a>>11&1023)===330) ++waves;
            return 65536|5400;
        }
        assert.ok((w === 704 && x === 160 && y === 36 && (hh === 528 || hh === 402)) || (w === 384 && hh === 288));
        for (const o of Object.values(objs)) if (o.rate) o.time += Math.min(200,ms)*o.rate;
        frames++; log.push("D " + ms + " " + w + " " + hh + " " + a); return 5; }
};
for (const f of ["fillGradient", "drawWideLine", "fillSmoothRoundRect", "fillSmoothCircle", "fillScreen", "fillRect", "drawLine", "fillCircle", "drawCircle", "fillTriangle", "fillRoundRect", "drawRoundRect", "setTextDatum", "setTextSize", "setTextColor", "present", "drawRect"])
    S[f] = (...a) => { for (const n of a) if (typeof n !== "number" || !isFinite(n)) throw Error(f + " " + a); };
S.drawString = (s, x, y) => { assert.equal(typeof s, "string"); if (!/^[\x20-\xff]*$/.test(s)) throw Error("letra fora da fonte: " + s); texts.push(s); };
const shot = name => {
    if (name === "miniatura") {
        assert.equal(objs[20].mesh,index.meshes.farol.id);
        assert.equal(objs[22].mesh,index.meshes.mar.id);
    }
    if (name === "mare") assert.ok(log.some(s=>s.startsWith("S "+(22*256+57)+" ")));
    if (name === "zoom" || name === "bolsa-2") assert.match(log.at(-1), /^D [0-9]+ 384 288 0$/);
    if (name === "bombas" || name === "drenada")
        assert.equal(Object.values(objs).some(o => o.mesh === id("piso")), name === "bombas");
    log.push("P " + name);
};

// ---- referencia em JS para a colisao do motor (replay.cpp compara)
const spot = v => [(v << 16 >> 16) / 1024, (v >> 16) / 1024];
function slide(r, [x, y]) {
    for (let pass = 0; pass < 2; pass++) for (const q of index.rooms[room].solids) {
        const nx = Math.max(q[0], Math.min(x, q[2])), ny = Math.max(q[1], Math.min(y, q[3])), dx = x - nx, dy = y - ny, d = Math.hypot(dx, dy);
        if (d >= r) continue;
        if (d > 1e-4) { x = nx + dx * r / d; y = ny + dy * r / d; continue; }
        const a = x - q[0], b = q[2] - x, c = y - q[1], e = q[3] - y, m = Math.min(a, b, c, e);
        if (m === a) x = q[0] - r; else if (m === b) x = q[2] + r; else if (m === c) y = q[1] - r; else y = q[3] + r;
    }
    return ((Math.round(x * 1024) & 65535) | Math.round(y * 1024) << 16) >>> 0;
}
function sight(p, q) {
    for (const s of index.rooms[room].solids) {
        let a = 0, b = 1, hit = true;
        for (let k = 0; k < 2 && hit; k++) {
            const d = q[k] - p[k];
            if (Math.abs(d) < 1e-6) { hit = p[k] >= s[k] && p[k] <= s[k + 2]; continue; }
            const t = [(s[k] - p[k]) / d, (s[k + 2] - p[k]) / d];
            a = Math.max(a, Math.min(...t)); b = Math.min(b, Math.max(...t)); hit = a <= b;
        }
        if (hit) return 0;
    }
    return 1;
}

// ---- robo
const id = m => index.meshes[m].id;
const me = () => objs[0];
const alive = () => Object.keys(objs).map(k => objs[k]).filter(o => o && (o.mesh === id("crosta") || o.mesh === id("arraia")) && o.clip !== index.meshes.crosta.clips.cai.id);
let plan, held = false;
const tap = (x, y) => () => { if (!held) { touches = [{ id: 9, x, y }]; held = true; return false; } touches = []; held = false; return true; };
let stuck = 0, last = null;
function go(x, y, r = .22) {
    let basis;
    return () => {
        const m = me(), dx = x - m.x, dy = y - m.y, dist = Math.hypot(dx,dy);
        if (dist < r) { touches = []; return true; }
        // O dedo continua pressionado durante o corte, inclusive na volta.
        if (!basis) basis = index.rooms[room].views[view].right;
        const right = basis;
        const sx = (dx*right[0]+dy*right[1])/dist, sy = (dx*right[1]-dy*right[0])/dist;
        touches = [{ id: 1, x: Math.round(80+59*sx), y: Math.round(452+59*sy) }];
        if (last && Math.hypot(last.x - m.x, last.y - m.y) < .001) stuck++; else stuck = 0;
        last = { x: m.x, y: m.y };
        if (stuck > 80) throw Error("preso indo a " + [x, y] + " em " + [room, m.x, m.y] + " " + texts.slice(-5));
        return false;
    };
}
const act = tap(944, 500), pause = n => { let k = n; return () => { touches = []; return --k <= 0; }; };
const talk = n => Array.from({ length: n }, () => [pause(6), tap(500, 300)]).flat();
let holdSea = 0;
const disturb = () => { touches = [{id:9,x:752,y:374}]; return ++holdSea >= 21; };
const photo = name => () => { shot(name); return true; };
const inside = name => () => { touches = []; return room === name; };
let spent = 0;
const fight = () => {
    const f = alive(), m = me();
    if (!f.length) { touches = []; return true; }
    const near = f.map(o => ({ o, d: Math.hypot(o.x - m.x, o.y - m.y) })).sort((a, b) => a.d - b.d)[0];
    touches = [{ id: 2, x: 944, y: 350 }];
    if (near.d < 5.5 && ++spent % 24 === 0) touches.push({ id: 3, x: 944, y: 500 });
    return false;
};
const fingers = (...xs) => () => { touches = xs.map((x,id)=>({id,x,y:280})); return true; };
plan = [
    pause(4), photo("titulo"), tap(780,330), pause(4), photo("onda"), tap(180, 436), pause(45), ...talk(2), photo("galpao-1"),
    go(1.4, 5.4), go(3.9, 5.75), pause(3), act, pause(4), photo("galpao-pega"), ...talk(2), photo("galpao-2"),
    go(6.75, 5.6), go(7.6, 3.2), go(7.9, 1.05), act, ...talk(1), photo("galpao-3"),
    go(7.6, 3.4), go(7.7, 4.9, .04), photo("porta-galpao"), act, inside("corredor"), pause(20), photo("corredor-1"),
    go(3.6, 1.2), fight, photo("corredor-tiro"), pause(50),
    go(6.75, 1.85), act, pause(6), photo("quadro"), tap(500, 300), pause(6), go(8.15, 1.45), act, ...talk(1), photo("corredor-2"),
    go(5.0, 1.7), act, inside("alojamento"), pause(20), photo("alojamento-1"), fight, pause(50),
    go(1.7, 1.1), act, ...talk(1), go(2.6, 3.05), go(1.9, 3.08), act, ...talk(1), go(3.0, 3.0), go(4.75, 3.3), go(4.8, 3.9), act, ...talk(2), photo("alojamento-2"),
    go(3.4, 3.0), go(3.0, .7), act, inside("corredor"), pause(20),
    go(1.0, 1.3), act, inside("galpao"), pause(20), fight, photo("galpao-volta"), pause(50), go(7.6, 4.9), go(6.9, 5.95), act, pause(6),
    tap(380, 167), tap(380, 167), tap(380, 167), tap(510, 167), tap(510, 167), ...Array(5).fill(0).map(() => tap(640, 167)), tap(600, 497), ...talk(2),
    go(8.0, 5.0), go(8.3, 4.9), act, inside("corredor"), pause(20), go(9.0, 1.2), go(10.8, 1.6), fight, photo("corredor-3"), pause(50),
    go(10.8, 7.2), act, ...talk(1), act, inside("maquinas"), pause(20), photo("maquinas-1"),
    go(2.2, 1.7), fight, pause(40), go(1.3, 1.5), act, ...talk(1), pause(44), photo("bolsa"), tap(944, 72), pause(12), photo("bolsa-2"),
    fingers(640), fingers(790), fingers(710,790), fingers(680,820), photo("zoom"), pause(2), tap(400, 540), pause(5),
    go(1.6, 3.0), go(1.1, 4.63), act, pause(4), photo("maquinas-2"), tap(444,285), tap(615,530), tap(172,285), tap(308,285), tap(580,285), tap(852,285), ...talk(2), fight,
    go(1.5, 5.8), go(2.95, 6.75), photo("maquinas-3"), act, tap(362,390), tap(362,190), tap(586,190), tap(586,290), ...talk(1), pause(8)
];
// Testa os dois sentidos das portas e o retorno a um save no meio da torre.
const door = name => [act,inside(name),pause(20),photo(name)];
const read = (n=1) => [act,...talk(n),pause(3)];
const taps = (seq, pos) => [...seq].map(i=>tap(...pos(+i)));
const dial = code => [act,...[...code].flatMap((v,i)=>Array.from({length:Math.min(+v,10-v)},()=>tap(382+i*130,v>5?357:167))),tap(602,495),...talk(1)];
const east = () => go(8.75,3.3), west = () => go(.7,3.3), north = () => go(4.7,5.93);
const station = (s) => taps(s,i=>[274+238*i,295]);
const center = () => go(4.7,3.3);
const map = [tap(944,72),tap(600,550),tap(700,540),tap(770,533),tap(222,530),tap(890,530),tap(400,545)];
const checkLetter = large => () => {
    const lines = texts.slice(texts.lastIndexOf(large ? "BILHETE DO ANSELMO" : "PERTENCES"));
    assert.ok(lines.join(" ").includes("maré mais alta e o dia da semana dela. Domingo é 1."));
    assert.ok(lines.includes("VOLTAR") && (large || lines.includes("LER")));
    assert.ok(!lines.includes("Arraste para girar"));
    return true;
};
if (visit) plan=[pause(4),tap(415,435),pause(45),...talk(1),
    tap(944,72),tap(200,246),checkLetter(false),tap(160,545),checkLetter(true),
    tap(510,545),checkLetter(false),tap(700,220),checkLetter(true),tap(510,545),
    press(1),checkLetter(true),press(2),checkLetter(false),
    tap(200,134),pause(3),photo("bolsa-2"),tap(400,545)];
else plan.push(go(5.05,6.52),...door("atrio"));
const reload = () => [tap(80,72),pause(6),tap(180,440),pause(45)];
const expectRoute = () => {
    assert.ok(Object.values(objs).some(o => o.mesh === id("rota")));
    return true;
};
plan.push(
    ...map,
    tap(80,260), tap(116,292), tap(880,535), pause(3), expectRoute,
    ...(visit ? [] : [...reload(),expectRoute]),
    tap(944,232),pause(4),photo("esquiva"),
    () => { assert.equal(me().clip,index.meshes.dalva.clips.esquiva.id); return true; },pause(12),
    go(2,1.45),...read(2),go(6.9,1.38),...read(),north(),...read(),go(7.5,5.11),...dial("000"),...dial("263"),
    center(),west(),...door("arquivo"),go(6.8,3.3),fight,pause(25),go(7.1,1.5),...read(),
    west(),...read(),go(1.9,5.1),...dial("417"),west(),...door("cartas"),
    () => {
        assert.ok(texts.includes("Você chegou   /   CARTAS"));
        assert.ok(!Object.values(objs).some(o=>o.mesh===id("rota")));
        if (!visit) assert.ok(!JSON.parse(store.jogo).route);
        return true;
    },
    go(7.25,5.05),...read(2),go(1.9,1.52),act,
    ...taps("01210",i=>[[322,183],[430,285],[322,387],[214,285]][i]),...talk(1),
    east(),...door("arquivo"),east(),...door("atrio"),
    ...(visit ? [] : reload()),
    east(),...door("oficina"),go(2.4,3.3),fight,pause(25),go(2,5.1),act,
    tap(420,190),tap(510,532),...taps("0122333455678",i=>[420+(i%3)*92,190+Math.floor(i/3)*92]),...talk(1),
    go(7.5,5.1),...read(),east(),...door("bombas"),go(1.9,3.3),fight,pause(25),
    go(7.2,5.12),act,...station("01122012011220"),...talk(1),pause(4),photo("drenada"),west(),...door("oficina"),west(),...door("atrio"),
    north(),...door("radio"),go(1.1,1.78),...read(),go(1.9,5.1),...read(),go(7.38,1.5),...dial("352"),
    north(),...door("vigia"),fight,pause(20),go(7.3,5.1),act,
    ...taps("12302413",i=>[[363,367],[363,245],[661,245],[661,367],[512,161]][i]),...talk(1),
    ...map,go(2,1.5),...dial("684"),north(),...door("lanterna"),
    go(2,1.5),act,...station("02012102101202"),...talk(1),go(4.7,3.85),...read(2),
    tap(944,72),pause(8),photo("miniatura"),disturb,pause(2),photo("mare"),
    fingers(620,880),fingers(715,785),pause(5),photo("distante"),tap(401,540),pause(4),
    ...(visit ? [] : reload()),go(4.7,.7),...door("vigia"),go(4.7,.7),...door("radio"),fight,pause(25),
    go(7.38,1.5),act,...taps("000111000",i=>[359+306*i,321]),...talk(1),go(4.7,.7),...door("atrio"),
    fight,pause(25),west(),...door("arquivo"),fight,pause(25),west(),...door("cartas"),
    go(1.9,1.51),act,...[1,2,3,7,11,15,14,10,9,13,12,8,4].map(i=>tap(392+i%4*80,167+(i>>2)*80)),...talk(1),
    east(),...door("arquivo"),east(),...door("atrio"),east(),...door("oficina"),
    go(2.5,3.3),fight,pause(25),go(2,5.1),act,...taps("035",i=>[182+132*i,324]),...talk(1),
    west(),...door("atrio"),go(4.7,.7),...door("maquinas"),go(2.95,6.75),...dial("942"),...(visit ? [] : reload()),
    go(1.6,5.8),go(1.6,2.2),go(4,.72),...door("corredor"),go(10.8,1.3),fight,pause(25),
    go(5,1.7),...door("alojamento"),go(1.1,1.15),...read(),go(3,.7),...door("corredor"),
    go(1,1.3),...door("galpao"),fight,pause(25),go(7.6,4.9),go(1.55,5.2),go(.84,3.4),act,
    ...station("0011111"),...talk(1),go(1.6,2.1),go(4.2,2.17),...read(2),pause(60)
);
// Segunda rota com save da 0.1, cancelar novo jogo, treino, mira fixa e gamepad.
let buttons = 0, dpad = 0;
function press(b, d = 0, frames = 1, check) {
    return () => {
        touches = []; buttons = frames ? b : 0; dpad = frames ? d : 0;
        if (!frames && check) check();
        return frames-- === 0;
    };
}
let startY;
const savePosition = () => { startY = me().y; return true; };
const checkStrafe = () => {
    assert.equal(me().clip, index.meshes.dalva.clips.ladoD.id);
    assert.ok(me().y < startY - .1);
    assert.ok(me().yaw < 30 || me().yaw > 330);
    return true;
};
if (practice) plan = [
    pause(3), press(0, 4), press(1), press(2), press(4), pause(40), press(1),
    press(8), press(0,4), press(2), press(32,2,10), savePosition, press(32,4,8,checkStrafe),
    tap(944,350), ...Array.from({length:5}, () => [act,pause(26)]).flat(), pause(20),
    press(1), press(1), press(0,2), press(1), press(0,2), press(0,2), press(1), press(0,2), press(0,2), press(1),
    press(1), press(0,2), press(1), press(0,2), press(1), press(0,2), press(1),
    pause(5), press(1), pause(3), press(16,0,1,()=>assert.equal(me().clip,index.meshes.dalva.clips.esquiva.id)),
    pause(16), press(256), pause(4), press(1), pause(40)
];
let step = 0, ticks = 0;
function bot() {
    if (++ticks > 15000) throw Error("tempo esgotado no passo " + step + " em " + room + " " + JSON.stringify(me())+" "+texts.slice(-4));
    if (step < plan.length) { if (process.env.V && ticks % 500 === 0) console.log(step, room, me()); if (plan[step]()) { step++; stuck = 0; } }
    else { touches = []; if (ended++ > 5) throw "OS_EXIT"; }
}
let ended = 0;
const ctx = { System: S, Storage: { get: (k, d) => k in store ? store[k] : d, set: (k, v) => { assert.ok(!visit && !practice && v.length < 4000); store[k] = String(v); }, remove: k => { assert.ok(!visit && !practice); delete store[k]; } }, Math, JSON, console };
if (practice || visit) ctx.Input = {padState: () => ({buttons, dpad, seq: ticks, lx:0, ly:0})};
ctx.require = n => { if (n === "models") return index; const m = { exports: {} }; vm.runInNewContext("(function(module,exports,require){" + fs.readFileSync(dir + "/" + n + ".js", "utf8") + "\n})", ctx)(m, m.exports, ctx.require); return m.exports; };
let failure = "";
try { vm.runInNewContext(fs.readFileSync(dir + "/main.js", "utf8"), ctx, { filename: "main.js" }); } catch (e) { if (e !== "OS_EXIT") failure = String(e && e.stack || e); }
fs.writeFileSync(out, log.join("\n") + "\n");
const crash = prints.find(p => /Error|erro/i.test(p));
if (failure || crash || step < plan.length || (!practice && !texts.includes("A LUZ VOLTOU"))) { console.log("FALHOU no passo", step, "de", plan.length, room, JSON.stringify(me()), failure || crash || texts.slice(-4)); process.exit(1); }
assert.equal(handle,0);
if (!visit && !practice) assert.equal(waves,1);
if (practice) {
    assert.ok(texts.some(s => s.includes("Substituir a partida")));
    assert.ok(texts.some(s => s.includes("Treino concluído")));
    assert.ok(texts.includes("RELÉS DO GERADOR") && texts.includes("ÓTICA DO FAROL"));
    assert.equal(store.jogo, previous);
    assert.equal(room, "galpao");
}
if (!practice) {
    const tower = require("./app/torre");
    for (const spec of [...Object.values(tower.games), ...Object.values(tower.locks)]) {
        assert.ok(texts.includes(spec[0]),spec[0]);
        assert.ok(texts.includes(spec[2]),spec[2]);
    }
    assert.ok(texts.includes("MAPA DO ILHÉU"));
    assert.ok(texts.includes("Porta   /   CORREDOR"));
    assert.ok(texts.includes("Escada   /   MÁQUINAS"));
    assert.equal(store.jogo,visit ? previous : undefined);
}
console.log(visit ? "OK: visita ate o resgate sem gravar em" : practice ? "OK: treino com gamepad e save anterior em" : "OK: jogo completo em", Math.round(clock / 1000), "s simulados,", frames, "quadros,", log.length, "chamadas.");
