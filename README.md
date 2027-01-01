![Salmoura · Estação de Marés · Ilhéu Raso, 1963](docs/images/salmoura.png)

<p align="center">
  <b>English</b> · <a href="README.pt-BR.md">Português do Brasil</a>
</p>
<p align="center">
  <a href="https://github.com/Celer-Brasil/Salmoura/actions/workflows/godot.yml"><img alt="Editor and campaign tests" src="https://github.com/Celer-Brasil/Salmoura/actions/workflows/godot.yml/badge.svg?branch=main"></a>
  &nbsp; <a href="#play-in-godot">Play</a> · <a href="#inside-the-station">Screenshots</a> · <a href="docs/BUILD.md">Build</a> · <a href="CONTRIBUTING.md">Contribute</a>
</p>

**The lighthouse has gone dark. Six people worked the last shift.** As Dalva Reis, follow their trail through a flooded tide station. Decipher radio signals, drain the pump room and turn the beam back on. Then find a way back to the boat.

Salmoura is a fixed-camera adventure in Brazilian Portuguese. The same 23 rooms and 36 challenges run in **Godot 4.8** on desktop and through the **C3D** engine on the Guition S31 handheld.

**[Download Salmoura](https://github.com/Celer-Brasil/Salmoura/releases/latest)** for Linux x86-64, the portable Godot project or the offline Guition S31 package. See the [S31 installation guide](docs/HUB.md) and the [on-device benchmarks](docs/S31.md) in Portuguese.

In the warehouse, stop and listen. If the footsteps keep going, [A Outra](godot/GUIA.md#a-outra) is close. Survive all eight optional encounters to find out what came back on the boat.

## Play in Godot

Install [Godot 4.8](https://github.com/godotengine/godot/releases/tag/4.8-stable) and Git. Clone with submodules to get the editor plugin and engine together.

```sh
git clone --recurse-submodules https://github.com/Celer-Brasil/Salmoura.git
cd Salmoura
godot --editor --path godot
```

You can also import [godot/project.godot](godot/project.godot) in the Project Manager. Press **F5** and choose **Novo jogo** to begin. To try one room without touching your save, open [Galpão](godot/salas/galpao.tscn) and press **F6**.

> Already cloned the repository? Run `git submodule update --init --recursive`. GitHub’s **Download ZIP** omits C3D. On Windows, [enable symbolic links before cloning](docs/BUILD.md#checkout).

| Move | Aim | Interact or fire | Dodge | Inventory · Map · Clues |
| :---: | :---: | :---: | :---: | :---: |
| WASD / arrows · Shift to run | Q | E or Space | C | I · M · X |

Touch and gamepad controls are supported. [Control reference in Portuguese](godot/GUIA.md#personalizar-os-controles)

## Inside the station

In [Island Mail](godot/GUIA.md#correio-das-ilhas), take the workshop hatch to the [dock](godot/salas/doca.tscn). Recover a crate of lost letters, bring two circuits online in either order and reach the families by telegraph. Press **F6** on any of the twelve new boards to play it directly.

In [The Last Toll](godot/GUIA.md#o-último-toque), take the north hatch from Sonar to the bells. A letter tells you how to answer the ship’s bell. Listen for A Outra repeating her last attack.

In [Three Knocks](godot/GUIA.md#três-batidas), look for the floor hatch in the chart room. Balance the salt crystals, repair the sluice and find out who is answering the sonar pulses. Open [the saltworks](godot/salas/salina.tscn) and press **F6** to try the optional route.

| [Átrio](godot/salas/atrio.tscn) | [Bombas](godot/salas/bombas.tscn) |
|:---:|:---:|
| ![Dalva at the compass rose in the tiled atrium](docs/images/atrio.png) | ![A spiked creature approaches Dalva in the flooded pump room](docs/images/bombas.png) |
| Find your bearings between camera cuts. | Watch the water as you approach the pumps. |

| [Ótica do farol](godot/interface/desafios/otica.tscn) | [Linha de Vida](godot/linha/linha.tscn) |
|:---:|:---:|
| ![Mirrors directing a beam toward a lens](docs/images/otica.png) | ![A rescue line arcs over a boat in the moonlight](docs/images/linha.png) |
| Rotate mirrors to guide the beam into the lens. | Pick an angle and cast a line to the boat. |

## Explore the project

Open **Project → Tools → Salmoura - Navegador de salas** and search for `bote`. Preview the warehouse cameras, open the scenery or choose **Ensaiar no computador** to play the room. The editor uses the 51 backgrounds included in the project.

<details>
<summary>See the room browser in Godot</summary>

![The room browser with Galpão selected and its boat in view](docs/images/navegador.png)

</details>

| I want to… | Start here |
|---|---|
| Change a route or a camera | [Room logic](godot/salas/) · [Scenery](godot/cenarios/) · [Props](godot/objetos/) |
| Animate Dalva or a creature | [Actors](godot/atores/) · [Effects](godot/efeitos/) |
| Edit the campaign or design a puzzle | [Tower data](godot/jogo/torre.tres) · [Puzzle scenes](godot/interface/desafios/) |
| Build for Linux or the Guition S31 | [Build guide](docs/BUILD.md) · [C3D](https://github.com/Celer-Brasil/C3D) · [CelerOS](https://github.com/Celer-Brasil/CelerOS) |
| Test a change | [Contributing](CONTRIBUTING.md) · [Game tests](godot/testes/) · [Editor tests](tools/testar_editor.py) |

The [authoring guide](godot/GUIA.md) is in Portuguese and includes campaign spoilers.

Salmoura began in [CelerOS Open Apps](https://github.com/Celer-Brasil/CelerOS-OpenApps). Its history now lives here. [GNU GPL v3](LICENSE)
