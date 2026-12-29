// Exerce o pacote real sem tocar no cartao ou nas partidas da bancada.
"use strict";
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const {createHash} = require("node:crypto");

module.exports = function testar(app, dados) {
    const setup = require(path.resolve(app, "dados.js"));
    const sd = new Map(), raiz = "/sd/SalmouraGodot", save = "/local/dados/";
    const chamadas = [], diretorios = new Set();
    const tela = new Proxy({ millis: () => 0, getInfo: () => ({hasNative:true}) }, {
        get: (obj, k) => obj[k] || (() => {})
    });
    const FS = {
        isDirectory: p => diretorios.has(p),
        mkdir: p => diretorios.add(p),
        getFreeSpace: () => 0, // varredura em andamento
        getFileSize: p => sd.get(p)?.length || 0,
        getFileMD5: p => createHash("md5").update(sd.get(p)).digest("hex"),
        exists: p => sd.has(p),
        deleteFile: p => sd.delete(p),
        renameFile: (a, b) => { sd.set(b, sd.get(a)); return sd.delete(a); },
        appData: () => save,
        readTextFile: p => sd.get(p) || "",
        writeTextFile: (p, s) => { assert.ok(p.startsWith(save)); sd.set(p,s); return true; }
    };
    let online = false, falha = 3, corromper = false;
    const Net = {
        isConnected: () => online,
        download(url, destino, progresso) {
            assert.ok(online);
            assert.match(url, /^https:\/\/raw\.githubusercontent\.com\/Celer-Brasil\/Salmoura\/[0-9a-f]{40}\/dados\/[a-z]+\.bin$/);
            const nome = path.basename(url);
            assert.equal(destino, raiz + "/" + nome + ".new");
            chamadas.push(nome);
            if (chamadas.length === falha) return false;
            const bytes = fs.readFileSync(path.join(dados, nome));
            if (corromper) bytes[0] ^= 1;
            progresso(bytes.length, -1);
            sd.set(destino, bytes);
            return true;
        }
    };
    const iniciar = () => setup.preparar(tela, FS, Net);
    assert.deepEqual(fs.readdirSync(app).filter(n => n.endsWith(".bin")).sort(), ["c3d.bin", "farol.bin"]);
    assert.throws(iniciar, /microSD/);
    diretorios.add("/sd");
    assert.throws(iniciar, /Wi-Fi/);
    online = true;
    assert.throws(() => setup.preparar(tela, {...FS, getFreeSpace: () => 1024}, Net), /Libere/);
    assert.throws(iniciar, /interrompido/);
    assert.equal(sd.size, 2);
    iniciar();
    assert.equal(chamadas.length, 16);
    assert.equal(new Set(chamadas).size, 15);
    assert.equal(sd.size, 15);
    const alvo = raiz + "/atrio.bin";
    sd.get(alvo)[0] ^= 1;
    const anterior = sd.get(alvo);
    corromper = true;
    assert.throws(iniciar, /Falha ao gravar/);
    assert.equal(sd.get(alvo), anterior);
    assert.equal(sd.size, 15);
    corromper = false;
    iniciar();
    assert.deepEqual(chamadas.slice(16), ["atrio.bin", "atrio.bin"]);
    online = false;
    iniciar();
    assert.equal(chamadas.length, 18);
    console.log("OK: 15 arquivos, falta de espaco, retomada, reparo e abertura offline");
    return {FS, Net};
};
if (require.main === module) module.exports(process.argv[2], process.argv[3]);
