"""Estacao de mares de Salmoura: doze comodos, 27 cameras.

Metros. Cada comodo comeca em (0, 0). `go` descreve portas: onde ficam, para
onde levam e onde a jogadora surge do outro lado (x, y, angulo em graus)."""
import math, random
RESOLUTION = (704, 528)


def shell(k, w, d, h, wall, floor, ceil=None, x0=0, y0=0, sides="nsew"):
    """Piso, teto e paredes de um retangulo, com espessura para fora."""
    k.box((x0 - .2, y0 - .2, -.2), (x0 + w + .2, y0 + d + .2, 0), floor, bevel=0)
    if ceil:
        k.box((x0 - .2, y0 - .2, h), (x0 + w + .2, y0 + d + .2, h + .2), ceil, bevel=0)
    for s, lo, hi in (("n", (x0 - .2, y0 + d), (x0 + w + .2, y0 + d + .2)), ("s", (x0 - .2, y0 - .2), (x0 + w + .2, y0)),
                      ("w", (x0 - .2, y0 - .2), (x0, y0 + d + .2)), ("e", (x0 + w, y0 - .2), (x0 + w + .2, y0 + d + .2))):
        if s in sides:
            k.box((*lo, 0), (*hi, h), wall, True, 0)


def door(k, x, y, side, color=0x54402C, hatch=False):
    """Porta fechada encostada na parede. side = lado do comodo."""
    frame = k.material(0x5E625C, "gasto", .5, .7, 0x3A2A20)
    leaf = k.material(color, "gasto" if hatch else "tabua", .55, .6 if hatch else 0)
    brass = k.material(0xB08A3A, "liso", .3, 1)
    ax, ay = (0, 1) if side in "ew" else (1, 0)
    n = {"e": (-1, 0), "w": (1, 0), "n": (0, -1), "s": (0, 1)}[side]
    def slab(a0, a1, z0, z1, t0, t1, m, b=.012):
        p = [x + ax * a0 + n[0] * t0, y + ay * a0 + n[1] * t0]
        q = [x + ax * a1 + n[0] * t1, y + ay * a1 + n[1] * t1]
        k.box((min(p[0], q[0]), min(p[1], q[1]), z0), (max(p[0], q[0]), max(p[1], q[1]), z1), m, bevel=b)
    slab(-.56, -.46, 0, 2.16, 0, .10, frame)
    slab(.46, .56, 0, 2.16, 0, .10, frame)
    slab(-.56, .56, 2.06, 2.18, 0, .10, frame)
    slab(-.46, .46, 0, 2.06, 0, .05, leaf)
    if hatch:
        c = (x + n[0] * .12, y + n[1] * .12, 1.15)
        k.ring(c, .17, .017, brass, (0, 90, 0) if side in "ew" else (90, 0, 0))
        for a in (0, 60, 120):
            u, w = .17 * math.cos(math.radians(a)), .17 * math.sin(math.radians(a))
            k.rod((c[0] + ax * u, c[1] + ay * u, c[2] + w), (c[0] - ax * u, c[1] - ay * u, c[2] - w), .010, brass)
        k.rod((x, y, 1.15), c, .022, brass)
        for z in (.35, 1.8):
            slab(-.40, .40, z, z + .07, .05, .075, frame)
    else:
        slab(-.36, .36, 1.18, 1.86, .05, .066, k.material(0x3E3022, "tabua", .6))
        slab(-.36, .36, .22, .98, .05, .066, k.material(0x3E3022, "tabua", .6))
        slab(.32, .40, 1.02, 1.09, .05, .11, brass)


def bulb(k, x, y, z, watts, color=0xFFC98A, drop=.35):
    k.rod((x, y, z), (x, y, z + drop), .008, k.material(0x181818))
    k.rod((x, y, z + .02), (x, y, z + .13), .15, k.material(0x3E5A50, "gasto", .4, .6), r2=.035)
    k.ball((x, y, z), .045, k.material(color, glow=22))
    k.lamp((x, y, z - .08), watts * 1.6, color)


def crate(k, x, y, s, yaw=0, z=0, color=0x7A6242):
    m, e = k.material(color, "tabua", .7), k.material(0x56422C, "tabua", .7)
    k.box((x - s/2, y - s/2, z), (x + s/2, y + s/2, z + s), m, z == 0, yaw=yaw)
    c, n = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    for zz in (z, z + s - .07):
        for a, b, w, d in ((0, -s/2, s + .03, .03), (0, s/2, s + .03, .03), (-s/2, 0, .03, s + .03), (s/2, 0, .03, s + .03)):
            px, py = x + a * c - b * n, y + a * n + b * c
            k.box((px - w/2, py - d/2, zz), (px + w/2, py + d/2, zz + .07), e, yaw=yaw)


def barrel(k, x, y, color=0x5A3A2A, h=.86, r=.28):
    m, hoop = k.material(color, "gasto", .55, .3), k.material(0x33302C, "gasto", .4, .9)
    k.rod((x, y, 0), (x, y, h/2), r * .88, m, True, 28, r)
    k.rod((x, y, h/2), (x, y, h), r, m, False, 28, r * .88)
    for z, q in ((.08, .91), (h/2, 1.01), (h - .08, .91)):
        k.ring((x, y, z), r * q, .014, hoop)


def salt(k, seed, area, count, big=.3):
    """Crosta de sal que sobe do piso: a marca do lugar."""
    r = random.Random(seed)
    tones = [k.material(c, "gasto", .35, 0, 0x8F9C98, 6) for c in (0xDDE2DA, 0xC9D2CC, 0xCF8D80)]
    x0, y0, x1, y1 = area
    for _ in range(count):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        for _ in range(r.randint(3, 6)):
            a, t = r.uniform(0, 6.28), r.uniform(.05, .45)
            n, px, py = r.uniform(.25, 1) * big, x + r.uniform(-.08, .08), y + r.uniform(-.08, .08)
            k.rod((px, py, -.02), (px + n * t * math.cos(a), py + n * t * math.sin(a), n), n * .16, r.choices(tones, (5, 4, 2))[0], sides=5, r2=0)


def window(k, x, y, side, w=.9, z0=1.15, z1=2.05, watts=60):
    glass = k.material(0x3E5E78, glow=.9)
    frame = k.material(0x6C7068, "gasto", .5, .4)
    n = {"e": (-1, 0), "w": (1, 0), "n": (0, -1), "s": (0, 1)}[side]
    ax, ay = (0, 1) if side in "ew" else (1, 0)
    def bar(a0, a1, b0, b1, t, m):
        xs, ys = sorted((x + ax*a0, x + ax*a1 + n[0]*t)), sorted((y + ay*a0, y + ay*a1 + n[1]*t))
        k.box((xs[0], ys[0], b0), (xs[1], ys[1], b1), m, bevel=.004)
    bar(-w/2, w/2, z0, z1, .02, glass)
    for a in (-w/2 - .05, -.02, w/2):
        bar(a, a + (.05 if a else .04), z0 - .05, z1 + .05, .06, frame)
    for z in (z0 - .06, (z0 + z1)/2 - .02, z1):
        bar(-w/2 - .05, w/2 + .05, z, z + .05, .06, frame)
    k.panel((x + n[0]*.15, y + n[1]*.15, (z0+z1)/2), (x + n[0]*3, y + n[1]*3, .2), w, z1 - z0, watts, 0x7FA8D8)


def galpao(k):
    """Galpao do bote: a chegada. Armario com segredo guarda o fusivel."""
    k.ambient = 0x232B33
    plank = k.material(0x6A5A48, "tabua", .55, 0, 0x33291F)
    wall = k.material(0x6E7468, "tabua", .7, 0, 0x3E4238)
    shell(k, 9, 7, 3.3, wall, k.material(0x5C5850, "molhado", .55, 0, 0x2E2C28), k.material(0x3A332A, "tabua"))
    for i in range(10):
        k.box((-.02, .02 + i * .7, .0), (.05, .08 + i * .7, 3.3), plank)
        k.box((9 * i / 9 - .04, 6.94, 0), (9 * i / 9 + .04, 7.0, 3.3), plank)
    for y in (1.6, 3.5, 5.4):
        k.box((0, y - .09, 2.95), (9, y + .09, 3.18), plank)
    # Portao do cais, com luar pelas frestas.
    gate = k.material(0x44504E, "tabua", .6, 0, 0x26302E)
    for i in range(8):
        k.box((.05, 1.7 + i * .42, .04), (.13, 2.09 + i * .42, 2.7), gate)
    for z in (.5, 2.1):
        k.box((.13, 1.65, z), (.18, 5.1, z + .16), plank)
    k.box((.18, 3.1, 1.22), (.25, 3.7, 1.34), k.material(0x7A3A2A, "gasto", .5, .7))
    k.panel((.3, 3.4, 2.8), (3.5, 3.4, 0), 3.2, .25, 55, 0x86AEE0)
    # Bote sobre cavaletes.
    hull, trim = k.material(0x8E3B2C, "gasto", .5, 0, 0x54483A), k.material(0xC8BFA4, "gasto", .5)
    import bpy
    rings, seg = 13, 10
    pts, faces = [], []
    for i in range(rings):
        t = i / (rings - 1)
        width = .74 * (math.sin(math.pi * min(1, .16 + t * .92)) ** .62 if t < .98 else .02)
        for j in range(seg + 1):
            a = math.pi * j / seg
            pts.append((2.3 + 3.9 * t, 3.4 - width * math.cos(a), 1.12 + .16 * (2*t-1)**2 - (.56 - .1 * t) * math.sin(a) ** .7 * (1 if t < .9 else .7)))
    for i in range(rings - 1):
        for j in range(seg):
            a = i * (seg + 1) + j
            faces.append((a, a + 1, a + seg + 2, a + seg + 1))
    faces.append(tuple(range(seg + 1)))
    me = bpy.data.meshes.new("bote")
    me.from_pydata(pts, [], faces)
    o = bpy.data.objects.new("bote", me)
    bpy.context.collection.objects.link(o)
    me.materials.append(hull)
    o.modifiers.new("s", "SOLIDIFY").thickness = .035
    for side in (0, seg):
        k.cable([(p[0], p[1], p[2] + .01) for p in pts[side::seg + 1]], .035, trim)
    for x in (3.1, 4.0, 4.8):
        k.box((x, 2.78, .98), (x + .22, 4.02, 1.02), plank)
    for x in (2.95, 5.15):
        k.box((x, 2.7, .42), (x + .14, 4.1, .54), plank)
        for y in (2.82, 3.98):
            k.box((x - .02, y - .05, 0), (x + .16, y + .05, .5), plank, roll=8 if y < 3 else -8)
    k.solid(2.3, 2.7, 6.2, 4.1)
    # Bancada, armario e prateleira.
    k.box((2.4, 6.25, .82), (5.2, 6.95, .90), plank)
    for x in (2.5, 5.02):
        for y in (6.32, 6.82):
            k.box((x, y, 0), (x + .09, y + .09, .82), plank)
    k.solid(2.4, 6.25, 5.2, 6.95)
    steel = k.material(0x59645F, "gasto", .4, .8, 0x4A2E20)
    k.box((2.8, 6.4, .9), (3.15, 6.75, 1.1), steel)
    k.rod((2.7, 6.5, 1.0), (3.35, 6.5, 1.0), .025, steel)
    k.box((4.35, 6.5, .9), (4.85, 6.85, 1.12), k.material(0x8E3B2C, "gasto", .5, .3))
    for i in range(7):
        k.rod((2.7 + i * .33, 6.96, 1.5), (2.7 + i * .33, 6.93, 1.9 - .05 * (i % 3)), .018, steel)
    k.box((2.5, 6.94, 1.35), (5.1, 6.98, 2.1), plank)
    locker = k.material(0x3F5A58, "gasto", .45, .7, 0x4A3020)
    k.box((6.35, 6.45, 0), (7.45, 6.97, 1.95), locker, True)
    for x in (6.38, 6.92):
        k.box((x, 6.42, .06), (x + .50, 6.46, 1.89), locker)
        for z in (1.55, 1.62, 1.69):
            k.box((x + .1, 6.41, z), (x + .4, 6.425, z + .025), k.material(0x141816))
    k.rod((6.9, 6.42, 1.05), (6.9, 6.37, 1.05), .06, k.material(0xC09A48, "liso", .3, 1))
    shelf = k.material(0x6A5A48, "tabua")
    for z in (.35, 1.0, 1.65):
        k.box((7.0, .06, z), (8.8, .52, z + .05), shelf)
    for x in (7.0, 8.74):
        k.box((x, .06, 0), (x + .06, .52, 2.0), shelf)
    k.solid(7.0, .0, 8.8, .52)
    r = random.Random(4)
    for z in (.4, 1.05, 1.7):
        for i in range(6):
            c, x = r.choice((0x8E4A2C, 0x3E6A70, 0xA0905C, 0x5A6A48, 0xB8B0A0)), 7.18 + i * .27
            q = r.uniform(.05, .09)
            k.rod((x, .28, z), (x, .28, z + r.uniform(.14, .32)), q, k.material(c, "gasto", .4))
    barrel(k, .75, 6.3); barrel(k, 1.4, 6.5, 0x3E5058); crate(k, .75, .7, .8, 8); crate(k, .8, .72, .5, 24, .8); crate(k, 1.75, .6, .6, -12)
    for i, z in enumerate((2.0, 1.6)):
        k.ring((8.93, 2.0 + i * .5, z), .26, .06, k.material((0xC25A2C, 0xD8D0BC)[i], "gasto", .5), (0, 90, 0))
    k.cable([(5.6 + .45 * math.cos(a * .7) * (1 - a * .012), 1.3 + .45 * math.sin(a * .7) * (1 - a * .012), .03 + .004 * a) for a in range(44)], .022, k.material(0xA08A5C, "gasto", .8))
    k.cable([(.9 + i * .3, 6.1 + .3 * math.sin(i), 2.9 - .26 * math.sin(i * .5) ** 2) for i in range(9)], .018, k.material(0x8A7A54, "gasto", .8))
    door(k, 9, 4.9, "e")
    salt(k, 3, (.2, 1.5, .9, 5.3), 13, .34); salt(k, 5, (6.2, 2.6, 6.8, 4.2), 5, .2); salt(k, 8, (8.2, 6.2, 8.9, 6.9), 6, .5)
    bulb(k, 4.4, 5.3, 2.45, 210); bulb(k, 7.7, 1.7, 2.5, 120, 0xFFB870)
    # Cada metade vista do lado oposto. A terceira vista pega a passagem sul.
    k.view("bote", (8.76, 2.96, 2.84), (2.3, 3.6, .75), [(0, 0, 4.68, 7)], .515)
    k.view("armario", (.27, 4.65, 2.92), (6.3, 4.65, .86), [(4.18, 2.56, 9, 7)], .72)
    k.view("prateleira", (6.6, 6.2, 2.8), (6.5, 1.15, .67), [(4.18, 0, 9, 3.1)], .68)
    k.meta = {"size": [9, 7], "start": [1.6, 3.4, 0], "doors": [{"at": [8.75, 4.9], "to": "corredor", "spawn": [.7, 1.2, 0]}],
              "spots": {"armario": [6.9, 6.2, 1.05], "caixas": [1.75, 1.05, .62], "bancada": [3.9, 6.2, .95], "prateleira": [7.9, .75, 1.08]},
              # O quarto valor e o achado (LOOT) que faz esta criatura aparecer.
              "foes": [[3.2, 5.5, 0, 6]]}


def corredor(k):
    """Corredor em L entre o cais, o alojamento e a casa de maquinas."""
    k.ambient = 0x202B36
    wall = k.material(0x7C8A80, "gasto", .6, 0, 0x4C5448, .7)
    low = k.material(0x36524E, "azulejo", .28, 0, 0x203430, 1.6)
    floor = k.material(0x6A6458, "azulejo", .22, 0, 0x36342E, 1)
    ceil = k.material(0x4C524C, "gasto")
    k.box((-.2, -.2, -.2), (12.2, 2.6, 0), floor, bevel=0); k.box((9.4, 2.6, -.2), (12.2, 8.2, 0), floor, bevel=0)
    k.box((-.2, -.2, 2.7), (12.2, 2.6, 2.9), ceil, bevel=0); k.box((9.4, 2.6, 2.7), (12.2, 8.2, 2.9), ceil, bevel=0)
    # Corte lateral ao sul. O parapeito conserva a colisao da parede inteira.
    k.box((-.2, -.2, 0), (12.2, 0, .085), low, True, 0)
    dark = k.material(0x11181D, "gasto")
    k.box((-.2,-6,-.2),(12.2,-.2,0),dark,bevel=0)
    k.box((-.2,-6,2.7),(12.2,-.2,2.9),ceil,bevel=0)
    for x in (-.2,12):
        k.box((x,-6,0),(x+.2,0,2.7),wall,bevel=0)
    for lo, hi in (((-.2, 0), (0, 2.6)), ((0, 2.4), (9.6, 2.6)), ((9.4, 2.6), (9.6, 8.2)), ((12, 0), (12.2, 8.2)), ((9.6, 8), (12, 8.2))):
        k.box((*lo, 0), (*hi, 2.7), wall, True, 0)
    rail = k.material(0x54483A, "tabua")
    for lo, hi in (((0, 2.375), (4.4, 2.4)), ((5.6, 2.375), (9.6, 2.4)), ((9.575, 2.4), (9.6, 8)), ((11.975, 0), (12, 8))):
        k.box((*lo, 0), (*hi, 1.02), low, bevel=0)
        k.box((lo[0] - .015, lo[1] - .015, 1.02), (hi[0] + .015, hi[1] + .015, 1.09), rail)
    pipe, rust = k.material(0x5C6A66, "gasto", .4, .8, 0x4A2E20), k.material(0x7A4630, "gasto", .55, .7)
    for z, r, m in ((2.61, .06, pipe), (2.50, .035, rust)):
        k.rod((0, .1, z), (11.88, .1, z), r, m); k.rod((11.88, .1, z), (11.88, 8, z), r, m)
    for x in range(1, 12, 2):
        k.box((x, .0, 2.45), (x + .05, .2, 2.69), rust)
    k.rod((3.0, 2.30, 0), (3.0, 2.30, 2.5), .05, rust); k.ring((3.0, 2.20, 1.35), .13, .018, k.material(0x9C3A2A, "gasto", .4, .5), (90, 0, 0))
    window(k, 8.55, 2.4, "n", 1.1); window(k, 12, 4.4, "e", 1.1)
    door(k, 0, 1.2, "w"); door(k, 5.0, 2.4, "n", 0x3E5648); door(k, 10.8, 8, "n", 0x5A6A66, True)
    bench = k.material(0x6A5238, "tabua")
    k.box((1.2, 1.98, .42), (2.7, 2.34, .48), bench); k.solid(1.2, 1.98, 2.7, 2.4)
    for x in (1.3, 2.5):
        k.box((x, 2.02, 0), (x + .08, 2.3, .42), bench)
    k.box((7.9, 1.86, 0), (8.9, 2.36, .85), k.material(0x5A4630, "tabua"), True)
    for i in range(3):
        k.box((7.93 + i * .325, 1.84, .1), (8.22 + i * .325, 1.87, .76), k.material(0x4A3826, "tabua"))
        k.ball((8.075 + i * .325, 1.83, .5), .018, k.material(0xB08A3A, "liso", .3, 1))
    k.rod((8.4, 2.1, .85), (8.4, 2.1, 1.12), .075, k.material(0x3E6A78, "liso", .2)); barrel(k, 11.6, .55, 0x4A5A58)
    # Quadro de mares na parede norte: o segredo do armario esta aqui.
    k.box((6.2, 2.35, 1.2), (7.3, 2.39, 2.0), k.material(0x4A3826, "tabua")); k.box((6.26, 2.34, 1.26), (7.24, 2.36, 1.94), k.material(0xD8CFAE, "gasto", .8, 0, 0xB0A47C))
    for i in range(5):
        k.box((6.32, 2.335, 1.34 + i * .115), (6.32 + (.8, .62, .74, .5, .7)[i], 2.342, 1.37 + i * .115), k.material(0x3C4A5C))
    crate(k, 9.98, 6.9, .6, 6); crate(k, 10.0, 6.25, .5, -10)
    salt(k, 11, (3.3, .1, 5.2, .5), 9, .28); salt(k, 12, (11.4, 5.2, 11.9, 7.0), 10, .42); salt(k, 13, (9.7, .1, 10.8, .4), 6, .3)
    k.cable([(3, .1, 2.5), (3.2, .4, 2.1), (3.5, .5, 1.98), (3.7, .4, 2.1), (4, .1, 2.5)], .012, k.material(0x141414))
    bulb(k, 2.6, .58, 2.43, 95); bulb(k, 9.0, 1.72, 2.43, 80, 0xFFBE78); bulb(k, 10.24, 5.6, 2.42, 80, 0xD8E8C8)
    # Mesmos eixos do galpao ate a escotilha. O alojamento aparece nos dois planos.
    k.view("entrada", (3.27,-5.2,2.64), (3.27,1.2,.99), (0,0,6.66,2.4), .755)
    k.view("curva", (8.80,-5.2,2.64), (8.80,1.2,.99), (5.85,0,12,2.4), .755)
    k.view("escotilha", (10.8,.16,2.56), (10.8,5.2,.42), (9.6,2.16,12,8), .565)
    k.meta = {"size": [12, 8], "doors": [{"at": [.25, 1.2], "to": "galpao", "spawn": [8.3, 4.9, 180]}, {"at": [5.0, 2.15], "to": "alojamento", "spawn": [3.0, .7, 90]},
              {"at": [10.8, 7.75], "to": "maquinas", "spawn": [4.0, .75, 90], "lock": "chave"}],
              "spots": {"quadro": [6.75, 2.1, 1.6], "comoda": [8.15, 1.6, .98]}, "foes": [[7.6, 1.2, 180], [10.8, 5.6, -90]]}


def alojamento(k):
    """Quarto da equipe: beliches, radio mudo e a chave da casa de maquinas."""
    k.ambient = 0x282B2D
    wall = k.material(0x8A7A62, "gasto", .75, 0, 0x5A4C3C, .6)
    shell(k, 6, 5, 2.7, wall, k.material(0x5E4630, "tabua", .4, 0, 0x33241A), k.material(0x4E463A, "tabua"))
    base = k.material(0x4A3826, "tabua")
    for lo, hi in (((0, 0), (2.4, .03)), ((3.6, 0), (6, .03)), ((0, 4.97), (6, 5)), ((0, 0), (.03, 5)), ((5.97, 0), (6, 5))):
        k.box((*lo, 0), (*hi, .16), base)
    for i in range(1, 6):
        k.box((i - .015, .0, 0), (i + .015, 5, .004), k.material(0x20160E), bevel=0)
    iron, sheet, wool = k.material(0x3A4444, "gasto", .4, .8), k.material(0xBDB49C, "gasto", .9, 0, 0x8E8468), k.material(0x5A2E2A, "gasto", .95, 0, 0x3C1E1E)
    for y in (2.1, 4.0):
        for z in (.42, 1.42):
            k.box((.1, y - .42, z), (2.1, y + .42, z + .06), iron)
            k.box((.13, y - .39, z + .06), (2.07, y + .39, z + .2), sheet, bevel=.05)
            k.box((.75, y - .42, z + .13), (2.0, y + .43, z + .23), wool, bevel=.04)
            k.box((.18, y - .27, z + .19), (.56, y + .27, z + .30), sheet, bevel=.05)
        for x in (.1, 2.06):
            for q in (y - .42, y + .38):
                k.box((x, q, 0), (x + .05, q + .05, 2.0), iron)
        k.solid(.05, y - .45, 2.15, y + .45)
    wood = k.material(0x6A4C30, "tabua", .5)
    k.box((3.5, 4.3, .72), (5.3, 4.95, .78), wood)
    for x in (3.55, 5.17):
        for y in (4.35, 4.85):
            k.box((x, y, 0), (x + .07, y + .07, .72), wood)
    k.box((4.75, 4.36, .3), (5.2, 4.9, .72), wood); k.solid(3.5, 4.3, 5.3, 5)
    radio = k.material(0x46524A, "gasto", .4, .4)
    k.box((3.75, 4.55, .78), (4.45, 4.88, 1.16), radio)
    for x in (3.87, 4.02):
        k.rod((x, 4.55, .88), (x, 4.52, .88), .035, k.material(0x181A18))
    k.box((4.12, 4.535, .86), (4.4, 4.555, 1.1), k.material(0x20241E)); k.box((3.80, 4.54, .99), (4.06, 4.555, 1.1), k.material(0xD8A850, glow=1.6))
    k.box((4.02, 3.62, .44), (4.44, 4.02, .49), wood); k.box((4.02, 3.60, .49), (4.44, 3.64, .95), wood)
    for x in (4.04, 4.38):
        for y in (3.63, 3.96):
            k.box((x, y, 0), (x + .04, y + .04, .44), wood)
    k.solid(4.02, 3.6, 4.44, 4.04)
    # Fogareiro com brasa.
    cast = k.material(0x26282A, "gasto", .5, .8)
    k.rod((5.35, 2.4, .16), (5.35, 2.4, .92), .30, cast, True, 24); k.rod((5.35, 2.4, .92), (5.35, 2.4, .97), .33, cast)
    k.rod((5.45, 2.4, .97), (5.45, 2.4, 2.7), .07, cast); k.box((5.02, 2.28, .38), (5.07, 2.52, .56), k.material(0xFF7A2A, glow=9))
    k.lamp((4.85, 2.4, .5), 26, 0xFF8A3C)
    for a in range(3):
        k.rod((5.35 + .22 * math.cos(a * 2.1), 2.4 + .22 * math.sin(a * 2.1), 0), (5.35 + .2 * math.cos(a * 2.1), 2.4 + .2 * math.sin(a * 2.1), .2), .02, cast)
    for i, c in enumerate((0x55626A, 0x7A6A3A, 0x4A3A3A)):
        k.box((5.88, .7 + i * .3, 1.0 - .08 * i), (5.96, .93 + i * .3, 1.75), k.material(c, "gasto", .9), bevel=.03); k.rod((5.99, .81 + i * .3, 1.78), (5.88, .81 + i * .3, 1.80), .012, iron)
    k.box((.5, .08, 0), (1.5, .6, .5), k.material(0x3E4E56, "gasto", .5, .3), True); k.box((.48, .06, .5), (1.52, .62, .56), k.material(0x34424A, "gasto", .5, .3))
    k.box((2.6, 1.7, .003), (4.6, 3.1, .012), k.material(0x6A3A30, "gasto", .95, 0, 0x3E2A28, 2)); window(k, 2.8, 5, "n", 1.0, 1.2, 2.0, 45)
    k.box((4.6, 4.93, 1.4), (5.3, 4.97, 1.95), wood); k.box((4.64, 4.92, 1.44), (5.26, 4.94, 1.91), k.material(0x6A8A94, "gasto", .8, 0, 0x3A5464, 3))
    door(k, 3.0, 0, "s", 0x3E5648); salt(k, 21, (2.2, 4.5, 3.2, 4.9), 7, .3); salt(k, 22, (5.3, .1, 5.9, .6), 6, .4)
    bulb(k, 3.92, 2.5, 2.22, 100, 0xFFC890)
    k.view("porta", (3.04, 4.88, 2.58), (3, 1.04, .83), [(0, 0, 6, 2.43)], .426)
    k.view("mesa", (3.1, .16, 2.58), (3, 3.93, .83), [(0, 2.07, 6, 5)], .415)
    k.meta = {"size": [6, 5], "doors": [{"at": [3.0, .25], "to": "corredor", "spawn": [5.0, 1.6, -90]}],
              "spots": {"mesa": [4.75, 4.1, .92], "bau": [1.0, .85, .68], "radio": [4.1, 4.1, 1.0], "cama": [1.5, 3.1, .75]}, "foes": [[2.75, 3.9, -60]]}


def maquinas(k):
    """Casa de maquinas do farol: gerador, painel do fusivel e alavanca."""
    k.ambient = 0x1D282D
    wall = k.material(0x7E6A58, "tijolo", .7, 0, 0x4C3E34, 3.2)
    shell(k, 8, 8, 4.2, wall, k.material(0x5A5E5C, "molhado", .5, .1, 0x2C302E), k.material(0x33383A, "gasto"))
    steel, dark = k.material(0x5C6A68, "gasto", .4, .85, 0x4A3222), k.material(0x2C3234, "gasto", .45, .8)
    green, brass, red = k.material(0x3E5E4C, "gasto", .4, .5, 0x26382E), k.material(0xB08A3A, "gasto", .3, 1), k.material(0x9C3A2A, "gasto", .4, .5)
    # Gerador no centro.
    k.box((2.7, 3.5, 0), (5.5, 4.8, .28), dark, True); k.box((2.9, 3.65, .28), (4.1, 4.65, 1.15), green, bevel=.04)
    k.rod((4.1, 4.15, .85), (5.25, 4.15, .85), .46, green, sides=36); k.rod((5.25, 4.15, .85), (5.38, 4.15, .85), .36, dark, sides=36)
    for i in range(6):
        k.ring((4.25 + i * .17, 4.15, .85), .465, .016, dark, (0, 90, 0))
    for i in range(3):
        k.rod((3.1 + i * .32, 4.15, 1.15), (3.1 + i * .32, 4.15, 1.52), .115, dark); k.rod((3.1 + i * .32, 4.15, 1.52), (3.1 + i * .32, 4.15, 1.56), .14, steel)
        k.cable([(3.1 + i * .32, 4.15, 1.56), (3.1 + i * .32, 4.4, 1.8), (3.1 + i * .32, 4.72, 1.5), (3.1 + i * .32, 4.72, 1.0)], .022, brass)
    k.ring((2.62, 4.15, .72), .40, .05, red, (0, 90, 0))
    for a in range(0, 180, 45):
        u, v = .4 * math.cos(math.radians(a)), .4 * math.sin(math.radians(a))
        k.rod((2.62, 4.15 + u, .72 + v), (2.62, 4.15 - u, .72 - v), .02, red)
    k.rod((3.4, 4.3, 1.1), (3.4, 4.3, 1.75), .09, steel)
    # Base da torre: escada em caracol ao fundo.
    k.rod((6.6, 6.6, 0), (6.6, 6.6, 4.2), .10, steel, sides=24)
    for i in range(17):
        a = math.radians(200 + i * 21)
        c = (6.6 + .55 * math.cos(a), 6.6 + .55 * math.sin(a))
        k.box((c[0] - .48, c[1] - .13, .22 + i * .23), (c[0] + .48, c[1] + .13, .26 + i * .23), steel, yaw=math.degrees(a))
        k.rod((6.6 + 1.0 * math.cos(a), 6.6 + 1.0 * math.sin(a), .26 + i * .23), (6.6 + 1.0 * math.cos(a), 6.6 + 1.0 * math.sin(a), 1.15 + i * .23), .012, dark)
    k.cable([(6.6 + 1.0 * math.cos(math.radians(200 + i * 21)), 6.6 + 1.0 * math.sin(math.radians(200 + i * 21)), 1.15 + i * .23) for i in range(14)], .02, brass)
    k.solid(5.6, 5.6, 7.7, 7.7)
    # Painel eletrico (oeste) e console da alavanca (norte).
    k.box((0, 3.2, .5), (.28, 4.9, 2.2), k.material(0x4A5654, "gasto", .4, .7), True)
    k.solid(0, 3.2, .4, 4.9)
    for i in range(3):
        k.rod((.28, 3.5 + i * .42, 1.85), (.31, 3.5 + i * .42, 1.85), .13, brass, sides=28); k.rod((.305, 3.5 + i * .42, 1.85), (.318, 3.5 + i * .42, 1.85), .11, k.material(0xD8D0B4, "liso", .5), sides=28)
        k.box((.318, 3.495 + i * .42, 1.85), (.325, 3.505 + i * .42, 1.94), k.material(0x141414), bevel=0, roll=(-50, 20, -70)[i])
    k.box((.27, 4.48, .85), (.33, 4.78, 1.4), dark); k.box((.32, 4.54, .95), (.335, 4.72, 1.3), k.material(0x101414))
    for i in range(4):
        k.box((.28, 3.35 + i * .24, 1.0), (.34, 3.43 + i * .24, 1.22), (red, brass, brass, green)[i])
    k.box((2.2, 7.2, 0), (3.7, 7.9, 1.0), k.material(0x4A5654, "gasto", .4, .7), True); k.box((2.15, 7.12, 1.0), (3.75, 7.95, 1.06), dark)
    k.box((2.88, 7.3, 1.06), (3.02, 7.62, 1.10), brass)
    for i in range(4):
        k.rod((2.4 + (i > 1) * .75 + (i % 2) * .22, 7.36, 1.06), (2.4 + (i > 1) * .75 + (i % 2) * .22, 7.36, 1.10), .05, (red, green, brass, brass)[i])
    # Tanques e tubos.
    for y in (1.3, 2.4):
        k.rod((7.3, y, .1), (7.3, y, 2.1), .45, k.material(0x6A5240, "gasto", .5, .6, 0x3E2A20), True, 32); k.ball((7.3, y, 2.1), .45, k.material(0x6A5240, "gasto", .5, .6, 0x3E2A20), .45); k.ring((7.3, y, 1.1), .455, .02, dark)
        k.rod((7.3, y, 2.2), (7.3, y, 3.5), .05, steel)
    k.rod((7.3, .2, 3.5), (7.3, 7.8, 3.5), .08, steel); k.rod((.2, 7.8, 3.2), (7.8, 7.8, 3.2), .10, steel); k.rod((.15, .2, 3.0), (.15, 7.8, 3.0), .06, brass); k.rod((.15, 4.0, 2.2), (.15, 4.0, 3.0), .05, brass)
    crate(k, .7, .75, .7, 10); barrel(k, 1.6, .5, 0x3E5058); crate(k, .75, 6.9, .8, -6); crate(k, .78, 6.88, .45, 20, .8)
    k.box((2.6, 3.36, .001), (5.6, 3.44, .004), k.material(0xC09A30, "gasto", .7), bevel=0); k.box((2.6, 4.86, .001), (5.6, 4.94, .004), k.material(0xC09A30, "gasto", .7), bevel=0)
    door(k, 4.0, 0, "s", 0x5A6A66, True); salt(k, 31, (6.2, 3.4, 7.8, 5.0), 14, .55); salt(k, 32, (4.2, 7.3, 5.4, 7.9), 9, .4); salt(k, 33, (.2, 5.4, .6, 6.3), 6, .35)
    bulb(k, 1.0, 3.1, 3.08, 190); bulb(k, 5.2, 6.2, 3.0, 170, 0xFFBE78, .9); k.lamp((6.7, 3.9, 1.0), 30, 0x7FD8C8, .2)
    k.view("entrada", (5.16, 7.78, 4.01), (4.16, 1.72, .8), [(0, 0, 8, 3.5)], .535)
    k.view("painel", (7.52, .47, 3.91), (1.36, 4.38, .77), [(0, 2.9, 3.94, 8)], .69)
    k.view("console", (.41, .5, 3.96), (5.95, 5.88, .77), [(3.54, 3.16, 8, 8)], .66)
    k.meta = {"size": [8, 8], "doors": [{"at": [4.0, .25], "to": "corredor", "spawn": [10.8, 7.2, -90]}],
              "spots": {"painel": [.62, 4.63, 1.12], "console": [2.95, 6.9, 1.1], "caixa": [.7, 1.3, .75]}, "foes": [[6.4, 3.3, 150], [4.6, 6.4, -120]]}


ROOMS = {"galpao": galpao, "corredor": corredor, "alojamento": alojamento, "maquinas": maquinas}


# Andares da torre. O centro de cada porta tambem e o ponto de interacao.
# Uma tranca aberta vale nas duas direcoes. A escada original fica no gerador.
WINGS = {
    "atrio":   ("maquinas", "radio", "arquivo", "oficina"),
    "arquivo": ("", "", "cartas", "atrio"),
    "cartas":  ("", "", "", "arquivo"),
    "oficina": ("", "", "atrio", "bombas"),
    "bombas":  ("", "", "oficina", ""),
    "radio":   ("atrio", "vigia", "", ""),
    "vigia":   ("radio", "lanterna", "", ""),
    "lanterna": ("vigia", "", "", ""),
}


def tower(k, name):
    n = list(WINGS).index(name)
    rng = random.Random(72+n)
    wall = [0x627C76, 0x886448, 0x51727A, 0x945842, 0x405860, 0x456356, 0x454A68, 0x546474][n]
    lamp = [0xFFD08D, 0xFFB866, 0xA9E2FF, 0xFF9243, 0x63ECE1, 0x8EE9B8, 0x83ADFF, 0xFFD785][n]
    k.ambient = [0x243541, 0x32251A, 0x263A48, 0x38261F, 0x183342, 0x203537, 0x282544, 0x273449][n]
    brass = k.material(0xC89142, "gasto", .34, .65)
    rail = k.material(0x344148, "gasto", .4, .7)
    wood = k.material(0x70452C, "tabua", .5)
    paper = k.material(0xEDD4A0, "gasto", .75)
    enamel = k.material(wall, "gasto", .4, .38)
    gold = k.material(0xFFAE53, glow=2)
    blue = k.material(0x72DBFF, glow=1.6)
    h = 4.6
    shell(k, 9.4, 6.6, h, k.material(wall, "tijolo" if n in (0,3,4) else "gasto", scale=2),
          k.material(0x765A3C if n in (1,2,6) else 0x52605E,
                     ["azulejo","tabua","tabua","molhado","molhado","azulejo","tabua","molhado"][n], .46),
          k.material(0x292E35, "tabua"))
    doors, spots = [], {}
    for side, x, y, dx, dy, to in zip("snwe", [4.7,4.7,0,9.4], [0,6.6,3.3,3.3],
                                      [0,0,1,-1], [1,-1,0,0], WINGS[name]):
        if not to:
            continue
        door(k,x,y,side,0x294E50 if side in "nw" else 0x88442D, side in "ns" or to in ("cartas","bombas"))
        k.ball((x+.12*dx,y+.12*dy,2.36),.08,blue if side in "nw" else gold)
        spawn = [round(4.7+3.85*dx,2),round(3.3+2.4*dy,2),math.degrees(math.atan2(-dy,-dx))]
        doors.append(dict(at=[x+.24*dx,y+.24*dy],to=to,spawn=[5.04,6.52,180] if to=="maquinas" else spawn))
    for x in (.16, 3.38, 6.02, 9.24):
        for y in (.12,6.48):
            k.box((x-.09,y-.09,0),(x+.09,y+.09,h),wood if n in (1,2) else rail)
            for z in (.25,2.35,3.8):
                k.box((x-.115,y-.11,z),(x+.115,y+.11,z+.08),brass)
    for y in (.11,6.49):
        k.rod((0,y,2.67),(9.4,y,2.67),.052,brass)
        k.box((0,y-.04,4.08),(9.4,y+.04,4.32),wood)
    # Nichos de trabalho e leitura. Os reflexos no tampo marcam os pontos ativos.
    def desk(x,y,role,style):
        k.box((x-.94,y-.41,0),(x+.94,y+.41,.82),wood if style in ("log","chart") else enamel, True)
        k.box((x-1,y-.45,.82),(x+1,y+.45,.89),brass if style=="safe" else rail)
        side = -1 if y>3 else 1
        spots[role] = [x,y+.53*side,1.15]
        if style in ("log","chart"):
            k.box((x-.52,y-.29,.9),(x+.52,y+.29,.91),paper,yaw=-6)
            for i in range(5):
                k.box((x-.42,y-.18+.07*i,.915),(x+.18+.04*i,y-.16+.07*i,.92),rail)
            for a in (-.75,.7):
                k.rod((x+a,y,.92),(x+a,y,1.16),.07,brass)
        else:
            k.box((x-.71,y-.36,.89),(x+.71,y+.36,1.64),rail)
            k.box((x-.64,y+.32*side-.06,.96),(x+.64,y+.32*side+.06,1.56),enamel)
            if style=="safe":
                k.ring((x,y+.41*side,1.24),.21,.032,brass,(90,0,0))
                for j in range(10):
                    a = math.pi*j/5
                    k.ball((x+.165*math.sin(a),y+.4*side,1.24+.165*math.cos(a)),.018,gold)
            else:
                for j in range(4):
                    u=x-.45+j*.3
                    k.rod((u,y,1.14),(u,y+.43*side,1.14),.071,brass)
                    k.box((u-.083,y+.4*side-.01,1.32),(u+.083,y+.4*side+.01,1.43),blue if j%2 else gold)
    def rose(x,y,r):
        for size in (r, r*.85,r*.32):
            k.ring((x,y,.018),size,.017,brass)
        for j in range(8):
            a=j*math.pi/4
            k.rod((x,y,.018),(x+r*math.cos(a),y+r*math.sin(a),.018),.055,brass if j%2 else paper,r2=.004)
    def gauge(x,y,z,r):
        k.rod((x,y,z),(x,y-.14,z),r,rail,sides=32)
        k.rod((x,y-.14,z),(x,y-.16,z),r*.88,paper,sides=32)
        k.rod((x,y-.18,z),(x+.5*r,y-.18,z+.55*r),.02,rail)
        k.ring((x,y-.16,z),r*.91,.022,brass,(90,0,0))
    def supply(x,y):
        crate(k,x,y,.78)
        spots["reserva"] = [x,y,.88]
    if name=="atrio":
        rose(4.7,3.3,1.65)
        desk(2,.52,"diario","log"); desk(7.5,6.08,"cofre","safe")
        for x,y in ((1.3,5.9),(8.15,.75)):
            k.rod((x,y,0),(x,y,1.1),.39,rail,True,8,.23)
            k.ball((x,y,1.32),.35,blue)
            for z in (1.12,1.32,1.52):
                k.ring((x,y,z),.39,.024,brass)
        for i in range(3):
            gauge(4.7+.63*(i-1),6.54,3.15,.27)
        supply(6.9,.72)
    elif name=="arquivo":
        desk(7.1,.5,"registro","log"); desk(1.9,6.08,"cofre","safe")
        for x,y in ((5.8,6.28),(7.95,6.28),(1.5,.33),(3.68,.33)):
            k.box((x-1,y-.29,0),(x+1,y+.29,2.75),wood,True)
            for i in range(6):
                for j in range(5):
                    u=x-.97+j*.39
                    v=y+(.31 if y<1 else -.31)
                    z=.1+.43*i
                    k.box((u,v-.05,z),(u+.36,v+.05,z+.38),enamel if (i+j)%3 else rail)
                    k.box((u+.08,v-.06,z+.21),(u+.28,v+.06,z+.31),paper)
                    k.box((u+.11,v-.09,z+.09),(u+.25,v+.09,z+.13),brass)
        window(k,4.1,6.6,"n",1.2,1.4,2.46,92)
        for i in range(13):
            x,y=rng.uniform(3,6),rng.uniform(2,4)
            k.box((x,y,.002+i*.001),(x+.24,y+.32,.003+i*.001),paper,yaw=i*29)
    elif name=="cartas":
        desk(7.25,6.08,"rota","chart"); desk(1.9,.52,"rumo","panel")
        rose(4.7,3.5,1.65)
        for x in (1.6,4.7):
            window(k,x,6.6,"n",1.74,.85,2.64,85)
        # Esfera armilar, quadrante e eixos de latão.
        k.rod((1,3.8,0),(1,3.8,1.3),.52,wood,True,12,.13)
        k.ball((1,3.8,1.72),.31,enamel)
        for a in range(0,180,30):
            k.ring((1,3.8,1.72),.73,.017,brass,(a,30,0))
        k.rod((.62,3.8,.96),(1.38,3.8,2.48),.032,brass)
        supply(7.5,.78)
    elif name=="oficina":
        desk(2,6.08,"tubos","panel"); supply(7.5,5.8)
        for x in (4.4,5.65,6.9):
            k.rod((x,.8,0),(x,.8,1.3),.43,rail,True)
            for z in (.1,.75,1.32):
                k.ring((x,.8,z),.44,.036,brass)
            k.rod((x,.8,1.3),(x,.8,4.5),.085,brass)
        for i in range(5):
            x=1+i*.46
            k.ring((x,6.39,2.22),.19,.04,brass,(90,0,0))
            k.rod((x,6.39,2.22),(x,6.39,1.68),.048,rail)
        window(k,4.75,6.6,"n",1.4)
        crate(k,1.1,1,.85,8); crate(k,1.1,1,.6,-8,.85)
    elif name=="bombas":
        desk(7.2,6.08,"tanques","panel"); supply(2,.76)
        for x,y,r in ((1.4,5.6,.7),(3.38,5.76,.61),(8,.98,.8)):
            k.rod((x,y,0),(x,y,2.7),r,enamel,True,32)
            k.ball((x,y,2.7),r,rail,.62)
            for z in (.13,1.32,2.63):
                k.ring((x,y,z),r,.048,brass)
            k.rod((x,y,3),(x,y,4.6),.1,rail)
            gauge(x,y-r,1.76,.26)
        for z in (.54,1,2.1):
            k.rod((.1,.09,z),(9.3,.09,z),.14,brass)
        k.lamp((4,.9,1.1),90,0x37CCEF)
    elif name=="radio":
        desk(1.9,6.08,"sinal","panel"); desk(7.38,.5,"canal","safe")
        for x in (6.8,8):
            k.box((x-.54,5.8,0),(x+.54,6.52,2.4),rail,True)
            for i in range(7):
                z=.15+.3*i
                k.box((x-.47,5.77,z),(x+.47,5.81,z+.26),enamel)
                for j in range(3):
                    k.ball((x-.29+.28*j,5.76,z+.13),.036,blue if j==1 else gold)
        for x in (1.56,2.23):
            gauge(x,6.25,2.12,.29)
        for a in range(4):
            k.cable([(1.7+a*.1,6.23,2.2),(4.2,5.7+a*.11,3.68),(6.9+a*.13,6.2,2.4)],.023,rail)
        window(k,0,3.3,"w",2)
        supply(1.1,1.1)
    elif name=="vigia":
        desk(7.3,6.08,"estrelas","panel"); desk(2,.51,"lacre","safe")
        for x in (1.5,3,6.3,7.8):
            y=6.6 if x<4 else 0
            window(k,x,y,"n" if y else "s",1.25,.8,2.65,70)
        rose(4.7,3.3,1.44)
        for x,y in ((1.4,5.37),(7.62,1.16)):
            for a in (0,2.1,4.2):
                k.rod((x+.43*math.sin(a),y+.43*math.cos(a),.04),(x,y,1.35),.038,wood)
            k.solid(x-.4,y-.4,x+.4,y+.4)
            k.rod((x-.8,y-.25,1.1),(x+.76,y+.22,1.65),.085,brass,r2=.17)
            k.rod((x+.76,y+.22,1.65),(x+.82,y+.24,1.67),.17,rail)
    else:
        desk(2,.51,"aneis","panel")
        for x in (1.4,3.25,6.15,8):
            window(k,x,6.6,"n",1.6,.58,3.45,78)
        for side in ("w","e"):
            for y in (1.5,3.3,5.1):
                window(k,0 if side=="w" else 9.4,y,side,1.6,.58,3.45,40)
        x,y=4.7,5.45
        k.rod((x,y,0),(x,y,1),1.04,rail,True,40,.79)
        for z in (.1,.94,1.09,3.18,3.32):
            k.ring((x,y,z),.98,.052,brass)
        for i in range(19):
            z=1.16+i*.105
            k.ring((x,y,z),.81+.13*math.cos((z-2.1)*2),.054,blue)
        for i in range(8):
            a=i*math.pi/4
            u,v=x+.98*math.cos(a),y+.98*math.sin(a)
            k.rod((u,v,.91),(u,v,3.32),.031,brass)
        k.ball((x,y,2.12),.34,gold,1.6)
        k.lamp((x,y,2.12),180,0xFFB653)
        spots["luz"]=[4.7,4.28,1.22]
    salt(k,81+n,(8.65,4.52,9.28,5.95),9,.58)
    salt(k,92+n,(.08,.08,1.82,.43),6,.27)
    bulb(k,2.6,5.27 if name=="oficina" else 4.55,3.26,238,lamp,1.34)
    bulb(k,6.9,3.32 if name=="bombas" else 2.03,3.24,207,0xFFC385 if n!=6 else 0xBD90F3,1.36)
    # Campo cruzado com sobreposicao de 50 cm no centro da sala.
    for i in range(2):
        x = 9.16 if i==0 else .24
        y = (1.1,5.8,2.2,5.45,1.8,5.6,1.15,4.9)[n]
        if i: y=6.6-y
        if name in ("arquivo","radio"): y=3.35
        if name=="lanterna": y=.54
        if name=="oficina" and i: y=4.85
        if name=="bombas" and i: y=1.0
        k.view(("oeste","leste")[i],(x,y,3.86 if n%2 else 4.18),
               (2.83 if i==0 else 6.57,3.3,.82),
               (0,0,4.95,6.6) if i==0 else (4.45,0,9.4,6.6),.68)
    foes = {"arquivo":[[2.1,3.42,0]], "oficina":[[6.1,3.4,180]],
            "bombas":[[5.35,3.1,180],[7.7,3.87,180]], "vigia":[[2.5,3.3,0],[7,3.32,180]]}
    k.meta = dict(size=[9.4,6.6],doors=doors,spots=spots,foes=foes.get(name,[]))


for wing in WINGS:
    ROOMS[wing] = lambda k, name=wing: tower(k,name)


def inundada(k):
    """Mesma sala e cameras. A camada de salmoura cobre o pe dos tanques."""
    tower(k, "bombas")
    water = k.material(0x12758a, "liso", .115, .38)
    tree = water.node_tree
    bsdf = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["IOR"].default_value = 1.333
    bsdf.inputs["Transmission Weight"].default_value = .28
    coords = tree.nodes.new("ShaderNodeTexCoord")
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.8
    noise.inputs["Detail"].default_value = 2.2
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .38
    bump.inputs["Distance"].default_value = .036
    tree.links.new(coords.outputs["Object"], noise.inputs["Vector"])
    tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    k.box((0,0,.003),(9.4,6.6,.055),water,bevel=0)
    k.panel((3.1,.6,1.6),(4,3.1,0),2.1,.25,50,0x39dfea)


ROOMS["alagada"] = inundada
