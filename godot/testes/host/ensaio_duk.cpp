/** @file ensaio_duk.cpp
 *  @brief Executa main.js sem FS e Storage e desenha a entrada de cada sala
 *  no nucleo nativo. O painel e o relogio sao simulados no host.
 */
#include "../../ferramentas/s31/background.h"
#include "host.h"
#include "duktape.h"
#include <fstream>
#include <iostream>
#include <iterator>

extern "C" duk_bool_t celer_exec_timeout_check(void*) { return 0; }

static Host host(704,528);
static std::string dir;

static std::string readScript(const std::string& name) {
    std::ifstream file(dir+"/"+name+".js");
    return {std::istreambuf_iterator<char>(file), {}};
}

static duk_ret_t script(duk_context* ctx) {
    const auto src = readScript(duk_require_string(ctx,0));
    if (src.empty()) return DUK_RET_ERROR;
    duk_push_lstring(ctx,src.data(),src.size());
    return 1;
}

static duk_ret_t loadFile(duk_context* ctx) {
    const unsigned offset = duk_require_uint(ctx,1);
    std::string path = dir+duk_require_string(ctx,2);
    std::ifstream file(path,std::ios::ate|std::ios::binary);
    if (!file || offset >= 2600*1024 || file.tellg()>2600*1024-offset || !host.file(path,offset))
        return DUK_RET_ERROR;
    duk_push_uint(ctx,unsigned(file.tellg()));
    return 1;
}

static duk_ret_t native(duk_context* ctx) {
    int op = duk_require_int(ctx,1), k = duk_require_int(ctx,2), v = duk_require_int(ctx,3);
    auto* m = host.memory.data();
    unsigned result;
    switch (op) {
        case 0: result = core_set(m,k,v); break;
        case 1: result = core_get(m,k,v); break;
        case 3: result = core_slide(m,k,v); break;
        case 4: result = core_sight(m,k,v); break;
        default: return DUK_RET_ERROR;
    }
    duk_push_uint(ctx,result);
    return 1;
}

static duk_ret_t draw(duk_context* ctx) {
    if (duk_require_int(ctx,1)!=2 || duk_require_int(ctx,6)!=704 || duk_require_int(ctx,7)!=528 ||
        !host.draw(duk_require_int(ctx,2)) || core_get(host.memory.data(),2,0))
        return DUK_RET_ERROR;
    duk_push_uint(ctx,1);
    return 1;
}

int main(int argc, char** argv) {
    if (argc!=2) return 2;
    dir = argv[1];
    auto* ctx = duk_create_heap_default();
    if (!ctx) return 2;
    auto add = [&](const char* key, duk_c_function fn, int n) {
        duk_push_c_function(ctx,fn,n);
        duk_put_global_string(ctx,key);
    };
    add("script",script,1);
    add("loadFile",loadFile,3);
    add("native",native,4);
    add("draw",draw,8);
    std::string source = R"JS(
var cache={},ticks=0,closed=false,exited=false,hud=false;
function require(id) {
    if (!cache[id]) {
        var m={exports:{}};
        Function("module","require",script(id))(m,require);
        cache[id]=m.exports;
    }
    return cache[id];
}
function noop(){}
var System={
    nativeLoad:function(){return 1;}, nativeFree:function(){closed=true;},
    nativeCall:native, nativeLoadFile:loadFile, nativeScreen:draw,
    appDir:function(){return "";}, setNativeCanvas:function(){return true;},
    screenWidth:function(){return 1024;}, screenHeight:function(){return 600;},
    getInfo:function(){return {board:"guition-s31",hasNative:true};},
    print:function(msg){throw Error(msg);}, millis:function(){return ticks*22;},
    exitApp:function(){exited=true;},keepAwake:noop,delay:noop,
    getTouches:function(){
        if (++ticks>55) throw Error("O ensaio nao encerrou");
        return ticks>=45 ? [{id:1,x:80,y:72}] : [];
    },
    drawString:function(msg){if(msg==="ENSAIO SEM SAVE") hud=true;}
};
("fillGradient drawWideLine fillSmoothRoundRect fillSmoothCircle fillRect fillScreen drawRect "+
 "fillCircle drawCircle fillTriangle drawLine fillRoundRect setTextColor setTextSize setTextDatum present")
 .split(" ").forEach(function(k){System[k]=noop;});
)JS";
    source += readScript("main");
    source += "\nif (!closed || !exited || !hud) throw Error('Ensaio incompleto');";
    int status = duk_peval_lstring(ctx,source.data(),source.size());
    if (status) std::cerr << duk_safe_to_string(ctx,-1) << "\n";
    duk_destroy_heap(ctx);
    return status || host.frame<40;
}
