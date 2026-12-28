// O eixo direito da camera no piso e (rx, ry). Para cima e (-ry, rx).
// Conserva o rumo do gesto ao cruzar um corte. So suaviza a retomada na nova camera.
function create() {
    var basis = null, lastX = 0, lastY = 0, running = false;
    var turning = false, wx = 0, wy = 0;

    function reset() {
        basis = null;
        turning = running = false;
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

    function update(pad, view, ms) {
        if (!pad.on) { reset(); return; }
        var x = pad.x / pad.radius, y = pad.y / pad.radius, right = view.right;
        if (!basis || (basis[0] === right[0] && basis[1] === right[1])) basis = right;
        if (basis !== right) {
            // Ajustes pequenos continuam no plano antigo. Uma diagonal ja indica
            // outra intencao. Medir desde o corte, nao desde a amostra anterior.
            if (x*lastX + y*lastY < .75) {
                basis = right;
                turning = true;
            }
        }
        if (basis === right) { lastX = x; lastY = y; }
        var tx = basis[0]*x + basis[1]*y, ty = basis[1]*x - basis[0]*y;
        if (turning) {
            // Menor arco, no maximo 120 ms para meia-volta. Nunca interpola
            // vetores opostos atraves do zero nem atrasa um gesto novo.
            var angle = Math.atan2(wx*ty - wy*tx, wx*tx + wy*ty);
            var limit = Math.PI * ms / 120;
            if (Math.abs(angle) <= limit) turning = false;
            else {
                var a = angle < 0 ? -limit : limit, c = Math.cos(a), s = Math.sin(a);
                tx = wx*c - wy*s; ty = wx*s + wy*c;
            }
        }
        pad.wx = wx = tx;
        pad.wy = wy = ty;
        pad.guided = basis !== right || turning;
        running = pad.radius >= (running ? 0.77 : 0.87);
        pad.run = running;
    }
    // Ao atravessar uma porta com o direcional mantido, continuar para
    // dentro da nova sala, mesmo se a camera estiver voltada para a entrada.
    function arrive(pad, yaw) {
        if (!pad.on) return;
        lastX = pad.x / pad.radius; lastY = pad.y / pad.radius;
        var angle = yaw + Math.atan2(lastY,lastX);
        basis = [Math.cos(angle), Math.sin(angle)];
        wx = Math.cos(yaw); wy = Math.sin(yaw);
    }
    return { read: read, update: update, reset: reset, arrive: arrive };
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
