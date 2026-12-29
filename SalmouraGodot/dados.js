var origem = "https://raw.githubusercontent.com/Celer-Brasil/Salmoura/934af3802058d8cd71a6ea6ca69b2cb59efb2b62/dados/";
var arquivos = [["alagada.bin",567724,"b10f7b2028566b1f9a7170e19882b2ab"],["alojamento.bin",513528,"b686add5f943518ca65794d1165adf92"],["arquivo.bin",645672,"1f259c618ce0ee8fc8f7668c4b48edb1"],["atrio.bin",572256,"df03746be994a7e973ee8752ea4ce8cd"],["bombas.bin",611288,"384e6e29a757d6054412ceb145f64ef8"],["cartas.bin",610920,"21a2f3a89f98ed080a743c64d3663793"],["corredor.bin",689556,"bac94c100609eb644c6a896eab4a2b5a"],["galpao.bin",840568,"cdea008f15c94ee2e605da9d928c1e85"],["lanterna.bin",639424,"7b0265118a7b1dd8175511aae31c3e20"],["maquinas.bin",897304,"d53c2d40c18419db8eea23bec85bbb0f"],["models.bin",163364,"49044e19ea1e073ecd781bc0cd9a3aa5"],["oficina.bin",620344,"e2f3794a660268e49adba367fe146423"],["panorama.bin",148858,"191093c6cb44522605edda7e8cca7165"],["radio.bin",606244,"a76a76e087e24b08b10eae257b59b086"],["vigia.bin",615368,"9954e927c6b6ebf696ecec5b9a95aa74"]];
// hub.py antepoe a origem fixa e a lista [arquivo, tamanho, md5].
var dir = "/sd/SalmouraGodot";

function preparar(S, fs, net) {
    var i, a, alvo, tmp, agora, ultimo = -200, falta = 0, feitos = 0, fila = [];
    function painel(legenda, valor, total) {
        S.fillScreen(0x0863);
        S.setTextDatum(5);
        S.setTextColor(0xf5c9);
        S.setTextSize(2);
        S.drawString("SALMOURA", 512, 210, 2);
        S.setTextColor(0xffff);
        S.setTextSize(1);
        S.drawString(legenda, 512, 280, 2);
        S.fillRect(252, 320, 520, 8, 0x2228);
        S.fillRect(252, 320, Math.max(1, Math.floor(520 * valor / total)), 8, 0xf5c9);
        S.drawString("Mantenha o microSD conectado.", 512, 380, 2);
        S.present();
    }
    function valido(path, item) {
        return fs.getFileSize(path) === item[1] && fs.getFileMD5(path) === item[2];
    }
    function progresso(bytes) {
        agora = S.millis();
        if (bytes && agora - ultimo < 160) return;
        ultimo = agora;
        painel("Baixando a ilha   " + (i + 1) + " / " + fila.length,
               feitos + Math.min(bytes, a[1]), falta);
    }
    if (!S.getInfo().hasNative)
        throw new Error("Salmoura requer CelerOS com suporte a CLRN.");
    if (!fs.isDirectory("/sd") || (!fs.isDirectory(dir) && !fs.mkdir(dir)))
        throw new Error("Verifique o microSD e abra Salmoura novamente.");
    for (i = 0; i < arquivos.length; i++) {
        a = arquivos[i];
        painel("Conferindo a ilha", i, arquivos.length);
        alvo = dir + "/" + a[0];
        if (valido(alvo, a)) continue;
        tmp = alvo + ".new";
        if (fs.exists(tmp)) fs.deleteFile(tmp);
        if (fs.exists(tmp + ".part")) fs.deleteFile(tmp + ".part");
        fila.push(a);
        falta += a[1];
    }
    if (!fila.length) return;
    if (!net.isConnected()) throw new Error("Conecte o Wi-Fi e reabra para baixar a ilha.");
    // O firmware devolve zero enquanto ainda conta os clusters livres.
    var livre = fs.getFreeSpace("/sd");
    if (livre > 0 && livre < falta)
        throw new Error("Libere " + Math.ceil(falta / 1048576) + " MiB no microSD e reabra.");
    for (i = 0; i < fila.length; i++) {
        a = fila[i];
        alvo = dir + "/" + a[0];
        tmp = alvo + ".new";
        progresso(0);
        if (!net.download(origem + a[0], tmp, progresso))
            throw new Error("Download interrompido. Verifique o Wi-Fi e o microSD e reabra para retomar.");
        if (!valido(tmp, a) || !fs.renameFile(tmp, alvo)) {
            fs.deleteFile(tmp);
            throw new Error("Falha ao gravar " + a[0] + ". Verifique o microSD e reabra.");
        }
        feitos += a[1];
    }
    painel("Ilha pronta", 1, 1);
}
module.exports = {dir: dir, preparar: preparar};
