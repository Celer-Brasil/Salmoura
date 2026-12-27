// Dois mecanismos reversiveis. O mesmo trajeto desenha o feixe e testa a saida.
var mirrors = [[1, 2], [1, 0], [3, 0], [3, 1]];

function beam(bits) {
    var x = 0, y = 2, dx = 1, dy = 0, line = [[x, y]], i, dir, t;
    while (x >= 0 && x <= 4 && y >= 0 && y <= 2) {
        x += dx; y += dy;
        line.push([x, y]);
        for (i = 0; i < mirrors.length; i++) if (x === mirrors[i][0] && y === mirrors[i][1]) {
            dir = bits & (1 << i) ? 1 : -1;
            t = dx; dx = dy * dir; dy = t * dir;
        }
    }
    return { line: line, lit: x === 5 && y === 1 };
}

function create(lens) {
    var count = lens ? 4 : 6, initial = lens ? 3 : 23;
    var m = { count: count, bits: initial, cursor: 0, lens: lens };
    m.turn = function (i) {
        m.cursor = i;
        var bit = 1 << i;
        m.bits ^= lens ? bit : (bit | bit >> 1 | bit << 1) & 63;
        return lens ? beam(m.bits).lit : m.bits === 63;
    };
    m.reset = function () { m.bits = initial; };
    return m;
}
module.exports = { create: create, beam: beam, mirrors: mirrors };
