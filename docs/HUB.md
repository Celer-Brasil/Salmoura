# Salmoura na Guition S31

![Menu do Salmoura com o farol e os controles de campanha](images/abertura.png)

## Instalação pela Loja

1. Use uma Guition S31 com CelerOS, módulos nativos CLRN habilitados e um microSD gravável. Reserve 16 MiB livres para o jogo e seus dados.
2. Com o Wi-Fi conectado, procure **Salmoura** na Loja após a publicação desta versão. Instale e abra o jogo. Ele usa entrada para os controles, arquivos para a campanha e os cenários, e rede para baixar a ilha.
3. Na primeira abertura, aguarde a transferência dos cenários e modelos (12,6 MiB na versão 0.31.0). Se a conexão cair, reconecte e abra de novo. O jogo aproveita os arquivos completos já verificados.
4. Quando o menu aparecer, você pode desligar o Wi-Fi. Escolha **Novo jogo** para começar com Dalva ou **Continuar** para retomar a partida. **Visitar torre** e **Treino** preservam o progresso.

O identificador continua sendo `local.c3d.salmouragodot`. A campanha fica na área de dados do app. As salas, os modelos e o panorama ficam em `/sd/Salmoura/`. Se um arquivo estiver danificado, o jogo pede conexão para repor só o que falta. Se o erro de gravação persistir, verifique o cartão.

Para instalar sem rede na placa, use o ZIP **Salmoura-S31** dos [lançamentos](https://github.com/Celer-Brasil/Salmoura/releases). Extraia a pasta inteira e siga o [guia da S31](../godot/GUIA.md#compilar-a-partir-dos-repositórios). Essa edição inclui os cenários e dispensa a permissão de rede.

## Como reproduzir a edição da Loja

Compile [a pasta completa](BUILD.md#guition-s31) sem a opção de ZIP. Rode os testes para gerar também o executável de replay. Use uma cópia de trabalho separada para o ramo de distribuição.

```sh
bash godot/testes/rodar.sh
git worktree add ../Salmoura-dist distribuicao-s31
python3 tools/hub.py ../Salmoura-dist
git -C ../Salmoura-dist status --short
```

Se os dados mudarem, revise e publique o commit de `dados/` no ramo `distribuicao-s31` antes de gerar o pacote. Confira se os arquivos estão disponíveis pelo HTTPS público do GitHub. O gerador compara os 23 binários com o commit informado e recusa módulos CLRN na pasta de dados.

```sh
dist="$(realpath ../Salmoura-dist)"
rev="$(git -C "$dist" log -1 --format=%H -- dados)"
python3 tools/hub.py "$dist" --dados "$rev"
node godot/testes/host/campanha.js "$dist/Salmoura" build/hub.log "$(build/replay)" hub "$dist/dados"
python3 "$CELEROS_DIR/tools/celerhub.py" publish --dry --sem-strip "$dist/Salmoura"
```

A Loja recebe os scripts, o ícone e os dois módulos nativos. O instalador transfere apenas dados de um commit fixo, verifica tamanho e MD5 antes de substituir cada arquivo e mantém o progresso separado. Revise e faça o commit de `Salmoura/` no ramo de distribuição antes de publicar no Hub. Confira o pacote servido pelo catálogo público após cada versão.
