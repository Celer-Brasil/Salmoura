extends RefCounted
## Adaptador de disco do Godot. Nunca promove um arquivo temporario na leitura.
var regras := preload("salvamento.gd").new()


func ler(caminho: String, proteger_versao := false) -> Dictionary:
	if not FileAccess.file_exists(caminho):
		return {}
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(caminho)) != OK:
		return {}
	if proteger_versao and json.data is Dictionary:
		if json.data.has("version") or (json.data.has("versao") and not regras.inteiro(json.data.versao,1,1)):
			return {"invalido":true}
	return regras.ler(json.data)


func substituir(caminho: String, dados: Dictionary) -> bool:
	var path := ProjectSettings.globalize_path(caminho)
	var tmp := path+".tmp"
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if not f:
		return false
	var texto := JSON.stringify(dados,"",true,true)
	f.store_string(texto)
	f.flush()
	var ok := f.get_error() == OK
	f.close()
	if ok and FileAccess.get_file_as_string(tmp) == texto and DirAccess.rename_absolute(tmp,path) == OK:
		return true
	DirAccess.remove_absolute(tmp)
	return false


func gravar(caminho: String, dados: Dictionary, nova: bool) -> bool:
	if not regras.valida(dados):
		return false
	var anterior := ler(caminho)
	if not nova and anterior and anterior != dados and not substituir(caminho+".bak",anterior):
		return false
	if not substituir(caminho,dados):
		return false
	# So descartar a copia anterior depois de confirmar a nova campanha.
	return not nova or apagar(caminho+".bak")


func apagar(caminho: String) -> bool:
	return not FileAccess.file_exists(caminho) or DirAccess.remove_absolute(ProjectSettings.globalize_path(caminho)) == OK
