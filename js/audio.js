window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Audio = (function () {
  let ctx = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  }

  function playTone(freq, duration, type, gainPeak) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  function playPluck(matchedRatio) {
    const baseFreq = 220;
    const freq = matchedRatio ? baseFreq / matchedRatio.value : 196;
    playTone(freq, 0.45, "triangle", 0.18);
    if (matchedRatio) {
      setTimeout(() => playTone(freq * 1.5, 0.35, "sine", 0.1), 60);
    }
  }

  function playFail() {
    playTone(140, 0.35, "sawtooth", 0.15);
    setTimeout(() => playTone(95, 0.45, "sawtooth", 0.12), 110);
  }

  function playVictory() {
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((n, i) => {
      setTimeout(() => playTone(n, 0.4, "triangle", 0.14), i * 100);
    });
  }

  return {
    playPluck,
    playFail,
    playVictory,
  };
})();
