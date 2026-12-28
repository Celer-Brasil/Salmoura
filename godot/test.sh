#!/usr/bin/env bash
# Testa o pacote montado por build.py: partida completa e nucleo com sanitizers.
set -eu
cd "$(dirname "$0")/../.."
C3D_DIR=$(python3 projects/Salmoura/motor.py)
export C3D_DIR
w="$PWD/build-salmoura"; mkdir -p "$w/fotos"
python3 projects/Salmoura/test_assets.py
python3 projects/Salmoura/test_cameras.py
node projects/Salmoura/test_panel.js
node projects/Salmoura/test_torre.js "$w/Salmoura"
node projects/Salmoura/test_movement.js "$w/Salmoura"
node projects/Salmoura/test_navega.js "$w/Salmoura"
g++ -I"$C3D_DIR" -std=c++17 -O2 -g -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=all projects/Salmoura/test_farol.cpp -o "$w/farol"
"$w/farol" "$w/fotos/panorama.ppm"
g++ -I"$C3D_DIR" -std=c++17 -O2 -g -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=all projects/Salmoura/replay.cpp -o "$w/replay"
node projects/Salmoura/test.js "$w/Salmoura" "$w/partida.log" "$("$w/replay")"
node projects/Salmoura/test.js "$w/Salmoura" "$w/treino.log" "$("$w/replay")" treino
node projects/Salmoura/test.js "$w/Salmoura" "$w/visita.log" "$("$w/replay")" visita
"$w/replay" "$w/Salmoura" "$w/partida.log" "$w/fotos"
g++ -I"$C3D_DIR" -std=c++17 -O2 -g -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=all "$C3D_DIR"/test_livre.cpp -o "$w/livre"
python3 "$C3D_DIR/examples/orbit/models.py" "$w/orbit"
"$w/livre" "$w/orbit"
