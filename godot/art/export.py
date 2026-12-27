"""Exporta cada armadura da cena de rigs.py com sua pele em glTF 2.0."""
import bpy
from pathlib import Path

for rig in bpy.context.scene.objects:
    if rig.type != 'ARMATURE':
        continue
    bpy.ops.object.select_all(action='DESELECT')
    for obj in [rig, *rig.children]:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name(rig.name + '.glb')),
                              use_selection=True, export_animations=False, export_normals=False)
