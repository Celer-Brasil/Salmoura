// c3d.js - Celer 3D: jogos 3D na Guition S31 a partir de JS (ES5).
//
//   var C3D = require("c3d");
//   var g = C3D.open({ dir: S.appDir(), pack: "models", x: 112, y: 0, w: 800, h: 600 });
//   g.room("galpao"); g.view(0);
//   var heroi = g.spawn("dalva", { x: 1, y: 2, yaw: 90, clip: "parada", shadow: 0.35 });
//   while (true) { heroi.play("anda"); heroi.move(x, y, yaw); g.frame(dt); }
//
// Metros, graus, milissegundos e cores 0xRRGGBB. Z para cima; yaw 0 olha para
// +X e cresce para a esquerda. Fundo assado (room + view) ou camera livre
// (sky + camera). O desenho roda no blob c3d.bin; aqui fica so o estado.
var S = System;
var RAD = Math.PI / 180;

var SET = { reset: 0, pack: 1, room: 2, view: 3, skyTop: 4, skyBottom: 5, fade: 6, ambient: 7, eye: 8, at: 11, focal: 14, fog: 15,
    light: 16, lightColor: 19, lightPower: 20, direction: 21, inner: 24, outer: 25, lightKind: 26,
    mesh: 32, xy: 33, z: 34, yaw: 35, pitch: 36, roll: 37, clip: 38, time: 39, speed: 40,
    shadow: 41, tint: 42, parent: 43, scale: 44, cacheLighting: 45, playback: 46, textures: 47,
    shader: 48, reflection: 56, ripple: 57, reflectionMesh: 58, lod: 59, fogFar: 60, cropY: 61, only: 62, solids: 63, solid: 64,
    mipmaps: 68, visibleMask: 69 };
var OBJECTS = 24, LIGHTS = 6;

// Mesma ordem do blob. Validar tudo antes de substituir o programa ativo.
var waterKeys = ["color", "accent", "speed", "height", "frequency", "foam", "detail"];
var waterMax = [0xffffff, 0xffffff, 16, 1, 8, 2, 1];
var shaderKeys = ["color", "accent", "speed", "u0", "u1", "u2", "u3"];
function shaderField(id, name, v) {
    var i = (id === 1 ? waterKeys : shaderKeys).indexOf(name);
    var lo = i < 3 ? 0 : id !== 1 ? -8192 : i === 4 ? 0.05 : 0;
    var hi = id === 1 || i < 3 ? waterMax[i] : 8192;
    if (!id || i < 0 || typeof v !== "number" || !(v >= lo && v <= hi) ||
        ((i < 2 || name === "detail") && v !== (v | 0)))
        throw new Error("Uniforme inválido: " + name);
    return i;
}

function spot(x, y) { return (Math.round(x * 1024) & 65535) | Math.round(y * 1024) << 16; }
function turn(deg) { return Math.round(deg * 65536 / 360) & 65535; }
function pixelFactor(n) { return n === 1 || n === 2 || n === 4 || n === 6 || n === 8; }
function fits(w, h, n) {
    return pixelFactor(n) && w > 0 && h > 0 && w % (n === 6 ? 16 : n*16) === 0 && h % n === 0;
}

function open(cfg) {
    var info = S.getInfo();
    if (info.board !== "guition-s31" || !info.hasNative) throw new Error("Requer a Guition S31 com CLRN");
    // kb = motor (~2 MB) + modelos + maior cenario, num bloco so de PSRAM.
    var index = require(cfg.pack);
    var kb = cfg.kb || 3328;
    if (kb !== (kb | 0) || kb < 4 || kb > 6144) throw new Error("Reserva de PSRAM inválida");
    var h = S.nativeLoad(cfg.dir + "/" + (cfg.blob || "c3d.bin"), kb);
    if (h < 1) throw new Error("Sem memória para o motor 3D");
    function set(op, value, index) { return S.nativeCall(h, 0, op | (index || 0) << 8, Math.round(value)); }
    var arena = set(SET.reset, 0), used = [], g;
    var size = arena > 0 && arena < kb * 1024 ? S.nativeLoadFile(h, arena, require("dados").dir + "/" + cfg.pack + ".bin") : 0;
    if (size <= 0 || size >= kb * 1024 - arena || !set(SET.pack, arena)) {
        S.nativeFree(h); throw new Error("Modelos ausentes, inválidos ou sem espaço");
    }
    var roomAt = (arena + size + 63) & ~63, roomEnd = 0;
    var frameX, frameY, frameW, frameH;
    var adaptive = null;

    // Medir so o motor. A espera do painel quantiza o tempo de frame().
    function sampleScale(a) {
        if (a.warmup) { a.warmup--; return; }
        var cycles = S.nativeCall(h, 1, 6, 0);
        if (!(cycles > 0 && cycles < 4294967295)) return;
        a.slow = cycles > a.budget && a.level+1 < a.scales.length ? a.slow+1 : Math.max(0,a.slow-2);
        a.fast = cycles < a.recover && a.level > 0 ? a.fast+1 : Math.max(0,a.fast-2);
        if (a.slow >= 4 || a.fast >= 20) {
            a.level += a.slow >= 4 ? 1 : -1;
            a.slow = a.fast = 0;
            a.warmup = 2; // Os dois buffers precisam de pintura completa.
        }
    }

    function Thing(name, slot) {
        this.name = name; this.slot = slot; this.info = index.meshes[name];
        this.x = this.y = this.z = this.yaw = 0; this.clip = ""; this.mode = 0;
    }
    Thing.prototype = {
        // Vira para `yaw` e vai para (x, y). So envia o que mudou.
        move: function (x, y, yaw) {
            if (x !== this.x || y !== this.y) {
                this.x = x; this.y = y;
                S.nativeCall(h, 0, SET.xy | this.slot << 8, (Math.round(x * 256) & 65535) | Math.round(y * 256) << 16);
            }
            if (yaw !== undefined && yaw !== this.yaw) { this.yaw = yaw; set(SET.yaw, turn(yaw), this.slot); }
            return this;
        },
        lift: function (z) { this.z = z; set(SET.z, z * 1000, this.slot); return this; },
        tilt: function (pitch, roll) { set(SET.pitch, turn(pitch), this.slot); set(SET.roll, turn(roll || 0), this.slot); return this; },
        // Toca um clipe com transicao. Repetir o nome nao reinicia, salvo restart.
        play: function (name, opt) {
            opt = opt || {};
            var c = this.info.clips[name];
            if (!c) throw new Error("Clipe ausente: " + this.name + "." + name);
            var mode = opt.mode === "once" ? 1 : opt.mode === "repeat" ? 2 : opt.mode === "pingpong" ? 3 : 0;
            if (opt.mode !== undefined && !mode && opt.mode !== "default") throw new Error("Modo de clipe inválido");
            if (opt.speed !== undefined && !(opt.speed >= 0 && opt.speed <= 1000)) throw new Error("Velocidade inválida");
            if (this.clip !== name || opt.restart) {
                var fade = opt.fade, graph = this.info.fades;
                if (fade === undefined) {
                    fade = graph ? (graph[this.clip] && graph[this.clip][name]) || 0 : 140;
                }
                if (!(fade >= 0 && fade <= 8388607) || !set(SET.clip, c.id | fade << 8, this.slot)) throw new Error("Clipe inválido");
                this.clip = name; this.mode = 0;
            }
            if (opt.mode !== undefined && this.mode !== mode) {
                if (!set(SET.playback, mode, this.slot)) throw new Error("Atualize c3d.bin");
                this.mode = mode;
            }
            if (opt.speed !== undefined && opt.speed !== this.rate) { this.rate = opt.speed; set(SET.speed, opt.speed * 1000, this.slot); }
            return this;
        },
        // Tempo do clipe em ms, e se um clipe sem repeticao acabou.
        elapsed: function () { return S.nativeCall(h, 1, 9 | this.slot << 8, 0); },
        done: function () {
            var c = this.info.clips[this.clip];
            return !c || ((this.mode ? this.mode === 1 : !c.loop) && this.elapsed() >= c.ms);
        },
        seek: function (ms) {
            if (!(ms >= 0 && ms <= 2147483647)) throw new Error("Tempo inválido");
            set(SET.time, ms, this.slot); return this;
        },
        // Leva direto ao ultimo quadro (corpo ja caido ao reabrir a sala).
        finish: function () {
            var c = this.info.clips[this.clip];
            return c ? this.play(this.clip, {mode: "once"}).seek(c.ms + 1) : this;
        },
        attach: function (parent, bone) { set(SET.parent, parent.slot | parent.info.bones[bone] << 8, this.slot); return this; },
        tint: function (rgb) { if (rgb !== this.glow) { this.glow = rgb; set(SET.tint, rgb, this.slot); } return this; },
        scale: function (k) { set(SET.scale, k * 1000, this.slot); return this; },
        shadow: function (r) { set(SET.shadow, r * 1000, this.slot); return this; },
        shader: function (program, options) {
            var id = program === null ? 0 : program === "water" ? 1 : program, key;
            if (used[this.slot] !== this || (program !== null && program !== "water" &&
                (id !== (id | 0) || id < 16 || id > 255))) throw new Error("Shader inválido");
            options = options || {};
            for (key in options) shaderField(id, key, options[key]);
            if (!set(SET.shader, id, this.slot)) throw new Error("Shader indisponível em c3d.bin");
            this.shaderId = id;
            for (key in options) this.uniform(key, options[key]);
            return this;
        },
        uniform: function (key, v) {
            var i = shaderField(this.shaderId, key, v);
            if (used[this.slot] !== this || !set(SET.shader + 1 + i, i < 2 ? v : v * 1000, this.slot))
                throw new Error("Uniforme recusado: " + key);
            return this;
        },
        lod: function (name, below, margin) {
            var value = -1, mesh, bone;
            if (name !== null) {
                mesh = index.meshes[name];
                if (margin === undefined) margin = 2;
                if (!mesh || mesh.id !== (mesh.id | 0) || mesh.id < 0 || mesh.id > 4095 ||
                    below !== (below | 0) || below < 1 || below > 4095 ||
                    margin !== (margin | 0) || margin < 0 || margin > 127)
                    throw new Error("LOD inválido");
                for (bone in mesh.bones) if (mesh.bones[bone] !== this.info.bones[bone])
                    throw new Error("Osso incompatível no LOD: " + bone);
                value = mesh.id | below << 12 | margin << 24;
            }
            if (used[this.slot] !== this || !set(SET.lod, value, this.slot))
                throw new Error("LOD indisponível ou malha incompatível");
            return this;
        },
        reflectionMesh: function (name) {
            var mesh = name === null ? null : index.meshes[name];
            if (used[this.slot] !== this || (name !== null && (!mesh || typeof mesh.id !== "number")) ||
                !set(SET.reflectionMesh, mesh ? mesh.id : -1, this.slot))
                throw new Error("Modelo de reflexo inválido");
            return this;
        },
        reflection: function (strength) {
            if (used[this.slot] !== this || this.shaderId !== 1 || typeof strength !== "number" ||
                !(strength >= 0 && strength <= 1)) throw new Error("Reflexo inválido");
            if (!set(SET.reflection, strength * 1000, this.slot)) throw new Error("Reflexos indisponíveis em c3d.bin");
            return this;
        },
        ripple: function (x, y, height) {
            if (height === undefined) height = 0.08;
            if (used[this.slot] !== this || this.shaderId !== 1 || typeof x !== "number" || typeof y !== "number" ||
                typeof height !== "number" || !(x >= -32 && x < 32 && y >= -32 && y < 32 && height >= 0.001 && height <= 0.255))
                throw new Error("Onda inválida");
            var a = Math.min(2047, Math.round(x * 64)), b = Math.min(2047, Math.round(y * 64));
            if (!set(SET.ripple, (a & 4095) | (b & 4095) << 12 | Math.round(height * 1000) << 24, this.slot))
                throw new Error("Ondas indisponíveis em c3d.bin");
            return this;
        },
        screen: function () {
            var v = S.nativeCall(h, 1, 7 | this.slot << 8, 0);
            return v === 4294967295 ? null : {
                x: (frameX === undefined ? g.x : frameX) + (v & 65535),
                y: (frameY === undefined ? g.y : frameY) + (v >>> 16)
            };
        },
        remove: function () { if (used[this.slot] === this) { used[this.slot] = null; set(SET.mesh, -1, this.slot); } }
    };

    g = {
        // gain ajusta as luzes do comodo sobre os objetos.
        handle: h, now: 0, gain: cfg.gain || 1, x: cfg.x || 0, y: cfg.y || 0, w: cfg.w || 800, h: cfg.h || 600, data: null, current: -1, ms: 0,
        pixelScale: cfg.pixelScale || 1, renderScale: 0,
        // O alvo explicito de frame fica independente da escala adaptativa.
        adaptiveScale: function (options) {
            if (options === null) { adaptive = null; return; }
            var o = options || {}, fine = g.pixelScale, coarse = o.maxScale;
            var mhz = o.mhz === undefined ? 320 : o.mhz;
            if (!fits(g.w,g.h,fine) || !fits(g.w,g.h,coarse) || coarse <= fine ||
                typeof mhz !== "number" || !(mhz > 0 && mhz <= 1000) ||
                typeof o.recoverMs !== "number" || typeof o.budgetMs !== "number" ||
                !(o.recoverMs > 0 && o.recoverMs < o.budgetMs && o.budgetMs <= 1000))
                throw new Error("Escala adaptativa inválida");
            var scales = [fine];
            for (var n = fine+1; n <= coarse; ++n) if (fits(g.w,g.h,n)) scales.push(n);
            adaptive = {scales: scales, level: 0, w: g.w, h: g.h, warmup: 2, fast: 0, slow: 0,
                budget: o.budgetMs * mhz * 1000, recover: o.recoverMs * mhz * 1000};
        },
        // Faixa livre para um carimbo RGB565. O proximo room() a invalida.
        // Nao usar com um blob que reserve buffers extras depois da sala.
        roomTail: function (bytes) {
            if (!h || !roomEnd || bytes !== (bytes | 0) || bytes <= 0 || bytes > kb * 1024) return -1;
            var at = (kb * 1024 - bytes) & ~63;
            return at >= roomEnd ? at : -1;
        },
        // ---- cena
        room: function (name) {
            roomEnd = 0;
            var n = S.nativeLoadFile(h, roomAt, require("dados").dir + "/" + name + ".bin");
            // nativeLoadFile corta no fim da memoria: encostar nele e erro.
            if (n >= kb * 1024 - roomAt) throw new Error("Cenário maior que a memória pedida: " + name);
            if (n <= 0 || !set(SET.room, roomAt)) throw new Error("Cenário ausente ou inválido: " + name);
            roomEnd = roomAt + n;
            var d = g.data = index.rooms[name];
            d.name = name;
            g.ambient(d.ambient);
            for (var i = 0; i < LIGHTS; i++) g.light(i, d.lights[i]);
            g.solids(d.solids);
            g.current = -1;
            return d;
        },
        view: function (i) {
            if (i === g.current) return false;
            if (!set(SET.view, i)) throw new Error("Câmera inválida: " + i);
            g.current = i;
            return true;
        },
        // Camera cujas zonas contem o ponto. A atual tem preferencia.
        viewAt: function (x, y) {
            var v = g.data.views;
            function inside(i) {
                for (var k = 0; k < v[i].zone.length; k++) {
                    var q = v[i].zone[k];
                    if (x >= q[0] && y >= q[1] && x <= q[2] && y <= q[3]) return true;
                }
                return false;
            }
            if (g.current >= 0 && inside(g.current)) return g.current;
            for (var i = 0; i < v.length; i++) if (inside(i)) return i;
            return Math.max(0, g.current);
        },
        sky: function (top, bottom) { g.current = -2; set(SET.view, -1); set(SET.skyTop, top); set(SET.skyBottom, bottom); },
        camera: function (eye, at, focal) {
            for (var i = 0; i < 3; i++) { set(SET.eye + i, eye[i] * 1000); set(SET.at + i, at[i] * 1000); }
            if (focal) set(SET.focal, focal * 1000);
        },
        fog: function (rgb, far) { set(SET.fog, rgb); set(SET.fogFar, far * 1000); },
        ambient: function (rgb) { set(SET.ambient, rgb); },
        light: function (i, l) {
            var kind = !l || !l.type || l.type === "point" ? 0 : l.type === "directional" ? 1 : l.type === "spot" ? 2 : -1;
            var k, d, length, inner, outer, power = l && (l.power === undefined ? 1 : l.power) * 1000 * g.gain;
            if (i !== (i | 0) || i < 0 || i >= LIGHTS || kind < 0) throw new Error("Luz inválida");
            if (l && !(power >= 0 && power <= 2147483647)) throw new Error("Potência da luz inválida");
            if (l && kind !== 1 && (!l.at || l.at.length !== 3 ||
                !isFinite(l.at[0]) || !isFinite(l.at[1]) || !isFinite(l.at[2]))) throw new Error("Posição da luz inválida");
            if (kind) {
                d = l.direction || [];
                length = Math.sqrt(d[0]*d[0] + d[1]*d[1] + d[2]*d[2]);
                if (!(length > 0 && isFinite(length))) throw new Error("Direção da luz inválida");
                if (kind === 2) {
                    outer = l.outer === undefined ? 30 : l.outer;
                    inner = l.inner === undefined ? outer * 0.7 : l.inner;
                    if (!(inner >= 0 && inner <= outer && outer >= 1 && outer <= 90)) throw new Error("Cone inválido");
                    set(SET.inner, Math.cos(inner * RAD) * 1e6, i);
                    set(SET.outer, Math.cos(outer * RAD) * 1e6, i);
                }
                for (k = 0; k < 3; k++) set(SET.direction + k, d[k] / length * 1e6, i);
            }
            if (!set(SET.lightKind, kind, i) && kind) throw new Error("Atualize c3d.bin");
            if (l && kind !== 1) for (k = 0; k < 3; k++) set(SET.light + k, l.at[k] * 1000, i);
            set(SET.lightColor, l ? l.color : 0, i);
            if (l) set(SET.lightPower, power, i);
        },
        lightPower: function (i, color, power) {
            var value = power * 1000 * g.gain;
            if (i !== (i|0) || i < 0 || i >= LIGHTS || !(value >= 0 && value <= 2147483647))
                throw new Error("Potência da luz inválida");
            set(SET.lightColor, color, i);
            set(SET.lightPower, value, i);
        },
        fade: function (k) { set(SET.fade, k * 256); },
        // Mostrar so as primeiras `h` linhas do fundo, para abrir espaco a texto.
        crop: function (h) { g.h = h; },
        only: function (thing) {
            if (!Array.isArray(thing)) { set(SET.only, thing ? thing.slot : -1); return; }
            var mask = 0;
            for (var i = 0; i < thing.length; ++i) {
                var t = thing[i];
                if (!t || used[t.slot] !== t) throw new Error("Objeto fora da cena");
                mask |= 1 << t.slot;
            }
            if (!set(SET.visibleMask, mask)) throw new Error("Atualize c3d.bin");
        },
        // ---- objetos
        spawn: function (name, o) {
            o = o || {};
            if (!index.meshes[name]) throw new Error("Modelo ausente: " + name);
            var i = o.slot === undefined ? 0 : o.slot;
            while (used[i]) i++;
            if (i >= OBJECTS) throw new Error("Limite de " + OBJECTS + " objetos");
            var t = used[i] = new Thing(name, i);
            set(SET.mesh, t.info.id, i);
            t.move(o.x || 0, o.y || 0, o.yaw || 0);
            if (o.z) t.lift(o.z);
            if (o.shadow) t.shadow(o.shadow);
            if (o.scale) t.scale(o.scale);
            if (o.clip) t.play(o.clip, { fade: 0 });
            return t;
        },
        clear: function () { for (var i = 0; i < OBJECTS; i++) if (used[i]) used[i].remove(); },
        // ---- colisao com os retangulos do cenario, no motor. Mundo de +-32 m.
        // Empurra um circulo para fora do que ele invadiu.
        slide: function (x, y, r) {
            var v = S.nativeCall(h, 3, Math.round(r * 1000), spot(x, y)) | 0;
            return { x: (v << 16 >> 16) / 1024, y: (v >> 16) / 1024 };
        },
        // Linha livre entre dois pontos do piso?
        clearLine: function (x0, y0, x1, y1) { return S.nativeCall(h, 4, spot(x0, y0), spot(x1, y1)) === 1; },
        // Troca os retangulos [x0, y0, x1, y1] (room ja carrega os do comodo).
        solids: function (list) {
            for (var i = 0; i < list.length; i++) for (var k = 0; k < 4; k++) if (!set(SET.solid + k, list[i][k] * 1000, i)) throw new Error("Limite de obstáculos");
            set(SET.solids, list.length);
        },
        // Chamar depois de fixar objetos e luzes. Devolve a quantidade em cache.
        cacheLighting: function () { return set(SET.cacheLighting, 0); },
        textures: function (enabled) { return set(SET.textures, enabled ? 1 : 0) === 1; },
        mipmaps: function (enabled) { return set(SET.mipmaps, enabled ? 1 : 0) === 1; },
        // Intersecao do raio da tela com o plano horizontal na altura z.
        plane: function (x, y, z) {
            x = Math.floor(x - frameX); y = Math.floor(y - frameY);
            if (z === undefined) z = 0;
            if (!(h > 0 && x >= 0 && y >= 0 && x < frameW && y < frameH && Math.abs(z) <= 2147483)) return null;
            var v = S.nativeCall(h, 1, 16 | x << 8 | y << 18, Math.round(z * 1000));
            return v < 0 || v >= 1073741824 ? null : {x: ((v & 32767) - 16384) / 512, y: ((v >> 15) - 16384) / 512};
        },
        // ---- quadro. Devolve false se o painel recusou o alvo.
        frame: function (dt, area) {
            var a = area || g;
            g.now += dt;
            var auto = !area && adaptive && g.current < 0 && !a.scale2 &&
                a.pixelScale === adaptive.scales[0] && a.w === adaptive.w && a.h === adaptive.h;
            var scale = auto ? adaptive.scales[adaptive.level] : a.pixelScale || 1;
            if (!pixelFactor(scale) || (scale !== 1 && a.scale2)) return false;
            var t = S.millis(), r = S.nativeScreen(h, 2, Math.round(dt), scale > 1 ? scale : (a.scale2 ? 1 : 0), a.x, a.y, a.w, a.h);
            g.ms = S.millis() - t;
            g.flags = r === 4294967295 ? 0 : r;
            if (g.flags) {
                frameX = a.x || 0; frameY = a.y || 0; frameW = a.w; frameH = a.h;
                g.renderScale = g.flags & 64 ? 2 : scale;
                if (auto) sampleScale(adaptive);
            }
            // Sem troca sincronizada (firmware antigo), apresentar pelo canvas.
            if (r && r !== 4294967295 && !(r & 4)) S.present();
            return r > 0 && r !== 4294967295;
        },
        // { tris, tiles, dropped, cycles: [pose, geometria, pintura, total] }
        stats: function () {
            function get(k) { return S.nativeCall(h, 1, k, 0); }
            return { tris: get(0), tiles: get(1), dropped: get(2), renderScale: g.renderScale,
                lodObjects: get(17), savedFaces: get(18), culled: get(19),
                textured: get(10), textureFallback: get(11), shaded: get(12), mipmapped: get(20),
                reflected: get(13), reflectionDrops: get(14), reflectionCycles: get(15),
                sram: !!(g.flags & 16), simd: !!(g.flags & 32), scale2: !!(g.flags & 64),
                cycles: [get(3), get(4), get(5), get(6)] };
        },
        close: function () { if (h > 0) S.nativeFree(h); g.handle = h = 0; }
    };
    return g;
}

module.exports = {
    version: "0.9.0",
    open: open,
    // Menor giro de `from` ate `to`, em graus (-180 a 180).
    delta: function (from, to) { var d = (to - from) % 360; return d > 180 ? d - 360 : d < -180 ? d + 360 : d; },
    heading: function (x0, y0, x1, y1) { return Math.atan2(y1 - y0, x1 - x0) / RAD; },
    RAD: RAD
};
