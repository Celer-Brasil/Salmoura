/** @file Verifica o modulo minificado no Duktape do CelerOS, acao a acao. */
#include <fstream>
#include <iostream>
#include <iterator>
#include <string>
#include "duktape.h"

extern "C" duk_bool_t celer_exec_timeout_check(void*) { return 0; }

int main(int argc, char** argv) {
    if (argc != 3 && argc != 4) return 2;
    std::ifstream module(argv[1]), trace(argv[2]);
    if (!module || !trace) return 2;
    std::string code = "(function(){var module={exports:{}}; (function(module){\n";
    code.append(std::istreambuf_iterator<char>(module), {});
    if (argc == 4) {
        std::ifstream runner(argv[3]);
        if (!runner) return 2;
        code += "\n})(module);\n";
        code.append(std::istreambuf_iterator<char>(runner), {});
        code += "\nreturn function(line){conferir(module.exports,line);};})()";
    } else code += R"JS(
    })(module);
    var m;
    return function(line) {
        var r=JSON.parse(line), action=r[1], won=false;
        if(!m || m.id!==r[0]) m=module.exports.create(r[0]);
        if(action<=-100) m.advance(-100-action); else if(action===-2) m.reset();
        else if(action===-1) m.undo();
        else won=m.play(action);
        var got=[won,m.a,m.from,m.used,m.error];
        if(JSON.stringify(got)!==JSON.stringify(r.slice(2))) throw Error(JSON.stringify(got));
    };
    })())JS";
    duk_context* ctx = duk_create_heap_default();
    if (!ctx) return 2;
    int status = duk_peval_lstring(ctx, code.data(), code.size());
    std::string line;
    unsigned actions = 0;
    while (!status && std::getline(trace, line)) {
        ++actions;
        duk_dup(ctx, -1);
        duk_push_lstring(ctx, line.data(), line.size());
        status = duk_pcall(ctx, 1);
        if (!status) duk_pop(ctx);
    }
    if (status) std::cerr << "Falha Duktape " << actions << " " << line << " " << duk_safe_to_string(ctx, -1) << "\n";
    duk_destroy_heap(ctx);
    if (status || actions < (argc == 4 ? 4300u : 5100u) || !trace.eof()) return 1;
    std::cout << "OK: " << actions << " transicoes no Duktape do firmware (host)\n";
    return 0;
}
