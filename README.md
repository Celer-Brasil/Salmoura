# Salmoura

Jogo de exploração em terceira pessoa feito no Godot 4.8. Leve Dalva do
Galpão ao farol, investigue a tripulação e abra caminho para o resgate.

## Abrir o projeto

Clone com `--recurse-submodules`. Se já tem o clone, execute na raiz

```sh
git submodule update --init --recursive
godot --editor --path godot
```

Abra [godot/project.godot](godot/project.godot). **F5** inicia a campanha.
Em **Projeto → Ferramentas → Salmoura - Navegador de salas**, procure
`bote`, selecione o Galpão e clique em **Ensaiar no computador**. Esse
ensaio usa a cena como no **F6** e preserva o progresso da campanha.

As [12 salas](godot/salas/), os [desafios](godot/interface/desafios/) e
os fundos estão no jogo. O [guia](godot/GUIA.md) explica como editar
colisões, navegação e câmeras. Os saves continuam na pasta de usuário
`Celer/SalmouraGodot` e o pacote S31 mantém `local.c3d.salmouragodot`.

## Motor e exportação

O [submódulo C3D](C3D/) fornece o motor nativo, o compilador e o addon.
`godot/addons/c3d_fixed` é um link simbólico para a mesma revisão que gera o
pacote da placa. Use um sistema de arquivos com suporte a links simbólicos.
Para distribuir o projeto sem Git, use o [ZIP portátil](godot/GUIA.md#compilar-a-partir-dos-repositórios).

Para atualizar a C3D, escolha uma revisão já disponível no repositório
do motor, faça checkout dentro de `C3D/`, valide o projeto e registre o
novo ponteiro com `git add C3D`. Ao trocar a revisão do jogo, sincronize
com `git submodule update --init --recursive`.

- **Linux** usa apenas o Godot e os modelos de exportação 4.8. Execute
  `mkdir -p build` e `godot --headless --path godot --export-release Linux "$PWD/build/Salmoura.x86_64"`.
- **Guition S31** usa o [SDK CelerOS](https://github.com/Celer-Brasil/CelerOS)
  ao lado deste clone ou em `CELEROS_DIR`. Siga o
  [guia de compilação](godot/GUIA.md#compilar-a-partir-dos-repositórios).
  O pacote em `build/SalmouraGodot` exige microSD. A compilação local não instala nada na placa.

## Testes sem hardware

Execute `bash tools/verificar.sh` com Python 3, Node.js e Godot 4.8.
A verificação confere os recursos, abre o plugin em uma cópia temporária
e simula a campanha até o resgate. Para validar também o adaptador S31,
gere o pacote e execute `godot/testes/rodar.sh` com o SDK configurado.

O histórico inicial foi extraído de `projects/Salmoura` no CelerOS-OpenApps.
A versão de referência da migração para Godot é 0.27.0.
Consulte a [licença](LICENSE).
