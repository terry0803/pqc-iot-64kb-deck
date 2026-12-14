/* 文字覆蓋層、SVG 追蹤引線、Powers of Ten 光學尺度尺、講者小抄與導覽抽屜 */
(function () {
  'use strict';
  const D = window.Deck, Hd = D.hud = {}, esc = D.esc;
  let els = [], tags = [], u = 1;

  const cls = s => 'el t-' + s.t + (s.tone ? ' ' + s.tone : '') + (s.cls ? ' ' + s.cls : '');
  const CARD = { strip: 1, points: 1 };
  const R = {
    title: s => `${s.eyebrow ? `<div class="eb">${s.eyebrow}</div>` : ''}<h1>${s.text}</h1>${s.sub ? `<p>${s.sub}</p>` : ''}`,
    strip: s => s.cells.map(c => `<div class="cell ${c.tone || ''}"><div class="k">${c.k || ''}</div>${c.big != null ? `<div class="big">${c.big}</div>` : ''}<div class="v">${c.v || ''}</div></div>`).join(''),
    figs: s => s.items.map(c => `<div class="fig ${c.tone || ''}"><div class="big">${c.big}</div><div class="k">${c.k || ''}</div><div class="v">${c.v || ''}</div></div>`).join(''),
    legend: s => s.items.map(c => `<span class="${c.tone || ''}"><b>${c.big}</b>${c.v}</span>`).join(''),
    points: s => s.items.map(c => `<div class="pt ${c.tone || ''}"><div class="k">${c.k}</div><div class="v">${c.v}</div></div>`).join(''),
    text: s => s.html,
    cite: s => s.html,
  };

  /* 依據實際相機距離動態格式化光學空間尺度 */
  function formatScale(distMeters) {
    if (distMeters >= 1000) return (distMeters / 1000).toFixed(1) + ' 公里';
    if (distMeters >= 10)   return Math.round(distMeters) + ' 公尺';
    if (distMeters >= 1)    return distMeters.toFixed(1) + ' 公尺';
    if (distMeters >= 0.05) return Math.round(distMeters * 100) + ' 公分';
    return Math.max(1, Math.round(distMeters * 1000)) + ' 毫米';
  }

  Hd.init = () => {
    for (const e of document.querySelectorAll('#topr .key')) {
      e.addEventListener('click', ev => {
        ev.stopPropagation();
        D.audio.unlock();
        if (e.dataset.k === 'o') Hd.drawer();
        else if (e.dataset.k === 'r') D.go(D.state.step, 0, { forward: true });
        else if (e.dataset.k === 'p') Hd.presenter();
        else D.$('mute').classList.toggle('off', D.audio.toggle());
      });
    }
    Hd.stage = D.$('stage');
    Hd.panels = D.$('panels');
    Hd.labels = D.$('labels');
    Hd.leaders = D.$('leaders');
    Hd.sbVal = D.$('sbVal');

    let idle = 0;
    const wake = () => {
      Hd.stage.classList.add('awake');
      clearTimeout(idle);
      idle = setTimeout(() => Hd.stage.classList.remove('awake'), 2000);
    };
    addEventListener('mousemove', wake);
    addEventListener('pointerdown', wake);

    const list = D.$('drawerList');
    let act = 0;
    D.steps.forEach((s, i) => {
      if (s.act !== act) {
        act = s.act;
        list.appendChild(D.el('div', 'grp', D.ACTS[act]));
      }
      const it = D.el('div', 'it', `<b>${String(i + 1).padStart(2, '0')}</b><span>${s.name}</span>`);
      it.addEventListener('click', e => { e.stopPropagation(); D.jump(i, 0); Hd.drawer(false); });
      list.appendChild(it);
      s._nav = it;
    });
  };

  Hd.setScale = k => { u = k; };

  Hd.setStep = (step, instant) => {
    for (const e of els) {
      e.dom.classList.remove('on');
      e.dom.classList.add('out');
      const dom = e.dom;
      setTimeout(() => dom.remove(), instant ? 0 : 300);
    }
    for (const t of tags) {
      t.dom.remove();
      if (t.line) { t.line.remove(); t.dot.remove(); }
    }
    els = (step.hud || []).map(s => {
      const card = s.card != null ? s.card : !!CARD[s.t];
      const dom = D.el('div', cls(s) + (card ? ' cardy' : ''), R[s.t](s));
      dom.style.left = `calc(${s.x} * var(--u))`;
      dom.style.top = `calc(${s.y} * var(--u))`;
      if (s.w) dom.style.width = `calc(${s.w} * var(--u))`;
      Hd.panels.appendChild(dom);
      return { s, dom };
    });
    tags = (step.tags || []).map(s => {
      const tone = s.tone || '';
      const dom = D.el('div', 'tag ' + tone + ' ' + (s.cls || ''), s.text + (s.sub ? `<small>${s.sub}</small>` : ''));
      Hd.labels.appendChild(dom);
      const t = { s, dom, tone };
      if (s.leader !== false) {
        t.line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        t.dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        t.dot.setAttribute('r', 4.5);
        if (tone) { t.line.classList.add(tone); t.dot.classList.add(tone); }
        Hd.leaders.appendChild(t.line);
        Hd.leaders.appendChild(t.dot);
      }
      return t;
    });
    void Hd.panels.offsetHeight;

    D.steps.forEach(s => s._nav.classList.toggle('cur', s === step));
    const idx = D.steps.indexOf(step);
    const an = D.ACTS[step.act].split('　');
    D.$('page').innerHTML = `<b>${String(idx + 1).padStart(2, '0')} / ${D.steps.length}</b>${an[0]}<i></i>${an[1] || ''}`;
    D.$('tabs').innerHTML = step.builds.map((b, k) => b.tab ? `<span data-k="${k}"><b>${String(k + 1).padStart(2, '0')}</b>${b.tab}</span>` : '').join('');
    D.$('tabs').querySelectorAll('span[data-k]').forEach(sp => {
      sp.addEventListener('click', ev => {
        ev.stopPropagation();
        if (D.audio) D.audio.unlock();
        D.go(D.state.step, +sp.dataset.k, { forward: true });
      });
    });

    [...D.$('chapters').children].forEach((seg, a) => {
      const all = D.steps.filter(s => s.act === a + 1);
      const done = all.filter(s => D.steps.indexOf(s) <= idx).length;
      seg.firstChild.style.width = (100 * done / Math.max(1, all.length)) + '%';
    });
  };

  const vis = (s, b) => b >= (s.from || 0) && b <= (s.to == null ? 99 : s.to);

  Hd.setBuild = (step, b, instant, forward) => {
    let k = 0;
    for (const e of els) {
      const on = vis(e.s, b);
      const dl = (e.s.delay != null ? e.s.delay : 0.45) + 0.08 * k++;
      e.dom.style.transitionDelay = on && forward && !instant && (e.s.from || 0) === b ? dl + 's' : '0s';
      e.dom.classList.toggle('on', on);
    }
    for (const t of tags) t.on = vis(t.s, b);
    for (const e of D.$('tabs').children) e.classList.toggle('cur', +e.dataset.k === b);
    Hd.stage.classList.toggle('veil-strong', !!step.strongVeil);
  };

  Hd.frame = () => {
    for (const t of tags) {
      const s = t.s;
      const p = typeof s.at === 'function' ? s.at() : s.at;
      const q = D.world.project(p[0], p[1], p[2]);
      const show = t.on && q.ok && (s.w == null || s.w() > 0.5);
      t.dom.classList.toggle('on', show);
      const lx = q.x + (s.dx || 0), ly = q.y + (s.dy || 0);
      const ax = s.align === 'r' ? '-100%' : s.align === 'c' ? '-50%' : '0%';
      const ay = s.valign === 'b' ? '-100%' : s.valign === 't' ? '0%' : '-50%';
      t.dom.style.transform = `translate(${lx * u}px, ${ly * u}px) translate(${ax}, ${ay})`;
      if (t.line) {
        t.line.setAttribute('x1', q.x); t.line.setAttribute('y1', q.y);
        t.line.setAttribute('x2', lx);  t.line.setAttribute('y2', ly);
        t.dot.setAttribute('cx', q.x);  t.dot.setAttribute('cy', q.y);
        t.line.classList.toggle('on', show);
        t.dot.classList.toggle('on', show);
      }
    }
    /* 更新右下角 Powers of Ten 光學尺度讀數 */
    if (Hd.sbVal && D.world.dist != null) {
      const step = D.steps[D.state.step];
      const b = step && step.builds[D.state.build];
      const lbl = (D.state.settled && b && b.scale) ? b.scale : formatScale(D.world.dist);
      if (lbl !== Hd._lastScale) { Hd.sbVal.textContent = lbl; Hd._lastScale = lbl; }
    }
  };

  Hd.drawer = on => { const d = D.$('drawer'); d.classList.toggle('open', on == null ? !d.classList.contains('open') : on); };
  Hd.presenter = () => D.$('presenter').classList.toggle('open');
  Hd.notes = (step, b) => {
    const n = (D.NOTES.steps || {})[step.id];
    const who = D.NOTES.who ? D.NOTES.who[step.who] || step.who : step.who;
    D.$('pNotes').innerHTML = `<b>${who}</b>` + (n && n.builds[b] ? esc(n.builds[b]) : '');
  };
  Hd.clock = (sec, total) => {
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    const over = sec > total;
    const ck = D.$('pClock'), br = D.$('pBar');
    ck.textContent = `${m}:${String(s).padStart(2, '0')} / ${Math.floor(total / 60)}:00`;
    ck.classList.toggle('over', over);
    br.style.width = Math.min(100, 100 * sec / total) + '%';
    br.classList.toggle('over', over);
  };
})();
