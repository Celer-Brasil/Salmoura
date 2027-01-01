![Salmoura · Estação de Marés · Ilhéu Raso, 1963](docs/images/salmoura.png)

<p align="center">
  <a href="README.md">English</a> · <b>Português do Brasil</b>
</p>
<p align="center">
  <a href="https://github.com/Celer-Brasil/Salmoura/actions/workflows/godot.yml"><img alt="Testes do editor e da campanha" src="https://github.com/Celer-Brasil/Salmoura/actions/workflows/godot.yml/badge.svg?branch=main"></a>
  &nbsp; <a href="#jogar-no-godot">Jogar</a> · <a href="#por-dentro-da-estação">Galeria</a> · <a href="godot/GUIA.md#compilar-e-jogar-no-linux">Compilar</a> · <a href="CONTRIBUTING.md#português">Contribuir</a>
</p>

**O farol apagou. Seis pessoas trabalharam no último turno.** Na pele de Dalva Reis, siga os rastros da equipe pela estação de marés alagada. Decifre sinais de rádio, drene a sala de bombas e reacenda a lente. Depois, encontre o caminho de volta ao bote.

Salmoura é uma aventura de câmeras fixas em português brasileiro. As mesmas 23 salas e os 36 desafios rodam no **Godot 4.8** no computador e no motor **C3D** na Guition S31.

**[Baixe Salmoura](https://github.com/Celer-Brasil/Salmoura/releases/latest)** para Linux x86-64, o projeto portátil do Godot ou o pacote offline da Guition S31. Veja a [instalação na S31](docs/HUB.md) e as [medições de desempenho na placa](docs/S31.md).

No Galpão, pare de andar e escute. Se os passos continuarem, [A Outra](godot/GUIA.md#a-outra) está perto. Vença os oito encontros opcionais para descobrir o que voltou no bote.

## Jogar no Godot

Instale o [Godot 4.8](https://github.com/godotengine/godot/releases/tag/4.8-stable) e o Git. Clone com os submódulos para baixar o motor e o plugin do editor juntos.

```sh
git clone --recurse-submodules https://github.com/Celer-Brasil/Salmoura.git
cd Salmoura
godot --editor --path godot
```

Também dá para importar [godot/project.godot](godot/project.godot) no gerenciador de projetos. Pressione **F5** e escolha **Novo jogo**. Para experimentar uma sala sem alterar a partida, abra o [Galpão](godot/salas/galpao.tscn) e pressione **F6**.

> Já clonou o repositório? Execute `git submodule update --init --recursive`. O **Download ZIP** do GitHub deixa a C3D de fora. No Windows, [habilite os links simbólicos antes de clonar](docs/BUILD.md#checkout).

| Andar | Mirar | Agir ou disparar | Esquivar | Inventário · Mapa · Pistas |
| :---: | :---: | :---: | :---: | :---: |
| WASD / setas · Shift para correr | Q | E ou Espaço | C | I · M · X |

Também é possível jogar por toque ou com controle. [Veja como personalizar os comandos](godot/GUIA.md#personalizar-os-controles).

## Por dentro da estação

Em [Correio das Ilhas](godot/GUIA.md#correio-das-ilhas), desça pela escotilha da Oficina até a [Doca](godot/salas/doca.tscn). Recupere as cartas perdidas, escolha qual dos dois circuitos ligar primeiro e use o Telégrafo para falar com as famílias. Pressione **F6** em uma das doze novas pranchas para jogar diretamente.

Em [O último toque](godot/GUIA.md#o-último-toque), suba do Sonar até os Sinos. Uma carta explica como responder ao toque vindo do mar. A Outra aprendeu a repetir os ataques.

Em [Três batidas](godot/GUIA.md#três-batidas), procure a escotilha no chão da Sala de Cartas. Regule a concentração de sal, restaure a eclusa e descubra quem está respondendo aos pulsos do sonar. Para ensaiar o desvio, abra [a Salina](godot/salas/salina.tscn) e pressione **F6**.

| [Átrio](godot/salas/atrio.tscn) | [Bombas](godot/salas/bombas.tscn) |
|:---:|:---:|
| ![Dalva junto à rosa dos ventos no piso do Átrio](docs/images/atrio.png) | ![Uma criatura com espinhos se aproxima de Dalva na sala de bombas alagada](docs/images/bombas.png) |
| Use a rosa dos ventos para se orientar quando a câmera mudar. | Fique de olho na água ao se aproximar das bombas. |

| [Ótica do farol](godot/interface/desafios/otica.tscn) | [Linha de Vida](godot/linha/linha.tscn) |
|:---:|:---:|
| ![Espelhos desviam o feixe em direção à lente](docs/images/otica.png) | ![Trajetória do cabo sobre o bote ao luar](docs/images/linha.png) |
| Gire os espelhos para conduzir a luz até a lente. | Ajuste o ângulo e lance o cabo até o bote. |

## Explorar o projeto

Abra **Projeto → Ferramentas → Salmoura - Navegador de salas** e busque `bote`. Confira as câmeras do Galpão, abra o cenário ou escolha **Ensaiar no computador** para jogar naquela sala. O editor usa os 51 fundos que acompanham o projeto.

<details>
<summary>Ver o navegador de salas no Godot</summary>

![Navegador de salas com a câmera do bote selecionada no Galpão](docs/images/navegador.png)

</details>

| Quero… | Por onde começar |
|---|---|
| Mudar uma rota ou câmera | [Salas](godot/salas/) · [Cenários](godot/cenarios/) · [Objetos](godot/objetos/) |
| Animar Dalva ou uma criatura | [Atores](godot/atores/) · [Efeitos](godot/efeitos/) |
| Editar a campanha ou criar um desafio | [Dados da torre](godot/jogo/torre.tres) · [Pranchas](godot/interface/desafios/) |
| Compilar para outro destino | [Linux](godot/GUIA.md#compilar-e-jogar-no-linux) · [Guition S31](godot/GUIA.md#compilar-a-partir-dos-repositórios) · [C3D](https://github.com/Celer-Brasil/C3D) |
| Testar uma alteração | [Como contribuir](CONTRIBUTING.md#português) · [Testes do jogo](godot/testes/) · [Teste do editor](tools/testar_editor.py) |

O [guia de edição](godot/GUIA.md) explica as ferramentas e revela partes da campanha.

Salmoura nasceu no [CelerOS Open Apps](https://github.com/Celer-Brasil/CelerOS-OpenApps). O histórico do jogo continua aqui. [Licença GNU GPL v3](LICENSE)
