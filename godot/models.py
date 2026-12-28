"""Clipes dos personagens de art/ e objetos de Salmoura."""
import math, pathlib, sys
from motor import sdk
sys.path.insert(0, str(sdk.C3D))
from modelkit import Mesh, GLOW, DOUBLE

from gltf import load_mesh
import ilheu

ART = pathlib.Path(__file__).with_name("art")
S = lambda t, k=1, p=0: math.sin(2 * math.pi * (k * t + p))
ease = lambda t: t * t * (3 - 2 * t)


def dalva():
    """Mecanica de farois: capa amarela, gorro azul, botas de borracha."""
    m = load_mesh(ART / "dalva.glb", 480)

    def arms(e, d, bend=18):
        return {"bracoE": (6, e, 0), "bracoD": (-6, d, 0), "anteE": (0, -bend, 0), "anteD": (0, -bend, 0)}

    def idle(t):
        b = S(t)
        return {**arms(4 + b, 4 - b, 16), "peito": (0, 2 + b, 0), "cabeca": (0, -2 - b, S(t, 1, .3) * 5),
                "coxaE": (3, -3, 0), "coxaD": (-3, 3, 0), "canelaD": (0, 2, 0)}, (0, 0, -.004 + .003 * b)

    def gait(swing, knee, lean, bounce, arm, elbow, way=1):
        def f(t):
            t *= way
            p = {**arms(arm * S(t), -arm * S(t), elbow)}
            for s, o in (("E", 0), ("D", .5)):
                a = S(t, 1, o)
                lift = max(0, math.cos(2 * math.pi * (t + o)))
                p["coxa"+s] = (0, -swing * a - 4, 0)
                p["canela"+s] = (0, 4 + knee * lift, 0)
                p["pe"+s] = (0, swing * a * .5 - knee * lift * .25, 0)
            p["quadril"] = (2 * S(t), lean, 5 * S(t))
            p["peito"] = (-2 * S(t), lean * .3, -9 * S(t))
            p["cabeca"] = (0, -lean, 4 * S(t))
            return p, (0, 0, -.012 + bounce * abs(S(t, 1, .25)) - bounce)
        return f

    def aim(t, kick=0):
        b = S(t) * .6
        return {"quadril": (0, 0, 16), "peito": (0, 2 - kick * 5, 14), "cabeca": (0, 0, -26),
                "bracoD": (0, -84 + b - kick * 20, 0), "anteD": (0, -6 - kick * 16, 0), "maoD": (0, 0, 0),
                "bracoE": (24, -72 + b - kick * 18, -26), "anteE": (0, -34, -12), "coxaE": (6, -16, 0), "canelaE": (0, 14, 0),
                "coxaD": (-6, 12, 0), "canelaD": (0, 8, 0), "peD": (0, -14, 0)}, (0, 0, -.022)

    def hurt(t):
        k = math.sin(math.pi * t) ** .7
        return {**arms(-40 * k, -30 * k, 20 + 70 * k), "ventre": (0, 24 * k, 0), "peito": (8 * k, 14 * k, 14 * k), "cabeca": (0, -18 * k, -10 * k),
                "coxaE": (0, -14 * k, 0), "canelaE": (0, 26 * k, 0), "coxaD": (0, 10 * k, 0), "canelaD": (0, 20 * k, 0)}, (-.05 * k, 0, -.05 * k)

    def fall(t):
        a, b = ease(min(1, t * 2)), ease(max(0, t * 2 - 1))
        return {**arms(-30 * a - 70 * b, -20 * a - 90 * b, 30 * a), "quadril": (0, 84 * b, 0), "peito": (0, 26 * a * (1 - b), 8 * b), "cabeca": (0, 20 * a - 16 * b, 34 * b),
                "coxaE": (0, -62 * a + 58 * b, 0), "canelaE": (0, 112 * a - 100 * b, 0), "coxaD": (0, -20 * a + 24 * b, 0), "canelaD": (0, 104 * a - 80 * b, 0),
                "peE": (0, 30 * b, 0), "peD": (0, 30 * b, 0)}, (.10 * a + .2 * b, 0, -.36 * a - .42 * b)

    def reach(t):
        k = math.sin(math.pi * t) ** .6
        return {**arms(10 * k, -58 * k, 16 + 10 * k), "ventre": (0, 24 * k, 0), "peito": (0, 22 * k, 10 * k), "cabeca": (0, 8 * k, 0),
                "coxaE": (0, -78 * k, 0), "canelaE": (0, 96 * k, 0), "peE": (0, -18 * k, 0), "coxaD": (0, -26 * k, 0), "canelaD": (0, 92 * k, 0), "peD": (0, -40 * k, 0)}, (0, 0, -.30 * k)

    m.clip("parada", 2.8, idle)
    m.clip("anda", 1.0, gait(24, 42, 3, .022, 20, 20))
    m.clip("corre", .66, gait(40, 82, 11, .045, 44, 74))
    m.clip("recua", 1.1, gait(17, 26, -2, .012, 12, 22, -1))
    # Passos curtos para tras, conservando a mira com a metade superior.
    retreat = gait(20, 31, 0, .014, 0, 0, -1)

    def cover(t):
        legs, root = retreat(t)
        pose, _ = aim(t)
        for b in ("coxaE", "coxaD", "canelaE", "canelaD", "peE", "peD"):
            pose[b] = legs[b]
        return pose, root

    def strafe(t, side):
        # Passo lateral abre e fecha a base, com os dois pes apontados ao alvo.
        pose, _ = aim(t)
        for name, k in (("E", 1), ("D", -1)):
            phase = t if side == k else t + .5
            lift = max(0, math.cos(2*math.pi*phase))
            spread = 12 + 10*S(phase)
            pose["coxa"+name] = (k*spread, -7-18*lift, 0)
            pose["canela"+name] = (0, 14+34*lift, 0)
            pose["pe"+name] = (-k*spread, -7-16*lift, 0)
        return pose, (0, .022*side*S(t), -.047+.012*S(t, 2))

    m.clip("cobertura", .94, cover)
    m.clip("avanca", .94, lambda t: cover(1-t))
    m.clip("ladoE", .85, lambda t: strafe(t, 1))
    m.clip("ladoD", .85, lambda t: strafe(t, -1))
    m.clip("mira", 2.4, aim)
    m.clip("atira", .5, lambda t: aim(0, math.exp(-6 * t) * min(1, t * 14)), False, 30)
    m.clip("dor", .55, hurt, False)
    m.clip("cai", 1.5, fall, False)
    m.clip("pega", .9, reach, False)

    def dodge(t):
        # Impulso baixo, joelho da frente sobe no meio, passada curta de freio.
        k = math.sin(math.pi*t)
        push = math.sin(2*math.pi*t)
        return {**arms(-46*k+25*push, 36*k-25*push, 32+48*k),
                "ventre": (0, 19*k+8*push, -12*k), "cabeca": (0, -16*k, 10*k),
                "coxaE": (9*k, -54*k-14*push, 0), "canelaE": (0, 72*k+25*push, 0),
                "coxaD": (-8*k, 18*k+19*push, 0), "canelaD": (0, 42*k-24*push, 0),
                "peD": (0, -26*k, 0)}, (0, 0, -.14*k-.04*push)

    m.clip("esquiva", .3, dodge, False, 30)
    return m


def crosta():
    """Antigo operador da estacao, tomado por sal e coral. Um braco virou
    um leque de cristal e a cabeca, uma concha sem rosto."""
    m = load_mesh(ART / "crosta.glb", 320)
    stoop = {"ventre": (0, 12, 0), "peito": (6, 16, 0)}

    def idle(t):
        return {**stoop, "cabeca": (S(t) * 7, 8 + 4 * S(t, 2), 9 * S(t, 1, .2)), "bracoE": (6, -8 + 3 * S(t), 0), "anteE": (0, -24, 0), "bracoD": (-14, 2 * S(t), 0), "anteD": (0, -12, 0),
                "coxaE": (3, -10, 0), "canelaE": (0, 16, 0), "peE": (0, -6, 0), "coxaD": (-5, 2, 0), "canelaD": (0, 8, 0), "peD": (0, -10, 0)}, (0, .01 * S(t), -.03)

    def walk(t):
        a, b = S(t), S(t, 1, .5)
        lift = max(0, math.cos(2 * math.pi * t))
        drag = max(0, math.cos(2 * math.pi * (t + .5)))
        return {"quadril": (7 * a, 4, 8 * a), "ventre": (-6 * a, 12, 0), "peito": (-7 * a, 16, -10 * a), "cabeca": (12 * S(t, 1, .15), 4, 8 * a),
                "bracoE": (8, -34 + 10 * a, 0), "anteE": (0, -40 + 8 * b, 0), "bracoD": (-16, 14 * b, 0), "anteD": (0, -16, 0),
                "coxaE": (2, -22 * a - 8, 0), "canelaE": (0, 12 + 34 * lift, 0), "peE": (0, 8 * a - 6, 0),
                "coxaD": (-8, -11 * b + 2, 0), "canelaD": (0, 8 + 8 * drag, 0), "peD": (0, 5 * b - 10, 0)}, (0, .035 * a, -.035 - .02 * abs(a))

    def strike(t):
        up = ease(min(1, t / .42))
        down = ease(min(1, max(0, (t - .42) / .16)))
        back = ease(max(0, (t - .68) / .32))
        k, d = up * (1 - back), down * (1 - back)
        return {**{n: tuple(v * (1 - k) for v in p) for n, p in stoop.items()}, "quadril": (0, -8 * k + 24 * d, -24 * k + 46 * d), "ventre": (0, 12 - 16 * k + 30 * d, 0), "peito": (6, 16 - 24 * k + 34 * d, -16 * k + 30 * d),
                "cabeca": (0, -8 * k, 0), "bracoD": (-16 - 10 * k, -158 * k + 96 * d, 0), "anteD": (0, -16 - 40 * k + 40 * d, 0), "bracoE": (8, -34 - 20 * k, 0), "anteE": (0, -40, 0),
                "coxaE": (2, -8 - 24 * d, 0), "canelaE": (0, 12 + 18 * d, 0), "coxaD": (-8, 4 + 18 * d, 0), "canelaD": (0, 8 + 8 * d, 0), "peD": (0, -12 - 10 * d, 0)}, (.12 * d, 0, -.035 - .06 * d)

    def hurt(t):
        k = math.sin(math.pi * t) ** .6
        return {"quadril": (0, -8 * k, 20 * k), "ventre": (0, 12 - 26 * k, 0), "peito": (6, 16 - 30 * k, 22 * k), "cabeca": (18 * k, -24 * k, 0), "bracoE": (8 + 26 * k, -34 + 20 * k, 0), "anteE": (0, -40, 0),
                "bracoD": (-16 - 34 * k, 20 * k, 0), "anteD": (0, -16, 0), "coxaE": (2, -8 + 12 * k, 0), "canelaE": (0, 12 + 14 * k, 0), "coxaD": (-8, 2 + 16 * k, 0), "canelaD": (0, 8 + 20 * k, 0)}, (-.10 * k, 0, -.035 - .03 * k)

    def fall(t):
        a, b = ease(min(1, t * 2.2)), ease(max(0, min(1, t * 1.9 - .7)))
        return {"quadril": (6 * b, -10 * a - 74 * b, 0), "ventre": (0, 12 - 26 * a + 10 * b, 0), "peito": (6, 16 - 26 * a + 8 * b, 0), "cabeca": (22 * b, -20 * a + 12 * b, 0), "bracoE": (8 + 60 * b, -34 - 20 * a + 50 * b, 0), "anteE": (0, -40 + 20 * b, 0),
                "bracoD": (-16 - 56 * b, -40 * a + 40 * b, 0), "anteD": (0, -16, 0), "coxaE": (4, -20 * a + 4 * b, 0), "canelaE": (0, 12 + 60 * a - 40 * b, 0), "coxaD": (-10, 10 * a - 22 * b, 0), "canelaD": (0, 8 + 50 * a - 14 * b, 0),
                "peE": (0, 20 * b, 0), "peD": (0, 24 * b, 0)}, (-.12 * a - .20 * b, 0, -.20 * a - .60 * b)

    m.clip("parada", 3.2, idle)
    m.clip("anda", 1.7, walk)
    m.clip("ataca", 1.15, strike, False)
    m.clip("dor", .6, hurt, False)
    m.clip("cai", 1.6, fall, False)
    return m


def arraia():
    """Marcha em tripodes alternados. Abre as pincas antes de disparar."""
    m = load_mesh(ART / "arraia.glb", 150)

    def pose(t, stride=0, spread=0):
        p = {"cauda": (0, 9*S(t) + spread*.6, 18*S(t, 1, .2))}
        for s,k in (("E",1),("D",-1)):
            p["pinca"+s] = (0, -5*S(t), k*(spread+4*S(t)))
            for i in range(3):
                phase = i*.5 + (.5 if k<0 else 0)
                p[s+str(i)] = (k*max(0,S(t,1,phase))*stride*.55, 0, k*S(t,1,phase+.25)*stride)
        return p

    def attack(t):
        brace = ease(min(1,t/.48)) * (1-ease(min(1,max(0,(t-.48)/.22))))
        p = pose(t, 6, brace*42-8)
        p["casco"] = (0, -12*brace, 0)
        return p, (0,0,-.054*brace)

    def fall(t):
        a = ease(min(1,t*1.65))
        p = pose(t, 0, -32*a)
        p["casco"] = (173*a, 0, 0)
        for s,k in (("E",1),("D",-1)):
            for i in range(3):
                p[s+str(i)] = (-k*a*(30+i*6), 0, 0)
        return p, (0,0,.21*math.sin(a*math.pi)-.056*a)

    m.clip("parada", 2, lambda t: (pose(t), (0,0,.008*S(t))))
    m.clip("anda", .54, lambda t: (pose(t,28), (0,0,.018*S(t,2))))
    m.clip("ataca", 1.2, attack, False, 20)
    m.clip("dor", .46, lambda t: (pose(t,15,-22), (-.09*math.sin(math.pi*t),0,.054*math.sin(math.pi*t))), False)
    m.clip("cai", 1, fall, False)
    return m


def prop(build):
    m = Mesh([("raiz", None, (0, 0, 0))])
    build(m, "raiz")
    return m


def launcher(m, b):
    # Sinalizador de sinais, na mao direita: cano para baixo no osso (-Z).
    m.loft(b, [(-.02, .02, 0, .030, .030), (-.24, .02, 0, .027, .027), (-.27, .02, 0, .034, .034)], [0xB4522E, 0x3A3A3C], 8)
    m.box(b, (-.075, -.016, -.075), (.02, .016, -.03), 0x4A3222)
    # Cinta, boca, guarda-mato e talas visiveis na inspecao.
    m.loft(b, [(-.124,.02,0,.031,.031),(-.145,.02,0,.031,.031)], [0xf5b443], 8)
    m.loft(b, [(-.269,.02,0,.024,.024),(-.272,.02,0,.024,.024)], [0x161820], 8)
    m.box(b, (-.047,-.006,-.133), (-.039,.006,-.075), 0x422d28)
    m.box(b, (-.047,-.006,-.133), (.004,.006,-.125), 0x422d28)
    m.box(b, (-.031,-.004,-.098), (.002,.004,-.09), 0xfcad47)
    for y in (-.018,.018):
        m.box(b, (-.067,y-.003,-.067), (-.009,y+.003,-.038), 0x99431c)
    m.box(b, (.045, -.006, -.25), (.062, .006, -.235), 0x202022)


def key(m, b, brass=0xD8A23A):
    for i in range(8):
        a, c = math.pi / 4 * i, math.pi / 4 * (i + 1)
        o = [(.06 * math.cos(a), 0, .11 + .06 * math.sin(a)), (.06 * math.cos(c), 0, .11 + .06 * math.sin(c)), (.034 * math.cos(c), 0, .11 + .034 * math.sin(c)), (.034 * math.cos(a), 0, .11 + .034 * math.sin(a))]
        p = [(x, -.012, z) for x, _, z in o] + [(x, .012, z) for x, _, z in o]
        m.add(b, p, [((3, 2, 1, 0), brass), ((4, 5, 6, 7), brass), ((0, 1, 5, 4), 0xB07E24), ((2, 3, 7, 6), 0xB07E24)], True)
    m.box(b, (-.012, -.012, -.13), (.012, .012, .055), brass)
    m.box(b, (.012, -.010, -.125), (.052, .010, -.095), brass)
    m.box(b, (.012, -.010, -.080), (.040, .010, -.058), brass)


def wheel(m, b):
    for i in range(12):
        a = math.pi*i/6
        def rim(r,t):
            return (r*math.sin(t),0,r*math.cos(t))
        m.add(b,[rim(.14,a),rim(.14,a+.524),rim(.108,a+.524),rim(.108,a)],
              [((0,1,2,3),0xF56332,DOUBLE)],True)
        if not i%3:
            m.add(b,[(0,0,0),rim(.12,a-.12),rim(.12,a+.12)], [((0,1,2),0xD48E41,DOUBLE)],True)
    m.box(b,(-.03,-.02,-.03),(.03,.02,.03),0xF4C776)


def fuse(m, b):
    m.loft(b, [(-.12, 0, 0, .042, .042), (-.07, 0, 0, .042, .042)], [0xC08848], 10)
    m.loft(b, [(-.07, 0, 0, .034, .034), (.07, 0, 0, .034, .034)], lambda r, s: 0x9CC9C4 if s % 2 else 0xD8ECE6, 10)
    m.loft(b, [(.07, 0, 0, .042, .042), (.12, 0, 0, .042, .042)], [0xC08848], 10)


def flask(m, b):
    m.loft(b, [(-.12, 0, 0, .062, .062), (.04, 0, 0, .066, .066), (.075, 0, 0, .030, .030), (.11, 0, 0, .026, .026)], [0x3E7F9C, 0x6FB3C8, 0x2A5668], 10)
    m.loft(b, [(.11, 0, 0, .032, .032), (.135, 0, 0, .032, .032)], [0xC9CEC8], 10)
    m.loft(b, [(-.06, 0, 0, .066, .066), (-.01, 0, 0, .069, .069)], [0xE6E2D0], 10)


def flares(m, b):
    m.box(b, (-.09, -.055, -.05), (.09, .055, .01), 0x8E3A26)
    for i in range(4):
        x = -.063 + .042 * i
        m.loft(b, [(.0, x, 0, .017, .017), (.055, x, 0, .017, .017)], [0xD8562E], 7)
        m.loft(b, [(.055, x, 0, .018, .018), (.068, x, 0, .018, .018)], [0xD8A23A], 7)


def note(m, b):
    m.add(b, [(-.075, 0, -.10), (.075, 0, -.10), (.075, 0, .10), (-.075, 0, .10)], [((0, 1, 2, 3), 0xE4DAB8, DOUBLE)], True)
    for i in range(6):
        z = .065 - i * .026
        m.add(b, [(-.055, -.002, z), (.055 - .02 * (i % 3), -.002, z), (.055 - .02 * (i % 3), -.002, z + .008), (-.055, -.002, z + .008)], [((0, 1, 2, 3), 0x5A5040, DOUBLE)], True)


def exit_sign(m, b, enamel=0xFFD17A):
    """Dois chevrons de lata esmaltada, alinhados com a camera."""
    for dz in (-.13, .01):
        for y, w, h, color in ((.018, .225, .061, 0x122829), (0, .19, .033, enamel)):
            for side in (-1, 1):
                tip = dz + .55*w
                m.add(b, [(0, y, dz-h), (side*w, y, tip-h), (side*w, y, tip+h), (0, y, dz+h)],
                      [((0, 1, 2, 3), color, GLOW | DOUBLE)], True)


def spark(m, b):
    for a, c in ((.06, .010), (.010, .06)):
        m.add(b, [(0, -a, 0), (0, 0, -c), (0, a, 0), (0, 0, c)], [((0, 1, 2, 3), 0xFFF0B0, GLOW | DOUBLE)], True)
        m.add(b, [(-a, 0, 0), (0, 0, -c), (a, 0, 0), (0, 0, c)], [((0, 1, 2, 3), 0xFFF0B0, GLOW | DOUBLE)], True)


def flare(m, b):
    for i in range(7):
        a = 2 * math.pi * i / 7
        m.shard(b, (0, 0, 0), (.10 + .06 * (i % 2), .16 * math.cos(a), .16 * math.sin(a)), .035, 0xFFC060 if i % 2 else 0xFFF2C0, GLOW)


def lever(m, b):
    m.loft(b, [(0, 0, 0, .025, .025), (.42, 0, 0, .020, .020)], [0x9AA0A0], 8)
    m.loft(b, [(.40, 0, 0, .040, .040), (.52, 0, 0, .044, .044)], [0xC23A2A], 8)


def everything():
    return {"dalva": dalva(), "crosta": crosta(), "arraia": arraia(), **{n: prop(f) for n, f in (
        ("sinalizador", launcher), ("chave", key), ("fusivel", fuse), ("cantil", flask), ("cartuchos", flares),
        ("cobre", lambda m,b: key(m,b,0xE86932)), ("ferro", lambda m,b: key(m,b,0xA5C4DA)),
        ("vidro", lambda m,b: key(m,b,0x48EED6)), ("torre", lambda m,b: key(m,b,0xFAE7CB)),
        ("rota", lambda m,b: exit_sign(m,b,0x48FFE0)), ("saida", exit_sign), ("volante", wheel), ("bilhete", note), ("brilho", spark), ("clarao", flare), ("alavanca", lever))}, **ilheu.meshes()}
