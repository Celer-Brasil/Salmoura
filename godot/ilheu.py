"""Maquete do Ilheu Raso e superficies de agua para o C3D."""
from math import cos, sin, tau
from PIL import Image, ImageDraw
from modelkit import GLOW, Mesh, texture565

BASE = ("base", None, (0, 0, 0))
ARDOSIA, FERRO, TINTA, LUME = 0x354153, 0x152338, 0xe34b30, 0xffde88


def pintura():
    """Fachada caiada, com faixa de sinalizacao e vigia de bronze."""
    wall = Image.new("RGB", (32, 64))
    draw = ImageDraw.Draw(wall)
    for y in range(64):
        for x in range(32):
            mortar = y % 5 == 0 or (x + y//5*8) % 16 == 0
            rgb = (224, 61, 39) if 18 <= y <= 31 else (248, 237, 205)
            shade = (x*43 + y*19 + x*y) % 14 + 22*mortar
            wall.putpixel((x, y), tuple(c-shade for c in rgb))
    draw.rectangle((0, 59, 31, 63), fill=0x343232)
    for r, color in [(4, "#273448"), (3, "#ce893a"), (2, "#132436")]:
        draw.ellipse((16-r, 10-r, 16+r, 10+r), fill=color)
    draw.line((15, 9, 16, 9), fill="#dbf7ff")
    return texture565(wall, repeat=(True, False), mipmaps=3)


def farol():
    m = Mesh([BASE, ("lente", "base", (0, 0, 2.63))])
    def rings(seq, colors, sides=10, flags=0):
        m.loft("base", [(z, 0, 0, r, r) for z, r in seq], colors, sides, flags=flags)

    m.loft("base", [(-.24, .2, 0, 2.18, 1.31), (.24, .15, 0, 1.82, 1.06),
                    (.52, .24, 0, 1.53, .86)], [FERRO, ARDOSIA], 7)
    for x, y, h, r in [(-1.47,-.63,.41,.6), (-1.9,-.74,.24,.48), (1.72,-.62,.4,.64),
                       (2.28,-.51,.21,.38), (-2.57,.41,.16,.47), (.88,-.93,.28,.43)]:
        m.loft("base", [(-.13,x,y,r,r*.74), (h,x+.08,y,.42*r,.32*r)], [ARDOSIA], 5)
    rings([(.49,.53), (.67,.49)], [FERRO])
    points, uv = [], []
    for z, r, v in [(.67,.45,1), (2.28,.31,0)]:
        for i in range(13):
            a = (i+.5)*tau/12
            points.append((r*cos(a), r*sin(a), z))
            uv.append((i/3, v))
    m.add("base", points, [((i,i+1,i+14,i+13),0xffffff) for i in range(12)],
          uv=uv, texture=pintura())
    m.box("base", (-.11,-.455,.58), (.11,-.36,1.07), FERRO)
    m.box("base", (-.065,-.46,.89), (.065,-.45,1.01), LUME, GLOW)
    rings([(2.26,.32), (2.36,.49), (2.42,.49)], [TINTA, FERRO])
    rings([(2.42,.25), (2.83,.25)], [LUME], 8, GLOW)
    rings([(2.83,.39), (3.07,.055), (3.23,.015)], [TINTA, FERRO])
    for i in range(6):
        x, y = .26*cos(i*tau/6), .26*sin(i*tau/6)
        m.box("base", (x-.018,y-.018,2.42), (x+.018,y+.018,2.84), FERRO)
    m.box("lente", (-.30,-.06,-.15), (.30,.06,.15), 0xff963b, GLOW)
    m.box("lente", (.30,-.05,-.11), (.36,.05,.11), 0xfffee0, GLOW)
    m.clip("facho", 4, lambda t: ({"lente": (0, 0, 360*t)}, (0, 0, 0)))

    # Casa do faroleiro, telhado de duas aguas e chamine.
    m.box("base", (.53,-.52,.47), (1.52,.32,1.04), 0xefd19e)
    m.loft("base", [(1.04,1.025,-.1,.84,.69), (1.37,1.025,-.1,.78,.025)], [0xb83d2c], 4)
    m.box("base", (1.22,-.04,1.14), (1.37,.09,1.54), ARDOSIA)
    for x in (.77, 1.18):
        m.box("base", (x,-.54,.75), (x+.16,-.51,.93), LUME, GLOW)
    return m


def onda():
    """Arcos irregulares de espuma. A agua entre eles ja esta no cenario."""
    m = Mesh([BASE])
    points, faces = [], []
    for j, r in enumerate((.25,.47)):
        for i in range(21):
            a = i*tau/20 + j
            for radius in (r, r+.014+.018*(i%3)):
                points.append((radius*cos(a), radius*sin(a), 0))
            if i and (i+j)%5:
                n = len(points)
                faces.append(((n-4,n-3,n-1,n-2),0x93e3de,GLOW))
    m.add("base",points,faces)
    return m


def espelho():
    """Na captura a 1/4 de resolucao bastam a silhueta e as luzes."""
    m = Mesh([BASE])
    m.loft("base", [(0, .2, 0, 2.1, 1.16), (.52, .24, 0, 1.53, .86)], [ARDOSIA], 6)
    m.loft("base", [(z, 0, 0, r, r) for z, r in
                    [(.5,.48), (1.48,.38), (1.83,.35), (2.4,.34), (2.83,.31), (3.14,.05)]],
           [0xefe0ba, TINTA, 0xefe0ba, LUME, TINTA], 5, flags=GLOW)
    m.box("base", (.53,-.52,.47), (1.52,.32,1.14), 0xcd9766)
    return m


def mar():
    """Mais amostras onde as ondas encontram as pedras."""
    m = Mesh([BASE])
    axis = [.45, .9, 1.35, 1.8, 2.3, 3, 4, 6, 10, 22, 58]
    xs = [-x for x in reversed(axis)] + [0] + axis
    n = len(xs)
    for ys in (xs[:n//2+1], xs[n//2:]):
        points = [(x/4, y/4, 0) for y in ys for x in xs]
        m.add("base", points, [((i,i+1,i+1+n,i+n),0x166480,GLOW)
               for i in range(len(points)-n) if i % n != n-1])
    return m


def meshes():
    return dict(farol=farol(), piso=onda(), espelho=espelho(), mar=mar())
