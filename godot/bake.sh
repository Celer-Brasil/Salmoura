#!/usr/bin/env bash
# Renderiza as cameras. Uso: bake.sh [amostras] (padrao 160).
set -eu
cd "$(dirname "$0")/../.."
C3D_DIR=$(python3 projects/Salmoura/motor.py)
export C3D_DIR
out="$PWD/build-salmoura/assado-704"
mkdir -p "$out"
one() {
    "${BLENDER:-blender}" -b --factory-startup -P "$C3D_DIR"/bake.py -- "$PWD/projects/Salmoura/rooms.py" "$1" "$out" "$3" "$2" > "$out/$1-$2.log" 2>&1
    grep -q "Traceback" "$out/$1-$2.log" && { cat "$out/$1-$2.log"; exit 1; } || true
}
export -f one; export out
# Seis processos por vez cabem em 6 GB de video.
{
    if [[ "${2:-}" == corredor ]]; then
        printf '%s\n' corredor\ {0,1,2}
    elif [[ "${2:-}" == alagada ]]; then
        printf '%s\n' alagada\ {0,1}
    elif [[ "${2:-}" != torre ]]; then
        printf '%s\n' galpao\ {0,1,2} corredor\ {0,1,2} alojamento\ {0,1} maquinas\ {0,1,2}
    fi
    if [[ "${2:-}" != alagada && "${2:-}" != corredor ]]; then
      for sala in atrio arquivo cartas oficina bombas alagada radio vigia lanterna; do
        printf '%s\n' "$sala "{0,1}
      done
    fi
} |
    xargs -P 6 -L 1 bash -c 'one "$0" "$1" '"${1:-160}"
