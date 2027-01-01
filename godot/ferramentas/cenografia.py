"""Converte um modelo gerado (GLB texturizado) em pecas de cor unica para o cenario.

blender -b --factory-startup -P ferramentas/cenografia.py -- modelo.glb saida.json \
        triangulos [maior_dimensao_m] [grupos] [ajustes.json]

O modelo e reduzido a poucos milhares de triangulos, cada face recebe a cor da
textura original no ponto mais proximo e as cores sao agrupadas em K pecas.
Cada peca vira um MeshInstance3D com material de cor solida no Godot, montado
por cenografia.gd. Como o fundo e pre-renderizado, nada disso roda na S31.
Coordenadas de saida: Godot (Y para cima). ajustes.json pode trazer "name" e
"paint", uma lista de {"color", "tol", ...campos de material} para reaplicar
acabamento, brilho ou metal a uma peca pela cor.
"""
import json
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def load(src):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    image = None
    for o in objs:
        for m in o.data.materials:
            if not m or not m.use_nodes:
                continue
            for n in m.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image and n.image.colorspace_settings.name == "sRGB" and not image:
                    image = n.image
                    bsdf = next((b for b in m.node_tree.nodes if b.type == "BSDF_PRINCIPLED"), None)
                    link = next((l for l in m.node_tree.links if l.to_node == bsdf and l.to_socket.name == "Base Color" and l.from_node == n), None)
                    if link is None:
                        # Mistura com cor base: aproxima pelo fator de mistura.
                        mix = next((l.from_node for l in m.node_tree.links if l.to_node == bsdf and l.to_socket.name == "Base Color"), None)
                        if mix is not None and mix.type == "MIX" and mix.inputs[0].default_value < 1:
                            print("aviso: textura de cor misturada com fator", mix.inputs[0].default_value)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(objs) > 1:
        bpy.ops.object.join()
    return bpy.context.object, image


def original(obj):
    me = obj.data
    me.calc_loop_triangles()
    uv = me.uv_layers.active.data
    tris, uvs = [], []
    for t in me.loop_triangles:
        tris.append(tuple(t.vertices))
        uvs.append([tuple(uv[l].uv) for l in t.loops])
    return [tuple(v.co) for v in me.vertices], tris, uvs


def sample(image, bvh, verts, tris, uvs, w, h, pixels, points):
    """Cor linear da textura em cada ponto, projetado na superficie original."""
    out = np.zeros((len(points), 3))
    a = np.array([verts[t[0]] for t in tris])
    b = np.array([verts[t[1]] for t in tris])
    c = np.array([verts[t[2]] for t in tris])
    ua, ub, uc = (np.array([u[i] for u in uvs]) for i in range(3))
    for i, p in enumerate(points):
        hit = bvh.find_nearest(Vector(p))
        if hit is None or hit[3] > 0.05:
            continue
        k = hit[2]
        v0, v1, v2 = b[k] - a[k], c[k] - a[k], np.array(hit[0]) - a[k]
        d00, d01, d11 = v0 @ v0, v0 @ v1, v1 @ v1
        det = d00 * d11 - d01 * d01
        if abs(det) < 1e-12:
            continue
        s = (d11 * (v2 @ v0) - d01 * (v2 @ v1)) / det
        t = (d00 * (v2 @ v1) - d01 * (v2 @ v0)) / det
        u = ua[k] + s * (ub[k] - ua[k]) + t * (uc[k] - ua[k])
        x, y = int(u[0] * w) % w, int(u[1] * h) % h
        out[i] = pixels[y, x]
    return out


def kmeans(colors, weights, k, seed=7, tries=12):
    rng = np.random.default_rng(seed)
    best = None
    for _ in range(tries):
        centers = [colors[rng.integers(len(colors))]]
        for _ in range(1, k):
            d = np.min(((colors[:, None, :] - np.array(centers)[None]) ** 2).sum(2), axis=1) * weights
            centers.append(colors[rng.choice(len(colors), p=d / d.sum())] if d.sum() > 0 else colors[rng.integers(len(colors))])
        centers = np.array(centers)
        for _ in range(40):
            label = ((colors[:, None, :] - centers[None]) ** 2).sum(2).argmin(1)
            new = np.array([np.average(colors[label == j], axis=0, weights=weights[label == j]) if (label == j).any() else centers[j] for j in range(k)])
            if np.allclose(new, centers):
                break
            centers = new
        inertia = (((colors - centers[label]) ** 2).sum(1) * weights).sum()
        if best is None or inertia < best[0]:
            best = (inertia, label.copy(), centers.copy())
    return best[1], best[2]


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    src, out, target = args[0], args[1], int(args[2])
    height = float(args[3]) if len(args) > 3 else 0
    groups = int(args[4]) if len(args) > 4 else 10
    tweaks = json.loads(open(args[5]).read()) if len(args) > 5 else {}
    obj, image = load(src)
    verts, tris, uvs = original(obj)
    bvh = BVHTree.FromPolygons(verts, tris, all_triangles=True)
    w, h = image.size
    pixels = np.array(image.pixels[:], np.float32).reshape(h, w, 4)[:, :, :3]
    mod = obj.modifiers.new("reduzir", "DECIMATE")
    mod.ratio = min(1.0, target / len(tris))
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    me = obj.data
    me.calc_loop_triangles()
    lo = Vector((min(v.co[i] for v in me.vertices) for i in range(3)))
    hi = Vector((max(v.co[i] for v in me.vertices) for i in range(3)))
    # A medida pedida vale para a maior dimensão: altura do lampião, diâmetro do cabo.
    extent = max(hi[i] - lo[i] for i in range(3))
    factor = height / extent if height > 0 else 1
    points = [tuple(t.center) for t in me.loop_triangles]
    areas = np.array([t.area for t in me.loop_triangles])
    # image.pixels devolve valores ja codificados em sRGB (imagens de 8 bits).
    colors = sample(image, bvh, verts, tris, uvs, w, h, pixels, points)
    label, _ = kmeans(colors, areas, groups)
    pieces = []
    for j in range(groups):
        faces = [k for k in range(len(me.loop_triangles)) if label[k] == j]
        if not faces:
            continue
        used = sorted({v for k in faces for v in me.loop_triangles[k].vertices})
        remap = {v: i for i, v in enumerate(used)}
        mean = np.average(colors[faces], axis=0, weights=areas[faces])
        piece = {
            "color": [int(round(c * 255)) for c in mean],
            "area": round(float(areas[faces].sum() * factor * factor), 4),
            "vertices": [[round((me.vertices[v].co.x - lo.x) * factor, 4), round((me.vertices[v].co.z - lo.z) * factor, 4), round(-(me.vertices[v].co.y - lo.y) * factor, 4)] for v in used],
            "indices": [remap[v] for k in faces for v in me.loop_triangles[k].vertices],
        }
        # O Blender usa ordem anti-horaria vista de fora; o Godot espera horaria.
        idx = piece["indices"]
        idx[1::3], idx[2::3] = idx[2::3], idx[1::3]
        pieces.append(piece)
    # Acabamento por cor: cinza quase neutro e metal; o resto e pintura ou fibra.
    # Oliva e caqui tem saturacao baixa, mas o verde os denuncia.
    for p in pieces:
        metal = max(p["color"]) - min(p["color"]) <= 12
        p["metal"] = round(0.7 if metal else 0.15, 2)
        p["rough"] = round(0.42 if metal else 0.62, 2)
        p["kind"] = "liso"
        p["scale"] = 1.0
        p["glow"] = 0
        p["emission"] = p["color"]
        for t in tweaks.get("paint", []):
            if sum((a - b) ** 2 for a, b in zip(p["color"], t["color"])) <= t.get("tol", 900):
                p.update({k: v for k, v in t.items() if k not in ("color", "tol")})
    data = {"name": tweaks.get("name", "objeto"), "height": round(float(hi.z - lo.z) * factor, 4), "size": round(float(extent) * factor, 4), "tris": int(len(me.loop_triangles)), "pieces": pieces}
    with open(out, "w") as f:
        json.dump(data, f, separators=(",", ":"))
    print("pecas", len(pieces), "tris", len(me.loop_triangles), "altura", data["height"])


if __name__ == "__main__":
    main()
