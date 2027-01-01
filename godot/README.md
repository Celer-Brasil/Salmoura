# Salmoura

Abra [project.godot](project.godot) no **Godot 4.8** e use **F5** para jogar.
Para ensaiar sem alterar a campanha, abra [o galpão](salas/galpao.tscn)
ou [o receptor](interface/desafios/canal.tscn) e pressione **F6**.
Em **Projeto → Ferramentas → Salmoura - Navegador de salas**, procure uma
sala ou câmera, veja o fundo e use **Ensaiar no computador**.
No clone Git, inicialize o submódulo C3D antes de abrir o editor.
O ZIP portátil já contém o addon e os fundos.

Na versão 0.35.0, [O último toque](GUIA.md#o-último-toque) abre três salas depois do Sonar. Ensaie [Sinos](salas/sinos.tscn) ou [Cripta](salas/cripta.tscn) com **F6** para treinar o eco da Outra.

Na versão 0.34.0, espere o elmo da Outra brilhar em branco e use **C**
dentro da marca vermelha para uma **esquiva perfeita**. O verde confirma
o acerto. Termine a sequência sem erros para ganhar um cartucho extra.
Os pontos dourados marcam pistas e objetos úteis.

Na versão 0.33.0, [A Outra](GUIA.md#a-outra) segue os passos de Dalva.
Abra [Cartas](salas/cartas.tscn) com **F6** e ande alguns passos. Fuja
do círculo vermelho e pare quando ela levantar a mão para escutar.
O caderno mostra onde procurar as outras aparições.

Na versão 0.32.0, Dalva usa [dez clipes adaptados da UAL2](GUIA.md#movimentos-de-dalva)
na caminhada, na corrida, na esquiva e ao mirar ou disparar o sinalizador.
O pacote original só é necessário para refazer a conversão.
Use [C3D - Esqueleto e animações](GUIA.md#converter-animações-no-editor)
em **Projeto → Ferramentas** para comparar os modelos e editar o mapa de ossos.

Na versão 0.31.1, mire com **Q** e use **E** para disparar. A barra sob os
cartuchos fica verde quando o sinalizador está pronto. Um ponto branco
na ponta confirma o próximo tiro se você apertar um pouco antes. Desative
a mira para cancelar. Sem cartuchos, Dalva pode continuar andando.
No ensaio de um desafio resolvido, use **E**, **Enter**, **Espaço** ou
**R** para repetir.

Na versão 0.31.0, procure a escotilha no piso da Oficina para entrar no
[Correio das Ilhas](GUIA.md#correio-das-ilhas). Para testar o novo percurso
sem gravar, abra [Doca](salas/doca.tscn) e pressione **F6**. São duas
rotas até o Telégrafo e doze desafios.

A versão 0.30.0 inclui [Três batidas](GUIA.md#três-batidas), um desvio
opcional pela Salina e pelo Sonar. Leia a carta de navegação e procure
a escotilha no chão junto às janelas. Para começar direto no desvio,
abra [Salina](salas/salina.tscn) e pressione **F6**.

A campanha inclui a [Ressaca](GUIA.md#ressaca). Investigue os corpos do
último turno, sobreviva à volta do farol e feche os registros para liberar
a comporta. O lançamento do cabo acontece no bote do Galpão.

A [iluminação da campanha](GUIA.md#luz-e-maresia) inclui luz de área,
poças e marcas da maré nos 20 ambientes. Os fundos prontos acompanham
o projeto. Só é preciso usar o Blender para refazê-los.

Dalva anota as combinações conforme encontra as pistas.
Leia o documento e a anotação aparece acima dos discos. Você pode reler
o texto no mesmo local, inclusive ao continuar uma campanha anterior.
No Átrio, o cofre de socorro é opcional. Siga pela porta oeste para o
Arquivo, abra o cofre de lá e use a chave de cobre na Sala de Cartas.

Ande com a mira erguida para passar perto de criaturas adormecidas.
Correr pode acordá-las do outro lado de um obstáculo. Ouça o pulso e
preste atenção aos avisos na tela antes de disparar.

As criaturas usam a [malha de navegação](GUIA.md#navegação-das-criaturas)
das 23 salas para contornar obstáculos durante a perseguição.
O Crosta ronda o Arquivo e a Arraia vigia a Oficina.
[Edite os trajetos em 3D](GUIA.md#desenhar-uma-ronda) e use F6 para testar a aproximação.

Os três personagens usam [máquinas de estados](GUIA.md#ensaiar-e-editar-animações).
O clarão do sinalizador desloca as sombras e cada disparo ejeta um
[estojo com rebote](GUIA.md#sombras-e-estojos). Abra o Corredor para ensaiar.

## Onde editar

| Conteúdo | Local |
| --- | --- |
| Salas, portas, câmeras, colisões e interações | [salas](salas/) |
| [Cenários e peças visuais](GUIA.md#criar-peças-de-cenário) | [cenarios](cenarios/) e [objetos](objetos/) |
| Personagens e animações | [atores](atores/) |
| Campanha, desafios, leituras e postais | [torre.tres](jogo/torre.tres) e [jogo](jogo/) |
| Menus, mapa e controles | [interface](interface/) |
| Sons, luzes e partículas | [efeitos](efeitos/) |
| Ensaio de sinais da Vigília | [vigilia](vigilia/) |
| [Linha de Vida](GUIA.md#linha-de-vida), reboque final e física 2D | [linha](linha/) |

## Exportar

Use **Projeto → Exportar → Exportar Projeto** com o preset do destino.

- [Linux x86-64](GUIA.md#compilar-e-jogar-no-linux) requer os modelos de exportação do Godot 4.8.
- [Guition S31 pelo ZIP portátil](GUIA.md#compilar-para-a-guition-s31-a-partir-do-zip) gera o pacote completo para microSD. O identificador `local.c3d.salmouragodot` mantém o acesso às partidas dessa edição.
- [Guition S31 pelos fontes](GUIA.md#compilar-a-partir-dos-repositórios) usa o SDK do CelerOS e a C3D. Os adaptadores de exportação ficam em [ferramentas](ferramentas/). Os arquivos gerados ficam fora do projeto, em `../build/`.

Para [executar na S31 pelo editor](GUIA.md#executar-na-s31-pelo-editor),
use **Guition S31 · USB ou Wi-Fi** na barra de execução. **Conferir instalação**
compara o jogo com o microSD sem reiniciar a placa ou o aplicativo.
Para testar uma sala, uma prancha, a Vigília ou um trecho de Linha de Vida, use
[Guition S31 · Ensaiar cena atual](GUIA.md#ensaiar-a-cena-atual-na-s31).
O pacote SalmouraEnsaio mantém a partida de teste em memória.

Consulte o [guia de edição e testes](GUIA.md) para ajustar a campanha,
refazer os fundos com Blender e verificar a paridade entre os destinos.

## Verificação local

```sh
python3 testes/projeto.py
godot --headless --import
godot --headless --fixed-fps 60 -s testes/caminhada.gd --quit-after 24000
```
