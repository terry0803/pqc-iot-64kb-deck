/* 程式畫的材質細節貼圖（不用外部圖檔）。
   每張都是「細節圖」：中間灰代表原色，亮一點暗一點是紋理；真正的顏色由材質自己的顏色決定（著色器裡 顏色 × 貼圖 × 2）。
   D.tex(名稱) 回傳 { tex, m }：tex 是貼圖，m 是這張圖在現實裡蓋多寬（公尺）。 */
(function () {
  'use strict';
  const D = window.Deck, T = window.THREE;
  const cache = {};
  const MID = 188;      // 螢幕色 188 ≈ 線性 0.5

  function canvas(size, fill) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = fill || `rgb(${MID},${MID},${MID})`;
    g.fillRect(0, 0, size, size);
    return [c, g];
  }
  const gray = (v, a) => `rgba(${v},${v},${v},${a == null ? 1 : a})`;

  /* 細顆粒：很多半透明的小點 */
  function speckle(g, size, rng, n, lo, hi, alpha, rmax) {
    for (let i = 0; i < n; i++) {
      const v = Math.round(lo + rng() * (hi - lo));
      g.fillStyle = gray(v, alpha);
      const r = 0.5 + rng() * (rmax || 1.2);
      g.fillRect(rng() * size, rng() * size, r, r);
    }
  }
  /* 大片的深淺不均 */
  function mottle(g, size, rng, n, alpha, rad) {
    for (let i = 0; i < n; i++) {
      const x = rng() * size, y = rng() * size, r = (0.4 + rng()) * rad;
      const dark = rng() < 0.5;
      for (const [ox, oy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]]) {      // 邊緣要接得起來
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gr.addColorStop(0, dark ? `rgba(60,60,60,${alpha})` : `rgba(255,255,255,${alpha})`);
        gr.addColorStop(1, 'rgba(128,128,128,0)');
        g.fillStyle = gr;
        g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
      }
    }
  }
  /* 木紋：順著 v（上下）方向的細線 */
  function grainV(g, x0, w, size, rng, n, alpha) {
    for (let i = 0; i < n; i++) {
      const x = x0 + rng() * w, v = rng() < 0.6 ? 70 + rng() * 60 : 215 + rng() * 40;
      g.strokeStyle = gray(Math.round(v), alpha * (0.4 + rng() * 0.6));
      g.lineWidth = 0.6 + rng() * 1.4;
      g.beginPath();
      let y = -10, xx = x;
      g.moveTo(xx, y);
      const drift = (rng() - 0.5) * 0.02;
      while (y < size + 10) { y += 24; xx += (rng() - 0.5) * 1.6 + drift * 24; g.lineTo(Math.max(x0, Math.min(x0 + w, xx)), y); }
      g.stroke();
    }
  }

  const MAKE = {
    plaster(rng) {
      const [c, g] = canvas(512);
      mottle(g, 512, rng, 70, 0.05, 110);
      speckle(g, 512, rng, 9000, 150, 225, 0.10, 1.0);
      return [c, 3.0];
    },
    speckle(rng) {
      const [c, g] = canvas(512);
      mottle(g, 512, rng, 40, 0.07, 90);
      speckle(g, 512, rng, 26000, 95, 255, 0.22, 1.6);
      return [c, 1.5];
    },
    /* 橡木地板：一片 18 公分寬，順著 v 鋪，有端接縫 */
    planks_v(rng) {
      const S = 1024, [c, g] = canvas(S), n = 16, w = S / n;
      for (let i = 0; i < n; i++) {
        let y = -rng() * 500;
        while (y < S) {
          const len = 420 + rng() * 380, t = MID + (rng() - 0.5) * 46, warm = (rng() - 0.5) * 10;
          g.fillStyle = `rgb(${Math.round(t + warm)},${Math.round(t)},${Math.round(t - warm)})`;
          g.fillRect(i * w, y, w, len);
          g.fillStyle = gray(60, 0.55);
          g.fillRect(i * w, y + len - 1.5, w, 1.5);
          y += len;
        }
        grainV(g, i * w + 1, w - 2, S, rng, 14, 0.16);
        g.fillStyle = gray(50, 0.6);
        g.fillRect(i * w, 0, 1.3, S);
      }
      return [c, 2.88];
    },
    wood_v(rng) {
      const S = 512, [c, g] = canvas(S);
      mottle(g, S, rng, 16, 0.045, 150);
      grainV(g, 0, S, S, rng, 260, 0.11);
      return [c, 0.42];
    },
    wood_u(rng) {
      const S = 512, [c0, g0] = canvas(S);
      mottle(g0, S, rng, 16, 0.06, 150);
      grainV(g0, 0, S, S, rng, 150, 0.22);
      const [c, g] = canvas(S);
      g.translate(S / 2, S / 2); g.rotate(Math.PI / 2); g.drawImage(c0, -S / 2, -S / 2);
      return [c, 1.2];
    },
    /* 屋簷和露臺的木板：一片 14 公分，板縫明顯 */
    boards_v(rng) {
      const S = 512, [c, g] = canvas(S), n = 8, w = S / n;
      for (let i = 0; i < n; i++) {
        const t = MID + (rng() - 0.5) * 34;
        g.fillStyle = gray(Math.round(t));
        g.fillRect(i * w, 0, w, S);
        grainV(g, i * w + 1, w - 2, S, rng, 12, 0.18);
        g.fillStyle = gray(25, 0.85);
        g.fillRect(i * w, 0, 2.2, S);
      }
      return [c, 1.12];
    },
    /* 前院石板：120 × 60 公分交丁鋪 */
    pavers(rng) {
      const S = 1024, [c, g] = canvas(S), pw = S / 2, ph = S / 4;
      for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) {
        const x = k * pw + (r % 2 ? pw / 2 : 0), t = MID + (rng() - 0.5) * 30;
        g.fillStyle = gray(Math.round(t));
        g.fillRect(x, r * ph, pw, ph);
      }
      speckle(g, S, rng, 30000, 110, 245, 0.14, 1.5);
      g.fillStyle = gray(40, 0.8);
      for (let r = 0; r < 4; r++) {
        g.fillRect(0, r * ph, S, 2.4);
        for (let k = -1; k < 3; k++) g.fillRect(k * pw + (r % 2 ? pw / 2 : 0), r * ph, 2.4, ph);
      }
      return [c, 2.4];
    },
    slabs(rng) {
      const S = 512, [c, g] = canvas(S), w = S / 2;
      for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) {
        g.fillStyle = gray(Math.round(MID + (rng() - 0.5) * 22));
        g.fillRect(k * w, r * w, w, w);
      }
      mottle(g, S, rng, 26, 0.05, 100);
      speckle(g, S, rng, 12000, 120, 240, 0.12, 1.4);
      g.fillStyle = gray(30, 0.8);
      for (let k = 0; k < 2; k++) { g.fillRect(k * w, 0, 2, S); g.fillRect(0, k * w, S, 2); }
      return [c, 2.4];
    },
    /* 草地：細雜點加上割草機來回的深淺條紋 */
    lawn(rng) {
      const S = 512, [c, g] = canvas(S);
      for (let i = 0; i < 4; i++) { g.fillStyle = gray(i % 2 ? MID + 7 : MID - 7); g.fillRect(i * S / 4, 0, S / 4, S); }
      speckle(g, S, rng, 42000, 90, 255, 0.20, 1.8);
      mottle(g, S, rng, 30, 0.05, 80);
      return [c, 6.0];
    },
    fabric(rng) {
      const S = 256, [c, g] = canvas(S);
      for (let i = 0; i < S; i += 2) {
        g.fillStyle = gray(i % 4 ? MID + 12 : MID - 12, 0.5);
        g.fillRect(i, 0, 1, S);
        g.fillRect(0, i, S, 1);
      }
      speckle(g, S, rng, 7000, 120, 245, 0.16, 1.2);
      return [c, 0.4];
    },
    /* 矮牆的疊石 */
    ledge(rng) {
      const S = 512, [c, g] = canvas(S);
      let y = 0;
      while (y < S) {
        const h = 22 + rng() * 26;
        let x = -rng() * 120;
        while (x < S) {
          const w = 60 + rng() * 150;
          g.fillStyle = gray(Math.round(MID + (rng() - 0.5) * 70));
          g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
          x += w;
        }
        y += h;
      }
      speckle(g, S, rng, 15000, 90, 250, 0.15, 1.5);
      return [c, 1.6];
    },
    mosaic(rng) {
      const S = 256, [c, g] = canvas(S), n = 16, w = S / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        g.fillStyle = gray(Math.round(MID + (rng() - 0.5) * 60));
        g.fillRect(i * w + 0.8, j * w + 0.8, w - 1.6, w - 1.6);
      }
      return [c, 0.5];
    },
    solar() {
      const S = 256, [c, g] = canvas(S);
      g.strokeStyle = gray(255, 0.5); g.lineWidth = 1.5;
      for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(i * S / 6, 0); g.lineTo(i * S / 6, S); g.stroke(); g.beginPath(); g.moveTo(0, i * S / 6); g.lineTo(S, i * S / 6); g.stroke(); }
      return [c, 1.0];
    },
    hedge(rng) {
      const S = 256, [c, g] = canvas(S);
      for (let i = 0; i < 2600; i++) {
        g.fillStyle = gray(Math.round(70 + rng() * 185), 0.5);
        g.beginPath();
        g.ellipse(rng() * S, rng() * S, 2 + rng() * 4, 1 + rng() * 2, rng() * 3.14, 0, 6.283);
        g.fill();
      }
      return [c, 0.5];
    },
  };

  D.tex = name => {
    if (!cache[name]) {
      const [c, m] = MAKE[name](D.rng(name.length * 977 + name.charCodeAt(0) * 31 + name.charCodeAt(name.length - 1)));
      const tex = new T.CanvasTexture(c);
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.generateMipmaps = true;
      tex.minFilter = T.LinearMipmapLinearFilter;
      cache[name] = { tex, m };
    }
    return cache[name];
  };
})();
