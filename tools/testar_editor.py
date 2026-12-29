"""Abre o plugin no editor real em copia temporaria, sem usar a placa."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
GODOT = os.environ.get("GODOT_BIN", "godot")


def run(*args):
    p = subprocess.run([GODOT, "--path", project, *args], env=env, text=True,
                       stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=100)
    if p.returncode or "ERROR:" in p.stdout:
        raise RuntimeError(p.stdout[-2400:])
    return p.stdout


with tempfile.TemporaryDirectory() as folder:
    project = Path(folder) / "godot"
    env = dict(os.environ, XDG_CONFIG_HOME=folder, XDG_CACHE_HOME=folder, XDG_DATA_HOME=folder)
    shutil.copytree(ROOT / "godot", project, ignore=shutil.ignore_patterns(".godot", "*.import", "__pycache__"))
    run("--headless", "--import")
    plugin = project / "addons/salmoura/plugin.gd"
    plugin.write_text(plugin.read_text().replace("add_tool_menu_item(MENU, janela.abrir)",
        "add_tool_menu_item(MENU, janela.abrir)\n\t_prova.call_deferred()") + '''
func _prova() -> void:
	for i in 12:
		await get_tree().process_frame
	janela.abrir()
	await get_tree().process_frame
	assert(janela.lista.item_count == 12)
	var total := 0
	for i in janela.lista.item_count:
		janela._selecionar(i)
		assert(not janela.cenario.disabled and not janela.ensaio.disabled)
		for j in janela.cameras.item_count:
			janela._mostrar(j)
			assert(janela.previa.texture != null)
			total += 1
	assert(total == 29)
	janela._filtrar("alagada")
	assert(janela.atual == "bombas" and janela.cameras.item_count == 2)
	janela._filtrar("inexistente")
	assert(janela.sala.disabled and janela.ensaio.disabled and not janela.previa.texture)
	janela._filtrar("bote")
	assert(janela.atual == "galpao" and janela.cameras.item_count == 1)
	janela._filtrar("")
	for i in 6:
		await get_tree().process_frame
	if OS.has_environment("SALMOURA_CAPTURA"):
		janela.get_texture().get_image().save_png(OS.get_environment("SALMOURA_CAPTURA"))
	janela.cenario.pressed.emit()
	for i in 20:
		await get_tree().process_frame
	assert(EditorInterface.get_edited_scene_root().scene_file_path == "res://cenarios/galpao.tscn")
	janela.abrir()
	janela.sala.pressed.emit()
	for i in 20:
		await get_tree().process_frame
	assert(EditorInterface.get_edited_scene_root().scene_file_path == "res://salas/galpao.tscn")
	if not OS.has_environment("SALMOURA_CAPTURA"):
		janela.abrir()
		# O processo iniciado pelo botao nao herda --headless do editor.
		ProjectSettings.set_setting("editor/run/main_run_args", "--headless")
		janela.ensaio.pressed.emit()
		for i in 45:
			await get_tree().process_frame
		assert(EditorInterface.is_playing_scene())
		assert(EditorInterface.get_playing_scene() == "res://salas/galpao.tscn")
		EditorInterface.stop_playing_scene()
	print("OK: navegador, 12 salas, 29 fundos, busca e troca de cena")
''')
    mode = ["--audio-driver", "Dummy"] if env.get("SALMOURA_CAPTURA") else ["--headless"]
    result = run(*mode, "--editor", "--quit-after", "125")
    if "OK: navegador" not in result:
        raise RuntimeError(result[-1600:])
    print(next(line for line in result.splitlines() if line.startswith("OK: navegador")))
