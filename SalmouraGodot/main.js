(function (S) {
    "use strict";
    var LOOT = [["galpao","bancada","sinalizador",1],["galpao","caixas","cantil",1],["galpao","prateleira","cartuchos",5],["corredor","comoda","cartuchos",5],["alojamento","mesa","bilhete",1],["alojamento","bau","cantil",1],["alojamento","cama","chave",1],["maquinas","caixa","cartuchos",6],["atrio","reserva","cartuchos",8],["cartas","reserva","cantil",1],["oficina","reserva","cartuchos",6],["bombas","reserva","cantil",1],["radio","reserva","cartuchos",8]];
    var INICIO = [3.299999952316284,1.899999976158142,20.0];
    var nav = require("navega"), HUD = nav.layout;
// C3D:SFX
function gd_permitir(m,_atual,_decorrido,_janela,_proximo){
return ((_decorrido>=_janela)||(_decorrido<0)||(_proximo>=_atual));
}
function gd_painel(m,_id,_op,_erro){
if(_erro){
return "recusa";
}
if(((_id==="pedido")&&(_op>=0))){
return ((_op===1)?"longo":"breve");
}
return "tecla";
}
function gd_premio(m,_id,_sucesso){
if((!_sucesso)){
return "recusa";
}
if((_id==="pedido")){
return "";
}
if(((_id==="reles")||(_id==="otica")||(_id==="luz")||(_id==="fim"))){
return "mecanismo";
}
return "coleta";
}
    var SOUND = {"passo":{"tones":[[75,18]],"ms":18,"priority":0,"protect":0,"enabled":true},"agua":{"tones":[[330,25],[215,45],[94,50]],"ms":120,"priority":0,"protect":0,"enabled":true},"porta":{"tones":[[130,60],[0,60],[98,140],[0,90],[73,220]],"ms":570,"priority":3,"protect":160,"enabled":true},"disparo":{"tones":[[2400,20],[900,30],[420,60],[180,90],[90,120]],"ms":320,"priority":6,"protect":150,"enabled":true},"impacto":{"tones":[[220,40],[140,70],[95,90]],"ms":200,"priority":6,"protect":110,"enabled":true},"vazio":{"tones":[[1500,15],[700,20]],"ms":35,"priority":5,"protect":35,"enabled":true},"golpe":{"tones":[[520,60],[330,90],[240,120]],"ms":270,"priority":7,"protect":150,"enabled":true},"despertar":{"tones":[[110,160],[98,180],[87,260],[73,300]],"ms":900,"priority":2,"protect":180,"enabled":true},"coleta":{"tones":[[587,60],[784,60],[1175,110]],"ms":230,"priority":4,"protect":110,"enabled":true},"cantil":{"tones":[[392,80],[494,80],[587,140]],"ms":300,"priority":4,"protect":140,"enabled":true},"tecla":{"tones":[[660,25]],"ms":25,"priority":1,"protect":0,"enabled":true},"recusa":{"tones":[[196,90],[147,140]],"ms":230,"priority":3,"protect":80,"enabled":true},"mecanismo":{"tones":[[55,200],[65,200],[82,200],[110,300],[165,400]],"ms":1300,"priority":4,"protect":180,"enabled":true},"breve":{"tones":[[830,85]],"ms":85,"priority":4,"protect":50,"enabled":true},"longo":{"tones":[[830,270]],"ms":270,"priority":4,"protect":100,"enabled":true},"acerto":{"tones":[[2400,20],[900,30],[420,60],[180,90],[90,120],[220,40],[140,70],[95,90]],"ms":520,"enabled":true,"priority":6,"protect":430}};
    // Janela de prioridade apenas depois de o firmware aceitar o efeito.
    var lastSound = 0, soundPriority = 0, soundWindow = 0;
    function sfx(id) {
        var cue = SOUND[id];
        if (!cue || !cue.enabled || typeof S.sfx !== "function") return;
        var now = S.millis();
        if (!gd_permitir(null,soundPriority,now-lastSound,soundWindow,cue.priority)) return;
        if (S.sfx(cue.tones)>0) {
            lastSound=now;
            soundWindow=cue.protect;
            soundPriority=cue.priority;
        }
    }
// C3D:/SFX
    // NavigationMesh plana. A malha ja reserva a largura do corpo.
    // Eixos de separacao do segmento e da caixa. Tangenciar a borda e permitido.
    function navLine(map,x,y,u,v) {
        var dx=u-x, dy=v-y, ax=Math.abs(dx), ay=Math.abs(dy);
        for (var i=0;i<map.walls.length;i++) {
            var q=map.walls[i], l=q[0]+.001, t=q[1]+.001, r=q[2]-.001, b=q[3]-.001;
            if ((x<l && u<l) || (x>r && u>r) || (y<t && v<t) || (y>b && v>b)) continue;
            if (Math.abs((l+r-2*x)*dy-(t+b-2*y)*dx) <= (r-l)*ay+(b-t)*ax) return false;
        }
        return true;
    }

    // Um ator pode encostar na parede durante o combate e sair da margem da malha.
    function navProject(map,x,y,p) {
        var bounds=map.bounds;
        x=Math.max(bounds[0],Math.min(bounds[1],x));
        y=Math.max(bounds[0],Math.min(bounds[2],y));
        if (!navLine(map,x,y,x,y)) {
            var best=1e9, bx=x, by=y;
            for (var i=0;i<map.walls.length;i++) {
                var q=map.walls[i];
                for (var j=0;j<4;j++) {
                    var a=j%2 ? Math.max(q[0],Math.min(x,q[2])) : q[j];
                    var b=j%2 ? q[j] : Math.max(q[1],Math.min(y,q[3]));
                    var d=(x-a)*(x-a)+(y-b)*(y-b);
                    if (d<best && a>=bounds[0] && a<=bounds[1] && b>=bounds[0] && b<=bounds[2] && navLine(map,a,b,a,b)) {
                        bx=a; by=b; best=d;
                    }
                }
            }
            x=bx; y=by;
        }
        p[0]=x; p[1]=y;
    }

    // O blob opcional resolve ate 32 segmentos de uma vez. O editor e o
    // replay podem usar a mesma malha com o teste de visada ES5.
    function navPoint(x,y) {
        return (Math.round(x*1000)&65535) | (Math.round(y*1000)<<16);
    }

    function navPrepare(map,h) {
        if (!map || !map.corners.length || System.nativeCall(h,1,21,0)!==32) return;
        var i, q;
        if (map.bounds[1]>32 || map.bounds[2]>32 ||
            !System.nativeCall(h,0,70|(map.walls.length<<8),map.corners.length)) return;
        for (i=0;i<map.walls.length;i++) {
            q=map.walls[i];
            System.nativeCall(h,0,71|(i<<8),navPoint(q[0],q[1]));
            System.nativeCall(h,0,72|(i<<8),navPoint(q[2],q[3]));
        }
        for (i=0;i<map.corners.length;i++) {
            q=map.corners[i];
            System.nativeCall(h,0,73|(i<<8),navPoint(q[0],q[1]));
        }
        map.handle=h;
    }

    function navMask(map,x,y) {
        if (map.handle) return System.nativeCall(map.handle,1,22,navPoint(x,y));
        var bits=0;
        for (var i=0;i<map.corners.length;i++) {
            var p=map.corners[i];
            if (navLine(map,x,y,p[0],p[1])) bits|=1<<i;
        }
        return bits;
    }

    function navNext(map,agent,x,y,tx,ty) {
        var dx=tx-agent.tx, dy=ty-agent.ty;
        if (dx*dx+dy*dy<=.09) {
            if (!agent.turn) return;
            dx=x-agent.x; dy=y-agent.y;
            if (dx*dx+dy*dy>map.reach*map.reach) return;
            // Continuar a partir da esquina exata, sem voltar a escolhe-la.
            x=agent.x; y=agent.y;
        }
        agent.tx=tx; agent.ty=ty; agent.turn=false; agent.blocked=false;
        var tmp=agent.cost;
        if (navLine(map,x,y,tx,ty)) return;
        navProject(map,x,y,tmp); x=tmp[0]; y=tmp[1];
        navProject(map,tx,ty,tmp); tx=tmp[0]; ty=tmp[1];
        if (navLine(map,x,y,tx,ty)) return;
        var points=map.corners, n=points.length, best=1e9, i, j, point;
        var from=navMask(map,x,y), to=navMask(map,tx,ty);
        for (j=0;j<n;j++) {
            if (!(to & (1<<j))) { tmp[j]=-1; continue; }
            point=points[j]; dx=tx-point[0]; dy=ty-point[1];
            tmp[j]=Math.sqrt(dx*dx+dy*dy)*1000;
        }
        for (i=0;i<n;i++) {
            if (!(from & (1<<i))) continue;
            point=points[i]; dx=x-point[0]; dy=y-point[1];
            var distance=Math.sqrt(dx*dx+dy*dy)*1000;
            if (distance<1 || distance>=best) continue;
            for (j=0;j<n;j++) {
                var path=map.cost[i*n+j];
                if (path<0 || tmp[j]<0) continue;
                var total=distance+path+tmp[j];
                if (total<best) {
                    best=total; agent.x=point[0]; agent.y=point[1]; agent.turn=true;
                }
            }
        }
        agent.blocked=!agent.turn;
    }

// Uma instancia por entrada na sala. A primeira leitura do save posa o modelo
// sem tocar o clipe novamente. As seguintes so reagem a mudancas do marco.
function c3dStateProps(g) {
    var entries = g.data.props || [], models = [], active = [], i;
    for (i=0; i<entries.length; i++) {
        var entry = entries[i], pos = entry.at;
        models.push(g.spawn(entry.model, {
            x:pos[0], y:pos[1], z:pos[2], yaw:entry.yaw, scale:entry.scale, clip:entry.clip
        }));
    }
    return function (flags) {
        for (var j=0; j<entries.length; j++) {
            var prop = entries[j], enabled = Object.prototype.hasOwnProperty.call(flags,prop.flag);
            if (enabled === active[j]) continue;
            if (enabled && active[j] === undefined) models[j].finish();
            else models[j].play(prop.clip,{speed:enabled ? 1 : 0, restart:true, fade:0});
            active[j] = enabled;
        }
    };
}

    var preview = null;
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
    var C3D = require("c3d"), RAD = C3D.RAD;
    var A = require("movimento"), cfg = A.perfil, movement = A.create();
    var INK = 0x0863, TEXT = 0xe71b, DIM = 0x8c92;
    var X = 160, Y = 36, W = 704, H = 528;
    var g, mare, orbit, hero, gun, foes, state, mode, pad, held = {}, message = null, after = null;
    var title = require("abertura")(S);
    var UI = require("telas"), session = UI.session;
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function text(s, x, y, color, size, datum) {
        S.setTextDatum(datum === undefined ? 0 : datum); S.setTextSize(size || 1); S.setTextColor(color); S.drawString(s, x, y, 2);
    }
    // ---- estado
    function fresh() {
        return { room: "galpao", x: INICIO[0], y: INICIO[1], yaw: INICIO[2], life: 100, ammo: 0, bag: [], took: {}, dead: {}, tower: {seen:{}}, opened: false, unlocked: false, power: false, time: 0 };
    }
    function sessionMode() { return preview ? "ensaio" : state.practice ? "treino" : state.visit ? "visita" : "campanha"; }
    function save(nova) {
        if (state.life <= 0 || (!preview && session.persistencia(sessionMode(),state.life,false)!=="gravar")) return;
        state.x = hero.x; state.y = hero.y; state.yaw = hero.yaw;
        slot.write(state,nova);
    }
    function has(id) { return state.bag.indexOf(id) >= 0; }
    var STICK = HUD.Direcional;
    var T = require("torre"), rooms = T.rooms, page = 0;
    var slot = sessionStorage(T.checkpoint);
    var path = [], mapFromBag = false, menuView, dodge, arrival = 0, evaded = 0;
    var radar = nav.create(S);
    function updatePath() {
        path = nav.route(require("models").rooms,state.room,state.route);
        if (!path.length) delete state.route;
    }
    function openMap(fromBag) {
        if (!fromBag) menuView = g.current;
        mapFromBag = fromBag; mode = "mapa";
        desk.map(state,objective(),path,true);
    }
    var desk = require("mesa").create({hit:hit,telas:UI});
    var KEYS = {action:HUD.Acao,aim:HUD.Mira,bag:HUD.Itens,quit:HUD.Sair};
    function insideKey(p, control) {
        var b = control.box;
        return p.x >= b[0] && p.y >= b[1] && p.x < b[2] && p.y < b[3];
    }
    function objective() {
        if (state.practice) return session.dica_treino("",!!state.complete);
        return P.objetivo(perfil,progress());
    }
    // O adaptador traduz o estado do jogo. O GDScript escolhe o texto e o desenho.
    var sides=[{},{}], side=0;
    var nextHud=0, preparing=false, shotAt=-1;
    function frameHud(all) {
        // Controles e simulacao seguem a cada quadro. Priorizar alertas e acoes.
        var prev=sides[1-side];
        if (!all && mode==="jogo" && !message && !prev.mensagem && prev.camera===g.current+1 &&
            prev.vida===state.life && prev.alerta===warning && prev.toque===!!pad.action &&
            prev.ativo===!!pad.on && prev.mira===!!(pad.aim && gun) && !pad.hitAction && !pad.dodge) {
            // Dividir o painel em leitura, composicao e desenho. O estado
            // ainda nao composto pode ser substituido por um alerta imediato.
            if (g.now===shotAt || (S.millis()-lastTime>=5 && g.now<nextHud+80)) return;
            if (gun && prev.municao!==state.ammo && radar.ammo(state.ammo,prev.municao)) {
                prev.municao=state.ammo;
                if (preparing) sides[side].municao=state.ammo;
                return;
            }
            if (preparing) {
                preparing=false;
                radar.update(sides[side],g.now,hero,hints,foes,false);
                side=1-side;
                return;
            }
            if (radar.pulse(g.now,hero,hints,foes) || (g.now<nextHud && !pad.aim)) return;
        }
        nextHud=g.now+64;
        var s=sides[side];
        if (all) S.fillScreen(nav.palette.noite);
        s.sala=rooms[state.room]; s.camera=g.current+1;
        s.ensaio=!!preview; s.treino=!!state.practice; s.visita=!!state.visit; s.resgate=!!state.tower.luz;
        s.vida=state.life; s.municao=gun ? state.ammo : -1; s.carga=dodge.charge(state.time);
        s.mensagem=message ? message[0] : "";
        s.sair=s.itens=s.atalho=s.esquiva=s.apontar=s.continuar="";
        s.mover="ARRASTE";
        s.mira=!!(pad.aim && gun && !message);
        s.alvo=s.mira && (pad.locked===undefined ? !!closest() : pad.locked);
        s.acao=message || s.mira ? "" : interact(true) || "";
        s.toque=!!pad.action; s.ativo=!!pad.on; s.correndo=!!pad.run;
        s.vetor=radar.stick(pad.x,pad.y,pad.wx||0,pad.wy||0,!!pad.guided && !message);
        s.desviou=state.time<evaded; s.chegou=state.time<arrival;
        s.rota=path.length ? rooms[path[0]] : "";
        s.destino=path.length>1 ? rooms[state.route] : "";
        s.outra=!!(path.length && pad.exit!==path[0]);
        s.porta=pad.destination || "";
        s.falha=!state.visit && !state.practice ? slot.warning || "" : "";
        s.alerta=warning;
        s.objetivo=message || s.mira || s.porta || s.rota || warning ? "" : objective();
        preparing=!all && !message && !prev.mensagem && prev.camera===s.camera && prev.vida===s.vida &&
            prev.alerta===s.alerta && prev.toque===s.toque && prev.ativo===s.ativo && !s.mira && !prev.mira && !pad.dodge;
        if (preparing) return;
        radar.update(s,g.now,hero,hints,foes,all);
        side=1-side;
    }
    var warning = "", gatilho = {ate:-1,pronto:0};
    var controls = A.entrada, joystick = {}, sight = {};
    var fingers = [];
    // A cena pode desenhar o manche antes da primeira leitura de entrada.
    pad = {x:0,y:0};
    // Cada dedo pertence ao controle em que desceu, ate levantar.
    function input() {
        var t = S.getTouches(), now = {}, was = pad, i, p, own, k;
        fingers.length=0;
        pad = { x: 0, y: 0, on: false, action: false, aim: false, hitAction: false, hitBag: false, hitQuit: false, tap: null };
        for (i = 0; i < t.length; i++) {
            p = t[i]; own = held[p.id];
            if (!own) {
                pad.tap = p; own = "nada";
                if (mode === "itens" && p.x>=BAG.x && p.x<BAG.x+BAG.w && p.y>=BAG.y && p.y<BAG.y+BAG.h) own="inspect";
                if (mode === "transicao" && curtain.tipo === "porta" && insideKey(p,STICK)) own = "stick";
                if (mode === "jogo") {
                    if (insideKey(p,STICK)) own = "stick";
                    else if (insideKey(p,HUD.Mapa)) pad.map = true;
                    else if (insideKey(p,HUD.Esquiva)) pad.dodge = true;
                    else for (k in KEYS) if (insideKey(p,KEYS[k])) own = k;
                }
                if (own === "bag") pad.hitBag = true;
                if (own === "quit") pad.hitQuit = true;
            }
            now[p.id] = own;
            if (own==="inspect") fingers.push(p);
            if (own === "stick") movement.read(pad, (p.x - STICK.x)/STICK.alcance, (p.y - STICK.y)/STICK.alcance);
            if (own === "action") pad.action = true;
            if (own === "aim") pad.touchAim = true;
        }
        held = now;
        var j = typeof Input !== "undefined" && Input.padState ? Input.padState() : null;
        if (j && j.seq) controls.ler_pad(controls.perfil,joystick,controls.botoes,j.buttons,j.dpad,j.lx/127,j.ly/127);
        else if (joystick.anterior || joystick.ax || joystick.ay) joystick = {};
        pad.dx = joystick.dx || 0; pad.dy = joystick.dy || 0;
        pad.back = !!joystick.voltar; pad.reset = !!joystick.mapa;
        if (joystick.esquiva) pad.dodge = true;
        if (joystick.itens) pad.hitBag = true;
        if (joystick.sair) pad.hitQuit = true;
        if (joystick.acao) pad.action = true;
        if (j && j.seq && !pad.on) movement.read(pad,joystick.lx,joystick.ly,joystick.digital);
        pad.hitAction = pad.action && !was.action;
        pad.aim = controls.apontar(controls.perfil,sight,S.millis(),!!pad.touchAim,pad.action,!!joystick.mira,
            mode === "jogo" && !message && !!gun && !(state.practice && state.clear) && !pad.hitBag && !pad.hitQuit && !pad.map && !pad.reset);
    }
    // ---- salas
    // Sinalizar apenas as saidas visiveis neste corte, com o tamanho calculado no bake.
    var signs = [], syncProps;
    function frameRoom(restore) {
        if (!g.view(restore === undefined ? g.viewAt(hero.x, hero.y) : restore)) return;
        var view = g.data.views[g.current], r = view.right, yaw = Math.atan2(r[1], r[0]) / RAD;
        radar.reset(g.data,view,path[0],g);
        while (signs.length) signs.pop().remove();
        for (var i = 0; i < view.signs.length; i++) {
            var sign = view.signs[i], p = g.data.doors[sign[0]].at;
            signs.push(g.spawn(g.data.doors[sign[0]].to === path[0] ? "rota" : "saida", { x:p[0], y:p[1], z:g.data.signZ, yaw:yaw, scale:sign[1] }));
        }
    }
    function enter(name, x, y, yaw) {
        warning = ""; gatilho.ate = -1; gatilho.pronto = 0; sight = {}; movement.reset();
        g.clear(); signs = []; leak=null; pressure.tempo=0;
        state.room = name; state.x = x; state.y = y; state.yaw = yaw;
        var wet = name==="bombas" && !state.tower.tanques;
        g.room(wet ? "alagada" : name);
        if (!state.practice) navPrepare(g.data.navigation,g.handle);
        g.data.name=name; state.tower.seen[name] = 1;
        arrival = state.route === name ? state.time + 1600 : 0;
        evaded = 0;
        updatePath();
        // Luz difusa do ceu sobre as faces que ficam de costas para as lampadas.
        g.ambient(g.data.ambient + 0x202329);
        hero = g.spawn("dalva", { x: x, y: y, yaw: yaw, clip: "parada", shadow: 0.36 });
        gun = null; arm();
        mare.room(wet,hero,state.tower.luz && !state.practice,name==="lanterna");
        support.clipe = "";
        foes = []; hints.length = 0; spin = 0;
        var i, f, tide=state.tower.luz && T.surge[name], roster=g.data.foes;
        // Na visita a equipe ja limpou o terreo. A mare de retorno ainda aparece.
        if (state.visit && !T.wings[name]) roster=[];
        if (tide) roster=roster.concat([tide]);
        for (i = 0; i < roster.length; i++) {
            f = roster[i]; var id = name + (f===tide ? g.data.foes.length : i), gone = state.dead[id];
            if (f[3] !== undefined && !state.took[f[3]]) continue;
            var slot = f===tide ? "surge" : i;
            var radius = g.data.perception && g.data.perception[slot];
            var route = !gone && !state.practice && g.data.patrol && g.data.patrol[slot];
            var ray = (f===tide ? g.data.surge_species : g.data.species[i]) === "arraia" || (state.practice && i === 1);
            if (state.practice && i===1) f = [perfil.arraia_treino[0],perfil.arraia_treino[1],180];
            f = { id: id, ray: ray, body: g.spawn(ray ? "arraia" : "crosta", { x: gone ? gone[0] : f[0], y: gone ? gone[1] : f[1], yaw: gone ? gone[2] : f[2], clip: gone ? "cai" : "parada", shadow: gone ? 0 : 0.38 })};
            A.nascer(cfg,f,ray,foes.length,radius || 0);
            if (!gone && !state.practice && g.data.navigation) f.agent = {cost:[]};
            if (route) { f.route = route; f.fase = 0; }
            if (gone) A.ferir(cfg,f,f.life);
            if (gone) f.body.finish();
            foes.push(f);
        }
        syncProps = c3dStateProps(g);
        refreshTargets();
        frameRoom();
    }
    function arm() { if (has("sinalizador") && !gun) gun = g.spawn("sinalizador", { slot: 1 }).attach(hero, "maoD"); }
    function pass(d) {
        sfx("porta");
        transition("porta",d);
    }

    // A faixa da mensagem ocupa a parte recortada do quadro 3D.
    function say(lines, then) {
        pauseHunt(true);
        message = typeof lines === "string" ? [lines] : lines.slice(); after = then || null; drawMessage();
    }
    function drawMessage() {
        g.crop(H - 126);
        radar.read(message[0]);
    }
    function nextMessage() {
        message.shift(); sfx("tecla");
        if (message.length) { drawMessage(); return; }
        message = null; g.crop(H); pauseHunt(false);
        var f = after; after = null; if (f) f();
    }
    // Inventario e marcos sao referencias.
    var P = T.progress, perfil = P.perfil, dados = {};
    function restoreProgress() {
        var f = state.tower;
        dados.feitos = f;
        dados.mochila = state.bag;
        dados.visitados = f.seen;
    }
    function progress() {
        dados.sala = state.room;
        dados.municao = state.ammo;
        dados.vida = state.life;
        return dados;
    }
    function give(id,n) {
        P.coletar(perfil,progress(),id,n);
        state.ammo = dados.municao;
    }
    function drink() {
        if (!P.beber(perfil,progress())) return;
        state.life = dados.vida;
        sfx("cantil"); save(); screenBag();
    }
    function gate(d) {
        var s = progress(), local = d.lock || "";
        var block = P.bloqueio(perfil,s,d.to,local), key = P.chave(perfil,s,d.to,local);
        if (block) { sfx("recusa"); say(block); return; }
        if (!P.abrir(perfil,s,d.to,local)) return;
        // Na escotilha original ha uma confirmacao antes de atravessar.
        var messageKey = P.destrancar(perfil,d.to,key);
        if (messageKey) {
            state.unlocked = true; save(); sfx("coleta");
            say(messageKey); return;
        }
        pass(d);
    }
    var puzzle;
    function challenge(id) {
        mode="torre"; puzzle=T.create(id); desk.draw(puzzle);
    }
    function mechanism(lens) { challenge(lens ? "otica" : "reles"); }
    function puzzleInput() {
        var result=desk.input(puzzle,pad), id=puzzle.id;
        if (result===-1) resume();
        else if (result===-2) {
            resume(); sfx("recusa"); say("Não abriu. "+puzzle.tela.instrucao);
        } else if (result===2) {
            if (id==="pedido") sfx(gd_painel(null,id,puzzle.lastOp,false));
            S.delay(260); resume();
            if (!state.practice) { award(id); return; }
            sfx("mecanismo");
            if (id==="reles") { state.power=true; mechanism(true); }
            else { state.complete=true; say("Treino concluído. O farol voltou a brilhar. Use SAIR para voltar ao menu."); }
        } else if (result===1) sfx(gd_painel(null,id,puzzle.lastOp,!!puzzle.error));
    }
    function award(id) {
        var lines=P.premiar(perfil,progress(),id), i;
        if (!lines.length) return;
        if (!state.tower[id]) { sfx(gd_premio(null,id,false)); say(lines); return; }
        state.ammo=dados.municao;
        if (id==="fim") {
            sfx("mecanismo");
            say(lines, function () {
                transition("fim");
            });
            return;
        }
        if (id==="armario") state.opened=true;
        if (id==="reles") {
            state.power=true;
            for (i=0;i<foes.length;i++) foes[i].wake=true;
        }
        if (id==="luz") {
            bagAt=0;
            mare.ignite();
        }
        if (id==="tanques") {
            var view=g.current;
            g.room("bombas"); g.ambient(g.data.ambient + 0x202329);
            mare.drain();
            frameRoom(view);
        }
        refreshTargets(); save();
        sfx(gd_premio(null,id,true));
        say(lines);
    }
    function explore(id) {
        if (id==="quadro") {
            state.tower.quadro=true; refreshTargets(); save(); mode="quadro"; screenBoard(); return;
        }
        var lines=P.examinar(perfil,progress(),id);
        if (lines.length) {
            if (T.notes[id]) {
                state.tower[id]=true; refreshTargets(); save();
            }
            say(lines); return;
        }
        var block=P.requisito(perfil,progress(),id);
        if (block) { sfx("recusa"); say(block); return; }
        if (id==="bote") {
            pauseHunt(true);
            mode="reboque";
            watch=require("linha")(S,sfx,0,true);
            return;
        }
        if (id==="bau" || id==="luz" || T.drenos[id] || T.turno[id]) { award(id); return; }
        challenge(id);
    }
    function practiceAction(door,check) {
        var action = session.acao_treino(door,!!state.clear,!!state.power,!!state.complete);
        if (check) {
            pad.destination = session.dica_treino(action,!!state.complete);
            return action;
        }
        if (action === "MENU") { mode = "titulo"; screenTitle(); }
        else if (action) mechanism(action === "LENTE");
    }

    // Geometria serializada por author.gd: nome, centro XY, alcance, raio
    // livre, prioridade, indice de porta e indice persistente do item.
    var selection = {}, targets, roles = [], hints = [], targeting = T.targeting;
    var leak, foam, pressure={tempo:0,aviso:""}, alarm={color:0xff5324};
    function refreshTargets() {
        targets = T.targets[state.room];
        var i, a, p, size, s = progress();
        if (leak) { foam.remove(); g.light(2,g.data.lights[2]); }
        leak=null; pressure.aviso="";
        syncProps(s.feitos);
        while (hints.length) hints.pop().star.remove();
        roles.length = targets.length;
        for (i=0; i<targets.length; i++) {
            a = targets[i];
            roles[i] = a[6]>=0 ? "porta" : state.practice ? "" :
                a[7]>=0 && !state.took[a[7]] ? "item" : P.papel(perfil,s,a[0]);
            if (T.drenos[roles[i]]) {
                leak=g.data.spots[a[0]];
                foam=g.spawn("piso",{x:leak[0],y:leak[1],z:0.04,scale:0.75});
                alarm.at=leak;
                alarm.power=1;
                g.light(2,alarm);
            }
            size=P.destaque(perfil,s.feitos,roles[i]);
            if (size>0) {
                p=g.data.spots[a[0]];
                hints.push({x:p[0],y:p[1],star:g.spawn("brilho",{
                    x:p[0],y:p[1],z:p[2]+perfil.altura_indicio,scale:size,yaw:spin
                })});
            }
        }
    }

    function interact(check) {
        var i, a, d, dx, dy, door, id, j, dist;
        targeting.begin(selection,hero.yaw*RAD);
        for (i=0; i<targets.length; i++) {
            if (!roles[i]) continue;
            a=targets[i]; dx=a[1]-hero.x; dy=a[2]-hero.y;
            door = a[6]>=0;
            dist=dx*dx+dy*dy;
            if (dist>a[3]*a[3] && (!door || dist>selection.exit_distance)) continue;
            if (door && !g.clearLine(hero.x,hero.y,a[1],a[2])) continue;
            targeting.offer(selection,i,dx,dy,a[3],state.practice ? a[3] : a[4],a[5],door);
        }
        if (state.practice) return practiceAction(selection.selected>=0,check);
        if (selection.selected<0) {
            for (i=0; i<foes.length; i++) if (foes[i].does==="morta") {
                targeting.inspect_object(selection,targets.length+i,foes[i].body.x-hero.x,foes[i].body.y-hero.y);
            }
        }
        i=selection.selected;
        j=selection.exit_index;
        if (check && j>=0 && (i<0 || i===j)) {
            d=g.data.doors[targets[j][6]];
            pad.exit=d.to;
            pad.destination=P.aviso_porta(perfil,state.room,d.to,rooms[d.to]);
        }
        if (i<0) return;
        id=i<roles.length ? roles[i] : P.vestigio(perfil,state.tower,T.checkpoint.perfil.ids[foes[i-roles.length].id]);
        d=id==="porta" ? g.data.doors[targets[i][6]] : null;
        if (check) return P.rotulo(perfil,progress(),id,d ? d.to : "",d && d.lock || "");
        if (d) return gate(d);
        if (id==="item") return take(targets[i][7]);
        explore(id);
    }

    function take(index) {
        var l = LOOT[index], id = l[2];
        hero.play("pega", { restart: true, fade: 90 }); hero.busy = "pega"; support.clipe = "";
        state.took[index] = 1; give(id, l[3]); save(); arm(); sfx("coleta");
        refreshTargets();
        say(P.achado(perfil,id,UI.catalog.nomes[id],l[3],"Toque em MIRA para travar ou segure para mirar. Use ATIRAR para disparar."));
    }
    function hit(x, y, w, h) { var t = pad.tap; return t && t.x >= x && t.x < x + w && t.y >= y && t.y < y + h; }
    var titleAt = 0, saved, confirmNew = false;
    function screenTitle() {
        saved = slot.open(); titleAt = 0; confirmNew = false;
        if (g) { g.close(); g=null; mare=null; }
        title.open();
        titleButtons(); lastTime=S.millis();
    }

    function closeBag() {
        pauseHunt(false);
        clearPreview();
        g.only(null); g.light(5, g.data.lights[5]); g.current = -1;
        // Preserva o lado do corte nas zonas onde duas cameras se sobrepoem.
        frameRoom(menuView); resume();
    }
    function resume() { mode = "jogo"; frameRoom(); frameHud(true); lastTime = S.millis(); }

    // Enquanto a tela escurece, os eventos continuam sendo lidos pelo laco.
    var curtain = {}, passage, welcome, carried;
    function transition(kind,door,lines) {
        passage = door; welcome = lines; carried = pad.on;
        session.iniciar(curtain,kind);
        mode = "transicao";
        lastTime = S.millis();
    }
    function transitionFrame(ms) {
        var event = session.avancar(curtain,ms), kind = curtain.tipo;
        if (!pad.on) carried = false;
        if (event === "trocar") {
            enter(passage.to,passage.spawn[0],passage.spawn[1],passage.spawn[2]);
            save(); frameHud(false);
            lastTime = S.millis();
        }
        g.fade(curtain.brilho);
        if (!g.frame(ms)) throw new Error("Quadro de transicao recusado");
        if (event !== "concluir") return;
        if (kind === "fim" || kind === "morte") {
            if (session.persistencia(sessionMode(),state.life,kind==="fim")==="apagar") slot.finish();
            mode = kind; screenEnd(kind==="fim");
        } else {
            mode = "jogo";
            if (passage && carried) movement.arrive(pad,passage.spawn[2]*RAD);
            if (welcome && welcome.length) say(welcome);
        }
        passage = welcome = null;
        lastTime = S.millis();
    }
    function returnPage() {
        var target = session.anterior(mode,!!mapFromBag);
        if (target === "mapa") { mode = target; desk.map(state,objective(),path); }
        else if (target === "itens") { mode = target; screenBag(); }
        else closeBag();
    }
    function endInput() {
        var retry = slot.retry();
        var target = session.apos_resultado(sessionMode(),mode==="fim",!!retry,!!(pad.hitQuit || pad.back));
        if (target === "retomar") {
            retry.life = Math.max(perfil.vigor_retomada,retry.life);
            begin(retry);
        } else if (preview) return false;
        else { mode = "titulo"; screenTitle(); }
        return true;
    }
    function titleState() {
        return {salvo:!!saved,sala:saved ? rooms[saved.room] : "",vida:saved ? saved.life : 100,
            indice:titleAt,aviso:slot.warning,confirmar:confirmNew,caixa:UI.pages.Confirmacao};
    }
    function titleButtons() {
        S.fillScreen(1);
        UI.draw("Menu",titleState());
        title.menu();
    }
    var watch;
    function titleInput() {
        if (pad.dx || pad.dy) {
            titleAt=UI.navigate(titleState(),pad.dx||0,pad.dy||0);
            titleButtons();
        }
        var selected=pad.hitAction ? titleAt : UI.menu(titleState(),pad.tap);
        if (pad.hitQuit) selected=4;
        else if (!confirmNew && pad.hitBag) selected=2;
        else if (!confirmNew && pad.reset) selected=3;
        var next=session.selecionar(selected,confirmNew,!!saved,slot.invalid,!!pad.back);
        if (next==="sair") return false;
        if (next==="confirmar" || next==="titulo") {
            confirmNew=next==="confirmar"; titleAt=0; titleButtons();
        } else if (next==="nova") begin(fresh());
        else if (next==="continuar") begin(saved);
        else if (next) demo(next);
        return true;
    }
    function demo(mode) {
        startSession(mode,P.preparar_modo(perfil,mode));
    }
    function startSession(mode,initial) {
        var s=fresh(), i;
        s.visit=mode==="visita"; s.practice=mode==="treino";
        s.room=initial.sala; s.x=initial.posicao[0]; s.y=initial.posicao[1]; s.yaw=initial.angulo;
        s.bag=initial.itens; s.ammo=initial.municao; s.took.start=1;
        s.tower=initial.feitos; s.tower.seen=initial.visitados;
        s.opened=!!s.tower.armario; s.power=!!s.tower.reles; s.unlocked=!!s.tower.seen.maquinas;
        for (i=0;i<initial.coletados.length;i++) s.took[initial.coletados[i]]=1;
        begin(s,initial.aviso ? [initial.aviso] : null);
    }
    function screenBoard() {
        UI.draw("Quadro",{mares:perfil.mares}); S.present();
    }
    function screenEnd(won) {
        UI.draw("Resultado",session.resumo(sessionMode(),won,state.life,state.time/1000,
            Object.keys(state.tower.seen).length,Object.keys(state.dead).length));
        S.present();
    }
    var bagAt=0, bagItem=null, sea=null, BAG=UI.preview(), spin=0;
    function bagState() {
        var items=P.inventario(perfil,progress());
        bagAt=clamp(bagAt,0,Math.max(0,items.length-1));
        return {itens:items,indice:bagAt,mochila:state.bag,municao:state.ammo,vida:state.life,
            treino:!!state.practice,bilhete:perfil.bilhete};
    }
    function clearPreview() {
        if (sea) { sea.remove(); sea=null; g.light(3,g.data.lights[3]); }
        if (bagItem) { bagItem.remove(); bagItem=null; }
        orbit=null;
    }
    function disturb(x,y) {
        var point=g.plane(x,y,0);
        if (point) sea.ripple(point.x,point.y,.12);
    }
    function screenBag() {
        var s=bagState(), item=s.itens[bagAt];
        clearPreview();
        UI.draw("Pertences",s);
        if (item && item!=="bilhete") {
            bagItem=g.spawn(UI.catalog.modelos[item] || item,{slot:20,x:0,y:0,z:0});
            if (item==="farol") {
                bagItem.reflectionMesh("espelho").play("facho",{mode:"repeat",fade:0});
                sea=g.spawn("mar",{slot:22,scale:4}).shader("water",
                    {color:0x071b35,accent:0x188992,height:.055,frequency:1.3,foam:.65}).reflection(.8);
                g.light(3,{type:"directional",direction:[.5,1,-1],color:0xffe2c2,power:1.35});
            }
            if (item==="sinalizador") bagItem.move(-.12,0).tilt(-65).lift(.07);
            if (sea) g.sky(0x101d42,0xffad74); else g.sky(0x0a1720,0x224553);
            orbit=require("orbit")(!!sea,g,disturb,UI.catalog,BAG);
            g.light(5,{at:[-1.2,-1.6,1.8],color:0xfff2dc,power:6});
            g.only(sea ? [bagItem,sea] : bagItem);
        }
        S.present();
    }
    function bagInput(ms) {
        if (pad.hitBag || pad.back) { closeBag(); return; }
        if (pad.tap || pad.dy || pad.dx || pad.hitAction || pad.reset) {
            var s=bagState(), n=s.itens.length, op=UI.item(s,pad.tap,pad.hitAction);
            if (op===-1) { closeBag(); return; }
            if (!state.practice && (pad.reset || op===-2)) { clearPreview(); openMap(true); return; }
            if (op===-4) {
                sfx("tecla"); mode="bilhete"; UI.draw("Leitura",s); S.present(); return;
            }
            if (op===-5) drink();
            else if (op>=0) { bagAt=op; sfx("tecla"); screenBag(); }
            else if ((pad.dy || pad.dx) && n) { bagAt=(bagAt+(pad.dy||pad.dx)+n)%n; screenBag(); }
        }
        if (bagItem) {
            orbit.update(fingers,ms);
            if (!g.frame(ms,BAG)) throw new Error("O painel recusou o item");
        } else S.delay(20);
    }
    // Aplicacao dos resultados de acoes.gd aos objetos e ao audio da C3D.
    function contact(x,y) {
        var cycle = cfg.marcas.passos[hero.clip];
        if (!cycle) { support.clipe = ""; return; }
        var dx = hero.x-x, dy = hero.y-y;
        var point = A.contato(cfg,support,hero.clip,Math.round(hero.elapsed()%cycle.duration),dx*dx+dy*dy>0.0000001);
        if (point.length) { sfx(state.room==="bombas" && !state.tower.tanques ? "agua" : "passo"); mare.step(hero,point); }
    }
    function walk(dt) {
        var x = hero.x, y = hero.y;
        if (hero.busy) { if (hero.done()) hero.busy = null; else return; }
        if (pad.dodge && !dodge.active()) {
            var threat = pad.on ? null : closest();
            var dir = A.rumo_esquiva(cfg,pad.on ? pad.wx : 0,pad.on ? pad.wy : 0,hero.yaw*RAD,
                threat ? hero.x-threat.x : 0,threat ? hero.y-threat.y : 0);
            if (dodge.start(state.time,dir)) {
                hero.move(hero.x,hero.y,dir/RAD);
                hero.play("esquiva",{restart:true});
                support.clipe=""; gatilho.ate=-1; sfx(state.room==="bombas" && !state.tower.tanques ? "agua" : "passo"); mare.step(hero,[0,0]);
            }
        }
        if (dodge.move(dt*1000,advance)) return;
        var aiming = !!(pad.aim && gun), yaw = hero.yaw, direction = Math.atan2(pad.wy || 0,pad.wx || 0);
        var speed = A.velocidade(cfg,pad.on ? pad.radius : 0,!!pad.run,aiming,state.life);
        if (pad.on) yaw = A.girar(cfg,yaw*RAD,direction,cfg.giro,dt)/RAD;
        advance(pad.on ? pad.wx*speed*dt : 0,pad.on ? pad.wy*speed*dt : 0);
        var target = aiming ? closest() : null;
        if (target) yaw = C3D.heading(hero.x,hero.y,target.x,target.y);
        hero.move(hero.x,hero.y,yaw);
        var clip = A.postura(cfg,aiming,!!pad.on,!!pad.run,C3D.delta(yaw,direction/RAD)*RAD);
        // Soltar a mira nao deve baixar a mao enquanto o clarao segue o cano.
        if (hero.clip !== clip && (hero.clip !== "atira" || hero.elapsed() >= cfg.intervalo_tiro)) hero.play(clip);
        if (aiming) {
            pad.locked = !!target;
            if (A.gatilho(cfg,gatilho,state.time,!!pad.hitAction,!!target,state.ammo)) shoot();
            contact(x,y);
            return;
        }
        gatilho.ate = -1;
        contact(x,y);
        if (pad.hitAction) interact(false);
    }

    // O inventario e os dialogos ainda desenham quadros. Conservar a fase do ataque.
    function pauseHunt(paused) {
        for (var i=0; i<foes.length; i++) {
            var b=foes[i].body;
            if (foes[i].life>0) b.play(b.clip,{speed:paused ? 0 : 1});
        }
    }

    function probe(f,dx,dy) {
        var b = f.body;
        return g.clearLine(b.x,b.y,b.x+dx,b.y+dy);
    }

    // O exportador verificou as paredes. Se outro corpo bloquear, espere no trecho.
    function patrol(f,dt) {
        var b = f.body, phase = f.fase;
        A.ronda(cfg,f,f.route,dt);
        for (var i=0; i<foes.length; i++) if (foes[i] !== f && foes[i].life > 0) {
            var x = f.rx-foes[i].body.x, y = f.ry-foes[i].body.y;
            if (x*x+y*y < .56*.56) { f.fase = phase; return; }
        }
        var dx = f.rx-b.x, dy = f.ry-b.y;
        if (dx*dx+dy*dy < 1e-8) return;
        var yaw = A.girar(cfg,b.yaw*RAD,Math.atan2(dy,dx),cfg.giro_criatura,dt)/RAD;
        b.move(f.rx,f.ry,yaw);
        if (b.clip !== "anda") b.play("anda");
    }

    function hunt(f,dt) {
        var b = f.body, dx = hero.x-b.x, dy = hero.y-b.y;
        if (f.glow && g.now > f.glow) { f.glow = 0; b.tint(0); }
        if (f.does === "morta") return;
        // Dormindo fora do raio nao ha contagem de espera nem teste de visada.
        if (f.does === "espera" && !f.wake && dx*dx+dy*dy >= f.raio*f.raio) {
            if (f.route) patrol(f,dt);
            return;
        }
        var prev = f.does, way = C3D.heading(b.x,b.y,hero.x,hero.y);
        var dist = Math.sqrt(dx*dx+dy*dy), timed = prev === "ataca" || prev === "dor";
        var ms = timed ? b.elapsed() : 0, done = timed && ms >= b.info.clips[b.clip].ms;
        var clear = prev !== "dor" && (prev !== "espera" || dist < f.raio) && g.clearLine(b.x,b.y,hero.x,hero.y);
        if (prev === "espera" && f.route) {
            if (!f.wake && !clear) { patrol(f,dt); return; }
            if (b.clip === "anda") b.play("parada");
        }
        A.perseguir(cfg,f,dt,dist,C3D.delta(b.yaw,way)*RAD,clear,ms,done);
        if (f.alerta && !warning) warning = f.ray ? "Bote da Arraia! Esquive" : "Golpe do Crosta! Esquive";
        if (prev !== f.does) {
            if (f.does === "ataca") b.play("ataca",{restart:true});
            if (prev === "espera") sfx("despertar");
        }
        var yaw = b.yaw, steering;
        if (f.andar) {
            var heading = way*RAD;
            if (f.agent && f.passo > 0) {
                navNext(g.data.navigation,f.agent,b.x,b.y,hero.x,hero.y);
                if (f.agent.turn) {
                    dx=f.agent.x-b.x; dy=f.agent.y-b.y;
                    heading=Math.atan2(dy,dx);
                    f.passo=Math.min(f.passo,Math.sqrt(dx*dx+dy*dy));
                } else if (f.agent.blocked) f.passo=0;
                steering=heading;
            } else if (!clear) heading=A.contornar(cfg,f,way*RAD,probe);
            yaw = A.girar(cfg,b.yaw*RAD,heading,cfg.giro_criatura,dt)/RAD;
        }
        if (f.andar || f.passo > 0) {
            if (steering === undefined) steering=yaw*RAD;
            var p = g.slide(b.x+Math.cos(steering)*f.passo,b.y+Math.sin(steering)*f.passo,.28);
            if (f.andar) for (var i=0;i<foes.length;i++) if (foes[i] !== f && foes[i].does !== "morta") {
                var ex = p.x-foes[i].body.x, ey = p.y-foes[i].body.y, m = Math.sqrt(ex*ex+ey*ey);
                if (m < .6 && m > .01) p = g.slide(p.x+ex/m*.02,p.y+ey/m*.02,.28);
            }
            b.move(p.x,p.y,yaw);
            if (f.andar && b.clip !== "anda") b.play("anda");
        }
        if (f.acertou) struck(way);
    }

    function struck(way,burn) {
        var safe = dodge.safe(), hp = burn ? Math.max(0,state.life-burn) : A.ferimento(cfg,state.life,safe,hero.busy === "dor" || hero.busy === "cai");
        if (safe) evaded = state.time+850;
        if (hp === state.life) return;
        state.life = hp; sfx("golpe");
        var p = g.slide(hero.x+Math.cos(way*RAD)*cfg.recuo,hero.y+Math.sin(way*RAD)*cfg.recuo,RADIUS);
        hero.move(p.x,p.y); support.clipe = ""; hero.busy = hp ? "dor" : "cai"; hero.play(hero.busy,{restart:true});
    }
    var RADIUS = 0.27, lastTime = 0, support = {clipe:"",fase:-1};
    function advance(moveX, moveY) {
        var p = g.slide(hero.x + moveX, hero.y + moveY, RADIUS);
        for (var i = 0; i < foes.length; i++) if (foes[i].does !== "morta") {
            var dx = p.x - foes[i].body.x, dy = p.y - foes[i].body.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < 0.5 && d > 0.01) p = g.slide(foes[i].body.x + dx * 0.5 / d, foes[i].body.y + dy * 0.5 / d, RADIUS);
        }
        hero.move(p.x, p.y);
    }
    // Reaproveitar os campos de consulta entre quadros, sem copiar o elenco.
    var aimQuery = {};
    function measureTarget(i,q) {
        var f = foes[i];
        if (f.life <= 0) return false;
        q.dx = f.body.x-hero.x; q.dy = f.body.y-hero.y;
        return true;
    }
    function targetVisible(i) {
        var b = foes[i].body;
        return g.clearLine(hero.x,hero.y,b.x,b.y);
    }
    function closest() {
        var i = A.selecionar(cfg,aimQuery,foes.length,false,0,measureTarget,targetVisible);
        return i >= 0 ? foes[i].body : null;
    }
    function shoot() {
        if (state.ammo < 1) { sfx("vazio"); return; }
        state.ammo--; hero.play("atira", { restart: true });
        shotAt=g.now; mare.fire(hero);
        var hit = A.selecionar(cfg,aimQuery,foes.length,true,hero.yaw*RAD,measureTarget,targetVisible);
        for (var i = 0; i < foes.length; i++) foes[i].wake = true;
        sfx(hit >= 0 ? "acerto" : "disparo");
        if (hit >= 0) wound(foes[hit],aimQuery.dano);
    }
    function wound(f, n) {
        A.ferir(cfg,f,n); f.glow = mare.hit(f.body);
        if (f.life > 0) { f.body.play("dor", { restart: true }); return; }
        f.body.play("cai", { restart: true }); f.body.shadow(0);
        state.dead[f.id] = [f.body.x, f.body.y, f.body.yaw];
        if (state.practice && state.dead.corredor0 && state.dead.corredor1) {
            state.clear = true; sight = {}; gatilho.ate = -1;
        }
    }

    function surge(ms) {
        var dx=hero.x-leak[0], dy=hero.y-leak[1];
        var burn=P.vazamento(perfil,pressure,ms,dx*dx+dy*dy,dodge.safe());
        var energy=1+Math.floor(5*pressure.tempo/perfil.intervalo_jato);
        if (energy!==alarm.power) {
            alarm.power=energy;
            g.lightPower(2,alarm.color,energy);
            foam.scale(0.75+(energy-1)*0.35);
        }
        warning=pressure.aviso;
        if (burn) struck(Math.atan2(dy,dx)/RAD,burn);
    }
    function tick(ms) {
        var dt = ms / 1000, i;
        state.time += ms; warning = "";
        walk(dt);
        if (mode !== "jogo" || message) return;
        if (leak) surge(ms);
        for (i = 0; i < foes.length && state.life > 0; i++) hunt(foes[i], dt);
        if (state.life <= 0) { transition("morte"); return; }
        mare.wake(hero);
        mare.aim(hero,!!(pad.aim && gun && !hero.busy && !dodge.active()));
        spin = (spin + perfil.giro_indicio * dt) % 360;
        for (i = 0; i < hints.length; i++) hints[i].star.move(hints[i].x, hints[i].y, spin);
        mare.update();
        frameRoom();
    }
    function begin(s,lines) {
        if (!g) {
            title.close();
            g = C3D.open({ dir: S.appDir(), pack: "models", kb: 2600, x: X, y: Y, w: W, h: H, gain: 0.66 });
            mare = require("mare")(g);
        }
        state = s; dodge = A.createDodge();
        restoreProgress();
        mode = "jogo"; S.fillScreen(INK); g.fade(0); g.crop(H);
        enter(state.room, state.x, state.y, state.yaw); frameHud(true);
        if (!state.took.start) { state.took.start = 1; save(true); lines = session.paginas(); }
        transition("entrada",null,lines);
    }
    // Uma volta do laco. Devolve false para sair do app.
    function step() {
        input();
        var now = S.millis(), ms = clamp(now - lastTime, 1, 100);
        lastTime = now;
        if (mode === "transicao") { transitionFrame(ms); return true; }
        if (mode === "jogo" && !message) movement.update(pad, g.data.views[g.current], ms);
        else movement.reset();
        if (preview && preview.board) return preview.input();
        if (mode === "titulo") {
            title.frame(ms,pad.tap);
            return titleInput();
        } else if (mode === "reboque") {
            if (!watch.tick(ms,pad)) {
                var safe=watch.modelo.s.fase==="salvo";
                watch=null; pauseHunt(false); resume();
                if (safe) award("fim");
            }
        } else if (mode === "linha") {
            if (!watch.tick(ms,pad)) {
                if (preview) return false;
                watch=null; mode="titulo"; screenTitle();
            }
        } else if (mode === "vigilia") {
            if (!watch.tick(ms,pad)) {
                if (preview) return false;
                mode="titulo"; watch=null; titleAt=0; titleButtons();
            }
        } else if (mode === "torre") {
            puzzleInput();
        } else if (mode === "mapa") {
            if (pad.back || pad.hitBag || UI.inside("Mapa","Voltar",pad.tap)) {
                returnPage();
            } else if (pad.reset || UI.inside("Mapa","Pistas",pad.tap)) { mode="pistas"; page=0; desk.notes(state,page); }
            else if (pad.tap || pad.dx || pad.dy || pad.hitAction) {
                var dest=desk.selectRoom(pad);
                if (dest) {
                    state.route = dest===state.route ? "" : dest;
                    updatePath(); sfx("tecla");
                }
                desk.map(state,objective(),path);
            }
            else S.delay(20);
        } else if (mode === "pistas") {
            if (pad.back || pad.hitBag || UI.inside("Pistas","Voltar",pad.tap)) returnPage();
            else if (pad.dx || pad.hitAction || UI.inside("Pistas","Anterior",pad.tap) || UI.inside("Pistas","Proxima",pad.tap)) {
                page+=pad.dx || (UI.inside("Pistas","Anterior",pad.tap) ? -1 : 1); desk.notes(state,page);
            } else S.delay(20);
        } else if (mode === "jogo") {
            if (message) { if (pad.tap || pad.hitAction) nextMessage(); if (mode === "jogo") { mare.update(); frameHud(false); g.frame(ms); } return true; }
            if (pad.hitQuit) { if (preview) return false; if (state.life > 0) save(); mode = "titulo"; screenTitle(); return true; }
            if (!state.practice && (pad.map || pad.reset) && !hero.busy && !dodge.active()) { openMap(false); return true; }
            if (pad.hitBag && !hero.busy && !dodge.active()) { menuView = g.current; mare.suspend(); pauseHunt(true); sfx("tecla"); mode = "itens"; screenBag(); return true; }
            tick(ms);
            if (mode === "jogo") { frameHud(false); if (!g.frame(ms)) throw new Error("O painel recusou o quadro 3D"); }
        } else if (mode === "bilhete") {
            if (pad.back || pad.hitBag || pad.hitAction || UI.inside("Leitura","Voltar",pad.tap)) {
                returnPage();
            } else S.delay(20);
        } else if (mode === "itens") {
            bagInput(ms);
        } else if (mode === "quadro") {
            if (pad.tap || pad.hitAction || pad.back) resume(); else S.delay(20);
        } else if (pad.tap || pad.hitAction || pad.hitQuit || pad.back) return endInput();
        else S.delay(20);
        return true;
    }

    var frames = 0, slow = 0, draw = 0, since, logs = 0;
    try {
        if (!S.setNativeCanvas(true) || S.screenWidth() !== 1024 || S.screenHeight() !== 600) throw new Error("Requer painel de 1024 x 600");
        S.fillScreen(INK); text("Carregando...", 512, 300, DIM, 1, 5); S.present();
        // PSRAM contigua: motor + modelos + maior sala. test.js confere o limite.
        var files = require("models").rooms;
        files.alagada = files.bombas;
        S.keepAwake(true);
        require("dados").preparar(S, FS, Net);
        if (preview) preview.start();
        else { mode = "titulo"; screenTitle(); }
        since = S.millis();
        while (step()) {
            if (mode !== "jogo") { frames = slow = draw = 0; since = S.millis(); continue; }
            frames++; draw += g.ms; if (S.millis() - lastTime > 25) slow++;
            if (S.millis() - since >= 4000) {
                if (logs++ < 40) { var q = g.stats(); S.print("SALMOURA " + state.room + "/" + g.current + " fps=" + (frames * 1000 / (S.millis() - since)).toFixed(1) + " tela=" + (draw / frames).toFixed(1) + " tris=" + q.tris + " blocos=" + q.tiles + " desc=" + q.dropped + " us=" + Math.round(q.cycles[0] / 320) + "/" + Math.round(q.cycles[1] / 320) + "/" + Math.round(q.cycles[2] / 320) + " js=" + ((S.millis() - since - draw) / frames).toFixed(1) + " lentos=" + slow); }
                frames = slow = draw = 0; since = S.millis();
            }
        }
    } catch (e) {
        if (e === "OS_EXIT" || (e && e.celerExit)) throw e;
        S.print("SALMOURA " + (e.stack || e));
        S.fillScreen(INK); text(String(e.message || e), 40, 100, TEXT); S.present(); S.delay(4000);
    } finally {
        title.close();
        if (g) g.close();
        S.keepAwake(false);
    }
    S.exitApp();
})(System);
