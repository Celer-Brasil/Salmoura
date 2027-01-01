#!/usr/bin/env bash
# Usa o pacote separado. Nao instala no aparelho nem toca na campanha original.
set -euo pipefail
cd "$(dirname "$0")/.."
w="$(realpath -m ../build)"
app="$w/Salmoura"
mkdir -p "$w/fotos"
for test in cenarios acessos mecanismos partidas sessao interacoes controles movimento atrio animacoes outra patrulha navegacao efeitos audio sons iluminacao mostrador vigilia linha painel caderno pranchas telas percurso caminhada; do
    limite=500
    if [[ "$test" == navegacao ]]; then limite=1000; fi
    if [[ "$test" == percurso ]]; then limite=3500; fi
    if [[ "$test" == caminhada ]]; then limite=24000; fi
    log="$w/$test.log"
    opcoes=()
    if [[ "$test" == linha || "$test" == pranchas || "$test" == telas || "$test" == vigilia || "$test" == mostrador || "$test" == iluminacao ]]; then opcoes=(-- "$w/$test.jsonl"); fi
    if [[ "$test" == sons ]]; then opcoes=(-- "$w/sons.jsonl" "$w/sons.bin"); fi
    if ! godot --headless --fixed-fps 60 --path . -s "testes/$test.gd" --quit-after "$limite" "${opcoes[@]}" > "$log" 2>&1 ||
        grep -Eq 'ERROR:|WARNING:' "$log" || ! grep -q '^OK:' "$log"; then
        cat "$log"
        exit 1
    fi
    grep '^OK:' "$log"
done
if [[ "${1:-}" == --editor ]]; then exit 0; fi
engine="$("${C3D_PYTHON:-python3}" -c 'from ferramentas.compilar import C3D; print(C3D)')"
godot --headless --path . -s testes/paridade.gd -- "$w/acoes.jsonl" > "$w/paridade.log" 2>&1
if grep -Eq 'ERROR:|WARNING:' "$w/paridade.log"; then cat "$w/paridade.log"; exit 1; fi
node testes/paridade.js "$app" "$w/acoes.jsonl"
godot --headless --path . -s testes/acoes.gd --quit-after 5 -- "$w/combate.jsonl" > "$w/combate.log" 2>&1
if grep -Eq 'ERROR:|WARNING:' "$w/combate.log"; then cat "$w/combate.log"; exit 1; fi
node testes/acoes.js "$app" "$w/combate.jsonl"
godot --headless --path . -s testes/progressao.gd --quit-after 5 -- "$w/progressao.jsonl" > "$w/progressao.log" 2>&1
if grep -Eq 'ERROR:|WARNING:' "$w/progressao.log"; then cat "$w/progressao.log"; exit 1; fi
node testes/progressao.js "$app" "$w/progressao.jsonl"
node testes/persistencia.js "$app"
# Compila a fonte com os mesmos patches e configuracao do interpretador do firmware.
sdk="$(python3 ../tools/sdk.py)"
duk="$sdk/components/duktape"
mkdir -p "$w/duk"
touch "$w/duk/sdkconfig.h"
if [[ ! -f "$w/duk/duktape.o" || "$duk/duktape.c" -nt "$w/duk/duktape.o" ||
      "$duk/duktape.h" -nt "$w/duk/duktape.o" || "$duk/duk_config.h" -nt "$w/duk/duktape.o" ||
      "$duk/celeros_patch.py" -nt "$w/duk/duktape.o" ]]; then
    python3 "$duk/celeros_patch.py" "$duk/duktape.c" "$w/duk/duktape.c"
    gcc -c -O1 -w -I"$w/duk" -I"$duk" "$w/duk/duktape.c" -o "$w/duk/duktape.o"
fi
node "$sdk/tools/sdk/lib/jsstrip.js" "$app/torre.js" --min --top >"$w/torre.min.js"
g++ -std=c++17 -Wall -Wextra -O2 -I"$duk" -I"$w/duk" testes/paridade.cpp "$w/duk/duktape.o" -o "$w/prova-duk"
"$w/prova-duk" "$w/torre.min.js" "$w/acoes.jsonl"
"$w/prova-duk" "$w/torre.min.js" "$w/progressao.jsonl" testes/acoes.js
node "$sdk/tools/sdk/lib/jsstrip.js" "$app/movimento.js" --min --top >"$w/movimento.min.js"
"$w/prova-duk" "$w/movimento.min.js" "$w/combate.jsonl" testes/acoes.js
node testes/sons.js "$app" "$w/sons.jsonl" "$w/sons.js"
g++ -O2 -Wall -Wextra -std=c++17 -I"$sdk/main/Hardware" testes/host/test_sons.cpp -o "$w/test_sons"
"$w/test_sons" "$w/sons.bin"
node "$sdk/tools/sdk/lib/jsstrip.js" "$w/sons.js" --min --top > "$w/sons.min.js"
"$w/prova-duk" "$w/sons.min.js" "$w/sons.jsonl" testes/sons.js
node testes/linha.js "$app" "$w/linha.jsonl"
node "$sdk/tools/sdk/lib/jsstrip.js" "$app/linha.js" --min --top > "$w/linha.min.js"
"$w/prova-duk" "$w/linha.min.js" "$w/linha.jsonl" testes/linha.js
node testes/vigilia.js "$app" "$w/vigilia.jsonl"
node "$sdk/tools/sdk/lib/jsstrip.js" "$app/vigilia.js" --min --top > "$w/vigilia.min.js"
"$w/prova-duk" "$w/vigilia.min.js" "$w/vigilia.jsonl" testes/vigilia.js
g++ -I"$engine" -std=c++17 -O2 -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=all testes/host/test_panorama.cpp -o "$w/test_panorama"
"$w/test_panorama" "$app/panorama.bin" "$w/panorama.ppm"
node testes/mostrador.js "$app" "$w/mostrador.jsonl"
node "$sdk/tools/sdk/lib/jsstrip.js" "$app/navega.js" --min --top > "$w/navega.min.js"
"$w/prova-duk" "$w/navega.min.js" "$w/mostrador.jsonl" testes/mostrador.js
node testes/iluminacao.js "$app" "$w/iluminacao.jsonl"
node "$sdk/tools/sdk/lib/jsstrip.js" "$app/mare.js" --min --top >"$w/mare.min.js"
"$w/prova-duk" "$w/mare.min.js" "$w/iluminacao.jsonl" testes/iluminacao.js
node testes/pranchas.js "$app" "$w/pranchas.jsonl"
# Emular os dois escopos de require() e as chamadas ao canvas no Duktape.
{
    echo 'var t={exports:{}},b={exports:{}}; (function(module){'
    cat "$w/torre.min.js"
    echo '})(t); (function(module,require){'
    node "$sdk/tools/sdk/lib/jsstrip.js" "$app/mesa.js" --min --top
    echo '})(b,function(id){return t.exports;}); module.exports={mesa:b.exports,torre:t.exports};'
} >"$w/pranchas.min.js"
"$w/prova-duk" "$w/pranchas.min.js" "$w/pranchas.jsonl" testes/pranchas.js
node testes/telas.js "$app" "$w/telas.jsonl"
{
    echo 'var a={},b={}; (function(module){'
    node "$sdk/tools/sdk/lib/jsstrip.js" "$app/telas.js" --min --top
    echo '})(a); (function(module){'
    node "$sdk/tools/sdk/lib/jsstrip.js" "$app/orbit.js" --min --top
    echo '})(b); module.exports={ui:a.exports,orbit:b.exports};'
} >"$w/telas.min.js"
"$w/prova-duk" "$w/telas.min.js" "$w/telas.jsonl" testes/telas.js
for test in torre movement navega; do node "testes/host/test_$test.js" "$app"; done
g++ -I"$engine" -std=c++17 -O2 -Wall -Wextra testes/host/test_navegacao.cpp -o "$w/test_navegacao"
node testes/host/test_navegacao.js "$app" "$engine" "$w/test_navegacao"
g++ -I"$engine" -std=c++17 -O2 -Wall -Wextra testes/host/test_mira.cpp -o "$w/test_mira"
node - "$app" <<'JS' | "$w/test_mira" "$app/models.bin"
const dalva = require(process.argv[2] + "/models.js").meshes.dalva;
console.log(dalva.id, dalva.bones.maoD, dalva.bones.maoE, dalva.bones.bracoE);
for (const name of ["mira","atira","avanca","cobertura","ladoE","ladoD"]) {
    console.log(name, dalva.clips[name].id, dalva.clips[name].ms);
}
JS
godot --headless --path . -s testes/host/passada.gd --quit-after 5 -- "$w/passada.txt" > "$w/passada.log" 2>&1
if grep -Eq 'ERROR:|WARNING:' "$w/passada.log"; then cat "$w/passada.log"; exit 1; fi
g++ -I"$engine" -std=c++17 -O2 -Wall -Wextra testes/host/test_passada.cpp -o "$w/test_passada"
node - "$app" <<'JS' | "$w/test_passada" "$app/models.bin" "$w/passada.txt"
const dalva = require(process.argv[2] + "/models.js").meshes.dalva;
console.log(dalva.id);
for (const name of ["anda","corre","esquiva","avanca","ladoD","ladoE","cobertura","recua","mira","atira"])
    console.log(name, dalva.clips[name].id);
JS
g++ -I"$engine" -std=c++17 -O2 -g -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=all testes/host/replay.cpp -o "$w/replay"
g++ -O2 -Wall -Wextra -std=c++17 -I"$engine" -I"$duk" -I"$w/duk" testes/host/ensaio_duk.cpp "$w/duk/duktape.o" -o "$w/ensaio_duk"
arena="$("$w/replay")"
"${C3D_PYTHON:-python3}" testes/host/ensaio.py "$arena"
for mode in partida treino visita cracha jato coleta ronda anotacao; do
    node testes/host/campanha.js "$app" "$w/$mode.log" "$arena" "$mode"
done
"$w/replay" "$app" "$w/partida.log" "$w/fotos"
