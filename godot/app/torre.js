// Campanha da torre. Os nomes de sala e mecanismo sao chaves estaveis do save.
var rooms = { galpao:"GALPÃO", corredor:"CORREDOR", alojamento:"ALOJAMENTO", maquinas:"MÁQUINAS",
    atrio:"ÁTRIO", arquivo:"ARQUIVO", cartas:"CARTAS", oficina:"OFICINA", bombas:"BOMBAS",
    radio:"RÁDIO", vigia:"VIGIA", lanterna:"LANTERNA" };
var wings = {atrio:1, arquivo:1, cartas:1, oficina:1, bombas:1, radio:1, vigia:1, lanterna:1};
var keys = { cartas:"cobre", bombas:"ferro", vigia:"vidro", lanterna:"torre" };
var hints = {
    cartas:"A sala de cartas está trancada. Procure a chave de cobre no cofre do arquivo.",
    bombas:"O portão de ferro protege as bombas. A chave fica na sala de cartas, além do arquivo.",
    vigia:"A fechadura reflete uma luz verde. Destranque o receptor da sala de rádio.",
    lanterna:"A porta do farol exige a chave branca da vigia."
};
var notes = {
    diario:["Diário de Anselmo","A água já alcança o rádio. Escondi o volante na oficina e a chave das bombas na sala de cartas. No cofre de socorro, use os efetivos de cada turno.",
        "Manhã, 2 homens. Tarde, 6. Noite, 3. Hoje só eu respondi à chamada."],
    registro:["Livro de bordo","Cargas de sal. 14 h, 7 sacos. 05 h, 4 sacos. 11 h, 1 saco. A combinação segue a ordem das entregas, da primeira à última."],
    rota:["Rota das boias","Rume ao norte. Vire a estibordo, depois a boreste outra vez. Vire a bombordo duas vezes. Cada trecho vale um ponto na bússola.",
        "Estibordo ou boreste é direita. Bombordo é esquerda. O rumo muda a cada curva."],
    sinal:["Telegrama","A última transmissão de Anselmo ficou gravada em três grupos. Cada ponto vale um. Ignore os traços e leia os grupos da esquerda para a direita."]
};
var locks = {
    guincho:["GUINCHO DO CAIS","942","Carta, oficina e rádio. Confira o mapa.","O guincho solta o bote. Dentro da caixa de comando há uma chave de emergência para o baú do alojamento.","resgate"],
    socorro:["COFRE DE SOCORRO","263","Efetivo por turno. Veja o diário do átrio.","Oito cartuchos e um cantil de água doce. A tampa traz onze nomes riscados."],
    cofre:["COFRE DO ARQUIVO","417","Sacos em ordem de chegada. Consulte o livro.","A chave de cobre ainda está quente. A etiqueta diz SALA DE CARTAS.","cobre"],
    canal:["RECEPTOR DE RÁDIO","352","Conte os sinais curtos de cada grupo.","O rádio estala. 'Dalva, não siga a minha voz. Siga a luz.' Uma chave verde cai do receptor. Placa do rádio, 4.","vidro"],
    lacre:["CADEADO DO FAROL","684","Placas na ordem das estrelas. Veja o mapa.","O cadeado cede. A chave branca abre a porta da lanterna.","torre"]
};
var games = {
    portao:["PORTÃO DO CAIS",3,"Aponte as três agulhas para o alto.","As travas recuam. O portão do cais está aberto. Embarque pelo lado sul do bote."],
    pedido:["PEDIDO DE SOCORRO",2,"Envie SOS. S tem 3 breves e O tem 3 longos.","Do recife chegam duas vozes. A resposta traz o número 2. Trace um caminho entre os bancos de sal na sala de cartas."],
    recife:["RECIFE DE SAL",16,"Visite toda a água uma vez. Termine em X.","A carta revela um canal pelo setor 9. Para vencer a corrente, ajuste o lastro na oficina."],
    lastro:["LASTRO DO BOTE",6,"Escolha exatamente 3 pesos que somem 24 kg.","O ponteiro para na marca 4. O guincho nas máquinas pede os números da carta, da oficina e do rádio."],
    rumo:["ROSA DOS VENTOS",4,"Registre os cinco rumos da carta.","Uma chave de ferro sob o limbo da bússola. Na placa das cartas, 8.","ferro"],
    tubos:["TUBOS DA OFICINA",9,"Gire as curvas para ligar as duas pontas.","O vapor escapa. Você solta o volante vermelho que controla as bombas.","volante"],
    tanques:["BOMBAS DE LASTRO",3,"Transfira até restarem 4, 4 e 0 litros.","A passagem para o rádio escoa. A placa das bombas marca 6."],
    estrelas:["CONSTELAÇÃO",5,"Parta de A e trace cada linha uma única vez.","As estrelas revelam a ordem das placas do cadeado. Bombas, cartas, rádio."],
    aneis:["ANÉIS DA LANTERNA",3,"Pilha no eixo C. Menor sempre por cima.","O mecanismo encaixa. Agora acenda a grande lente."]
};
function goal(s) {
    var f = s.tower;
    if (f.luz) {
        if (!f.pedido) return "Rádio   /   Envie um SOS";
        if (!f.recife) return "Cartas   /   Trace o canal";
        if (!f.lastro) return "Oficina   /   Ajuste o lastro";
        if (!f.guincho) return "Máquinas   /   Libere o guincho";
        if (!f.bau) return "Alojamento   /   Abra o baú";
        if (!f.portao) return "Galpão   /   Abra o portão do cais";
        return "Galpão   /   Embarque para o resgate";
    }
    if (!f.otica) return "Alinhe os espelhos nas máquinas";
    if (!f.seen.atrio) return "Suba a escada nas máquinas";
    if (!f.cofre && (s.room !== "oficina" || f.tubos)) return "Arquivo   /   Abra o cofre de cobre";
    if (!f.rumo && (s.room !== "oficina" || f.tubos)) return "Cartas   /   Trace a rota das boias";
    if (!f.tubos) return "Oficina   /   Conecte os tubos";
    if (!f.tanques) return "Bombas   /   Drene a passagem";
    if (!f.canal) return "Rádio   /   Decifre o telegrama";
    if (!f.estrelas) return "Vigia   /   Una as estrelas";
    if (!f.lacre) return "Vigia   /   Abra o cadeado";
    if (!f.aneis) return "Lanterna   /   Ajuste os anéis";
    return "Toque na lente para acender o farol";
}

// N, L, S, O nos bits 0..3. Segue o fluxo desde a borda esquerda.
function flow(pipes) {
    var i = 0, incoming = 8, wet = [], out;
    while (!wet[i] && (pipes[i] & incoming)) {
        wet[i] = true;
        out = pipes[i] ^ incoming;
        if (i === 8 && out === 2) return {wet:wet, ok:true};
        if ((out === 8 && i%3 === 0) || (out === 2 && i%3 === 2)) break;
        i += out === 1 ? -3 : out === 2 ? 1 : out === 4 ? 3 : -1;
        incoming = out === 1 ? 4 : out === 2 ? 8 : out === 4 ? 1 : 2;
    }
    return {wet:wet, ok:false};
}
var edges = [[0,1],[1,2],[2,3],[3,0],[0,2],[1,3],[1,4],[4,2]];
// A luz muda o caminho de volta. Cada ponto usa a bancada da propria sala.
var rescue = {
    radio:["pedido","canal","luz"], cartas:["recife","rumo","pedido"], oficina:["lastro","tubos","recife"],
    maquinas:["guincho","console","lastro"], alojamento:["bau","bau","guincho"], galpao:["portao",[.4,3.4,1.26],"bau"]
};
var surge = {radio:[4.7,1.2,90], arquivo:[4.6,3.3,0], oficina:[6.1,3.4,180],
    atrio:[4.7,2.4,90], corredor:[7.1,1.4,0], galpao:[6.7,3.3,90]};
var weights = [2,5,7,9,11,13];
function weight(a) {
    var total=0;
    for(var i=0;i<a.length;i++) total+=weights[a[i]];
    return total;
}
var capacities = [8,5,3];
function create(id) {
    var m = {id:id, cursor:0, count:games[id][1]}, undo = [];
    function reset() {
        m.a = {portao:[6,5,5],pedido:[],recife:[0],lastro:[],rumo:[], tubos:[5,5,3,12,5,6,9,5,5], tanques:[8,0,0], estrelas:[0], aneis:[0,0,0]}[id];
        m.from = -1; m.used = 0; m.error = ""; undo = [];
    }
    reset();
    m.reset = reset;
    m.undo = function () {
        m.error = "";
        if (m.from >= 0) { m.from = -1; return; }
        if (undo.length) { var prev = undo.pop(); m.a = prev.a; m.used = prev.used; }
    };
    function save() {
        if (undo.length === 48) undo.shift();
        undo.push({a:m.a.slice(),used:m.used});
    }
    m.play = function (i) {
        var a = m.a, j, u, v, amount, from = m.from;
        m.error = ""; m.cursor = i;
        if (id==="portao") {
            save(); j=(i+1)%3; a[i]=(a[i]+1)%8; a[j]=(a[j]+7)%8;
            return a.join("")==="000";
        } else if (id === "pedido") {
            if (a.length===9) reset();
            save(); m.a.push(i);
            if (m.a.length<9) return false;
            if (m.a.join("")==="000111000") return true;
            m.error="Somente ruído. Envie de novo.";
        } else if (id === "recife") {
            u=a[a.length-1];
            if (i===5 || i===6 || a.indexOf(i)>=0 ||
                Math.abs(i%4-u%4)+Math.abs((i>>2)-(u>>2))!==1) {
                m.error="Navegue uma casa, sem diagonais."; return false;
            }
            if (i===4 && a.length!==13) { m.error="Ainda há água a explorar."; return false; }
            save(); a.push(i); return i===4;
        } else if (id === "lastro") {
            j=a.indexOf(i);
            if (j<0 && a.length===3) { m.error="Retire um peso antes de trocar."; return false; }
            save();
            if (j<0) a.push(i); else a.splice(j,1);
            return a.length===3 && weight(a)===24;
        } else if (id === "rumo") {
            if (a.length === 5) reset();
            save(); m.a.push(i);
            if (m.a.length < 5) return false;
            if (m.a.join("") === "01210") return true;
            m.error = "Rota incorreta. Tente outra vez.";
        } else if (id === "tubos") {
            save(); a[i] = (a[i] << 1 & 15) | (a[i] >> 3);
            return flow(a).ok;
        } else if (id === "estrelas") {
            u = a[a.length-1];
            for (j=0;j<edges.length;j++) {
                v = edges[j];
                if ((v[0]===u && v[1]===i) || (v[1]===u && v[0]===i)) {
                    if (m.used & (1<<j)) break;
                    save(); m.used |= 1<<j; a.push(i);
                    return a.length === edges.length+1;
                }
            }
            m.error = "Sem ligação livre. Desfaça um passo.";
        } else if (from < 0) {
            if (id === "aneis" ? a.indexOf(i)<0 : !a[i]) m.error = "Escolha uma origem ocupada.";
            else m.from = i;
        } else {
            m.from = -1;
            if (from === i) return false;
            if (id === "tanques") {
                amount = Math.min(a[from],capacities[i]-a[i]);
                if (!amount) { m.error = "Tanque cheio."; return false; }
                save(); a[from] -= amount; a[i] += amount;
                return a[0]===4 && a[1]===4;
            }
            u = a.indexOf(from); v = a.indexOf(i);
            if (v>=0 && u>v) { m.error = "Só cabe um anel menor por cima."; return false; }
            save(); a[u] = i;
            return a.join("") === "222";
        }
        return false;
    };
    return m;
}
module.exports = {wings:wings, rescue:rescue, surge:surge, weights:weights, weight:weight, rooms:rooms, keys:keys, hints:hints, notes:notes, locks:locks, games:games, goal:goal,
    create:create, flow:flow, edges:edges, capacities:capacities};
