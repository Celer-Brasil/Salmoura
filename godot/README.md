# Salmoura 0.5.0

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

## Montar e instalar

Use o Blender com Cycles, Python com NumPy e Pillow, liblz4, Node e o
compilador da S31. Na raiz do CelerOS-OpenApps, execute os comandos abaixo.
A variável opcional `BLENDER` indica o caminho do executável. Ao atualizar de
versões anteriores à 0.4.1, refaça o bake completo para atualizar as posições
das câmeras, as zonas de corte e os mapas de profundidade.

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
  mesmo rumo. Solte e volte a mover ou mude a direção em mais de 32 graus
  para seguir o novo enquadramento.
- Use a mão para examinar, pegar ou abrir. A legenda muda perto dos objetos.
  Em **Itens**, selecione um objeto para vê-lo em 3D. O cantil recupera vigor.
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
As capturas do motor ficam em `build-salmoura/fotos`.
