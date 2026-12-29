    // NVS antiga e emuladores usam "jogo". A S31 grava o JSON v1 fora da pasta do app.
    function sessionStorage(checkpoint) {
        return campaignStorage(checkpoint,Storage,typeof FS === "undefined" ? null : FS);
    }
    function campaignStorage(C, store, files) {
        var key = "jogo", checkpoint = "", disk = "", pending = false, fresh = false;
        var slot = { warning:"", invalid:false };
        function restore(raw) {
            var data = C.ler(C,JSON.parse(raw));
            return data.sala ? C.para_c3d(C,data) : null;
        }
        function path() {
            var dir = files.appData();
            if (!dir) throw new Error("Pasta da campanha indisponivel");
            return dir+"campanha.json";
        }
        function read(name) {
            var raw = files.readTextFile(name);
            try { return restore(raw) ? raw : ""; }
            catch (e) { return ""; }
        }
        function put(name, raw) {
            return files.writeTextFile(name,raw) && files.readTextFile(name) === raw;
        }
        function remove(name) {
            return !files.exists(name) || (files.deleteFile(name) && !files.exists(name));
        }
        slot.open = function () {
            var result = null, name, raw, data;
            if (pending) return restore(checkpoint);
            disk = checkpoint = "";
            slot.invalid = false;
            try {
                if (files) name = path();
                if (name && (files.exists(name) || files.exists(name+".bak"))) {
                    if (files.exists(name)) {
                        raw = files.readTextFile(name);
                        try { data = JSON.parse(raw); } catch (e) { data = null; }
                        if (data && typeof data === "object" && ("version" in data || ("versao" in data && data.versao !== 1))) {
                            slot.invalid = true;
                            slot.warning = "Versão de campanha incompatível.";
                            return null;
                        }
                        if (data && C.ler(C,data).sala) disk = raw;
                    }
                    checkpoint = disk || read(name+".bak");
                    if (!disk && checkpoint) slot.warning = "Campanha recuperada da cópia anterior.";
                } else {
                    checkpoint = store.get(key,"");
                    if (!checkpoint) return null;
                    if (!files) disk = checkpoint;
                }
                if (checkpoint) result = restore(checkpoint);
            } catch (err) { result = null; }
            if (!result) {
                disk = checkpoint = "";
                slot.invalid = true;
                slot.warning = "Não foi possível ler a campanha.";
            }
            return result;
        };
        slot.write = function (s, nova) {
            if (s.visit || s.practice || s.life <= 0) return;
            var data = C.do_c3d(C,s,false), name;
            if (!data.sala) { slot.warning = "Dados inválidos. Gravação preservada."; return; }
            checkpoint = JSON.stringify(data);
            pending = true;
            fresh = fresh || nova;
            slot.invalid = false;
            slot.warning = "Só em memória. Não feche o jogo.";
            try {
                if (files) {
                    name = path();
                    if (checkpoint !== disk || fresh) {
                        if (disk && !fresh && !put(name+".bak",disk)) return;
                        if (!put(name,checkpoint)) { disk = ""; return; }
                        disk = checkpoint;
                    }
                    if (fresh && !remove(name+".bak")) {
                        slot.warning = "Falha ao limpar a cópia anterior.";
                        return;
                    }
                } else if (checkpoint !== disk) {
                    if (store.set(key,checkpoint) === false) return;
                    if (store.get(key,"") !== checkpoint) { disk = ""; return; }
                    disk = checkpoint;
                }
                pending = fresh = false;
                slot.warning = "";
            } catch (e) { disk = ""; }
        };
        slot.retry = function () { return checkpoint ? restore(checkpoint) : null; };
        slot.finish = function () {
            var name;
            slot.warning = "Falha ao apagar a campanha.";
            try {
                store.remove(key);
                if (store.get(key,"")) return;
                if (files) {
                    name = path();
                    if (!remove(name+".bak") || !remove(name)) return;
                }
                pending = fresh = slot.invalid = false;
                disk = checkpoint = slot.warning = "";
            } catch (e) { return; }
        };
        return slot;
    }
