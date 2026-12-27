"""Projecao da C3D para preparar e verificar as vistas fixas no computador."""
import json
import numpy as np

W, H = 704, 528
SIGN_Z = 2.12


class Camera:
    def __init__(self, folder, index):
        v = json.loads((folder / ("%d.json" % index)).read_text())
        self.eye = np.array(v["eye"])
        self.axes = np.array([v["right"], v["up"], v["fwd"]])
        self.focal = W * v["focal"]
        self.depth = np.load(folder / ("%d.npy" % index))

    def project(self, xyz):
        u, v, z = np.moveaxis((xyz - self.eye) @ self.axes.T, -1, 0)
        scale = self.focal / np.maximum(.01, z)
        x, y = W/2 + u*scale, H/2 - v*scale
        surface = self.depth[y.astype(int).clip(0, H-1), x.astype(int).clip(0, W-1)]
        margin = np.minimum.reduce([x, W-x, y, H-y])
        return np.where(z > .4, margin, -1), surface - z, scale

    def signs(self, doors):
        # So indicar passagens realmente visiveis. Manter ~26 px mesmo de longe.
        signs = []
        for i, door in enumerate(doors):
            xyz = np.array([(*door["at"], z) for z in (1.1, SIGN_Z)])
            margin, clear, scale = self.project(xyz)
            if margin.min() >= 20 and clear.min() >= -.04:
                signs.append([i, round(float(np.clip(65/scale[1], .55, 1.45)), 3)])
        return signs
