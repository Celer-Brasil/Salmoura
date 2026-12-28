# Salmoura 0.7.0

Inverno de 1963. A mecânica Dalva Reis desembarca no Ilhéu Raso para descobrir
por que o farol apagou. A campanha tem três atos, 12 ambientes, 27 câmeras fixas e 17
desafios, incluindo um cofre opcional. Há seis chaves físicas e até 18
criaturas entre a chegada e o resgate.

1. **Estação de marés**. Descubra o segredo do armário, religue o gerador
   e alinhe os espelhos. A escada de caracol nas máquinas leva à torre.
2. **Torre**. O átrio liga o arquivo e a sala de cartas à oficina e às
   bombas. Explore as duas alas na ordem que preferir. Drene a passagem e
   siga pelo rádio e pela vigia até a lanterna.
3. **Resgate**. A luz revela sobreviventes no recife. As salas ganham novas
   interações, e a maré traz mais criaturas. Transmita o pedido de socorro,
   trace um canal e prepare o bote para sair pelo cais.

O [Celer 3D](https://github.com/Celer-Brasil/C3D) desenha a cena em 704 × 528 (4:3). No painel
1024 × 600 da Guition S31 ficam 160 pixels de cada lado para controles e
36 acima e abaixo para a câmera, os objetivos e os avisos de combate.

A abertura ocupa os 1024 × 600 pixels do painel. Toque na água para criar
ondas. Reacenda a luz no alto da torre para ganhar uma maquete do ilhéu.
Você pode girar a peça com um dedo e usar dois dedos para aproximá-la.
Segure o dedo no mar da maquete para gerar uma onda no ponto tocado.
Na casa de bombas, os passos de Dalva deixam dois anéis de espuma na
água até a solução dos tanques. A luz da mira
acompanha Dalva e ilumina os modelos dinâmicos. A iluminação das paredes
e dos móveis continua gravada nos cenários.

## Montar e instalar

Use o Blender com Cycles, Python com NumPy e Pillow, liblz4, Node e o
compilador da S31. Use o C3D com `g.only([modelo, agua])`, reflexos,
mipmaps e `ordered.h`. O build confere esses recursos no checkout local.
Se o SDK ainda usar a versão anterior, o jogo procura o checkout `C3D` ao lado
do CelerOS. Para indicar outra pasta, use `export C3D_DIR=/caminho/para/C3D`.
Na raiz do CelerOS-OpenApps, execute os comandos abaixo.
A variável opcional `BLENDER` indica o caminho do executável. Ao atualizar de
versões anteriores à 0.4.1, refaça o bake completo para atualizar as posições
das câmeras, as zonas de corte e os mapas de profundidade.
Com o bake da 0.6.0, execute `bash projects/Salmoura/bake.sh 160 corredor`
para atualizar as três câmeras do corredor antes do build. Se estiver na
0.4.1 ou na 0.5, gere também a sala inundada com
`bash projects/Salmoura/bake.sh 192 alagada`.

```sh
bash projects/Salmoura/bake.sh   # primeira vez ou ao mudar os cenarios
python3 projects/Salmoura/build.py
bash projects/Salmoura/test.sh
python3 "$(python3 tools/sdk.py sdk)/tools/celerctl.py" devices -l
python3 "$(python3 tools/sdk.py sdk)/tools/celerctl.py" -p "$PORT" apps install --sd --pula-lint --run build-salmoura/Salmoura
```

Use a pasta completa. A partir da 0.2, o bake fica em
`build-salmoura/assado-704`. O pacote exige firmware CLRN com SWP1. A instalação
direta no SD usa `--pula-lint` porque os cenários excedem os limites de 128 KB
por arquivo, 16 arquivos extras e 256 KB de assets da Loja. O build verifica os demais erros.

## Jogar

- Arraste na direção da tela em que quer andar. Dalva vira sozinha. Leve
  o direcional até a borda para correr, inclusive nas diagonais.
- Quando a câmera muda, mantenha o direcional pressionado para continuar no
  mesmo rumo. A seta dourada indica o sentido da marcha na nova tela.
  Vire o direcional pelo menos uma diagonal para mudar de rumo suavemente.
  Soltar e mover de novo adota a nova câmera de imediato. Ao atravessar
  uma porta, manter o direcional pressionado leva Dalva para dentro da sala.
- Use a mão para examinar, pegar ou abrir. A legenda muda perto dos objetos.
  Em **Itens**, selecione um objeto, arraste sobre a prévia para girar e use
  dois dedos para aproximar ou afastar. O cantil recupera vigor.
  Selecione o bilhete para ler a pista. Toque no papel ou em **Ler** para
  ampliar. No controle, use A para ampliar e B para voltar ao inventário.
- Toque em **Mira** para acompanhar a criatura mais próxima com linha de
  tiro livre. Mova-se para desviar e toque em **Atirar** para disparar.
  A mira riscada indica que não há alvo e o disparo fica bloqueado.
  Toque em **Mira** de novo para soltar ou mantenha o botão pressionado
  enquanto dispara com outro dedo. O tiro de perto causa mais dano.
- O Crosta ataca com o braço de coral. A Arraia abre as pinças, firma o
  corpo e avança em linha reta. Os dois avisam antes do golpe.
- Toque em **Esquiva** com o direcional para dar um passo rápido de até
  1,32 m. Sem direção, Dalva recua da criatura mais próxima com linha livre
  ou dá um passo para trás. Os primeiros 0,2 s protegem do golpe. A barra
  enche em 1,8 s. Móveis e paredes continuam bloqueando a passagem.
- O minimapa gira com a câmera. O triângulo branco indica Dalva, os quadrados
  dourados são saídas, as cruzes indicam objetos ou mecanismos e os pontos
  vermelhos são inimigos ativos. Um círculo vermelho avisa que vão atacar.
- Na campanha ou visita, toque no minimapa e escolha uma sala. As setas
  turquesa indicam a próxima saída e a rota é recalculada a cada travessia.
  Portas trancadas continuam exigindo a chave ou o mecanismo correspondente.
  Toque outra vez no destino para limpar a rota. Ela também desaparece ao
  chegar. O próximo salvamento da campanha guarda a escolha.
- Em **Itens > Mapa**, a sala atual aparece em âmbar e as visitadas em
  verde. Consulte as placas na parte inferior e use **Pistas** para rever as
  anotações.
- As setas douradas indicam portas e escadas, inclusive as trancadas.
  A até 1,9 m aparece o destino no rodapé. Use a mão a até 1,2 m de
  frente para a saída ou a até 1 m em qualquer direção.
- As chaves abrem a fechadura correspondente pela ação contextual. O brilho
  marca objetos e painéis. Nos nove novos mecanismos, **Desfazer** volta uma
  jogada e **Reiniciar** restaura a posição inicial. Sair de um mecanismo
  descarta as tentativas em andamento.
- **Visitar torre** começa no átrio com equipamento. É possível completar
  o resgate nesse modo sem gravar ou apagar a campanha.
- **Treino** preserva a campanha. Depois de derrotar as duas criaturas, use
  **Relés** para praticar os dois mecanismos. **Sair** volta ao título.
- A campanha salva ao passar pelas portas, resolver mecanismos, registrar
  notas da torre e sair. A chave `jogo` do pacote `celeros.salmoura` aceita
  partidas desde a 0.1. Concluir o resgate na campanha encerra esse save.
  Iniciar outra partida exige confirmação quando já existe um save.

### Gamepad

O app declara a permissão `input` para ler `Input.padState()`. Use o analógico
esquerdo ou o direcional, B para correr com o direcional, R1 ou R2 para
mirar, A para agir ou atirar, Y ou Start para itens e Select para sair.
Nos menus use o direcional, A para confirmar e B para voltar. X no título
inicia o treino e Y ou Start inicia a visita. L1 aciona a esquiva. Durante a
exploração ou nos itens, X abre o mapa. Use o direcional para selecionar
uma sala, A para marcar ou limpar o destino e X para consultar as pistas.
Nos mecanismos novos, X restaura a posição inicial e Y ou Start desfaz.

## Modelos e animação

Os três modelos originais foram construídos pelo MCP Blender do ZCode com
Blender 5.3.1. Cada peça acompanha um osso. As cores são materiais por face.
Os clipes, a arma, os objetos, os brilhos e a alavanca ficam em `models.py`.
A maquete, a textura da torre e as ondas dos passos ficam em `ilheu.py`.
A abertura usa o C3D ordenado em `farol.cpp`. Duas listas de geometria
separam o horizonte e o mar da ilha em primeiro plano. O C3D guarda as
faixas projetadas do sol e do mar, calcula o deslocamento das ondas e
pinta as partes que mudaram em cada página do painel. O menu é capturado
novamente quando a seleção muda. A abertura libera sua arena de 1.664 KiB
antes de reservar 2.688 KiB para o jogo, os modelos e a maior sala.

| Arquivo | Triângulos | Ossos | Clipes |
| --- | ---: | ---: | ---: |
| [Dalva](art/dalva.glb) | 450 | 16 | 14 |
| [Crosta](art/crosta.glb) | 305 | 16 | 5 |
| [Arraia](art/arraia.glb) | 138 | 10 | 5 |

O build normal lê os GLBs prontos e gera `models.bin`. Para refazer a arte,
execute [rigs.py](art/rigs.py) em uma cena vazia pelo MCP. Salve o arquivo
.blend com as armaduras na origem e exporte cada uma com sua malha.

```sh
blender -b Salmoura.blend -P projects/Salmoura/art/export.py
python3 projects/Salmoura/build.py
```

## Testes

`test.sh` verifica as malhas, as entradas glTF e GLB e todas as configurações
dos relés e espelhos. `test_movement.js` compara o movimento com os eixos
das 27 câmeras gravados nos cenários e verifica os cortes. `test_cameras.py`
projeta Dalva a cada 4 cm de piso e nas chegadas, inclusive nas zonas de
sobreposição. Verifica a visibilidade do corpo, das portas e dos sinais na
aproximação com os mapas de profundidade dos cenários. `test_torre.js`
confere a conectividade, as posições de chegada, as jogadas legais, desfazer
e reiniciar. `test.js` percorre a campanha com quatro retomadas e a visita até
o resgate. Também simula o treino com gamepad e uma partida anterior. `replay.cpp` executa as chamadas no motor com
sanitizers, compara o redesenho parcial com o completo e confere a colisão.
`test_navega.js` verifica os 144 pares de salas, a orientação do minimapa e
a distância, a proteção e a recarga da esquiva com tempos de quadro variados.
O replay exige a maquete texturizada, água animada, rotação e zoom.
Também verifica o uso de mipmaps à distância e o reflexo da malha
simplificada do ilhéu, isolada da campanha pelo filtro de objetos do C3D.
`test_farol.cpp` compara 107 quadros em tela cheia com a versão escalar,
verifica as margens da memória de vídeo e simula a troca dos menus.
As capturas do motor ficam em `build-salmoura/fotos`.


## Desempenho na Guition S31

Durante a campanha, em duas faixas de quatro linhas, os dois núcleos conseguem usar a SRAM
do driver. A conversão RGB565 usa SIMD no núcleo compatível. Na campanha
o mapa de profundidade continua ocultando Dalva atrás de obstáculos. Para a
casa de bombas, o Blender prepara os reflexos do piso inundado nas duas
câmeras. O C3D recalcula os arcos de espuma em volta das botas. Resolver
os tanques troca o cenário na mesma câmera, sem recriar os atores.

Medições com CelerOS 1.22.0, API 68, CPU a 320 MHz e C3D 0.7 local.

Na abertura em tela cheia, o C3D recebeu de 5.313 a 5.348 triângulos por
quadro na S31. Com o menu visível, foram 225 quadros nos primeiros
5.001 ms (44,99 FPS) e 694 nos 15.001 ms seguintes (46,26 FPS).
A média dos 20.002 ms foi de 45,95 FPS. Quatro quadros passaram de 25 ms,
três deles na primeira janela.

Cada cena da campanha teve dez quadros de aquecimento e uma janela de cinco segundos.
O tempo nativo exclui a espera pela troca de tela. Os testes de combate
mantêm a mira ativa e restauram o vigor para repetir os ataques.

| Cena | Quadros | FPS | Tempo nativo médio | Acima de 25 ms |
| --- | ---: | ---: | ---: | ---: |
| Caminhada no átrio | 232 | 46,39 | 4,34 ms | 0 |
| Combate em piso seco | 231 | 46,20 | 6,50 ms | 1 |
| Combate na água | 232 | 46,39 | 7,27 ms | 0 |
| Caminhada na água | 232 | 46,40 | 7,20 ms | 0 |
| Átrio em repouso | 231 | 46,20 | 4,91 ms | 1 |

O maior intervalo nessas cinco janelas foi de 43 ms. As janelas não incluem
cortes de câmera, leitura do SD nem abertura dos menus. Um ensaio anterior
com mudança de câmera no átrio chegou a 107 ms. Os resultados são amostras
da placa e podem variar com as tarefas em segundo plano.

Para repetir o ensaio, rode `python3 projects/Salmoura/bench.py` depois
do build. Ele cria `build-salmoura/SalmouraBench` com pacote próprio, sem
gravar na campanha. Instale essa pasta pelo mesmo comando de bancada e
acompanhe `celerctl logcat --grep SALMOURA`.
