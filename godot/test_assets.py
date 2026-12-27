"""Valida os GLBs reais, o formato textual e os limites do importador."""
import base64
import json
import pathlib
import struct
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True
import models
import gltf


class Assets(unittest.TestCase):
    def test_personagens(self):
        meshes = models.everything()
        for name, limit, joints in (('dalva', 480, 16), ('crosta', 320, 16), ('arraia', 150, 10)):
            m = meshes[name]
            self.assertEqual(len(m.bones), joints)
            self.assertLessEqual(len(m.faces), limit)
            self.assertGreaterEqual(len(m.clips), 5)
            self.assertTrue(all(b[0] < i for i, b in enumerate(m.bones)))
            self.assertEqual(set(range(joints)), {v[2] for v in m.verts})
            self.assertTrue(all(m.verts[a][2] == m.verts[b][2] == m.verts[c][2] for a,b,c,*_ in m.faces))
            self.assertGreater(len({f[3] for f in m.faces}), 4)
            print(name, len(m.faces), 'triangulos,', len(m.verts), 'vertices')
        self.assertAlmostEqual(meshes['dalva'].bones[0][3], .93, places=5)
        self.assertIn('maoD', meshes['dalva'].names)
        self.assertTrue(any(f[4] & gltf.GLOW for f in meshes['arraia'].faces))

    def test_gltf(self):
        raw = struct.pack('<3fI3fI3fI', 0,0,0,0, 1,0,0,0, 0,1,0,0)
        doc = dict(asset={'version':'2.0'}, nodes=[dict(mesh=0)],
                   meshes=[dict(primitives=[dict(attributes=dict(POSITION=0))])],
                   accessors=[dict(bufferView=0, count=3, componentType=5126, type='VEC3')],
                   bufferViews=[dict(buffer=0, byteLength=48, byteStride=16)],
                   buffers=[dict(byteLength=48, uri='tri.bin')])
        with tempfile.TemporaryDirectory() as root:
            path = pathlib.Path(root) / 'tri.gltf'
            path.with_suffix('.bin').write_bytes(raw)
            path.write_text(json.dumps(doc))
            self.assertEqual(list(gltf.load_mesh(path).verts[2][0]), [0, 0, 1])
            doc['buffers'][0]['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(raw).decode()
            path.write_text(json.dumps(doc))
            self.assertEqual(len(gltf.load_mesh(path).faces), 1)
            doc['accessors'][0]['count'] = 4
            path.write_text(json.dumps(doc))
            with self.assertRaises(ValueError):
                gltf.load_mesh(path)
            path.write_bytes((models.ART/'dalva.glb').read_bytes()[:-4])
            with self.assertRaises(ValueError):
                gltf.load_mesh(path)
            with self.assertRaises(ValueError):
                gltf.load_mesh(models.ART/'dalva.glb', 42)


if __name__ == '__main__':
    unittest.main()
