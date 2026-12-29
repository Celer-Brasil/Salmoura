#!/usr/bin/env bash
# Valida o editor e a campanha em um perfil descartavel.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -f C3D/platforms/godot/fixed.py || ! -f godot/addons/c3d_fixed/plugin.cfg ]]; then
    echo 'Inicialize a C3D com git submodule update --init --recursive e confira o link do addon.' >&2
    exit 1
fi
perfil="$(mktemp -d)"
trap 'rm -rf -- "$perfil"' EXIT
export XDG_CONFIG_HOME="$perfil/config" XDG_DATA_HOME="$perfil/data" XDG_CACHE_HOME="$perfil/cache"
python3 godot/testes/projeto.py
for file in godot/ferramentas/celeros/*.js; do node --check "$file"; done
godot --headless --path godot --import >"$perfil/import.log" 2>&1 || { cat "$perfil/import.log"; exit 1; }
if grep -E 'ERROR:|WARNING:' "$perfil/import.log"; then exit 1; fi
python3 tools/testar_editor.py
godot/testes/rodar.sh --editor
