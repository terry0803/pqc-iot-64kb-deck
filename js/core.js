/* 共用數學、緩動曲線、阻尼參數與格式化工具 */
(function () {
  'use strict';
  const D = window.Deck = {
    P: {},
    props: [],
    steps: [],
    DATA: window.DECK_DATA,
    NOTES: window.DECK_NOTES || {},
  };
  const Q = new URLSearchParams(location.search);
  D.EXPORT = Q.has('export');
  D.REDUCED = Q.has('reduced') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  D.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  D.sat = x => Math.min(1, Math.max(0, x));
  D.lerp = (a, b, t) => a + (b - a) * t;
  D.seg = (t, a, b) => D.sat((t - a) / (b - a));
  D.smooth = t => { t = D.sat(t); return t * t * (3 - 2 * t); };
  D.quint = t => { t = D.sat(t); return t * t * t * (t * (t * 6 - 15) + 10); };
  D.out3 = t => 1 - Math.pow(1 - D.sat(t), 3);
  D.out4 = t => 1 - Math.pow(1 - D.sat(t), 4);
  D.io = D.quint;

  D.rng = seed => () => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  D.int = n => Math.round(n).toLocaleString('en-US');

  /* 臨界阻尼參數：用於光影、透明溶解、開關動畫，前進後退跳幕皆無殘留 */
  D.param = (name, v0, T) => {
    D.P[name] = { v: v0, t: v0, d: v0, vel: 0, T: T || 0.45 };
  };
  D.v = name => (D.P[name] ? D.P[name].v : 0);
  D.stepParams = dt => {
    let moving = 0;
    for (const k in D.P) {
      const p = D.P[k];
      if (p.v === p.t && p.vel === 0) continue;
      const om = 2 / p.T, x = om * dt;
      const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const ch = p.v - p.t, tmp = (p.vel + om * ch) * dt;
      p.vel = (p.vel - om * tmp) * e;
      p.v = p.t + (ch + tmp) * e;
      if (Math.abs(p.v - p.t) < 1e-4 && Math.abs(p.vel) < 1e-3) {
        p.v = p.t; p.vel = 0;
      } else moving++;
    }
    return moving;
  };
  D.snapParams = () => {
    for (const k in D.P) { D.P[k].v = D.P[k].t; D.P[k].vel = 0; }
  };

  D.$ = id => document.getElementById(id);
  D.el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  D.esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
})();
