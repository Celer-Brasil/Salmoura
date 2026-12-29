"""Acabamento de Salmoura no Cycles. Nenhum desses passes roda durante o jogo."""
import json
from pathlib import Path
import sys

import bpy


def maresia(material, kind):
    """Umidade em coordenadas da sala. Pecas vizinhas compartilham a linha de sal."""
    if kind in ("liso", "agua"):
        return
    tree = material.node_tree
    bsdf = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")

    def node(name, **values):
        n = tree.nodes.new("ShaderNode" + name)
        for key, value in values.items():
            if isinstance(value, bpy.types.NodeSocket):
                tree.links.new(value, n.inputs[key])
            else:
                n.inputs[key].default_value = value
        return n

    def math(op, a, b, clamp=False):
        n = node("Math")
        n.operation, n.use_clamp = op, clamp
        for socket, value in zip(n.inputs, (a, b)):
            if isinstance(value, bpy.types.NodeSocket):
                tree.links.new(value, socket)
            else:
                socket.default_value = value
        return n.outputs[0]

    pos = node("NewGeometry").outputs["Position"]
    height = node("SeparateXYZ", Vector=pos).outputs["Z"]
    noise = node("TexNoise", Vector=pos, Scale=1.7, Detail=6.0, Roughness=.63).outputs["Fac"]
    # Mare baixa: borda irregular com uma faixa esbranquicada logo acima.
    line = math("SUBTRACT", height, math("MULTIPLY", noise, .78))
    wet = math("SUBTRACT", .5, math("MULTIPLY", line, 7), True)
    salt = math("SUBTRACT", 1, math("MULTIPLY", math("ABSOLUTE", line, 0), 19), True)
    base = bsdf.inputs["Base Color"]
    color = base.links[0].from_socket
    for factor, tint, op in [(wet, (.43,.53,.55,1), "MULTIPLY"),
                              (salt, (.065,.084,.077,1), "ADD")]:
        mix = node("MixRGB", Fac=factor, Color1=color, Color2=tint)
        mix.blend_type = op
        color = mix.outputs[0]
    tree.links.new(color, base)
    # O verniz acompanha as pocas sem apagar o relevo das juntas.
    puddle = math("MULTIPLY", math("SUBTRACT", .56, noise), 9, True)
    coat = math("MULTIPLY", wet, puddle)
    tree.links.new(coat, bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = .115
    if kind in ("molhado", "azulejo"):
        rough = bsdf.inputs["Roughness"]
        gloss = rough.links[0].from_socket if rough.links else rough.default_value
        tree.links.new(math("MAXIMUM", .055, math("SUBTRACT", gloss, math("MULTIPLY", coat, .34))), rough)


def halos(scene):
    """Difusao optica apenas nas altas luzes, antes da conversao sRGB."""
    if bpy.app.version >= (5, 0, 0):
        tree = bpy.data.node_groups.new("Maresia", "CompositorNodeTree")
        tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
        scene.compositing_node_group = tree
        output = tree.nodes.new("NodeGroupOutput")
    else:
        scene.use_nodes = True
        tree = scene.node_tree
        tree.nodes.clear()
        output = tree.nodes.new("CompositorNodeComposite")
    render = tree.nodes.new("CompositorNodeRLayers")
    glare = tree.nodes.new("CompositorNodeGlare")
    if "Type" in glare.inputs:
        glare.inputs["Type"].default_value = "Fog Glow"
        glare.inputs["Quality"].default_value = "High"
    else:
        glare.glare_type, glare.quality = "FOG_GLOW", "HIGH"
    if "Strength" in glare.inputs:
        for key, value in dict(Threshold=.56, Strength=.55, Size=.62, Saturation=1.2).items():
            glare.inputs[key].default_value = value
    else:
        glare.threshold, glare.mix, glare.size = .68, -.64, 7
    tree.links.new(render.outputs["Image"], glare.inputs["Image"])
    tree.links.new(glare.outputs["Image"], output.inputs[0])


def main():
    sdk, package, out, name, samples, *variants = sys.argv[sys.argv.index("--")+1:]
    sys.path.insert(0, sdk)
    from platforms.godot import fixed_bake
    data = json.loads(Path(package).read_text())["rooms"][name]
    bpy.ops.preferences.addon_enable(module="cycles")
    for variant in ["", *variants]:
        kit = fixed_bake.scene(data, variant)
        for key, material in kit.materials.items():
            maresia(material, key[1])
        halos(bpy.context.scene)
        folder = Path(out) / (variant or name)
        folder.mkdir(parents=True, exist_ok=True)
        fixed_bake.bake.shoot(kit, folder, int(samples), resolution=(704,528))
        (folder / "room.json").write_text(json.dumps({"views":kit.views}))


if __name__ == "__main__":
    main()
