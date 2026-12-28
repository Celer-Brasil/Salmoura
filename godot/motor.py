"""Seleciona a mesma arvore C3D para o bake, o pacote, o blob e o replay."""
import os
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
import sdk


def supported(folder):
    return sdk.features(folder) >= 2 and all((folder / f).is_file() for f in
                                             ("orbit.js", "core/water.h", "core/texture.inc"))


# O SDK pode estar com o submodulo anterior ao suporte a reflexos.
if not supported(sdk.C3D) and "C3D_DIR" not in os.environ:
    sibling = sdk.SDK.parent / "C3D"
    if supported(sibling):
        sdk.C3D = sibling
if not supported(sdk.C3D):
    sys.exit("Salmoura requer C3D com selecao de grupos em g.only, reflexos e mipmaps. Confira C3D_DIR.")

if __name__ == "__main__":
    print(sdk.C3D)
