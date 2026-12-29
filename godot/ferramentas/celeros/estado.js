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
