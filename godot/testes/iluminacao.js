// Espia a fronteira entre o modulo de efeitos e a API C3D real. Tambem roda no Duktape.
function comparar(a,b) {
    if (typeof b==="number" && typeof a==="number" && Math.abs(a-b)<0.00001) return;
    if (Array.isArray(a) && Array.isArray(b) && a.length===b.length) {
        for (var i=0;i<b.length;i++) comparar(a[i],b[i]);
        return;
    }
    throw Error(JSON.stringify(a)+" diferente de "+JSON.stringify(b));
}
function conferir(create,line) {
    var r=JSON.parse(line), hero={x:3.7,y:5.1,yaw:r[0],halo:function(){return this;}}, lights=[], ring, star, removed=false;
    var torch, burst=0, night=[];
    var g={now:0,data:{lights:[]},torch:function(t,o){if(t!==hero) throw Error("Lanterna");torch=o;},torchFlash:function(k){burst=k;},night:function(a,b){night.push(b);},light:function(i,l){lights[i]=l;},lightPower:function(i,color,p){lights[i].color=color;lights[i].power=p;},spawn:function(mesh,props){
        if (mesh==="estojo") {
            comparar([props.x,props.y,props.yaw],[hero.x,hero.y,hero.yaw]);
            if (props.clip!=="voo") throw Error("Trajetoria");
            return {done:function(){return false;}};
        }
        if (mesh==="clarao") {
            star=props;
            return {tilt:function(p,k){star.pitch=p;star.roll=k;return this;},
                attach:function(parent,bone){if (parent!==hero || bone!=="maoD") throw Error("Osso");},
                remove:function(){removed=true;}};
        }
        if (mesh!=="piso") throw Error(mesh);
        ring=props;
        return {shader:function(id){if(id!=="water") throw Error(id);return this;},
            move:function(x,y){ring.x=x;ring.y=y;return this;},
            ripple:function(x,y,h){ring.pulse=[x,y,h];},scale:function(k){ring.k=k;},remove:function(){}};
    }};
    var fx=create(g);
    fx.room(true,hero,true,false);
    fx.aim(hero,true);
    fx.step(hero,[0.2,0.1]);
    fx.fire(hero);
    if (!torch || torch.bone!=="cabeca" || !(burst>0)) throw Error("Clarao da sala");
    fx.lamps(0.5); fx.lamps(0.5); fx.lamps(0.25);
    comparar(night,[0.5,0.25]);
    comparar(lights[3].at,r[2]);
    comparar(lights[3].direction,r[3]);
    comparar(lights[3].color,r[11]);
    comparar(lights[3].outer,r[12]);
    comparar(lights[4].at,r[10]);
    comparar(lights[5].at,r[4]);
    comparar(ring.pulse,[r[6][0],r[6][1],r[13]]);
    comparar(ring.z,r[14]);
    comparar([star.x,star.y,star.z],r[8]);
    // Verifica os eixos locais X e Z da C3D (X e Y do Godot) apos Rz Ry Rx.
    var rad=Math.PI/180, a=Math.sin(star.roll*rad), b=Math.cos(star.roll*rad);
    var c=Math.sin(star.pitch*rad), d=Math.cos(star.pitch*rad), e=Math.sin(star.yaw*rad), f=Math.cos(star.yaw*rad);
    comparar([[f*d,e*d,-c],[f*c*b+e*a,e*c*b-f*a,d*b]].map(function(v){
        return v.map(function(x){return x*star.scale;});
    }),r[9]);
    g.now=r[1]; fx.update(); fx.wake(hero);
    comparar(ring.k,r[7]);
    comparar(lights[5]?lights[5].power:0,r[5]);
    if (!lights[5] && burst) throw Error("Sala clara apos o disparo");
    if (removed!==!lights[5]) throw Error("Clarao sem luz");
    if (r[1]>=50) comparar(lights[4].power,r[15]);
    fx.suspend();
    if (!removed || lights[3] || lights[5]) throw Error("Luzes ativas na mochila");
    fx.drain();
    g.now=0;
    fx.room(true,hero,false,false);
    g.now=r[1]; fx.update();
    if (r[1]>=50) comparar(lights[4].power,r[16]);
    fx.drain();
    if (lights[4]) throw Error("Reflexo apos drenagem");
}
if (typeof process!=="undefined") {
    var create=require(process.argv[2]+"/mare");
    var rows=require("node:fs").readFileSync(process.argv[3],"utf8").trim().split("\n");
    rows.forEach(function(line){conferir(create,line);});
    if (rows.length!==4752) throw Error("Trajeto incompleto");
    console.log("OK: "+rows.length+" comparacoes de mira, disparo, luz de retorno e ondas");
}
