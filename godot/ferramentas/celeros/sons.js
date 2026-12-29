    // Janela de prioridade apenas depois de o firmware aceitar o efeito.
    var lastSound = 0, soundPriority = 0, soundWindow = 0;
    function sfx(id) {
        var cue = SOUND[id];
        if (!cue || !cue.enabled || typeof S.sfx !== "function") return;
        var now = S.millis();
        if (!gd_permitir(null,soundPriority,now-lastSound,soundWindow,cue.priority)) return;
        if (S.sfx(cue.tones)>0) {
            lastSound=now;
            soundWindow=cue.protect;
            soundPriority=cue.priority;
        }
    }
