/* Hit effects are synthesised live; ultimate moves play the fighter's own sound file plus a spoken shout. */
(function () {
  'use strict';
  let ctx = null;
  const cache = {};

  function tone(freq, endFreq, dur, type, gain) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  }
  function noise(dur, gain, cutoff) {
    if (!ctx) return;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf;
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    g.gain.value = gain;
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  }

  window.SFX = {
    unlock(urls) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !ctx) ctx = new AC();
      if (ctx) ctx.resume();
      urls.forEach((u) => { cache[u] = new Audio(u); cache[u].preload = 'auto'; });
    },
    swing() { noise(0.12, 0.12, 1800); },
    hit(heavy) { noise(heavy ? 0.25 : 0.12, heavy ? 0.8 : 0.5, 900); tone(heavy ? 140 : 220, 40, heavy ? 0.25 : 0.12, 'square', 0.18); },
    block() { tone(620, 300, 0.09, 'triangle', 0.25); },
    jump() { tone(220, 460, 0.12, 'sine', 0.12); },
    special() { tone(300, 1100, 0.3, 'sawtooth', 0.12); },
    bell() { tone(880, 860, 0.7, 'triangle', 0.3); },
    ultimate(url) {
      const a = cache[url] || new Audio(url);
      a.currentTime = 0;
      a.volume = 0.9;
      a.play().catch(() => {});
    },
    say(text, pitch, rate) {
      if (!window.speechSynthesis) return;
      const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g, ''));
      const voice = speechSynthesis.getVoices().find((v) => /^(ne|hi)/i.test(v.lang));
      if (voice) { u.voice = voice; u.lang = voice.lang; }
      u.pitch = Number(pitch) || 1;
      u.rate = Number(rate) || 1;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    },
    hush() { if (window.speechSynthesis) speechSynthesis.cancel(); },
  };
})();
