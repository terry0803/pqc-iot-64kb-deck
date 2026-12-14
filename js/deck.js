/* 統一單軸線性相機軌道與狀態機：
   - 徹底移除球座標甩飛 Bug（zoomAt）與漏掉 ox 的殘缺 FLY
   - 跨數量級縮放採「直線對數進度參數化 w(u) = (r^u - 1) / (r - 1)」，保持等速視覺縮放且 100% 沿直線前進、零迴力鏢、零偏移漂移
   - 完整相容 export_pptx.py（Deck.manual / Deck.advance / Deck.go / Deck.settle / Deck.ready） */
(function () {
  'use strict';
  const D = window.Deck, BIG = 1e6;
  const S = D.state = { step: 0, build: 0, settled: false };
  D.time = 0;

  let clocks = [], last = 0, pr = 1, t0talk = null, started = false;
  let rail = null; // 當前執行中的單線性相機軌道 { from, to, dur, t, linear }

  function curCamSnap() {
    return {
      p: [D.v('cam.px'), D.v('cam.py'), D.v('cam.pz')],
      t: [D.v('cam.tx'), D.v('cam.ty'), D.v('cam.tz')],
      fov: D.v('cam.fov'),
      ox: D.v('cam.ox'),
      oy: D.v('cam.oy'),
    };
  }

  function applyCam(c) {
    const m = { px: c.p[0], py: c.p[1], pz: c.p[2], tx: c.t[0], ty: c.t[1], tz: c.t[2], fov: c.fov || 36, ox: c.ox || 0, oy: c.oy || 0 };
    for (const k in m) {
      const P = D.P['cam.' + k];
      P.v = P.t = m[k];
      P.vel = 0;
    }
  }

  /* 沿直線執行等光學速率插值（跨數量級時視覺速度平滑均勻，零軌道甩飛） */
  function evalRail(r, rawX) {
    const u = D.quint(rawX);
    let w = u;
    if (!r.linear) {
      const d0 = Math.hypot(r.from.p[0] - r.from.t[0], r.from.p[1] - r.from.t[1], r.from.p[2] - r.from.t[2]);
      const d1 = Math.hypot(r.to.p[0] - r.to.t[0], r.to.p[1] - r.to.t[1], r.to.p[2] - r.to.t[2]);
      const ratio = d1 / Math.max(1e-5, d0);
      if (ratio < 0.35 || ratio > 2.8) {
        w = (Math.pow(ratio, u) - 1) / (ratio - 1);
      }
    }
    return {
      p: [D.lerp(r.from.p[0], r.to.p[0], w), D.lerp(r.from.p[1], r.to.p[1], w), D.lerp(r.from.p[2], r.to.p[2], w)],
      t: [D.lerp(r.from.t[0], r.to.t[0], w), D.lerp(r.from.t[1], r.to.t[1], w), D.lerp(r.from.t[2], r.to.t[2], w)],
      fov: D.lerp(r.from.fov, r.to.fov, u),
      ox: D.lerp(r.from.ox, r.to.ox, u),
      oy: D.lerp(r.from.oy, r.to.oy, u),
    };
  }

  D.T = (n, i) => (clocks[n - 1] ? clocks[n - 1][i || 0] : -1);

  function applyTargets(instant) {
    const step = D.steps[S.step];
    for (const k in D.P) {
      if (!k.startsWith('cam.')) D.P[k].t = D.P[k].d;
    }
    let cam = null, sram = null;
    for (let i = 0; i <= S.build; i++) {
      const b = step.builds[i];
      if (b.set) for (const k in b.set) if (D.P[k]) D.P[k].t = b.set[k];
      if (b.cam) cam = b.cam;
      if (b.sram) sram = b.sram;
    }
    if (sram && D.MICRO) D.MICRO.setProfile(sram);
    if (cam) {
      if (instant || D.REDUCED || !started) {
        rail = null;
        applyCam(cam);
      } else {
        const bCur = step.builds[S.build];
        rail = {
          from: curCamSnap(),
          to: { p: cam.p, t: cam.t, fov: cam.fov || 36, ox: cam.ox || 0, oy: cam.oy || 0 },
          dur: Math.max(0.45, bCur.dur || 1.6),
          t: 0,
          linear: !!bCur.linear,
        };
      }
    }
    if (instant || D.REDUCED) D.snapParams();
  }

  D.go = (si, bi, o) => {
    o = o || {};
    const prev = S.step, step = D.steps[si], changed = si !== prev || !started;
    bi = bi === 'last' ? step.builds.length - 1 : Math.max(0, Math.min(step.builds.length - 1, bi | 0));
    S.step = si; S.build = bi; S.settled = false;
    const c = clocks[si];
    for (let i = 0; i < c.length; i++) {
      if (i > bi) c[i] = -1;
      else if (o.forward && !o.instant && !D.REDUCED && i === bi) c[i] = 0;
      else c[i] = BIG;
    }
    applyTargets(o.instant);
    document.body.classList.toggle('instant', !!o.instant || D.REDUCED);
    if (changed) D.hud.setStep(step, o.instant);
    D.hud.setBuild(step, bi, o.instant || D.REDUCED, o.forward);
    D.hud.notes(step, bi);
    const h = '#' + step.id + (bi ? '/' + bi : '');
    if (location.hash !== h) history.replaceState(null, '', h);
    if (o.forward && !o.instant) {
      const b = step.builds[bi];
      if (D.audio) D.audio.play(b.sound || 'page');
      if (t0talk == null && si > 0) t0talk = performance.now();
    }
    started = true;
  };

  D.next = () => {
    const step = D.steps[S.step];
    if (S.build < step.builds.length - 1) D.go(S.step, S.build + 1, { forward: true });
    else if (S.step < D.steps.length - 1) D.go(S.step + 1, 0, { forward: true });
  };
  D.prev = () => {
    if (S.build > 0) D.go(S.step, S.build - 1, {});
    else if (S.step > 0) D.go(S.step - 1, 'last', {});
  };
  D.jump = (si, bi) => D.go(si, bi || 0, { forward: true });

  D.settle = () => {
    const step = D.steps[S.step];
    const c = clocks[S.step];
    for (let i = 0; i <= S.build; i++) c[i] = BIG;
    rail = null;
    let cam = null;
    for (let i = 0; i <= S.build; i++) if (step.builds[i].cam) cam = step.builds[i].cam;
    if (cam) applyCam(cam);
    D.snapParams();
    S.settled = true;
    document.body.classList.add('instant');
  };

  function hash() {
    const m = location.hash.match(/^#(step-\d\d-[a-z-]+)(?:\/(\d+|last))?/);
    if (!m) return null;
    let i = D.steps.findIndex(s => s.id === m[1]);
    if (i < 0) i = D.steps.findIndex(s => s.id.slice(0, 7) === m[1].slice(0, 7));
    return i < 0 ? null : [i, m[2] === 'last' ? 'last' : +(m[2] || 0)];
  }

  function resize() {
    const W = innerWidth, H = innerHeight, w = Math.min(W, H * 16 / 9), h = w * 9 / 16, k = w / 1920;
    document.documentElement.style.setProperty('--u', k + 'px');
    D.hud.setScale(k);
    pr = D.EXPORT ? 2 : Math.min(window.devicePixelRatio || 1, 2) * (D.prScale || 1);
    D.world.resize(Math.round(w), Math.round(h), pr);
  }

  D.manual = on => { D.MANUAL = !!on; };
  D.advance = dt => {
    tick(dt, performance.now());
  };

  function tick(dt, now) {
    D.time += dt; D.dt = dt;
    const c = clocks[S.step];
    for (let i = 0; i <= S.build; i++) if (c[i] >= 0 && c[i] < BIG) c[i] += dt;

    let moving = D.stepParams(dt);
    if (rail) {
      rail.t += dt;
      const x = Math.min(1, rail.t / rail.dur);
      applyCam(evalRail(rail, x));
      if (x >= 1) rail = null;
      else moving++;
    }

    for (const p of D.props) p.update(dt);
    D.world.frame();
    D.hud.frame();

    S.settled = moving === 0 && !rail;
    if (t0talk != null) D.hud.clock((now - t0talk) / 1000, 17 * 60);
    D.frames = (D.frames || 0) + 1;
  }

  let slowAcc = 0, slowN = 0, slowRuns = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = (now - last) / 1000; last = now;
    if (D.MANUAL) return;
    tick(Math.min(0.05, Math.max(0, raw)), now);
    /* 連續 90 格平均低於每秒 38 格，就把解析度降一級；視窗不在前面（raw 很大）的那幾格不算 */
    if (!D.EXPORT && raw > 0 && raw < 0.2) {
      slowAcc += raw; slowN++;
      if (slowN >= 90) {
        slowRuns = slowAcc / slowN > 1 / 38 ? slowRuns + 1 : 0;
        if (slowRuns >= 2 && (D.prScale || 1) > 0.55) { D.prScale = (D.prScale || 1) - 0.15; D.prLowered = D.prScale; slowRuns = 0; resize(); }
        slowAcc = 0; slowN = 0;
      }
    }
  }

  function start() {
    try {
      D.world.init(D.$('gl'));
    } catch (err) {
      const ld = D.$('loading');
      if (ld) ld.textContent = '無法啟動 3D 畫面（請開啟瀏覽器硬體加速，或改閱投影片 PDF）';
      return;
    }
    for (const p of D.props) p.init(D.world.scene);
    D.steps.forEach((s, n) => { clocks[n] = s.builds.map(() => -1); });
    D.hud.init();
    D.hud.clock(0, 17 * 60);
    resize();
    addEventListener('resize', resize);

    const h = hash();
    const first = [h ? h[0] : 0, h ? h[1] : 0];
    D.go(first[0], first[1], { instant: true });
    D.settle();

    addEventListener('hashchange', () => {
      const g = hash();
      if (g) { D.go(g[0], g[1], { instant: true }); D.settle(); }
    });
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (D.audio) D.audio.unlock();
      const k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); D.next(); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); D.prev(); }
      else if (k === 'Home') D.go(0, 0, { instant: true });
      else if (k === 'End') D.go(D.steps.length - 1, 'last', { instant: true });
      else if (k === 'o' || k === 'O') D.hud.drawer();
      else if (k === 'm' || k === 'M') D.$('mute').classList.toggle('off', D.audio.toggle());
      else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
      else if (k === 'p' || k === 'P') D.hud.presenter();
      else if (k === 'r' || k === 'R') D.go(S.step, 0, { forward: true });
      else if (k === 'Escape') D.hud.drawer(false);
    });
    D.$('stage').addEventListener('click', e => {
      if (D.audio) D.audio.unlock();
      if (e.target.closest('#presenter, #topr, #drawer')) return;
      if (D.$('drawer').classList.contains('open')) { D.hud.drawer(false); return; }
      const r = D.$('stage').getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x < 0.14) D.prev(); else if (x > 0.28) D.next();
    });

    last = performance.now();
    requestAnimationFrame(frame);
    /* 等別墅的光照貼圖都讀完才算準備好（截圖、匯出的程式會等 Deck.ready） */
    Promise.all(D.waits || []).then(() => {
      /* 暖機：每一幕先各畫一格（畫面還沒淡入，看不到），顯示卡把著色器和貼圖都準備好，之後換幕第一次出現新東西才不會卡一下 */
      const t0 = performance.now();
      for (let si = 0; si < D.steps.length; si++) {
        for (let bi = 0; bi < D.steps[si].builds.length; bi++) { D.go(si, bi, { instant: true }); D.settle(); tick(1 / 60, t0); }
      }
      D.go(first[0], first[1], { instant: true });
      D.settle();
      tick(1 / 60, t0);
      D.warmMs = Math.round(performance.now() - t0);
      last = performance.now();
      D.$('stage').classList.add('ready');
      D.ready = true;
    });
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start);
  else start();
})();
