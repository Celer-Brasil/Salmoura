// O eixo direito da camera no piso e (rx, ry). Para cima e (-ry, rx).
// O referencial so troca ao soltar ou redirecionar o comando depois de um corte.
function create() {
    var basis = null, lastX = 0, lastY = 0, running = false;

    function reset() {
        basis = null;
        running = false;
    }

    function read(pad, x, y, digitalRadius) {
        var length = Math.sqrt(x*x + y*y);
        if (length <= 0.16) return;
        var radius = digitalRadius || Math.min(1, length);
        pad.x = x * radius / length;
        pad.y = y * radius / length;
        pad.radius = radius;
        pad.on = true;
    }

    function update(pad, view) {
        if (!pad.on) { reset(); return; }
        var x = pad.x / pad.radius, y = pad.y / pad.radius;
        // 32 graus desde o corte: uma pequena oscilacao do dedo nao inverte a marcha.
        if (!basis || x * lastX + y * lastY < 0.848) basis = view;
        if (basis === view) { lastX = x; lastY = y; }
        var right = basis.right;
        pad.wx = right[0]*x + right[1]*y;
        pad.wy = right[1]*x - right[0]*y;
        running = pad.radius >= (running ? 0.77 : 0.87);
        pad.run = running;
    }
    return { read: read, update: update, reset: reset };
}
module.exports = { create: create };

// A distancia e a integral da velocidade de frenagem. Nao depende do FPS.
function createDodge() {
    var elapsed = 300, readyAt = 0, x = 0, y = 0;
    function start(now, angle) {
        if (now < readyAt) return false;
        x = Math.cos(angle); y = Math.sin(angle);
        elapsed = 0; readyAt = now + 1800;
        return true;
    }
    function move(ms, advance) {
        if (elapsed >= 300) return false;
        var a = 1 - elapsed/300;
        elapsed = Math.min(300,elapsed+ms);
        var b = 1 - elapsed/300, d = 1.32*(a*a-b*b);
        // Cada passo menor que o raio de Dalva, mesmo num quadro lento.
        var n = Math.ceil(d/.18);
        for (var i=0;i<n;i++) advance(x*d/n,y*d/n);
        return true;
    }
    return { start:start, move:move,
        safe:function () { return elapsed <= 200; },
        active:function () { return elapsed < 300; },
        charge:function (now) { return 12 - Math.ceil(Math.max(0,readyAt-now)/150); }
    };
}
module.exports.createDodge = createDodge;
