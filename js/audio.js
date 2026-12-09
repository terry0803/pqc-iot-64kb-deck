/* 音效：全部用 WebAudio 即時合成，沒有音檔。第一次按鍵或點擊時才啟動（瀏覽器的規定）。匯出截圖時不出聲。 */
(function () {
  'use strict';
  const D = window.Deck, A = D.audio = { muted: false, ctx: null };
  function ctx() {
    if (D.EXPORT) return null;
    if (!A.ctx) {
      try {
        A.ctx = new (window.AudioContext || window.webkitAudioContext)();
        A.master = A.ctx.createGain(); A.master.gain.value = 0.55;
        const comp = A.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
        A.master.connect(comp); comp.connect(A.ctx.destination);
      } catch (e) { return null; }
    }
    if (A.ctx.state === 'suspended') A.ctx.resume();
    return A.ctx;
  }
  A.unlock = ctx;
  function tone(c, t, dur, type, f0, f1, g, dest) {
    const o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + Math.min(0.012, dur * 0.2)); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(dest || A.master); o.start(t); o.stop(t + dur + 0.02);
  }
  let nbuf = null;
  function noise(c, t, dur, g, type, f0, f1, q, dest) {
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain();
    s.buffer = nbuf; s.loop = true; f.type = type; f.Q.value = q || 0.8; f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + Math.min(0.02, dur * 0.25)); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(v); v.connect(dest || A.master); s.start(t); s.stop(t + dur + 0.02);
  }
  let tickGain = null;
  const S = {
    page: (c, t) => { tone(c, t, 0.09, 'sine', 190, 110, 0.22); noise(c, t, 0.035, 0.07, 'bandpass', 1800, 900, 1.5); },               // 翻頁：木頭輕輕一碰
    tear: (c, t) => { noise(c, t, 0.55, 0.28, 'bandpass', 3400, 700, 0.9); noise(c, t + 0.05, 0.3, 0.16, 'highpass', 5000, 2500); tone(c, t + 0.1, 1.1, 'sine', 95, 42, 0.3); },   // 紙撕開、鏡頭推進
    unlock: (c, t) => { tone(c, t, 0.045, 'square', 1700, 1500, 0.1); tone(c, t + 0.09, 0.06, 'square', 2300, 2000, 0.12); noise(c, t + 0.09, 0.05, 0.1, 'bandpass', 3000, 2000, 2); tone(c, t + 0.18, 0.5, 'sawtooth', 104, 98, 0.1); }, // 電子鎖喀嚓、低鳴
    thud: (c, t) => { tone(c, t, 0.4, 'sine', 82, 38, 0.6); noise(c, t, 0.14, 0.3, 'lowpass', 700, 180); tone(c, t + 0.01, 0.1, 'triangle', 240, 120, 0.12); },            // 金屬悶響
    spark: (c, t) => { noise(c, t, 0.06, 0.07, 'highpass', 6000, 3000); },
    pass: (c, t) => { tone(c, t, 0.14, 'sine', 523, 523, 0.14); tone(c, t + 0.12, 0.26, 'sine', 784, 784, 0.14); },                           // 屋主確認：兩個往上的音
    zap: (c, t) => { tone(c, t, 0.16, 'sawtooth', 900, 180, 0.09); noise(c, t, 0.1, 0.08, 'bandpass', 2600, 900, 3); },
    brake: (c, t) => { tone(c, t, 1.0, 'sawtooth', 460, 52, 0.16); tone(c, t, 1.0, 'sine', 230, 40, 0.2); tone(c, t + 0.95, 0.9, 'sine', 55, 50, 0.5); },   // 降頻急停，再一聲低頻
    chord: (c, t) => { [261.63, 329.63, 392.0, 523.25].forEach((f, i) => { tone(c, t + i * 0.035, 1.9, 'sine', f, f, 0.16); tone(c, t + i * 0.035, 1.2, 'triangle', f * 2, f * 2, 0.03); }); },   // 大三和弦
    ticks: (c, t) => {                                                                                                                       // 窮舉：又快又細的滴答，越來越密再收掉
      S.stopTicks();
      const g = tickGain = c.createGain(); g.gain.value = 1; g.connect(A.master);
      let i = 0; const N = 260;
      (function more() {                                                                                                                     // 一次只排接下來 0.7 秒的聲音，免得換幕那一格卡住
        if (tickGain !== g) return;
        for (; i < N; i++) { const u = i / N, tt = t + 6.6 * Math.pow(u, 0.82); if (tt > c.currentTime + 0.7) break; tone(c, tt, 0.018, 'square', 2200 + (i % 7) * 260, 1800, 0.028 + 0.02 * u, g); }
        if (i < N) setTimeout(more, 250);
      })();
    },
    stopTicks: () => { if (tickGain) { try { tickGain.gain.cancelScheduledValues(0); tickGain.gain.value = 0; tickGain.disconnect(); } catch (e) { } tickGain = null; } },
    alert: (c, t) => { tone(c, t, 0.5, 'sine', 98, 92, 0.4); }
  };
  A.play = name => { if (D.EXPORT || !S[name]) return; if (name === 'stopTicks') return S.stopTicks(); if (A.muted) return; const c = ctx(); if (c) S[name](c, c.currentTime + 0.01); };
  A.toggle = () => { A.muted = !A.muted; if (A.muted) S.stopTicks(); if (A.master) A.master.gain.value = A.muted ? 0 : 0.55; return A.muted; };
})();
