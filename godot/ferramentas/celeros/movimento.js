// Conversao de unidades e entradas da C3D. As decisoes vem de acoes.gd.
function create() {
    var s = {};
    function reset() { gd_soltar(perfil,s); }
    reset();
    function read(pad,x,y,digital) {
        var radius = gd_intensidade(perfil,x,y,digital || 0);
        if (!radius) return;
        var length = Math.sqrt(x*x+y*y);
        pad.x = x*radius/length; pad.y = y*radius/length;
        pad.radius = radius; pad.on = true;
    }
    function arrive(pad,yaw) {
        gd_chegar(perfil,s,pad.on ? pad.x : 0,pad.on ? pad.y : 0,yaw);
    }
    function update(pad,view,ms) {
        if (!pad.on) { reset(); return; }
        gd_orientar(perfil,s,pad.x/pad.radius,pad.y/pad.radius,pad.radius,view.right[0],view.right[1],ms);
        pad.wx = s.wx; pad.wy = s.wy; pad.guided = s.guiado; pad.run = s.correndo;
    }
    return {read:read,update:update,reset:reset,arrive:arrive};
}

function createDodge() {
    var s = {};
    gd_preparar_esquiva(perfil,s);
    function move(ms,advance) {
        var d = gd_deslizar(perfil,s,ms);
        if (d <= 0) return false;
        var n = Math.ceil(d/.18);
        for (var i=0;i<n;i++) advance(s.dx*d/n,s.dy*d/n);
        return true;
    }
    return {start:function(now,angle) {return gd_esquivar(perfil,s,now,angle);}, move:move,
        safe:function() {return gd_protegido(perfil,s);},
        active:function() {return s.tempo < perfil.duracao_esquiva;},
        charge:function(now) {return gd_carga(perfil,s,now);}
    };
}
module.exports.create = create;
module.exports.createDodge = createDodge;
