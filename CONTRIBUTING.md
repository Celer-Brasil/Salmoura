# Contributing to Salmoura

[Português](#português) · [Build guide](docs/BUILD.md) · [Issue tracker](https://github.com/Celer-Brasil/Salmoura/issues)

## Choose a starting point

| Change | Edit | Try it |
|---|---|---|
| Room layout and navigation | [Rooms](godot/salas/) and [scenery](godot/cenarios/) | F6 in [Galpão](godot/salas/galpao.tscn) |
| Puzzles and interactions | [Puzzle data](godot/jogo/desafios/) and [scene controls](godot/interface/desafios/) | F6 in [Canal](godot/interface/desafios/canal.tscn) |
| Balance and progression | [Progression](godot/jogo/progressao.tres) and [tower](godot/jogo/torre.tres) | [Campaign walkthrough](godot/testes/caminhada.gd) |
| Rescue mechanics | [Linha de Vida](godot/linha/) | F6 in [Linha](godot/linha/linha.tscn) |
| Godot tooling | [Room browser](godot/addons/salmoura/) | [Editor test](tools/testar_editor.py) |

Use Godot's Inspector to edit scenes and resources. Keep asset UIDs and existing save identifiers stable. When changing a baked scene, regenerate the color, depth and metadata together. Check the [authoring guide](godot/GUIA.md) for the relevant workflow.

## Before opening a pull request

1. Run `bash tools/verificar.sh` with Bash, Godot 4.8, Python 3 and Node.js on your path. The tests use a disposable profile. They check the backgrounds, open the editor plugin and walk Dalva through the campaign.
2. If the S31 adapter changed, [build the package](docs/BUILD.md#guition-s31) and run `godot/testes/rodar.sh` with the SDK, GCC and G++ available. Separate host results from tests on the board.
3. Describe what changed and how to reproduce it. For visual changes, include a screenshot and the scene name. Keep generated builds, local saves and editor caches out of Git.

### Engine changes

The addon is a symbolic link into [C3D](https://github.com/Celer-Brasil/C3D). Publish engine changes in that repository first. Test Salmoura against the published revision, then stage the updated pointer with `git add C3D`. After switching game branches, run `git submodule update --init --recursive` with a clean submodule.

## Português

Use o [guia de edição](godot/GUIA.md) para localizar a sala, câmera, ficha ou desafio. Edite cenas e recursos no Inspector do Godot. Preserve os UIDs, os nomes de marcadores usados em partidas salvas e o identificador do pacote. Ao refazer um fundo, mantenha cor, profundidade e metadados juntos.

1. Execute `bash tools/verificar.sh` com Bash, Godot 4.8, Python 3 e Node.js. O teste usa um perfil temporário, abre o navegador de salas e percorre a campanha até o resgate.
2. Se alterou o adaptador da S31, [compile o pacote](godot/GUIA.md#compilar-a-partir-dos-repositórios) e execute `godot/testes/rodar.sh` com SDK, GCC e G++. Diferencie testes no computador de medições na placa.
3. Na proposta de alteração, indique a cena, os passos para reproduzir e o resultado observado. Inclua uma captura para mudanças visuais. Deixe builds, partidas e caches fora do Git.

O addon aponta para o submódulo [C3D](https://github.com/Celer-Brasil/C3D). Publique primeiro a revisão do motor, teste o Salmoura e registre o novo ponteiro com `git add C3D`. Ao trocar de branch, confira se o submódulo está limpo e execute `git submodule update --init --recursive`.
