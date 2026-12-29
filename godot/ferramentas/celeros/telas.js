// Adaptadores das folhas e da camera. Posicoes, comandos e gestos vem do GDScript.
var m={comandos:[],c:catalog,pal:palette};
function draw(nome,s) {
    m.r=pages[nome];
    gd_exibir(m,nome,s);
    c3dCanvas(System,m.comandos);
}
function inside(nome,id,p) {
    return !!p && gd_dentro(m,pages[nome][id],p.x,p.y);
}
function menu(s,p) {
    m.r=pages.Menu;
    return p ? gd_alvo_menu(m,s,p.x,p.y) : -1;
}
function item(s,p,ok) {
    m.r=pages.Pertences;
    return gd_acao_item(m,s,p?p.x:-1,p?p.y:-1,!!ok);
}
function preview() {
    m.r=pages.Pertences;
    var b=gd_miniatura(m);
    return {x:b[0],y:b[1],w:b[2],h:b[3]};
}
module.exports={draw:draw,inside:inside,menu:menu,item:item,preview:preview,
    pages:pages,catalog:catalog,navigate:function(s,dx,dy){ return gd_navegar(m,s,dx,dy); }};
