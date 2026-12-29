"""Ferramentas da S31. O editor e o Linux nao dependem do SDK."""
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
C3D = ROOT / "C3D"
SDK = Path(os.environ.get("CELEROS_DIR", ROOT.parent / "CelerOS")).expanduser().resolve()
BUILDER = SDK / "tools/native/build_core.py"


def check():
    if not BUILDER.is_file():
        raise SystemExit("Defina CELEROS_DIR para o repositorio CelerOS com tools/native/build_core.py.")


def build(*args):
    check()
    cmd = [sys.executable, BUILDER]
    options = subprocess.check_output([*cmd, "--help"], text=True)
    cmd.extend(["--target", "esp32s31", "--io", "--video", "--include", C3D])
    if "--swap" in options:
        cmd.append("--swap")
    subprocess.run([*cmd, *args], check=True)


if __name__ == "__main__":
    check()
    print(SDK)
