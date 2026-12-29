# Salmoura no Godot

Abra [project.godot](project.godot) com Godot 4.8. **F5** abre o título. Para
testar só uma sala, abra [salas/galpao.tscn](salas/galpao.tscn) ou outra
cena de `salas/` e aperte **F6**. Dalva chega com equipamento e munição
para o ensaio. Para experimentar um desafio diretamente, use **F6** em
[Ótica do farol](interface/desafios/otica.tscn) ou outra cena de
[desafios](interface/desafios/). Esc encerra o ensaio. A campanha fica em
`user://campanha.json`, na pasta de usuário Celer/SalmouraGodot. O ensaio,
o treino e a visita não gravam nesse arquivo.

## Índice

| Quero… | Seções |
|---|---|
| Jogar e configurar a entrada | [Controles](#jogar) · [Remapeamento](#personalizar-os-controles) · [Retomar a campanha](#retomar-a-campanha) |
| Encontrar ou editar uma sala | [Navegador](#navegador-de-salas) · [Cenário](#criar-peças-de-cenário) · [Interação 3D](#editar-uma-interação-na-vista-3d) |
| Ajustar personagens | [Animações](#ensaiar-e-editar-animações) · [Encontros](#ajustar-um-encontro-em-3d) · [Navegação](#navegação-das-criaturas) · [Rondas](#desenhar-uma-ronda) |
| Trabalhar a atmosfera | [Luz e maresia](#luz-e-maresia) · [Sombras](#sombras-e-estojos) · [Som](#editar-e-ouvir-os-efeitos) |
| Criar um desafio | [Pranchas](#montar-e-ensaiar-desafios) · [Menus e inventário](#menus-e-inventário) · [Mapa](#mapa-e-validação) |
| Entender a campanha com spoilers | [Ressaca](#ressaca) · [Linha de Vida](#linha-de-vida) · [Vigília](#vigília-do-farol) · [Progressão](#editar-a-campanha) |
| Compilar e validar | [Linux](#compilar-e-jogar-no-linux) · [S31 pelo ZIP portátil](#compilar-para-a-guition-s31-a-partir-do-zip) · [S31 pelos fontes](#compilar-a-partir-dos-repositórios) · [Testes](#compilar-e-testar-nos-repositórios) |
| Usar a Guition | [Pelo editor](#executar-na-s31-pelo-editor) · [Ensaio de cena](#ensaiar-a-cena-atual-na-s31) · [Pelo terminal](#executar-o-jogo-pelo-terminal) |

## Navegador de salas

Abra **Projeto → Ferramentas → Salmoura - Navegador de salas**.
Pesquise pelo nome da sala ou da câmera. Experimente `bote` para localizar
o Galpão ou `alagada` para conferir as duas vistas da variante das Bombas.
A imagem mostra o último fundo gerado. Para mudar a geometria, escolha
**Editar cenário**. Para editar portas, câmeras e colisões, use **Editar sala**.

**Ensaiar no computador** abre a sala selecionada pelo mesmo caminho do F6.
A câmera do ensaio depende da posição de Dalva. A lista de câmeras controla
apenas a prévia. Salve as cenas e pare qualquer execução em curso antes de ensaiar.

## Ressaca

No caminho para o farol, aproxime Dalva das criaturas caídas. Se aparecer
**Buscar**, use a ação. Seis integrantes do último turno carregam um
crachá, um cartucho e um recado. É possível reler as mensagens em **Pistas**.
Reunir os seis nomes muda a transmissão de Dalva na cena final.

Ao acender a lente, volte pelo caminho da torre. Há uma Arraia na Vigia
e um Crosta atrás do maquinário. As linhas que levam ao cais romperam.
Três registros vermelhos ficaram sob pressão.

- No **Átrio**, procure o volante entre a porta do Arquivo e os pilares.
- No **Arquivo**, procure o cano diante das estantes.
- No **Corredor**, siga na direção do Galpão, depois da cômoda.

Entre no alcance e use **Fechar**. Se o combate atrasar a manobra, recue
ou esquive no instante do jato. Ficar a menos de 2,25 m por 2,4 segundos
custa 12 de vigor. A luz e o aviso indicam a subida de pressão. Em **Pistas**,
consulte **Rede do cais** para saber quais linhas ainda estão abertas.
Cada registro fechado entra no ponto de retorno. Com o baú aberto e as
três linhas fechadas, destrave o portão. Uma partida antiga com o portão
já aberto permite seguir direto ao bote.

Pelo lado sul do bote, use **Partir**. Aponte o cabo para o aro verde
do mastro de Anselmo e Lia. Ajuste a força e a altura e lance. Ao acertar,
use **Rebocar**. Sair antes de acertar permite tentar outra vez no Galpão.

### Editar a volta da torre

- Em [Salmoura](jogo/salmoura.tscn), marque **Ensaiar ressaca** para
  iniciar F6 ou o ensaio remoto com o farol aceso. Ajuste raio, intervalo
  e dano em [Progressão](jogo/progressao.tres).
- Em cada sala, mova o ponto de interação em **Pontos** e o modelo
  [Registro](objetos/registro.tscn) em **Objetos** juntos. As mensagens
  ficam em [Torre](jogo/torre.tres), no grupo **Ressaca**.
- Em **Encontros**, edite o crachá, o recado e os cartuchos no marcador.
  Conserve o nome do marcador para que partidas anteriores o reconheçam.
- O lançamento final usa [Cais](linha/trechos/01_cais.tscn). A ordem dos
  demais trechos na lista do editor não muda o percurso do bote.

## Linha de Vida

Para testar a balística fora da campanha, execute [Linha](linha/linha.tscn)
com F6. As 12 travessias e o diário de cartas ficam disponíveis no ensaio.
O menu de jogo dá acesso à campanha, à visita e ao treino.

1. Mire no aro verde do mastro. Use **−** e **+** para ajustar a força
   horizontal e a altura. No teclado ou controle, use esquerda e direita
   para a força, cima e baixo para a altura.
2. Os pontos brancos mostram os primeiros 720 ms de voo. Confira o vento
   no alto. Toque em **Lançar**, pressione E ou A no controle. O gancho
   se perde na pedra e rebate no bronze marcado com listras amarelas.
3. Para guardar uma carta, atravesse o círculo dourado e alcance o barco no
   mesmo voo. Se resgatar o bote sem a carta, **Buscar carta** ou esquerda
   repete aquele trecho. **Próximo** aceita o resgate e segue viagem.
4. Ao final, abra **Diário** e percorra as mensagens com as setas. A ação
   reinicia a expedição. **Voltar**, Esc ou B encerra a missão.

### Editar um resgate

Abra [Linha](linha/linha.tscn) para mudar a ordem das cenas em **Trechos**.
O campo **Prévia** mostra o percurso selecionado no editor. F6 executa a
missão inteira. Para ensaiar uma única etapa, abra uma cena em
[trechos](linha/trechos/) e pressione F6 ou use o ensaio remoto.

- Na raiz, ajuste o turno, os textos, a lotação, o vento e a gravidade.
  Vento positivo sopra para a direita. Cada unidade de vento ou gravidade
  representa 100 pixels por segundo ao quadrado.
- Arraste **Cais**, **Barco** e **Carta** na vista 2D. Os círculos de
  CollisionShape2D sob cada Area2D definem o raio de captura.
- Duplique um StaticBody2D para acrescentar um obstáculo. Edite o tamanho
  do RectangleShape2D em **Limite**, sem rotação nem escala. Em
  PhysicsMaterial, **Bounce** zero absorve o impacto. Valores positivos
  determinam a parcela de velocidade devolvida na direção normal.
- O PointLight2D **Facho** segue o gancho. Escolha a cor, a energia e a
  escala da textura. A S31 usa faixas de cor RGB565 para iluminar os
  obstáculos, o céu e a água. O Godot acrescenta luz com textura radial.
- [Balística](addons/c3d_fixed/ballistics.gd) calcula a trajetória do ponto
  em passos de 10 ms nos dois destinos. A placa recebe as formas, o
  material e os cálculos em ES5. Use até oito obstáculos por trecho e 24
  trechos por expedição. A exportação busca uma solução com carta em cada
  etapa, compara a trajetória e confere o desenho.

### Luz em movimento na campanha

Em [Sinalizador](efeitos/sinalizador.tscn), **Reflexo** acompanha Dalva
nas Bombas alagadas e se apaga com a drenagem. **Retorno** fica na entrada
das salas depois de religar o farol. Ajuste os períodos e a energia mínima
em [Resposta](efeitos/resposta.tres). Na S31 esses emissores alternam no
canal 4 e a atualização de energia ocorre no máximo 20 vezes por segundo.
As luzes atingem os modelos dinâmicos. As paredes continuam no fundo
pré-renderizado. A mira e o disparo usam canais próprios.

## Vigília do Farol

Abra [vigilia.tscn](vigilia/vigilia.tscn) e pressione F6 para ensaiar
os sinais. As cinco chamadas ficam restritas ao ensaio. Na campanha, Dalva
envia o SOS pelo rádio depois de acender o farol.

1. Escolha **Ouvir chamada** e observe qual barco acende em cada pulso.
2. Quando aparecer **Sua vez**, repita a ordem. Use toque, as teclas 1, 2 e 3,
   ou as setas e a ação. Com um controle, use direcional e A.
3. **Repetir sinais**, R ou o botão de itens reproduz o pedido. Se errar,
   você ouve a mesma chamada e mantém os resgates anteriores.
4. Confirme a resposta do rádio para passar à próxima chamada. Depois da
   quinta, feche o diário para ver o resultado. Esc ou B volta ao menu.

Selecione a raiz **Vigilia** para editar **Chamadas** no Inspetor. Cada
[recurso](vigilia/neblina.tres) traz hora, pedido, retorno, número de pessoas,
sequência, pulso e intervalo. Os canais 1, 2 e 3 correspondem a Andorinha,
Ventania e Brasa. Duplique um recurso para acrescentar uma chamada. O projeto
aceita até 16 chamadas de um a oito pulsos cada. **Prévia** e **Luz** mudam
o quadro exibido no editor. A partida sempre começa com a primeira chamada.

### Compor o panorama

Abra [panorama.tscn](interface/panorama.tscn) em 2D e arraste o marcador
**Sol**. Na raiz, ajuste o horizonte, a paleta e a velocidade da lente.
Desative **Animar** e mova **Instante** para ensaiar o giro. **Criar onda**
mostra a resposta da água. F6 permite tocar livremente no mar.

Em 3D, ajuste a câmera, a luz, o ambiente e a instância da maquete em
**Ilheu/Cena**. Também é possível adicionar malhas trianguladas com normais
e material StandardMaterial3D opaco de cor sólida. A S31 recebe a vista
fixa da ilha em RGB565 com cobertura por pixel. A geometria usa a pose de
repouso. A orientação do facho vem de 64 amostras da trilha de rotação
do osso lente em **facho**. O céu, a água e as aves usam o renderizador
nativo. A ilha deve caber em 320 KiB. O compilador avisa se for preciso
afastar a câmera. O menu e a Vigília compartilham essa cena.

## Editar a sessão

Abra [Salmoura](jogo/salmoura.tscn), selecione a raiz e expanda **Fluxo**
no Inspetor. Em [Sessão](jogo/sessao.tres), cada linha da introdução
vira uma página. Ajuste os tempos em milissegundos. **Suavizar** arredonda
o início e o fim de cada mudança de brilho. Desmarque para usar uma rampa linear.

- Na passagem de porta, **Fechar** escurece a sala atual e **Intervalo**
  mantém a imagem preta. O jogo troca a sala e grava o novo ponto nesse
  instante. **Abrir** revela o destino. O controle direcional continua
  lendo os dedos e a simulação fica parada durante a passagem.
- **Queda** reserva tempo para a animação de Dalva antes de **Derrota**.
  A ação retoma a campanha com o vigor mínimo definido em **Progressão**.
  No Treino e na Visita a ação volta ao título e preserva a campanha.
- **Resgate** começa após a última página. Só depois do escurecimento
  o jogo encerra a campanha e apresenta o resultado.

[Transicao](interface/transicao.gd) controla a máscara sobre a janela 3D.
Na S31 o C3D aplica o mesmo brilho diretamente ao quadro. Para conferir
o ritmo, use **F5** e passe pela porta do Galpão. Com **F6** em uma sala
é possível repetir a travessia sem mexer na campanha.

## Retomar a campanha

[Salvamento](jogo/salvamento.gd) valida o mesmo JSON v1 nos dois destinos.
A S31 lê também o formato antigo da chave privada `jogo` e faz a conversão
na próxima gravação da campanha. A sincronização de arquivos do aplicativo
não transfere a partida entre aparelhos. O Salmoura original usa outro pacote.

- No Godot, [Arquivo](jogo/arquivo.gd) verifica o temporário antes de substituir
  a campanha. Se o arquivo estiver ilegível, o menu tenta recuperar
  `campanha.json.bak`. O resgate remove as duas cópias.
- Na S31, a partir de 0.16.1, a permissão de arquivos permite salvar em
  `FS.appData()`, fora da pasta de instalação no microSD. O jogo usa
  `campanha.json` e `campanha.json.bak`, confere a leitura após escrever
  e conserva a chave antiga da NVS até o resgate. Se o arquivo principal
  tiver versão futura, o jogo pede confirmação antes de iniciar outra campanha.
- Nos dois destinos, **Só em memória** significa que é possível voltar ao
  título e usar **Continuar** na sessão atual. Evite fechar o aplicativo
  até uma nova gravação ser confirmada. Depois de reiniciar, vale a última
  cópia válida em disco.
- Ao editar, preserve o nome de cada sala, o nome dos marcadores em
  `Encontros` e o índice de cada item em `Pontos`. A ordem dos encontros
  pode mudar. Os nomes das criaturas derrotadas combinam sala e marcador.
  O mapa e a mochila são reconstruídos com os dados atuais do projeto.
- Se a partida for incompatível, **Novo jogo** pede confirmação. Para investigar
  uma cópia no editor, instancie [Abertura](interface/abertura.tscn) em uma
  cena de teste, atribua outro caminho em **Arquivo** e use **F6** nessa cena.

## Compilar e jogar no Linux

Use o Godot 4.8 com os modelos de exportação da mesma versão. Na pasta
que contém `project.godot`, abra **Projeto → Exportar → Linux → Exportar
Projeto**. O preset grava um único executável x86-64 com o jogo incorporado.
Para a versão de distribuição, desmarque a opção de depuração. Pelo terminal
da mesma pasta, use

~~~sh
godot --headless --import
godot --headless --export-release Linux ../Salmoura.x86_64
../Salmoura.x86_64
~~~

O jogo usa as mesmas cenas, controles, efeitos, regras e gravação de F5.
**O executável e F5 compartilham a campanha** se rodarem com o mesmo
usuário e diretório de dados. Evite jogar nas duas janelas ao mesmo tempo.
No Linux, o caminho padrão é `~/.local/share/Celer/SalmouraGodot/campanha.json`.
Para experimentar sem tocar nessa gravação, execute
`XDG_DATA_HOME="$(mktemp -d)" ../Salmoura.x86_64`.

O [preset](export_presets.cfg) inclui o arquivo da torre e os mapas de
profundidade das câmeras, inclusive a versão alagada das Bombas. As cenas
de produção do Blender, o compilador, os testes e as ferramentas do editor
ficam fora do executável. A maquete, o inventário e a partida usam mundos 3D
separados. A boia e as aves acompanham o relógio da costa usado na S31.
Na Vigília o facho só aponta para um barco durante o sinal.

### Conferir os destinos

O [verificador](ferramentas/testar_linux.py) abre o executável isolado dos
saves do jogador. Depois monta o pacote embutido no Godot para rodar testes
externos com as asserções ativas. Confere a profundidade de cada vista,
percorre o jogo até o resgate e compara registros de regras e de desenho entre
o projeto e o pacote. Execute a partir da pasta do projeto.

~~~sh
python3 ferramentas/testar_linux.py ../Salmoura.x86_64
~~~

Com Xvfb e Mesa, acrescente `--video` para comparar os oito primeiros quadros
do menu. Com Node.js e a pasta gerada pelo compilador da S31, acrescente
`--s31 ../Salmoura-CelerOS/SalmouraGodot` para testar os módulos ES5 com
as mesmas entradas do pacote Linux. Os testes usam o perfil de referência.
A S31 usa rasterização nativa RGB565, fontes e áudio do CelerOS. Iluminação,
contornos e timbre podem variar mesmo com os mesmos comandos.

## Compilar para a Guition S31 a partir do ZIP

Extraia a pasta inteira. Para editar e jogar, basta o Godot 4.8. Para gerar
o app, use Linux com Python 3, Node.js e `liblz4.so.1`. Na pasta extraída
que contém `project.godot`, prepare o ambiente fora do projeto.

```sh
python3 -m venv ../venv-salmoura
export C3D_PYTHON="$(realpath ../venv-salmoura)/bin/python"
"$C3D_PYTHON" -m pip install -r ferramentas/c3d/requirements.txt
godot --editor --path .
```

Salve as cenas. Para gerar o pacote de microSD use **Projeto → Exportar**,
selecione **Guition S31** e clique em **Exportar Projeto**. O destino
**CelerOS S31** usa o compilador do projeto. O ZIP contém uma pasta
SalmouraGodot com o app completo. O comando equivalente também funciona
sem abrir o editor, a partir da pasta com project.godot.

~~~sh
godot --headless --import
godot --headless --export-release "Guition S31" ../SalmouraGodot-S31.zip
~~~

O botão **Exportar PCK/ZIP** do Godot cria um pacote de recursos do motor.
Para a placa, use **Exportar Projeto**. O preset inclui o aplicativo inteiro.
A opção **Compress Zip** controla a compressão do arquivo. O processo
confere o conteúdo antes de substituir o ZIP anterior.

Para gerar uma pasta local, escolha **Projeto → Ferramentas → C3D - Compilar para
CelerOS**. O painel de saída mostra a pasta gerada. Para a pasta padrão
`Salmoura`, o destino é `../Salmoura-CelerOS/SalmouraGodot`. O comando
equivalente no terminal é `"$C3D_PYTHON" ferramentas/compilar.py`.
O processo gera os arquivos localmente. A instalação é separada.

O compilador prepara os núcleos e executa os dez testes de paridade do
Godot em até quatro tarefas simultâneas. Os comparadores ES5 conferem as
amostras antes de substituir o ZIP ou iniciar a transferência. Se faltar
memória no computador, use `export C3D_JOBS=1` antes de abrir o editor
para executar em sequência. O limite aceita valores de 1 a 4.

O ZIP inclui o compilador da C3D, os fundos, os adaptadores, o addon e
os dois núcleos nativos da S31 já compilados. A exportação lê as cenas,
gera os modelos e os módulos ES5 e confere a integridade desses núcleos.
Para modificar o C++ ou rodar o lint do SDK, use a árvore de desenvolvimento.
Para refazer fundos alterados, instale o Blender com Cycles e indique o
executável em `BLENDER` antes de abrir o editor. A cópia portátil grava
os novos fundos em `fundos/`. Guarde uma cópia antes de refazê-los.

## Executar na S31 pelo editor

Use uma Guition S31 com firmware CelerOS compatível com CLRN, API 62 ou
superior e microSD montado. Conecte por USB ou faça o pareamento Wi-Fi
no celerctl. Para o projeto portátil, instale o celerctl no PATH ou aponte
para o script do SDK antes de abrir o editor. O caminho também pode vir
de `CELEROS_ROOT`, a raiz do CelerOS.

~~~sh
export CELERCTL=/caminho/para/CelerOS/tools/celerctl.py
"$C3D_PYTHON" -m pip install pyserial
godot --editor --path .
~~~

1. Salve as cenas e os scripts. Na barra de execução remota, escolha
   **Guition S31 · USB ou Wi-Fi**. O mesmo painel fica em **Projeto →
   Ferramentas → C3D - Executar na Guition S31**. F5 continua local.
2. Confirme a placa. A busca lista USB e dispositivos Wi-Fi pareados.
   Para digitar o endereço, use **Informar porta ou IP**. A variável
   opcional `CELER_PORT` preenche esse campo.
3. **Testar microSD** grava, relê e remove dois arquivos temporários de
   16 e 8.209 bytes sem compilar a cena nem encerrar o jogo. Requer um
   `celerctl` com `sd-check`. Se a releitura falhar, suspenda as gravações
   até conferir a alimentação e o cartão. Esse teste cobre uma pequena
   amostra e não garante a integridade do restante do cartão.
4. **Conferir instalação** compila em pasta temporária e compara cada
   arquivo com a cópia do microSD. O jogo continua aberto.
5. **Instalar e abrir** confere a pasta, atualiza os arquivos alterados, encerra
   o aplicativo atual e solicita a abertura de SalmouraGodot. Salve o
   progresso antes. O destino é `/sd/apps/SalmouraGodot`. A campanha
   fica fora dessa pasta. O painel recusa uma pasta de outro pacote ou
   com arquivos extras. Se a conexão cair, confira a instalação antes
   de repetir. O botão **Ocultar** mantém a operação em andamento.

### Ensaiar a cena atual na S31

1. Abra e salve uma das 12 cenas de [salas](salas/), uma das 17 pranchas de
   [desafios](interface/desafios/), [Vigília](vigilia/vigilia.tscn),
   [Linha de Vida](linha/linha.tscn) ou uma das 12 [travessias](linha/trechos/).
   F6 continua executando a cena localmente.
2. Na execução remota do Godot, escolha **Guition S31 · Ensaiar cena atual**.
   Confira o caminho da cena e o destino **SalmouraEnsaio** no painel.
3. **Conferir instalação** compara esse ensaio com o microSD.
   **Instalar e ensaiar** encerra o app aberto e sincroniza
   `/sd/apps/SalmouraEnsaio`. Salve o progresso do jogo aberto antes.
   O identificador `local.c3d.salmouraensaio` é exclusivo do ensaio.
   Ele só pede entrada e não acessa o arquivo de campanha.

A sala abre na chegada usada por F6, com **ENSAIO SEM SAVE** no painel.
Em [Salmoura](jogo/salmoura.tscn), ajuste **Ensaio de sala** para trocar
a munição e os itens iniciais. É possível atravessar portas. Ao sair, a
partida de teste é descartada. Numa prancha isolada, toque depois de
resolver para repetir ou use **Voltar** para encerrar.

Para preparar um ZIP sem placa, duplique o preset **Guition S31**,
escolha o arquivo `.tscn` em **C3D → Preview Scene** e exporte com
depuração para outro nome, como `SalmouraEnsaio.zip`. Com uma cena
escolhida, a exportação de lançamento é recusada. Deixe esse campo vazio
no preset do jogo completo.

~~~sh
"$C3D_PYTHON" ferramentas/compilar.py --scene res://salas/bombas.tscn --s31-zip ../SalmouraEnsaio.zip
~~~

A opção `--scene` também funciona com `--verify-device` e `--deploy`.
Sem ela, os comandos a seguir usam o jogo completo.

### Executar o jogo pelo terminal

No terminal, use o endereço devolvido pela primeira linha como `PORT`.
A última linha instala e abre o jogo.

~~~sh
"$C3D_PYTHON" ferramentas/compilar.py --devices
"$C3D_PYTHON" ferramentas/compilar.py --sd-check "$PORT"
"$C3D_PYTHON" ferramentas/compilar.py --verify-device "$PORT"
"$C3D_PYTHON" ferramentas/compilar.py --deploy "$PORT"
~~~

## Compilar a partir dos repositórios

A partir da raiz do clone de Salmoura, execute
`git submodule update --init --recursive`. O projeto usa um link simbólico
em `godot/addons/c3d_fixed` para o addon da revisão fixada em `C3D/`.
Abra [project.godot](project.godot) no Godot 4.8 para editar e jogar.
No Windows, habilite links simbólicos antes de clonar ou use o ZIP portátil.

Para compilar os núcleos nativos da S31, use o SDK CelerOS ao lado de
Salmoura ou indique a raiz em `CELEROS_DIR`. Prepare o ESP-IDF para
ESP32-S31, Node.js, Python 3 e liblz4. Na raiz de Salmoura, execute

```sh
python3 -m venv .venv
export C3D_PYTHON="$PWD/.venv/bin/python"
"$C3D_PYTHON" -m pip install -r C3D/requirements.txt pyserial
cd godot
godot --headless --import
godot --editor --path .
```

Para refazer os fundos, indique o Blender com Cycles em `BLENDER`.
O Blender recebe as formas, os materiais, as câmeras e as luzes do Godot.
Mantenha os
arquivos de `fundos/` juntos. Cada c3d.json registra a assinatura, as matrizes e
os hashes das imagens e dos mapas de profundidade comprimidos sem perdas.

## Jogar

No **Treino**, vença os dois inimigos para experimentar os relés e a lente.
Com a mira desligada, aproxime-se de qualquer porta do corredor. **MENU**
tem prioridade mesmo se um exercício estiver pendente. Use a ação para
voltar ao título sem gravar. Para atravessar as portas e explorar a campanha,
escolha **Continuar** ou **Novo jogo**.

| Controle | Ação |
|---|---|
| WASD ou setas, Shift | Andar, correr |
| Q, E ou Espaço, C | Alternar mira, agir ou disparar, esquivar |
| I, M, X | Inventário, mapa, pistas |
| Setas, E | Selecionar e confirmar um item, uma sala ou um botão |
| Z, R, Esc | Desfazer, reiniciar o desafio, voltar |
| Arrastar, pinça ou roda | Girar e aproximar uma peça no inventário |

Também há comandos na tela e suporte a controle. Na abertura, clique na
água. No mapa, escolha um destino para destacar a sequência de portas.
O trajeto usa a conectividade e pode incluir portas ainda trancadas.

## Personalizar os controles

Em **Projeto → Configurações do Projeto → Mapa de Entrada**, edite as
ações de [project.godot](project.godot). As teclas valem no Godot. Para a
S31, a C3D converte os botões e gatilhos destas sete ações ao compilar.

| Ação | Controle padrão | Durante o jogo |
|---|---|---|
| `acao` | A | Interagir, confirmar ou atirar |
| `mira` | R1 ou R2 | Manter pressionado para mirar |
| `esquiva` | L1 | Esquivar |
| `itens` | Y ou Start | Abrir inventário, desfazer em desafios |
| `mapa` | X | Ver mapa e pistas, reiniciar desafios |
| `voltar` | B | Voltar nos menus, correr com o direcional digital |
| `sair` | Select | Voltar ao título durante a exploração |

Por exemplo, para esquivar com o clique do analógico esquerdo, substitua
L1 em `esquiva` por **Left Stick**. Use a opção de todos os dispositivos.
O direcional e o movimento do analógico esquerdo permanecem reservados para
navegação. O exportador avisa se um botão estiver em duas ações, se faltar
um vínculo ou se o controle não puder ser exportado. Use o sentido positivo
dos gatilhos. Ao testar com F5, os rótulos do painel acompanham o dispositivo.

Em [controles.tres](jogo/controles.tres), ajuste **Ativar** e **Repouso**
para filtrar oscilações nos menus. A seleção avança uma vez ao passar de
0,48 e rearma ao retornar a 0,30. O toque curto em Mira alterna a trava.
Segure por mais de 240 ms e solte para desativar. Desmarque **Travar por
Toque** para usar só a mira enquanto o dedo estiver no botão. A tecla Q
continua alternando a mira.

## Editar e conferir na placa

| Onde | O que chega ao pacote |
|---|---|
| [salas](salas/) | Câmeras e zonas, lâmpadas, caixas de colisão, portas, pontos de chegada, itens, inimigos e segunda maré |
| [cenarios](cenarios/) | Malhas, acabamentos, posição, rotação, escala, visibilidade, luzes de área e variantes |
| [efeitos/sons.tres](efeitos/sons.tres) | Banco de 15 sons, durações, frequências e prioridades da voz de efeitos |
| [atores](atores/) e [objetos](objetos/) | Malhas, cores, ossos, animações e a textura da maquete |
| [interface/telas](interface/telas/) | Menu, confirmação, inventário, bilhete ampliado, pistas, quadro de marés e resultado |
| [interface/catalogo.tres](interface/catalogo.tres) | Título, nomes e descrições, modelos de inventário, câmera e gestos |
| [interface/folhas.gd](interface/folhas.gd) | Desenho das telas e do mapa, botões, ícones, navegação do título e seleção de itens |
| [interface/desafios](interface/desafios/) | Áreas de toque, controles, cores de destaque e disposição dos 17 desafios |
| [interface/instrumentos.gd](interface/instrumentos.gd) | Desenho e seleção das peças, seletores dos cadeados e pistas visuais |
| [jogo/mecanismo.gd](jogo/mecanismo.gd) | Cálculo dos 17 desafios, histórico, desfazer, fluxo dos tubos e reflexão da luz |
| [jogo/torre.tres](jogo/torre.tres) | Textos, pistas, fechaduras, desafios, notas e recompensas da torre |
| [jogo/progressao.tres](jogo/progressao.tres) | Suprimentos, barreiras, marés, objetivos, sequência e pontos do resgate |
| [interface/mapa.tscn](interface/mapa.tscn) | Desenho das salas, seleção pelo direcional e área de toque de cada destino |
| [jogo/salmoura.tscn](jogo/salmoura.tscn) | Posição e orientação iniciais de Dalva |
| [jogo/controles.tres](jogo/controles.tres) e [jogo/controles.gd](jogo/controles.gd) | Passo digital, limiares de navegação, duração do toque e trava de mira |
| [jogo/acoes.tres](jogo/acoes.tres) e [jogo/acoes.gd](jogo/acoes.gd) | Direcional, cortes, corrida, esquiva, sinalizador, vigor e ataques de Crosta e Arraia |
| [interface/painel.tscn](interface/painel.tscn) | Nove elementos, áreas de toque, cores e prévia do minimapa por câmera |

1. Salve as cenas. **Projeto → Ferramentas → C3D - Alternar sala e cenário**
   abre o par correspondente. A sala exibe uma prévia da geometria. Para mover
   um móvel, edite a cena de cenário e ajuste sua colisão na sala.
2. Use **C3D - Renderizar fundos desta sala** após alterar enquadramento, luz ou
   cenário. O Blender refaz cor e profundidade. Bombas inclui a versão alagada.
   Os novos arquivos substituem os da sala em `fundos/`. A compilação verifica assinaturas para impedir fundos antigos.
3. Volte à sala e use F6 para conferir os cortes. Teste o trajeto com F5.
   **C3D - Compilar para CelerOS** cria a pasta local
   `../build/SalmouraGodot` para microSD na Guition S31 com CLRN.
   A compilação não instala nada.

Os eixos do piso no Godot são X e −Z. As zonas usam essas coordenadas em
metros. Use caixas alinhadas aos eixos e edite o tamanho da forma. Mantenha
as câmeras na ordem dos arquivos de fundo. Preserve nomes de pontos usados
pelos scripts e os índices dos itens já gravados. Cada vértice articulado
pertence a um osso. A C3D aceita rotação nos ossos e deslocamento na raiz.

## Criar peças de cenário

Abra [cenarios/atrio.tscn](cenarios/atrio.tscn). Para experimentar, adicione
um **MeshInstance3D**, escolha **BoxMesh** e ajuste **Size** para
0,8 × 0,5 × 0,6 m. Defina a posição em (2,8, 0,25, −4,0). A caixa será
visível na câmera oeste. Se precisar bloquear o caminho, crie a caixa de
colisão correspondente em [salas/atrio.tscn](salas/atrio.tscn).

- Em **Material Override**, crie um **StandardMaterial3D** para cor, metal,
  rugosidade e emissão, ou um **C3DAcabamento** para escolher também o padrão,
  a escala e a sombra. Use **Tornar único** antes de editar um material
  compartilhado se a mudança valer só para uma peça.
- Crie uma **C3DPeca** para ajustar **Chanfro** ou **Espessura** em metros.
  A prévia 3D mostra a forma básica e a cor. Os detalhes procedurais
  aparecem ao renderizar o fundo.
- **C3DLuzDeArea** cria luz retangular no fundo. O contorno indica o tamanho
  e a seta aponta para −Z local. Ajuste **Tamanho**, **Potência** e **Cor**.
  Para iluminar os personagens em tempo real, ajuste as luzes em **Luzes**
  na cena da sala.
- Em [cenarios/bombas.tscn](cenarios/bombas.tscn), **Variante** vazia
  inclui a peça nos dois estados. Use `alagada` na peça ou luz exclusiva do
  estado inundado. Na raiz de [salas/bombas.tscn](salas/bombas.tscn), use
  **Preview Variant** com `alagada` para conferir a altura da água na vista 3D.
- O exportador aceita caixas, cilindros, cones, esferas, toros e malhas de
  triângulos com uma superfície. Use materiais opacos sem texturas. Agrupe
  as peças em **Node3D** para mover o conjunto. A visibilidade dos pais é
  respeitada.

Salve e use **Projeto → Ferramentas → C3D - Verificar campanha** para localizar
os fundos desatualizados. Em cada sala indicada, escolha **C3D - Renderizar
fundos desta sala** e aguarde a reimportação. Confira com **F6**. O Linux e
o pacote da S31 usam os mesmos arquivos de cor e profundidade. Alterar só
as zonas de corte, colisões, portas ou interações dispensa nova renderização.

## Luz e maresia

As luzes de área ficam em `cenarios/`. Experimente selecionar **Luar** no
Galpão ou **Claraboia** no Átrio. [fotografia.py](ferramentas/fotografia.py)
aplica a marca do sal em coordenadas da sala, o verniz irregular junto ao
piso e a difusão de luz nas lâmpadas. Os acabamentos `liso` e `agua` mantêm
os materiais originais. Para reproduzir os fundos desta versão use Blender
5.3 com Cycles e 192 amostras. Se editar o próprio script, refaça todas as
salas. O verificador detecta alterações nas cenas, mas não no código do Blender.

A S31 recebe uma paleta de 256 entradas RGB565 por câmera. A C3D escolhe
as cores durante a compilação. A iluminação das peças fixas não requer
um passe por quadro. Reflexos dos fundos são estáticos. A água em torno dos
pés, os disparos e a mira continuam dinâmicos. A janela da campanha
continua em 704 × 528.

Para medir a campanha no computador, rode no repositório com uma tela ativa
e sem captura de vídeo simultânea.

```sh
godot --path . --disable-vsync -s testes/host/quadros.gd
```

O teste mede 240 quadros por sala depois de 30 de aquecimento. Ele falha
se a média ficar abaixo de 45 FPS ou se o percentil 95 exceder 22,22 ms.
A leitura exclui a troca de sala. Na Guition S31, consulte as linhas
`SALMOURA` no log do aparelho durante a campanha. A simulação no PC usa
outro processador e não mede a sincronização com o painel.

### Sombras e estojos

Dalva e as criaturas projetam sombras de contato no piso. As luzes pontuais
da sala e o clarão do disparo deslocam e alongam as sombras. Teste no
Corredor com a arma em mãos. As duas versões aproximam a mesma projeção
com uma elipse e usam a profundidade da câmera para ocultá-la. As bordas
são graduais no Linux e usam dois anéis na S31.

Abra [estojo.tscn](efeitos/estojo.tscn). Ajuste a massa, o impulso local,
a velocidade angular, a gravidade e o amortecimento no corpo. Em
**Physics Material Override**, altere o atrito e a restituição. A forma
**Contato** é uma esfera centrada. A origem está no piso sob Dalva e +X
aponta para a frente do sinalizador.

O [integrador](addons/c3d_fixed/flight.gd) usa passos de 1/120 s e registra
60 poses por segundo. No Linux o jogo calcula a curva ao carregar a arma.
Na S31 o compilador guarda a mesma trajetória no clipe de raiz `voo`.
Cada disparo fixa a posição e a orientação de saída. Há até três estojos
ativos, descartados ao entrar em outra sala. A colisão usa um piso plano.
Paredes, água e outros corpos não participam desse cálculo visual.

## Ensaiar e editar animações

Selecione **AnimationTree** nas cenas de [Dalva](atores/dalva.tscn),
[Crosta](atores/crosta.tscn) e [Arraia](atores/arraia.tscn). Edite o
tempo de mistura na seta entre dois estados. Por exemplo, a passagem
de caminhada para corrida de Dalva dura 120 ms. Mantenha a árvore
desativada na cena salva. O jogo a ativa em modo manual durante a partida,
preservando as pausas e os marcadores de ataque.

Cada estado usa uma animação de mesmo nome. O controlador escolhe o destino
diretamente. Arestas imediatas com reinício usam mistura linear. Sem uma
aresta direta, a troca é instantânea, como no disparo. A exportação inclui
os tempos em milissegundos em `models.js`. Curvas de transição personalizadas,
condições automáticas e árvores aninhadas ficam fora desse perfil.

As cenas em [atores](atores/) guardam a malha, o esqueleto e os clipes.
O gorro e a lanterna seguem a cabeça de Dalva. A mochila segue o peito.
Confira o brilho das fendas de Crosta e das faixas de Arraia nas salas
escuras. Se mudar a ordem dos triângulos, atualize os índices de
`faces_emissivas` no modelo. O perfil do jogo na S31 aceita até 1.024
vértices por malha exportada, incluindo as divisões por cor e normal.

Salve a cena e abra **Projeto → Ferramentas → C3D - Ensaio de animações**.
Escolha Dalva, Crosta, Arraia, Alavanca ou Volante. Arraste a vista para
girar e use a roda do mouse para aproximar. A barra de tempo, os botões de
um quadro e as velocidades 0,25×, 0,5× e 1× ajudam a conferir a pose.
Clique em um marcador para parar no instante exato. **Abrir cena** leva
ao modelo. A prévia é independente da campanha.

1. Em [Dalva](atores/dalva.tscn), selecione **AnimationPlayer** e abra
   **corre** na aba Animação. Os marcadores **peE** e **peD** correspondem
   ao apoio esquerdo e direito. Na prévia, um anel mostra o local do
   contato. Mova o marcador e confira a mudança após salvar e reabrir o ensaio.
2. Para editar a passada, altere a rotação da coxa, da canela ou do pé.
   A C3D lê a posição do osso no instante marcado. Os passos e as ondas
   na casa de bombas acompanham esse ponto, inclusive ao andar de lado
   mirando. Mantenha os dois apoios separados por pelo menos 100 ms,
   contando também a volta do ciclo. Colidir com uma parede sem sair do
   lugar silencia o passo.
3. Em [Crosta](atores/crosta.tscn) ou [Arraia](atores/arraia.tscn), abra
   **ataca**. **avanco** encerra o aviso de esquiva e **impacto** inicia
   a verificação de dano. Na Arraia, **recolher** encerra o deslocamento
   e **fim** encerra a janela de dano. Preserve a ordem dos marcadores.
   O ataque toca uma vez. O relógio das criaturas pausa durante a leitura
   de uma mensagem ou a consulta à mochila.
4. Salve e use **C3D - Verificar campanha** antes de compilar. Ajuste a
   duração dos clipes marcados a um número inteiro de quadros na taxa
   escolhida. Os marcadores podem ficar entre quadros. Use **F6** em
   [Oficina](salas/oficina.tscn) para conferir o bote em jogo.

Os [testes de animação](testes/animacoes.gd) comparam as 14 posições
de apoio com o esqueleto animado e verificam a pausa e a interrupção do
ataque. A [configuração](jogo/animacoes.gd) descreve os marcadores
obrigatórios. O tempo de aviso é específico de cada criatura.

### Mecanismos animados nas salas

Em [Máquinas](salas/maquinas.tscn), selecione **Objetos → Alavanca**.
O campo **Flag** aponta para o marco `otica` da campanha. Em
[Bombas](salas/bombas.tscn), **Objetos → Volante** acompanha `tanques`.
Use **F6** para testar a sala. No ensaio de animações, selecione
[Alavanca](objetos/alavanca.tscn) ou [Volante](objetos/volante.tscn)
e percorra o clipe **ativar**. O primeiro quadro mostra a posição
inicial. O último é a posição restaurada ao voltar ou continuar o jogo.

Para acrescentar um objeto, instancie uma cena articulada de `objetos/`
sob **Objetos** na sala. Anexe [state_prop.gd](addons/c3d_fixed/state_prop.gd)
à raiz da instância e escolha um marco salvo da campanha e um clipe sem
repetição. Posicione o modelo em 3D com rotação no eixo Y e escala uniforme.
Edite a animação na cena de origem. O exportador inclui o modelo na S31.
O alcance da ação continua no marcador correspondente em **Pontos**.

Na raiz de [Salmoura](jogo/salmoura.tscn), abra **Progressão → Indícios**
para ajustar altura, giro e escala dos brilhos. O [modelo](objetos/brilho.tscn)
é compartilhado pelas pistas e pelos itens. Confira também o minimapa quando
uma pista for concluída.

### Mira de uma mão

Na prévia de Dalva, escolha **mira**, **atira**, **avanca**, **cobertura**,
**ladoE** ou **ladoD**. O [sinalizador](objetos/sinalizador.tscn) acompanha
o osso `maoD`. A mão esquerda descansa ao lado do quadril. Edite os braços
no AnimationPlayer de [Dalva](atores/dalva.tscn). Com o tronco girado,
mantenha o eixo local −Y da mão direita apontando para +X do ator.
No disparo, o recuo levanta o cano. O teste percorre os seis clipes a
60 Hz e confere também a altura e o lado da mão livre.

### Ensaiar o disparo e ajustar a água

Abra [efeitos/sinalizador.tscn](efeitos/sinalizador.tscn). Selecione a raiz
e use **Ensaiar disparo a 0,25×** no Inspetor. A prévia temporária reproduz o
recuo e o clarão e volta à mira. Para jogar na casa de bombas sem gravar,
pressione **F6**. Para mudar a posição da chama, mova o filho **Clarao**
na [arma](objetos/sinalizador.tscn) e mantenha-o oculto ao salvar.

- **Mira** controla o cone, **Disparo** ilumina o local do tiro e **Retorno**
  ilumina o ponto de chegada. Edite **Farol** em [Lanterna](salas/lanterna.tscn).
- Em [resposta.tres](efeitos/resposta.tres), ajuste a duração do clarão,
  a cor e o tempo do impacto, o nível da água e a expansão das ondas.
  Em [mare.tres](efeitos/mare.tres), ajuste a espuma, a altura, a frequência
  e as cores. Acompanhe a água ao caminhar na sala antes de drenar as bombas.
- Na S31 as luzes de 0 a 2 pertencem à sala. A 3 acompanha a mira, a 4
  atende ao farol ou ao retorno e a 5 pulsa ao disparar. Essas luzes atingem
  as malhas dinâmicas. Os fundos mantêm a iluminação pré-renderizada.
  O ângulo externo corresponde a **Spot Angle**. A largura da borda suave
  é esse ângulo dividido pela atenuação angular, com divisor mínimo 1.
  O alcance e o decaimento seguem o renderizador da placa.
- [O teste de iluminação](testes/iluminacao.gd) compara 4.752 casos de
  posição, direção e tempo entre Godot e ES5. Os shaders de água e a
  iluminação dos dois renderizadores produzem diferenças visuais.

## Editar e ouvir os efeitos

Abra [disparo.tres](efeitos/sons/disparo.tres) com o plugin C3D ativo.
O gráfico mostra os trechos na ordem de reprodução. A largura indica
o tempo e a altura representa a frequência em relação ao trecho mais
agudo. Uma faixa âmbar indica pausa.

1. Clique em **Godot** e **S31** para comparar as versões. **Parar**
   interrompe a prévia. Para cada trecho, arraste o valor ou digite a
   frequência em Hz e a duração em ms. Duplique uma linha para inserir
   logo após a original. **+ Trecho** acrescenta uma ao final. Use
   **Ctrl+Z** para desfazer.
2. Use zero Hz para uma pausa e 20 a 20.000 Hz para um tom. Cada trecho
   dura entre 1 e 1.000 ms. O limite de `System.sfx` é de 24 trechos
   e 3 segundos por chamada. O [banco](efeitos/sons.tres) aplica também
   esse limite à soma do disparo e do impacto. Uma edição inválida
   aparece no Inspetor ou na verificação da campanha.
3. **Enabled** controla o uso em jogo. O botão de prévia continua
   disponível. **Priority** escolhe qual efeito pode interromper outro na
   S31. **Protect** é o intervalo inicial em ms que bloqueia prioridades
   menores. Um som de prioridade igual ou maior entra imediatamente.
   Uma tentativa recusada pelo aparelho mantém o intervalo anterior.
4. Em [Salmoura](jogo/salmoura.tscn), selecione **Efeitos** e marque
   **Monitor S31** para testar com uma voz antes de compilar. Ao acertar
   uma criatura, o jogo junta o tiro e o impacto e protege o início de
   ambos. O PC, com o monitor desligado, mistura até cinco sons, inclusive
   o disparo e o impacto simultâneos. Na seção **Godot** de cada efeito,
   **Transient** permite editar ruído e variação de frequência no PC.
   O volume e o barramento do nó se aplicam à reprodução no Godot.
5. Salve o recurso e teste **F6** em [Pedido](interface/desafios/pedido.tscn)
   para comparar os sinais breve e longo do rádio. Em **Bombas**, confira
   os passos antes e depois da drenagem. Use **C3D - Verificar campanha**
   antes de compilar. O pacote inclui os parâmetros dos efeitos em
   `main.js`. Não é preciso renderizar fundos novamente.

O teste da prévia compara cada amostra com a voz de efeitos do firmware a
16 kHz e 44,1 kHz, antes do ganho e da saída física. A prévia **S31** usa
16 kHz, como o codec da placa. O som final depende do volume, do
alto-falante e da disponibilidade da saída de áudio.

## Ajustar a jogabilidade

Em [salmoura.tscn](jogo/salmoura.tscn), selecione a raiz **Salmoura** e
expanda **Acoes** no Inspetor. O recurso compartilhado inclui 42 parâmetros
em sete grupos. Para experimentar, aumente **Corrida** de 2,75 para 3,25 m/s,
salve e teste com Shift em uma sala com F6. Em **Esquiva**, mantenha a
proteção até o fim do movimento ou menos e a recarga pelo menos tão longa
quanto o movimento. O limiar de fim da corrida deve ser menor ou igual ao
de início. A compilação verifica essas relações.

### Ajustar um encontro em 3D

Abra [corredor.tscn](salas/corredor.tscn) e selecione **Encontros → Guarda1**.
Use **7** no teclado numérico para ver de cima. Afaste a câmera para
enxergar o anel inteiro. As medidas são em metros no piso da sala.

| Marca | O que indica |
| --- | --- |
| Anel turquesa | Percepção quando Dalva está à vista. Um disparo também desperta as criaturas. |
| Setor dourado | Posição e direção necessárias para começar o ataque. |
| Setor vermelho | Alcance no instante de impacto. A Arraia avança durante o bote. |

Arraste um dos quatro pontos do anel ou altere **Perception** no Inspetor.
**Ctrl+Z** desfaz. Zero volta a usar a percepção geral de **Acoes**.
No Corredor, **Retorno** tem 4,85 m e aparece na maré alta. As áreas
indicam os limites geométricos na pose inicial. As paredes continuam
bloqueando a visão e o acerto durante o jogo.

Troque **Especie** para comparar Crosta e Arraia. Em **Acoes → Ataque**,
os dois ângulos são medidos para cada lado da direção da criatura.
No treino, em **Contorno de obstáculos**, ajuste quantas direções ela testa de cada
lado ao perder Dalva de vista. Cinco sondas e arco de 150° testam a cada
30°. A criatura tenta primeiro o lado em que encontrou passagem antes.
Em **Sinalizador**, o alcance de mira zero permite mirar em toda a sala.
Salve e teste com F6. Nenhuma dessas edições exige renderizar os fundos.

### Navegação das criaturas

Na cena do [Galpão](salas/galpao.tscn), selecione **Navegacao** e ative a visualização de navegação. A região calcula o piso a partir de **Obstaculos** e das dimensões da sala. Depois de mover uma caixa, clique em **Refazer piso navegável** para conferir a passagem. F6 e a exportação recalculam a região automaticamente. Mantenha as caixas alinhadas aos eixos e a região na origem da sala. A malha gerada substitui edições manuais de polígonos.

Em [criatura.tscn](atores/criatura.tscn), **Agente** é o `NavigationAgent3D` comum ao Crosta e à Arraia. A cápsula tem raio de 28 cm. A malha reserva 35 cm de cada lado das barreiras, com células de 5 cm e tolerância de 6 cm para alcançar uma esquina. Ajuste **Agent Radius** no recurso `NavigationMesh` se precisar aumentar a distância das paredes.

A patrulha segue a curva desenhada até a criatura perceber Dalva ou ouvir um disparo. Na perseguição, o agente busca uma passagem e atualiza o destino após Dalva se deslocar 30 cm. As paredes continuam bloqueando ataques. O treino mantém a movimentação de prática.

No microSD, a C3D guarda as esquinas da malha e as distâncias entre elas. O jogo só precisa conectar a posição da criatura e o alvo ao percurso. Os dois destinos compartilham as barreiras e a margem de passagem, mas podem escolher lados diferentes quando há mais de um caminho. Este perfil cobre pisos planos com obstáculos fixos, uma camada e até 32 esquinas por sala. Não oferece rampas, conexões entre andares nem desvio coletivo do Godot.

### Desenhar uma ronda

Abra [Arquivo](salas/arquivo.tscn) ou [Oficina](salas/oficina.tscn) e selecione **Encontros → Guarda1 → Ronda**. Na vista superior, arraste os pontos e as alças da `Curve3D`. Deixe o primeiro ponto na origem do encontro e mantenha a curva no piso, com 28 cm de folga das barreiras. Use **F6** para experimentar. Os fundos podem ser reutilizados.

Para outro encontro, instancie [ronda.tscn](atores/ronda.tscn) com o nome **Ronda** sob a marca e crie uma curva própria. A cena traz um `PathFollow3D` chamado **Guia** e um `AnimationPlayer` manual com **Autoplay**. O clipe percorre a curva em quatro segundos e volta em outros quatro. Para mudar o ritmo de um único encontro, torne os filhos editáveis e ajuste **Speed Scale**. A duração do clipe pode chegar a 20 s e a velocidade de deslocamento a 3 m/s. Mantenha a rotação do guia em **None** e os deslocamentos em zero. A criatura controla o giro.

A ronda para ao avistar Dalva dentro do raio ou ouvir um disparo. O caderno, os diálogos e os desafios pausam a simulação. Ao entrar de novo na sala, criaturas vivas recomeçam da marca e as derrotadas permanecem onde caíram. O treino mantém os encontros de prática.

O Godot executa o clipe diretamente. No pacote da S31, a exportação registra 20 posições por segundo de clipe e verifica os segmentos contra as barreiras. A cada passo, o jogo interpola as duas posições vizinhas. Se usar repetição linear, feche o percurso para evitar um salto na volta.

### Ajustar os controles

Abra [painel.tscn](interface/painel.tscn) na vista 2D para mover os nove
controles. Os retângulos de seleção definem onde o toque começa. As áreas
de Vigor e Municao apenas exibem informações. O direcional mantém o dedo
até soltar, inclusive fora da área. Para trocar dois botões, troque suas
posições e tamanhos. Mantenha os nomes,
as duas faixas laterais, as coordenadas inteiras e a escala original.
O aviso da raiz indica áreas pequenas, sobrepostas ou fora das faixas.
Use F5 para verificar o resultado. Essas mudanças dispensam renderizar
os fundos novamente.

Selecione a raiz **Painel**. Em **Cores**, edite a paleta que o pacote
converte para RGB565. Em **Prévia no editor e F6**, selecione uma cena
de `salas/`, o número da câmera e uma situação. Alterne **Mostrar teclas**
para conferir os atalhos. F6 mostra o painel isolado. A prévia usa a planta,
as saídas e os encontros da sala com valores de exemplo para Dalva e a
campanha. Mudar a situação da prévia não altera uma partida.

O [mostrador](interface/mostrador.gd) desenha os controles, os avisos,
a leitura de pistas e o minimapa nos dois destinos. O triângulo branco
indica Dalva e as cruzes marcam pistas e itens. O quadrado com anel verde
indica a próxima porta da rota. Um anel vermelho avisa que a criatura
está atacando. A planta gira com a câmera e usa as caixas de colisão.
Na S31 o painel reaproveita o último desenho e verifica o minimapa a cada
90 ms, com atualização imediata nos cortes e nas mudanças de alerta.

## Montar e ensaiar desafios

Em **Projeto → Ferramentas → C3D - Galeria de desafios**, encontre as
17 cenas pelas miniaturas. Busque pelo título ou nome do arquivo, clique
na prévia ou pressione Enter para abrir o primeiro resultado. A galeria
lê as cenas salvas. Feche e reabra para atualizar as miniaturas.

Abra [reles.tscn](interface/desafios/reles.tscn) na vista 2D. Selecione a
raiz para ajustar **Destaque** e **Agua**. Selecione um relé na árvore e
arraste seu retângulo na vista 2D. Mantenha os nomes e use posições e
tamanhos em pixels inteiros. Observe o aviso da raiz se dois retângulos se sobrepõem.
A ordem dos índices segue os nomes das peças, mesmo depois de movê-las.

* As cenas de relés, estrelas, pesos, anéis, agulhas, tanques e SOS
  permitem mover as peças individualmente. Pauta, Carga e Diario
  reservam áreas para os indicadores.
* Em Ótica, Tubos, Recife e Rosa dos Ventos, mova o nó **Grade** inteiro.
  Ele mantém os vizinhos do percurso e a relação entre espelhos e feixe.
  Ao redimensionar, mantenha a largura e a altura divisíveis pelo número
  de colunas e linhas. A ótica usa seis colunas por três linhas.
* Os cinco cadeados da torre herdam a disposição de
  [armario.tscn](interface/desafios/armario.tscn). Edite a base para
  alterar todos ou sobrescreva uma propriedade na cena específica.
  Cada controle Disco define o seletor, o número e os dois botões.
  Em [canal.tscn](interface/desafios/canal.tscn), os três grupos de
  sinais vêm de **Código** em [canal.tres](jogo/desafios/canal.tres). Use dígitos de zero a cinco.

Salve a cena e pressione **F6**. Use o toque, o mouse ou o direcional e A.
Y desfaz, X reinicia e B sai. Para um cadeado, use esquerda e direita para
escolher o disco e cima e baixo para girar. No teclado também é possível
digitar três números e confirmar com Enter. Após a solução, toque para
repetir ou pressione R. Esse ensaio não grava nem entrega recompensas.
Valide a integração com F5. Alterar um desafio dispensa o Blender.

## Editar uma interação na vista 3D

Com o plugin **C3D · Câmeras fixas** ativo, abra [Corredor](salas/corredor.tscn)
e selecione **Pontos → quadro**. Para enxergar o piso de cima, o editor oculta
as peças inteiramente acima de 2,45 m. Selecione a raiz da sala e ajuste
**Editor Preview → Hide Above** para mudar essa altura. Use zero para mostrar
o teto. O ajuste só afeta a prévia em `salas/`. O cenário usado para renderizar
os fundos permanece completo.

Na vista 3D, a linha liga o marcador ao
centro da área no piso. O anel âmbar marca o limite de alcance. Dentro
do anel turquesa, Dalva pode interagir mesmo de costas para o objeto.

| Campo no Inspetor | Efeito |
|---|---|
| **Reach** | Raio externo em metros |
| **Free Radius** | Raio interno, entre zero e o alcance |
| **Offset** | Deslocamento do centro em X e −Z da sala, sem mover o objeto |
| **Priority** | Entre −10 e 10. O maior valor vence numa sobreposição. Em caso de empate vale a menor distância ao centro. |

Experimente mover **Offset** para o lado de fora de um móvel. Salve e
pressione **F6** para se aproximar com Dalva. O botão deve mostrar **LER**.
Em **Saidas**, os mesmos campos regulam a distância até cada porta. O Treino
permite voltar ao menu até o limite externo, mesmo de costas. Os raios e o
deslocamento dispensam uma nova renderização dos fundos.

Na raiz de [Salmoura](jogo/salmoura.tscn), **Interacao** referencia
[interacao.tres](jogo/interacao.tres). **Half Angle** define o ângulo máximo
em relação à frente de Dalva fora do anel interno. **Notice** controla
a distância de aviso de uma saída. **Inspect** permite examinar uma criatura
abatida quando não há outro alvo ao alcance. O valor zero desativa o exame.

Use **Projeto → Ferramentas → C3D - Verificar campanha** para detectar
raios inconsistentes, centros fora da sala e áreas completamente cobertas por
uma única barreira. O teste de caminhada confere a rota entre as interações.

## Editar a campanha

Abra [torre.tres](jogo/torre.tres) no Inspetor para escolher as salas, editar
bloqueios e ajustar o epílogo. As 17 [fichas](jogo/desafios/) contêm títulos,
instruções, respostas e recompensas. Nos cinco cadeados, **Código** conserva
zeros à esquerda. As [leituras](jogo/leituras/) usam campos como `{cofre1}`
para o primeiro algarismo e `{sinais}` para a transmissão do rádio. Ao trocar
a combinação, as pistas acompanham a mudança.

Para editar uma leitura, selecione o marcador em **Pontos** na sala e abra
**Leitura**. Cada linha do texto é uma página. O nome do marcador identifica a
leitura na partida salva. **Postal** inclui a leitura na coleção de Lia.
Os três postais estão no alojamento, na sala de cartas e na lanterna. A
coleção completa acrescenta uma fala ao resgate. O final continua acessível
com qualquer quantidade de postais.

Na raiz de [salmoura.tscn](jogo/salmoura.tscn), abra **Progressao**.
O recurso guarda o perfil da campanha. Cada partida recebe sua própria cópia.

* Em **Suprimentos**, ajuste munição, recuperação do cantil e vigor ao retomar.
* Em **Visita e treino**, ajuste a posição inicial em metros no plano X e
  −Z, o ângulo em graus, o aviso e os pertences de cada modo. O treino
  também permite mover a Arraia. Mantenha um sinalizador em cada lista.
* Em **Interações**, edite as falas do rádio, da escotilha e dos objetos
  examinados. A chave de latão abre a escotilha e registra a abertura antes
  da travessia. Depois de ler a mensagem, use **Abrir** para passar.
* Em **Pistas**, edite o bilhete e as cinco leituras de segunda a sexta.
  Escreva um algarismo antes da vírgula e outro depois. O jogo calcula o
  segredo do armário com os dois algarismos da maior maré e o dia da semana.
  Por exemplo, 3,7 m na sexta como máximo único resulta em 376.
* Em **Acesso**, defina marcos que bloqueiam um destino e as mensagens
  correspondentes. Para exigir um item, selecione a porta de saída na sala
  de origem. Em `arquivo.tscn`, por exemplo, **Saidas → cartas → Key** vale
  `cobre`. A primeira abertura consome uma chave. Deixe o campo vazio para
  liberar a passagem. Alterações desse tipo devem ser testadas em uma
  campanha em que a sala ainda não foi visitada.
* **Ordem Torre** guia os objetivos. **Ordem Resgate** também determina
  quando os marcadores se ativam. Use identificadores de etapa e caminhos
  `sala/ponto` em **Locais**. Mantenha o guincho antes do baú e o portão
  por último. Ao mudar a ordem, revise também as instruções de cada etapa.

### Menus e inventário

Abra [Pertences.tscn](interface/telas/Pertences.tscn) em **2D**. Selecione a
raiz e alterne **Usar Bilhete** para conferir a carta e o botão de leitura.
Mova **Lista** para reposicionar as linhas e os toques. **Vitrine** reserva
uma janela 3D de 384 × 288 pixels que acompanha o canto superior esquerdo
com recuo de dez pixels. Mantenha as coordenadas pares. A maquete e os
itens em 3D aparecem ao jogar com **F5**. Entre por **Visitar torre**,
feche a introdução e pressione **I**. Selecione o bilhete e confirme
para ampliar. **Esc** retorna ao item selecionado. Abra o mapa por aqui
para voltar ao inventário ao fechar o mapa.

Em [Menu.tscn](interface/telas/Menu.tscn), use **Campanha Salva** para
conferir as duas versões do título. [Confirmacao.tscn](interface/telas/Confirmacao.tscn)
edita a pergunta e os dois botões de substituição da campanha. Em
[Resultado.tscn](interface/telas/Resultado.tscn), alterne **Resgate**.
**F6** numa dessas sete cenas mostra uma amostra estática. Para conferir o
panorama animado e testar a entrada, use **F5**.

Em [catalogo.tres](interface/catalogo.tres), altere os nomes, descrições,
a sensibilidade, a distância da câmera e o tempo para gerar ondas na
maquete. A câmera usa [inspecao.gd](interface/inspecao.gd). O texto do
bilhete e as alturas das marés ficam em [progressao.tres](jogo/progressao.tres).
Depois de salvar, use **C3D - Verificar campanha**. O exportador assinala
controles sobrepostos ou fora dos limites, modelos ausentes e textos
que excedem os limites de linhas do catálogo.

### Mapa e validação

Abra [mapa.tscn](interface/mapa.tscn) na vista 2D. Os filhos definem os botões
das salas e as áreas de Pistas e Voltar. Mova ou redimensione esses retângulos sem renomear
os nós. A linha entre duas salas vem das saídas em `salas/`. As posições
no mapa determinam a navegação por direcional. Os avisos da raiz indicam
sobreposições e destinos que deixaram de ser selecionáveis.

Salve e execute **Projeto → Ferramentas → C3D - Verificar campanha**.
Essa ferramenta também funciona no pacote portátil, sem Python ou placa.
Ela confere o painel, o mapa, o catálogo, as sete telas e as 17 cenas de desafios, percorre as salas a partir do Galpão,
recolhe itens e aplica as regras de acesso e recompensas até o resgate.
Assume que a jogadora consegue chegar aos pontos da sala e resolver os
desafios. Confira colisões, trajetos e soluções com os testes de jogo.

## Compilar e testar nos repositórios

Os testes de integração abaixo usam a árvore de desenvolvimento.

```sh
godot --headless --path . -s ferramentas/exportar.gd -- --verificar
# Opcional, para refazer todas as câmeras de uma sala editada
"$C3D_PYTHON" ferramentas/compilar.py --bake galpao --amostras 192
"$C3D_PYTHON" ferramentas/compilar.py
./testes/rodar.sh --editor
./testes/rodar.sh
"$C3D_PYTHON" testes/perfil.py --painel
"$C3D_PYTHON" ferramentas/empacotar.py --comparar --linux
```

Para entregar uma cópia jogável com os fundos e o addon, feche o editor
e use o último comando. Ele valida uma extração limpa, abre o painel, o mapa e o receptor,
verifica a campanha, executa a caminhada e ensaia cada sala e desafio antes de substituir
`../build/Salmoura-Godot.zip`. Ele também compila o projeto extraído sem o
SDK e verifica que mudar a munição da visita altera apenas `torre.js`.
Com `--comparar`, exige que os arquivos do app sejam idênticos aos da
última compilação da árvore de desenvolvimento. Com `--linux`, exporta
também `Salmoura.x86_64` ao lado do ZIP e compara o pacote Linux com o
projeto extraído e o app S31. Essa opção requer os modelos Linux do Godot.

O teste rápido cobre regras, gravação, combate, rotas e interações. O
[teste de caminhada](testes/caminhada.gd) deriva um caminho das colisões e
move Dalva pelo direcional até o resgate. A execução completa também usa
Node e C++ com sanitizadores para reproduzir o pacote da placa e comparar
a renderização parcial com a integral. Os logs ficam em
`../build`.

A campanha de F5 roda em GDScript. A C3D converte regras de
[mecanismo.gd](jogo/mecanismo.gd), [acoes.gd](jogo/acoes.gd),
[progressao.gd](jogo/progressao.gd), [salvamento.gd](jogo/salvamento.gd) e
[sessao.gd](jogo/sessao.gd) em ES5. A compilação compara com o
Godot as 22 saídas, as 144 rotas e os controles do mapa no pacote. A
bateria completa também confere os módulos minificados no Duktape do
firmware compilado no PC. O perfil de referência cobre 5.229 transições
dos desafios, 13.293 de controles, movimento, passos e combate e 12.101 de campanha, seleção de alvos e salvamento.
[pranchas.gd](testes/pranchas.gd) também resolve os desafios por toque
e direcional. No perfil original, compara 4.993 entradas e 991 listas
de comandos de desenho com as chamadas do pacote. A fonte e a suavização
dos contornos dependem do dispositivo. [telas.gd](testes/telas.gd)
compara 7.973 casos, incluindo 45 quadros de interface, limites de
botões, navegação, giro, pinça, toque prolongado, decisões da sessão e
curvas de brilho com passos de 16, 22, 73 e 10.000 ms.

Rode os testes de regressão com o perfil e a disposição de referência.
Alguns percursos dependem das velocidades, posições e danos originais.
`testes/perfil.py` edita uma cópia temporária, modifica a maior maré, a
ordem do resgate, um destino no mapa, a posição de dois relés, o destaque
do painel do gerador, marcadores da corrida e do golpe, parâmetros de combate, a área do quadro, o ângulo de interação, o catálogo, a introdução, a duração e a curva
de uma passagem, três controles de tela e uma fórmula.
O teste de som edita a frequência, o tempo e a prioridade do disparo e
desativa os passos na água em uma cópia. O Inspetor é exercitado com
prévia, alteração, desfazer, duplicação e remoção. O teste compara 9.216
casos de seleção e de prioridade com o ES5 e o Duktape.
Com `--painel`, repete o treino com Mira e Ação trocadas e Esquiva no clique
do analógico esquerdo. Depois abre no Godot
as 72 gravações do percurso simulado. [Retomada](testes/retomada.gd) instancia
cada partida e devolve o estado para comparação no código da S31.

A S31 usa os dados do painel e do mapa para desenhar e reconhecer toques.
O desenho do painel, das sete telas, do mapa e dos desafios vem do Godot, assim como
os cálculos da câmera de inventário. [Controles](jogo/controles.gd) calcula
a navegação do direcional, o estado dos botões e a mira nos dois destinos.
[Sessão](jogo/sessao.gd) decide o destino dos menus, quando gravar, como
retomar e quando trocar de sala. A leitura física
de toques e do gamepad, o acesso à NVS e a
execução dos efeitos das regras usam os adaptadores de
[ferramentas](ferramentas/) e [celeros](ferramentas/celeros/). O
[compilador](ferramentas/compilar.py) gera os módulos a partir das cenas e dos recursos do jogo. O cache `.godot/c3d` guarda os fundos compactados.
O compilador verifica os arquivos e recalcula os sinais de portas mesmo
quando reutiliza um fundo. C3D e Farol executam a
renderização e operações de geometria nativas. Scripts arbitrários do
Godot ficam fora da conversão.

A exportação completa inclui os dados para jogar offline. Na Loja, procure **SalmouraGodot**. Essa edição baixa os dados da ilha no primeiro uso. Para teste local,
confira o destino pelo celerctl e instale **a pasta completa**. A operação
sincroniza `/sd/apps/SalmouraGodot` e encerra o aplicativo atual.

```sh
ctl="$(python3 ../tools/sdk.py)/tools/celerctl.py"
"$C3D_PYTHON" "$ctl" devices -l
"$C3D_PYTHON" "$ctl" -p "$PORT" apps install --sd --pula-lint --run ../build/SalmouraGodot
```
