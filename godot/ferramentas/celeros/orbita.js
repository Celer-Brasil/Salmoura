module.exports = function orbit(sea,scene,onHold,catalog,b) {
    var o={}, target=[0,0,0];
    gd_configurar(o,catalog,sea,[b.x,b.y,b.w,b.h]);
    target[2]=o.alvo;
    return {update:function(points,ms) {
        var fingers=[],i,p;
        for (i=0;i<points.length && i<2;i++) {
            p=points[i]; fingers.push([p.id,p.x,p.y]);
        }
        var held=gd_atualizar(o,fingers,ms);
        scene.camera(gd_posicao(o),target,catalog.focal);
        if (held && sea) onHold(points[0].x,points[0].y);
    }};
};
