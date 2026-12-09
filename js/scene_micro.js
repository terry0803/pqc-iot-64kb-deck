/* 近拍的硬體場景（固定在門上那顆門鎖的位置 LOCK = [0.62, 1.28, 0.02]）：
   門鎖 → 打開面板看到電路板 → 四疊金鑰和簽章的大小 → 64 KB 晶片（8×8 格記憶體）→ 127 B 的窄縫切成 67 片
   → 4 個重組槽被假片佔住 → 一筆資料一個訊框，穿過門送到屋裡的閘道。
   位置、出現的時機、資料來源（data.js）沿用 Gemini 版；12/03 第三輪把畫面重做：
   金屬邊框和玻璃面板的門鎖、有線路、絲印和零件的電路板、有封裝和接腳的晶片。 */
(function () {
  'use strict';
  const D = window.Deck, T = window.THREE;
  const C = D.MICRO = {};
  const hdr = (r, g, b, k) => new T.Color().setRGB(r * k, g * k, b * k, T.LinearSRGBColorSpace);
  const MM = 0.001;

  const LOCK = new T.Vector3(0.62, 1.28, 0.02);

  D.param('micro.open', 0, 0.55);      // 門鎖面板打開
  D.param('micro.keys', 0, 0.55);      // 四疊大小比較
  D.param('micro.dieOpen', 0, 0.5);    // 晶片外殼打開，露出裡面
  D.param('micro.sram', 0, 0.45);      // 64 格記憶體亮起來
  D.param('micro.clock', 0, 0.45);     // 省記憶體版：慢慢轉的時鐘
  D.param('micro.frag', 0, 0.45);      // 127 B 窄縫
  D.param('micro.flood', 0, 0.45);     // 5,000 B 的大封包和切出來的 67 片
  D.param('micro.slots', 0, 0.45);     // 4 個重組槽
  D.param('micro.attack', 0, 0.45);    // 假的第一片把槽佔住
  D.param('micro.pulse', 0, 0.45);     // 一個訊框從門鎖送到閘道
  D.param('micro.xray', 0, 0.5);       // 穿門時門鎖和電路板淡掉

  /* 記憶體各部分的顏色（一格 1 KB），圖例用同一組 */
  const COL = { empty: 0x172132, sys: 0x6E7F94, state: 0xD6B46C, reasm: 0x5BA8E8, keys: 0xE89535, kem: 0x38D39F, dsa: 0xFF4F46 };
  C.COL = COL;

  let activeProfile = 'pqc_kem_only';
  C.setProfile = id => { activeProfile = id; };

  function buildCells(id) {
    const p = D.DATA.benchmark.sram_budgets.profiles.find(x => x.id === id);
    if (!p) return [];
    const pt = p.parts;
    const b = k => (pt[k] ? pt[k].bytes : 0);
    const isDsa = id.includes('mutual') || id.includes('verify');
    /* 每一類先取整數格，剩下的格子給小數最大的類別（最大餘數法），總格數＝合計 KB 四捨五入，各類格數和報告表 4 一致 */
    const cats = [
      [b('rtos_net'), COL.sys],
      [b('dtls_state') + b('counter_state'), COL.state],
      [b('reassembly'), COL.reasm],
      [b('handshake_buffer') + b('keys') + b('frame_buffer'), COL.keys],
      [p.crypto_peak_bytes || 0, isDsa ? COL.dsa : COL.kem],
    ].map(([bytes, col]) => ({ x: bytes / 1024, n: Math.floor(bytes / 1024 + 1e-9), col }));
    let rem = Math.round(p.total_kb) - cats.reduce((s, c) => s + c.n, 0);
    cats.slice().sort((a, c) => (c.x - c.n) - (a.x - a.n)).forEach(c => { if (rem > 0) { c.n++; rem--; } });
    const out = [];
    cats.forEach(c => { for (let i = 0; i < c.n; i++) out.push(c.col); });
    return out;
  }

  /* ---------- 貼圖 ---------- */
  function tex(c, srgb) {
    const t = new T.CanvasTexture(c);
    if (srgb !== false) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function makeKeypadTex() {
    const c = document.createElement('canvas');
    c.width = 560; c.height = 1632;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = '#38D39F'; g.shadowColor = '#38D39F'; g.shadowBlur = 20;
    g.beginPath(); g.roundRect(215, 96, 130, 12, 6); g.fill();
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(160,180,200,0.55)';
    g.beginPath(); g.arc(280, 196, 15, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(20,30,44,1)';
    g.beginPath(); g.arc(280, 196, 8, 0, 6.283); g.fill();
    const keys = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']];
    g.fillStyle = '#E6F0FF';
    g.shadowColor = 'rgba(190,220,255,0.75)'; g.shadowBlur = 14;
    g.font = '300 86px "Segoe UI", "Helvetica Neue", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    keys.forEach((row, r) => row.forEach((ch, col) => g.fillText(ch, 130 + col * 150, 420 + r * 176)));
    g.shadowBlur = 0;
    g.strokeStyle = '#38D39F'; g.lineWidth = 9; g.shadowColor = '#38D39F'; g.shadowBlur = 26;
    g.beginPath(); g.arc(280, 1330, 84, 0, 6.283); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(77, 226, 209, 0.5)'; g.shadowBlur = 0;
    for (const r of [60, 44, 28]) { g.beginPath(); g.arc(280, 1330, r, -0.6, 3.7); g.stroke(); }
    return tex(c);
  }
  function makeLabelTex(big, small, col) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(8, 13, 22, 0.88)';
    g.beginPath(); g.roundRect(6, 6, 500, 180, 18); g.fill();
    g.strokeStyle = col; g.lineWidth = 5;
    g.beginPath(); g.roundRect(8, 8, 496, 176, 16); g.stroke();
    g.fillStyle = col;
    g.font = '700 78px "Consolas", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(big, 256, 76);
    g.fillStyle = '#DCE8F8';
    g.font = '600 34px "Microsoft JhengHei", sans-serif';
    g.fillText(small, 256, 142);
    return tex(c);
  }
  function makeLidTex() {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#15171B'; g.fillRect(0, 0, 512, 512);
    const rng = D.rng(9);
    for (let i = 0; i < 9000; i++) { const v = 18 + rng() * 22; g.fillStyle = `rgba(${v},${v},${v + 2},0.5)`; g.fillRect(rng() * 512, rng() * 512, 1.5, 1.5); }
    g.fillStyle = 'rgba(190,196,204,0.62)';
    g.textAlign = 'center';
    g.font = '700 74px "Consolas", sans-serif';
    g.fillText('CM4F', 256, 190);
    g.font = '600 46px "Consolas", sans-serif';
    g.fillText('64 KB SRAM', 256, 262);
    g.font = '500 30px "Consolas", sans-serif';
    g.fillText('2.4 GHz  802.15.4', 256, 318);
    g.fillText('2648  TW', 256, 366);
    g.beginPath(); g.arc(58, 454, 15, 0, 6.283); g.fill();
    return tex(c);
  }
  /* 電路板的底圖：霧黑防焊、埋在底下的線路、導孔、焊墊、白色絲印。座標單位是毫米，板子 64 × 186 */
  const PX = 28, BW = 64, BH = 186;
  const bx = mm => (mm + BW / 2) * PX, by = mm => (BH / 2 - mm) * PX;
  function makeBoardTex(parts) {
    const c = document.createElement('canvas');
    c.width = BW * PX; c.height = BH * PX;
    const g = c.getContext('2d'), rng = D.rng(4242);
    g.fillStyle = '#0B0E12'; g.fillRect(0, 0, c.width, c.height);
    /* 鋪銅區：比防焊亮一點點，天線那一塊淨空 */
    g.fillStyle = '#0F141A';
    g.beginPath(); g.roundRect(bx(-29.5), by(34), 59 * PX, 122 * PX, 38); g.fill();
    /* 埋在防焊底下的細線：一束一束從晶片往外走，轉 45 度 */
    g.lineCap = 'round'; g.lineJoin = 'round';
    const route = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(bx(p[0]), by(p[1])) : g.moveTo(bx(p[0]), by(p[1]))); g.stroke(); };
    const via = (x, y, r) => { g.fillStyle = '#B8923F'; g.beginPath(); g.arc(bx(x), by(y), (r || 0.38) * PX, 0, 6.283); g.fill(); g.fillStyle = '#04060A'; g.beginPath(); g.arc(bx(x), by(y), (r || 0.38) * PX * 0.45, 0, 6.283); g.fill(); };
    const vias = [];
    for (let i = 0; i < 11; i++) {          // 晶片左邊往左、再往下到鍵盤排線
      const y0 = -9.4 + i * 1.1, xe = -12 - i * 1.25;
      route([[-7.2, y0], [-9, y0], [xe, y0], [xe, -70 + i * 0.4], [xe + 6 + i * 0.9, -76]], 0.16 * PX, '#18212B');
      vias.push([xe, -34 - (i % 3) * 5]);
    }
    for (let i = 0; i < 10; i++) {          // 晶片下面往下到電池座和記憶體
      const x0 = -5 + i * 1.1;
      route([[x0, -11.2], [x0, -16 - i * 0.5], [x0 + 6 + i * 0.7, -24 - i * 1.2], [x0 + 6 + i * 0.7, -34]], 0.16 * PX, '#18212B');
      vias.push([x0 + 6 + i * 0.7, -30 + (i % 2) * 3]);
    }
    for (let i = 0; i < 6; i++) {           // 上方往天線匹配電路
      const x0 = -4 + i * 1.1;
      route([[x0, 3.2], [x0, 5.5 + i * 0.3], [x0 - 9 - i, 14 + i * 0.5], [x0 - 9 - i, 36]], 0.16 * PX, '#18212B');
      vias.push([x0 - 9 - i, 22 + (i % 3) * 4]);
    }
    for (let i = 0; i < 26; i++) vias.push([-28 + rng() * 56, -88 + rng() * 118]);
    for (const [x, y] of vias) via(x, y);
    /* 固定孔 */
    for (const [x, y] of [[-27, 88], [27, 88], [-27, -88], [27, -88]]) {
      g.fillStyle = '#C6A04A'; g.beginPath(); g.arc(bx(x), by(y), 2.6 * PX, 0, 6.283); g.fill();
      g.fillStyle = '#020305'; g.beginPath(); g.arc(bx(x), by(y), 1.4 * PX, 0, 6.283); g.fill();
    }
    /* 焊墊和絲印框（每個零件底下） */
    g.font = `600 ${Math.round(0.95 * PX)}px "Consolas", sans-serif`; g.textBaseline = 'middle';
    for (const p of parts) {
      const w = p.w + 0.3, h = p.h + 0.3;
      g.save();
      g.translate(bx(p.x), by(p.y)); g.rotate(-(p.rot || 0));
      g.fillStyle = '#B8923F';
      if (p.pads !== false) { g.fillRect(-w / 2 * PX, -h / 2 * PX, w * PX * 0.28, h * PX); g.fillRect(w / 2 * PX - w * PX * 0.28, -h / 2 * PX, w * PX * 0.28, h * PX); }
      g.strokeStyle = 'rgba(214,222,232,0.40)'; g.lineWidth = 0.10 * PX;
      g.strokeRect(-w / 2 * PX - 0.22 * PX, -h / 2 * PX - 0.22 * PX, w * PX + 0.44 * PX, h * PX + 0.44 * PX);
      g.restore();
      if (p.ref) { g.fillStyle = 'rgba(214,222,232,0.46)'; g.textAlign = 'left'; g.fillText(p.ref, bx(p.x + (p.lx != null ? p.lx : p.w / 2 + 0.9)), by(p.y + (p.ly || 0))); }
    }
    /* 測試點 */
    g.textAlign = 'center';
    for (let i = 0; i < 8; i++) {
      const x = -24.5 + i * 3.0, y = -84;
      g.fillStyle = '#C6A04A'; g.beginPath(); g.arc(bx(x), by(y), 0.9 * PX, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(214,222,232,0.8)'; g.font = `600 ${Math.round(0.8 * PX)}px "Consolas", sans-serif`; g.fillText('TP' + (i + 1), bx(x), by(y + 2.0));
    }
    /* 天線淨空區和標示 */
    g.setLineDash([0.55 * PX, 0.45 * PX]); g.strokeStyle = 'rgba(214,222,232,0.55)'; g.lineWidth = 0.11 * PX;
    g.strokeRect(bx(-15), by(60), 44 * PX, 20 * PX);
    g.setLineDash([]);
    g.fillStyle = 'rgba(214,222,232,0.55)'; g.textAlign = 'left';
    g.font = `700 ${Math.round(1.35 * PX)}px "Consolas", sans-serif`;
    g.fillText('ANT1  2.4 GHz', bx(-14), by(63.5));
    g.fillText('U1', bx(-6.6), by(5.2));
    g.font = `700 ${Math.round(1.9 * PX)}px "Consolas", sans-serif`;
    g.fillText('SMART LOCK CTRL', bx(-27), by(74));
    g.font = `600 ${Math.round(1.25 * PX)}px "Consolas", sans-serif`;
    g.fillText('REV C   2026-W48   64 KB SRAM', bx(-27), by(70.5));
    /* 序號的小方格碼 */
    const q = 0.56 * PX;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (rng() < 0.5) { g.fillStyle = 'rgba(214,222,232,0.85)'; g.fillRect(bx(17) + i * q, by(77) + j * q, q * 0.9, q * 0.9); }
    g.strokeStyle = 'rgba(214,222,232,0.85)'; g.lineWidth = 0.12 * PX; g.strokeRect(bx(17) - 0.25 * PX, by(77) - 0.25 * PX, 12 * q + 0.5 * PX, 12 * q + 0.5 * PX);
    return tex(c);
  }

  /* 圓角矩形（門鎖的外框和玻璃面板用） */
  function rrect(w, h, r) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  }

  let lockGrp, coverGrp, coverMats = [], pcbGrp, pcbWireMat, fadeMats = [];
  let keyMesh, keyBars = [], dieLid, lidMats = [], cellMesh, cellMat, clockGrp, clockHand;
  let pulseFar, fragGrp, floodGrp, fragShards = [], fragBeamIn, slotsGrp, slotWedges = [], bounceShards = [], pulseOrb, pulseTrail, pulseGlow, oneFrame, ripples = [];
  /* 天線那一頭的位置（毫米，板子的座標）：饋線在 x = 21.4，窄縫在 y = 35.4，四個重組槽排在 y = 15 */
  const FX = 21.4, SLIT_Y = 35.4, BAY_Y = 15.0, BAYX = i => FX + (i - 1.5) * 3.6, Z0 = 1.0;      // Z0：板面的高度（毫米）
  /* 記憶體格子的動畫狀態：64 格在晶片裡，後面 25 格是放不下、擠到外面的 */
  const NCELL = 89, STEP = 0.022;
  const cellFill = new Float32Array(NCELL), cellTarget = new Float32Array(NCELL), cellDelay = new Float32Array(NCELL), cellCol = [], cellColT = [];
  const cellHexT = new Int32Array(NCELL).fill(-1);
  let baseMesh, cellN = 0, cellShown = null, cellClock = 0;
  const _o = new T.Object3D(), _col = new T.Color(), _wp = new T.Vector3();

  C.mcuPos = () => [LOCK.x, LOCK.y - 0.004, LOCK.z + 0.005];
  C.antPos = () => [LOCK.x + 0.015, LOCK.y + 0.048, LOCK.z + 0.004];
  C.keyTop = i => { const b = keyBars[i]; return b ? [LOCK.x + b.x, LOCK.y + 0.010 + b.shown * b.pitch + 0.0015, LOCK.z + 0.0035] : [LOCK.x, LOCK.y, LOCK.z]; };
  C.slitPos = () => [LOCK.x + (FX + 5.3) * MM, LOCK.y + SLIT_Y * MM, LOCK.z + 0.004];
  C.slotPos = () => [LOCK.x + (BAYX(0) - 1.5) * MM, LOCK.y + (BAY_Y + 1.0) * MM, LOCK.z + 0.0035];
  C.overPos = () => [LOCK.x + 0.0100, LOCK.y - 0.004 + 0.0038, LOCK.z + 0.0052];
  C.overOn = () => cellFill[64 + 6];      // 超出去的格子出來了沒（標籤等它們出來才顯示）
  C.framePos = () => { oneFrame.getWorldPosition(_wp); return [_wp.x, _wp.y, _wp.z]; };
  C.frameOn = () => (oneFrame.visible ? oneFrame.material.opacity : 0);
  C.packetPos = () => [LOCK.x + (FX - 5.95) * MM, LOCK.y + (SLIT_Y + 3.9) * MM, LOCK.z + 0.0035];

  /* 每一格自己的顏色同時當成自發光（格子才會是飽滿的顏色，不會被燈光洗掉） */
  function glowByInstanceColor(mat, k) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.uEmit = { value: k };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEmit;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance += vColor * uEmit;\n#endif');
      mat.userData.shader = sh;
    };
    return mat;
  }
  const fm = m => { m.transparent = true; fadeMats.push(m); return m; };

  D.props.push({
    init(scene) {
      lockGrp = new T.Group();
      lockGrp.position.copy(LOCK);
      scene.add(lockGrp);

      /* 1. 門鎖：深色金屬外框（圓角）、底板、可以打開的黑色玻璃面板 */
      const frameShape = rrect(0.076, 0.210, 0.011);
      frameShape.holes.push(rrect(0.0695, 0.2035, 0.0085));
      const metal = fm(new T.MeshPhysicalMaterial({ color: 0x3A4250, metalness: 1.0, roughness: 0.30, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 1.5 }));
      const frame = new T.Mesh(new T.ExtrudeGeometry(frameShape, { depth: 0.0108, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0010, bevelSegments: 4, curveSegments: 16 }), metal);
      frame.position.z = 0.0002;
      lockGrp.add(frame);
      const back = new T.Mesh(new T.ShapeGeometry(rrect(0.070, 0.204, 0.0085), 12), fm(new T.MeshStandardMaterial({ color: 0x0A0C10, roughness: 0.8, metalness: 0.3 })));
      back.position.z = 0.0003;
      lockGrp.add(back);

      coverGrp = new T.Group();
      lockGrp.add(coverGrp);
      const glassMat = new T.MeshPhysicalMaterial({ color: 0x06080C, metalness: 0.0, roughness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.4, transparent: true, opacity: 1 });
      const cover = new T.Mesh(new T.ExtrudeGeometry(rrect(0.0690, 0.2030, 0.0082), { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0004, bevelSize: 0.0004, bevelSegments: 2, curveSegments: 16 }), glassMat);
      cover.position.z = 0.0092;
      coverGrp.add(cover);
      const padMat = new T.MeshBasicMaterial({ map: makeKeypadTex(), color: hdr(1, 1, 1, 1.5), transparent: true, opacity: 1, depthWrite: false, fog: false });
      const pad = new T.Mesh(new T.PlaneGeometry(0.0665, 0.1938), padMat);
      pad.position.z = 0.01195;
      coverGrp.add(pad);
      coverMats.push(glassMat, padMat);

      /* 2. 電路板 */
      pcbGrp = new T.Group();
      pcbGrp.position.z = 0.001;
      lockGrp.add(pcbGrp);

      /* 零件清單（毫米）：kind 決定外型，ref 是板子上印的編號 */
      const parts = [
        { kind: 'xtal', x: -14, y: -16, w: 3.2, h: 2.5, t: 0.9, ref: 'Y1' },
        { kind: 'cap', x: -12, y: 7, w: 1.0, h: 0.5, t: 0.5, ref: 'C1' }, { kind: 'cap', x: -12, y: 11, w: 1.0, h: 0.5, t: 0.5, ref: 'C2' },
        { kind: 'cap', x: 8, y: -16, w: 1.0, h: 0.5, t: 0.5, ref: 'C3' }, { kind: 'cap', x: 13, y: -16, w: 1.0, h: 0.5, t: 0.5, ref: 'C4' },
        { kind: 'cap', x: -5, y: -48, w: 1.0, h: 0.5, t: 0.5, ref: 'C5' }, { kind: 'cap', x: 5, y: -48, w: 1.0, h: 0.5, t: 0.5, ref: 'C6' },
        { kind: 'res', x: -18, y: -2, w: 1.0, h: 0.5, t: 0.35, ref: '' }, { kind: 'res', x: -18, y: -5, w: 1.0, h: 0.5, t: 0.35, ref: '' },
        { kind: 'res', x: -18, y: -8, w: 1.0, h: 0.5, t: 0.35, ref: '' }, { kind: 'cap', x: -22, y: -12, w: 1.0, h: 0.5, t: 0.5, ref: 'C7' },
        { kind: 'cap', x: -2, y: -20, w: 1.0, h: 0.5, t: 0.5, ref: 'C8', rot: Math.PI / 2, lx: 0.9 }, { kind: 'cap', x: 2, y: -20, w: 1.0, h: 0.5, t: 0.5, ref: 'C9', rot: Math.PI / 2, lx: 0.9 },
        { kind: 'cap', x: 18.6, y: 40.5, w: 1.0, h: 0.5, t: 0.5, ref: 'C10', lx: -4.6 }, { kind: 'cap', x: 24.2, y: 40.5, w: 1.0, h: 0.5, t: 0.5, ref: 'C11' },
        { kind: 'ic', x: 21.4, y: 38.2, w: 2.0, h: 1.25, t: 0.6, ref: 'T1', lx: 1.6, ly: -1.6 },
        { kind: 'ind', x: -16, y: -28, w: 2.0, h: 2.0, t: 1.0, ref: 'L1' },
        { kind: 'sot', x: -22, y: -22, w: 2.9, h: 1.6, t: 1.1, ref: 'U2' },
        { kind: 'soic', x: 16, y: -40, w: 5.0, h: 4.0, t: 1.5, ref: 'U3  FLASH', lx: -2.5, ly: 3.4 },
        { kind: 'buzzer', x: -17, y: -44, w: 9, h: 9, t: 3.0, ref: 'BZ1', lx: -1.6, ly: 6.2, pads: false },
        { kind: 'jst', x: 18, y: -62, w: 7.5, h: 4.5, t: 4.2, ref: 'J1  BAT', lx: -3.7, ly: 3.8, pads: false },
        { kind: 'fpc', x: 0, y: -77, w: 16, h: 3.0, t: 1.3, ref: 'J2  KEYPAD', lx: -8, ly: 3.0, pads: false },
        { kind: 'sw', x: -20, y: -62, w: 4.2, h: 4.2, t: 1.6, ref: 'SW1', lx: -2.1, ly: 3.6 },
        { kind: 'led', x: 22, y: 66, w: 1.0, h: 0.5, t: 0.4, ref: 'D1' },
        { kind: 'cap', x: -24, y: 30, w: 1.0, h: 0.5, t: 0.5, ref: 'C12' }, { kind: 'cap', x: -24, y: 26, w: 1.0, h: 0.5, t: 0.5, ref: 'C13' },
        { kind: 'res', x: -24, y: 18, w: 1.0, h: 0.5, t: 0.35, ref: 'R4' }, { kind: 'res', x: -24, y: 14, w: 1.0, h: 0.5, t: 0.35, ref: 'R5' },
      ];
      const boardMat = fm(new T.MeshStandardMaterial({ map: makeBoardTex(parts), metalness: 0.0, roughness: 0.62, envMapIntensity: 0.22 }));
      const edgeMat = fm(new T.MeshStandardMaterial({ color: 0x2A2418, roughness: 0.7 }));
      const board = new T.Mesh(new T.BoxGeometry(BW * MM, BH * MM, 0.002), [edgeMat, edgeMat, edgeMat, edgeMat, boardMat, edgeMat]);
      pcbGrp.add(board);
      pcbWireMat = new T.LineBasicMaterial({ color: hdr(0.25, 1.0, 0.85, 1.6), transparent: true, opacity: 0 });
      pcbGrp.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(0.066, 0.188, 0.004)), pcbWireMat));

      const gold = fm(new T.MeshStandardMaterial({ color: 0xE0B455, metalness: 1.0, roughness: 0.24, envMapIntensity: 1.6 }));
      const tin = fm(new T.MeshStandardMaterial({ color: 0xC9CED6, metalness: 1.0, roughness: 0.3, envMapIntensity: 1.4 }));
      const epoxy = fm(new T.MeshStandardMaterial({ color: 0x15171B, metalness: 0.1, roughness: 0.6 }));
      const ceramic = fm(new T.MeshStandardMaterial({ color: 0xA98152, metalness: 0.05, roughness: 0.5 }));
      const white = fm(new T.MeshStandardMaterial({ color: 0x8F8D86, metalness: 0.0, roughness: 0.6 }));
      const beige = fm(new T.MeshStandardMaterial({ color: 0xBFB093, metalness: 0.0, roughness: 0.6 }));
      const ferrite = fm(new T.MeshStandardMaterial({ color: 0x2B2D31, metalness: 0.3, roughness: 0.7 }));
      const mesh = (geo, mat, x, y, z, rot) => { const m = new T.Mesh(geo, mat); m.position.set(x * MM, y * MM, z * MM); if (rot) m.rotation.z = rot; pcbGrp.add(m); return m; };
      const boxmm = (w, h, t) => new T.BoxGeometry(w * MM, h * MM, t * MM);

      /* 金色的表層線路：2.4 GHz 蛇形天線、饋線、往晶片的匯流排（位置同 Gemini 版） */
      const trace = (x, y, w, h) => mesh(boxmm(w, h, 0.12), gold, x, y, Z0 + 0.06);
      let ax = -11, ay = 44;
      for (let k = 0; k < 5; k++) {
        trace(ax, ay + 5.5, 0.7, 11); trace(ax + 1.8, ay + 11, 4.3, 0.7); trace(ax + 3.6, ay + 5.5, 0.7, 11);
        if (k < 4) trace(ax + 5.4, ay, 4.3, 0.7);
        ax += 7.2;
      }
      trace(21.4, 26, 0.7, 36); trace(15.5, 9, 12.5, 0.7); trace(11.5, 2.5, 0.7, 14);
      for (let i = -5; i <= 5; i++) trace(i * 1.4, -28, 0.32, 33);
      for (let i = -3; i <= 3; i++) trace(-17, -4 + i * 1.8, 16.5, 0.32);

      /* 零件 */
      for (const p of parts) {
        const r = p.rot || 0, zc = Z0 + p.t / 2;
        if (p.kind === 'cap' || p.kind === 'res' || p.kind === 'led') {
          mesh(boxmm(p.w * 0.56, p.h, p.t), p.kind === 'cap' ? ceramic : epoxy, p.x, p.y, zc, r);
          for (const s of [-1, 1]) mesh(boxmm(p.w * 0.24, p.h * 1.04, p.t * 1.04), tin, p.x + Math.cos(r) * s * p.w * 0.39, p.y + Math.sin(r) * s * p.w * 0.39, zc, r);
          if (p.kind === 'led') mesh(boxmm(p.w * 0.5, p.h * 0.9, 0.05), new T.MeshBasicMaterial({ color: hdr(0.2, 1.0, 0.6, 3.0), fog: false }), p.x, p.y, Z0 + p.t + 0.03, r);
        } else if (p.kind === 'xtal') {
          mesh(boxmm(p.w, p.h, p.t), tin, p.x, p.y, zc);
          mesh(boxmm(p.w * 0.8, p.h * 0.74, 0.08), fm(new T.MeshStandardMaterial({ color: 0xE6EAF0, metalness: 1, roughness: 0.16 })), p.x, p.y, Z0 + p.t + 0.04);
        } else if (p.kind === 'ic' || p.kind === 'sot' || p.kind === 'soic') {
          mesh(boxmm(p.w, p.h * 0.72, p.t), epoxy, p.x, p.y, zc);
          const n = p.kind === 'soic' ? 4 : (p.kind === 'sot' ? 2 : 3);
          for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
            if (p.kind === 'sot' && s > 0 && i > 0) continue;
            mesh(boxmm(p.w / n * 0.42, p.h * 0.2, 0.25), tin, p.x + (i - (n - 1) / 2) * p.w / n, p.y + s * p.h * 0.43, Z0 + 0.13);
          }
        } else if (p.kind === 'ind') {
          mesh(boxmm(p.w, p.h, p.t), ferrite, p.x, p.y, zc);
        } else if (p.kind === 'buzzer') {
          const g = new T.CylinderGeometry(p.w / 2 * MM, p.w / 2 * MM, p.t * MM, 40); g.rotateX(Math.PI / 2);
          mesh(g, epoxy, p.x, p.y, zc);
          const h = new T.CylinderGeometry(0.9 * MM, 0.9 * MM, 0.1 * MM, 20); h.rotateX(Math.PI / 2);
          mesh(h, fm(new T.MeshStandardMaterial({ color: 0x020203, roughness: 0.9 })), p.x, p.y, Z0 + p.t + 0.03);
        } else if (p.kind === 'jst') {
          mesh(boxmm(p.w, p.h, p.t), white, p.x, p.y, zc);
          mesh(boxmm(p.w * 0.78, p.h * 0.5, 0.2), fm(new T.MeshStandardMaterial({ color: 0x24262A, roughness: 0.8 })), p.x, p.y + 0.6, Z0 + p.t + 0.02);
          for (const s of [-1, 1]) mesh(boxmm(0.6, 0.6, p.t * 0.7), tin, p.x + s * 1.25, p.y + 0.6, Z0 + p.t * 0.5);
        } else if (p.kind === 'fpc') {
          mesh(boxmm(p.w, p.h, p.t), beige, p.x, p.y, zc);
          mesh(boxmm(p.w * 0.94, p.h * 0.34, p.t * 1.1), ferrite, p.x, p.y - p.h * 0.34, zc);
          for (let i = 0; i < 20; i++) mesh(boxmm(0.3, 0.9, 0.12), gold, p.x - 5.7 + i * 0.6, p.y + p.h * 0.5 + 0.5, Z0 + 0.06);
        } else if (p.kind === 'sw') {
          mesh(boxmm(p.w, p.h, p.t * 0.6), tin, p.x, p.y, Z0 + p.t * 0.3);
          const g = new T.CylinderGeometry(1.1 * MM, 1.1 * MM, p.t * 0.5 * MM, 24); g.rotateX(Math.PI / 2);
          mesh(g, epoxy, p.x, p.y, Z0 + p.t * 0.82);
        }
      }

      /* 3. 四疊大小比較（第 7 幕）：一片 = 32 B，疊在晶片上方那一區，往上長 */
      const CM = D.DATA.benchmark.crypto_measurements;
      const kx = CM.kem_and_kex.find(x => x.name.startsWith('X25519'));
      const kmm = CM.kem_and_kex.find(x => x.name === 'ML-KEM-768');
      const ed = CM.signatures.find(x => x.name.startsWith('Ed25519'));
      const md = CM.signatures.find(x => x.name === 'ML-DSA-44');
      const specs = [
        { bytes: kx.pk_bytes, col: 0x8FA3BC, x: -0.007 }, { bytes: kmm.pk_bytes, col: 0x38D39F, x: 0.003 },
        { bytes: ed.sig_bytes, col: 0x8FA3BC, x: 0.013 }, { bytes: md.sig_bytes, col: 0xFF5249, x: 0.023 },
      ];
      const pitch = 0.024 / Math.ceil(md.sig_bytes / 32);
      let total = 0;
      for (const s of specs) { s.n = Math.max(1, Math.round(s.bytes / 32)); s.first = total; total += s.n; keyBars.push({ x: s.x, n: s.n, first: s.first, pitch, shown: 0 }); }
      const slabMat = glowByInstanceColor(new T.MeshStandardMaterial({ color: 0x2A2A2A, metalness: 0.0, roughness: 0.5, envMapIntensity: 0.3, transparent: true, opacity: 1 }), 0.50);
      keyMesh = new T.InstancedMesh(new T.BoxGeometry(0.0052, pitch * 0.80, 0.0046), slabMat, total);
      keyMesh.position.set(0, 0.010, 0.0034);
      keyMesh.frustumCulled = false;
      specs.forEach(s => { for (let i = 0; i < s.n; i++) keyMesh.setColorAt(s.first + i, _col.setHex(s.col)); });
      keyMesh.instanceColor.needsUpdate = true;
      pcbGrp.add(keyMesh);

      /* 4. 主控晶片（中心在板上 (0, -4)）：黑色封裝、四邊金色接腳、打開以後是 8×8 格記憶體 */
      const dieGrp = new T.Group();
      dieGrp.position.set(0.0, -0.004, 0.0016);
      pcbGrp.add(dieGrp);
      const sub = new T.Mesh(new T.BoxGeometry(0.0138, 0.0138, 0.0008), fm(new T.MeshStandardMaterial({ color: 0x0C121C, metalness: 0.5, roughness: 0.35 })));
      dieGrp.add(sub);
      /* 四邊的接腳（每邊 12 支），一半埋在封裝下面 */
      const pinGeo = new T.BoxGeometry(0.00062, 0.0011, 0.00030);
      for (let i = 0; i < 12; i++) {
        const q = -0.00605 + i * 0.0011;
        for (const [px, py, rz] of [[q, 0.00715, 0], [q, -0.00715, 0], [-0.00715, q, Math.PI / 2], [0.00715, q, Math.PI / 2]]) {
          const pm = new T.Mesh(pinGeo, gold); pm.position.set(px, py, -0.00030); pm.rotation.z = rz; dieGrp.add(pm);
        }
      }
      /* 裡面：一圈金色保護環、格子之間的細金線、打線 */
      for (const [gx, gy, sw, sh] of [[0, 0.0056, 0.0116, 0.00030], [0, -0.0056, 0.0116, 0.00030], [-0.0056, 0, 0.00030, 0.0116], [0.0056, 0, 0.00030, 0.0116]]) {
        const bar = new T.Mesh(new T.BoxGeometry(sw, sh, 0.00050), gold); bar.position.set(gx, gy, 0.00050); dieGrp.add(bar);
      }
      const tray = new T.Mesh(new T.BoxGeometry(0.0108, 0.0108, 0.00012), fm(new T.MeshStandardMaterial({ color: 0x070B12, metalness: 0.7, roughness: 0.3 })));
      tray.position.z = 0.00046; dieGrp.add(tray);
      const gridMat = fm(new T.MeshStandardMaterial({ color: 0x8C7334, metalness: 1.0, roughness: 0.35 }));
      for (let i = 1; i < 8; i++) {
        const q = -0.0052 + i * 0.0013;
        const a = new T.Mesh(new T.BoxGeometry(0.00006, 0.0104, 0.00008), gridMat); a.position.set(q, 0, 0.00056); dieGrp.add(a);
        const b = new T.Mesh(new T.BoxGeometry(0.0104, 0.00006, 0.00008), gridMat); b.position.set(0, q, 0.00056); dieGrp.add(b);
      }
      const padGeo = new T.BoxGeometry(0.00042, 0.00042, 0.00012);
      for (let i = 0; i < 10; i++) {
        const q = -0.00495 + i * 0.0011;
        for (const [px, py] of [[q, 0.0063], [q, -0.0063], [-0.0063, q], [0.0063, q]]) { const pm = new T.Mesh(padGeo, gold); pm.position.set(px, py, 0.00046); dieGrp.add(pm); }
      }

      /* 64 格記憶體（一格 1 KB）：底下一層是空格的底板，上面是有顏色的方塊（顏色每一格自己發光）。
         第 65 格以後晶片裡放不下，會從最右邊那一排擠到外面去 */
      const baseMat = fm(new T.MeshStandardMaterial({ color: 0x101A2C, metalness: 0.3, roughness: 0.5 }));
      baseMesh = new T.InstancedMesh(new T.BoxGeometry(0.00106, 0.00106, 0.0003), baseMat, 64);
      for (let i = 0; i < 64; i++) {
        _o.position.set(-0.00455 + (i % 8) * 0.0013, 0.00455 - Math.floor(i / 8) * 0.0013, 0.00062);
        _o.scale.set(1, 1, 1); _o.rotation.set(0, 0, 0); _o.updateMatrix();
        baseMesh.setMatrixAt(i, _o.matrix);
      }
      baseMesh.frustumCulled = false;
      dieGrp.add(baseMesh);
      cellMat = glowByInstanceColor(new T.MeshStandardMaterial({ color: 0x2E2E2E, metalness: 0.0, roughness: 0.45, envMapIntensity: 0.35, transparent: true, opacity: 0 }), 0.50);
      cellMesh = new T.InstancedMesh(new T.BoxGeometry(0.00106, 0.00106, 0.0009), cellMat, NCELL);
      for (let i = 0; i < NCELL; i++) { cellMesh.setColorAt(i, _col.setHex(0x101A2C)); cellCol.push(new T.Color(0x101A2C)); cellColT.push(new T.Color(0x101A2C)); }
      cellMesh.frustumCulled = false;
      dieGrp.add(cellMesh);

      /* 封裝的外殼（第 8 幕打開）：上面有雷射刻字 */
      const lidTop = new T.MeshStandardMaterial({ map: makeLidTex(), metalness: 0.15, roughness: 0.58, transparent: true, opacity: 1 });
      const lidSide = new T.MeshStandardMaterial({ color: 0x15171B, metalness: 0.1, roughness: 0.6, transparent: true, opacity: 1 });
      dieLid = new T.Mesh(new T.BoxGeometry(0.0132, 0.0132, 0.0012), [lidSide, lidSide, lidSide, lidSide, lidTop, lidSide]);
      dieLid.position.z = 0.0013;
      dieGrp.add(dieLid);
      lidMats.push(lidTop, lidSide);

      /* 時鐘（第 10 幕，省記憶體版簽一次很慢）：一圈刻度和一根慢慢走的針 */
      clockGrp = new T.Group();
      clockGrp.position.z = 0.0016;
      dieGrp.add(clockGrp);
      const ringMat = new T.MeshBasicMaterial({ color: hdr(1.0, 0.66, 0.22, 2.4), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, fog: false });
      clockGrp.add(new T.Mesh(new T.RingGeometry(0.00735, 0.00752, 96), ringMat));
      for (let i = 0; i < 12; i++) {
        const tick = new T.Mesh(new T.PlaneGeometry(0.00012, i % 3 === 0 ? 0.0007 : 0.0004), ringMat);
        const a = i / 12 * Math.PI * 2;
        tick.position.set(Math.sin(a) * 0.00695, Math.cos(a) * 0.00695, 0); tick.rotation.z = -a;
        clockGrp.add(tick);
      }
      clockHand = new T.Group();
      const handMat = new T.MeshBasicMaterial({ color: hdr(1.0, 0.55, 0.20, 3.0), transparent: true, opacity: 0, depthWrite: false, fog: false });
      const hand = new T.Mesh(new T.PlaneGeometry(0.00022, 0.0062), handMat);
      hand.position.y = 0.0031;
      clockHand.add(hand);
      clockGrp.add(clockHand);
      clockGrp.userData = { ringMat, handMat };
      clockGrp.traverse(o => { o.renderOrder = 4; });

      /* 5. 天線這一頭（第 11～13 幕）：伺服器的回應 5,000 B 從天線下來，過了 127 B 的窄縫被切成一片一片，
            沿著金色的線往晶片走，其中一片掉了 */
      fragGrp = new T.Group();      // 窄縫和牌子
      pcbGrp.add(fragGrp);
      floodGrp = new T.Group();     // 大封包和切出來的片段
      pcbGrp.add(floodGrp);
      const slitMat = new T.MeshStandardMaterial({ color: 0xE0B455, emissive: hdr(1.0, 0.62, 0.20, 0.25), metalness: 1.0, roughness: 0.28, transparent: true, opacity: 0 });
      for (const sx of [-3.2, 3.2]) {
        const sm = new T.Mesh(boxmm(4.2, 1.0, 2.2), slitMat);
        sm.position.set((FX + sx) * MM, SLIT_Y * MM, (Z0 + 1.1) * MM);
        fragGrp.add(sm);
      }
      /* 伺服器的回應（5,000 B）：一塊比窄縫寬很多的藍色板子，擠在窄縫前面過不去 */
      fragBeamIn = new T.Mesh(boxmm(11.9, 3.4, 1.5), new T.MeshBasicMaterial({ color: hdr(0.22, 0.45, 0.95, 0.85), transparent: true, opacity: 0, depthWrite: false, fog: false }));
      fragBeamIn.position.set(FX * MM, (SLIT_Y + 3.9) * MM, (Z0 + 0.85) * MM);
      const beamEdge = new T.LineSegments(new T.EdgesGeometry(boxmm(11.9, 3.4, 1.5)), new T.LineBasicMaterial({ color: hdr(0.62, 0.80, 1.0, 1.8), transparent: true, opacity: 0 }));
      fragBeamIn.add(beamEdge);
      fragBeamIn.userData.edge = beamEdge.material;
      fragBeamIn.renderOrder = beamEdge.renderOrder = 4;
      floodGrp.add(fragBeamIn);
      const sliceGeo = boxmm(1.25, 0.27, 0.7);
      for (let i = 0; i < 28; i++) {
        const isDrop = i === 9;
        const sm = new T.Mesh(sliceGeo, new T.MeshBasicMaterial({ color: isDrop ? hdr(1.0, 0.28, 0.24, 1.5) : hdr(0.22, 0.83, 0.68, 1.35), transparent: true, opacity: 0, fog: false }));
        floodGrp.add(sm);
        fragShards.push({ mesh: sm, idx: i, isDrop });
      }
      fragGrp.userData = { slitMat };

      /* 6. 4 個重組槽（第 12 幕）：片段要先在這裡排隊拼回完整的封包。假的第一片把四個位子都佔住，真的片段被彈開 */
      slotsGrp = new T.Group();
      pcbGrp.add(slotsGrp);
      const slotFrameMat = new T.LineBasicMaterial({ color: hdr(0.36, 0.66, 1.0, 2.0), transparent: true, opacity: 0 });
      const slotBackMat = new T.MeshBasicMaterial({ color: hdr(0.10, 0.20, 0.36, 1), transparent: true, opacity: 0, depthWrite: false, fog: false });
      for (let i = 0; i < 4; i++) {
        const box = new T.LineSegments(new T.EdgesGeometry(boxmm(3.0, 2.0, 1.2)), slotFrameMat);
        box.position.set(BAYX(i) * MM, BAY_Y * MM, (Z0 + 0.6) * MM);
        slotsGrp.add(box);
        const bk = new T.Mesh(new T.PlaneGeometry(0.0030, 0.0020), slotBackMat);
        bk.position.set(BAYX(i) * MM, BAY_Y * MM, (Z0 + 0.14) * MM);
        bk.renderOrder = 4;
        slotsGrp.add(bk);
        const wMat = new T.MeshStandardMaterial({ color: 0x40100E, emissive: hdr(1.0, 0.25, 0.21, 0.42), roughness: 0.5, transparent: true, opacity: 0 });
        const wedge = new T.Mesh(boxmm(2.5, 1.5, 0.9), wMat);
        wedge.position.set(BAYX(i) * MM, BAY_Y * MM, (Z0 + 0.55) * MM);
        slotsGrp.add(wedge);
        slotWedges.push({ mesh: wedge, mat: wMat, idx: i });
      }
      for (let i = 0; i < 12; i++) {
        const bm = new T.Mesh(sliceGeo, new T.MeshBasicMaterial({ color: hdr(0.22, 0.83, 0.68, 1.2), transparent: true, opacity: 0, fog: false }));
        slotsGrp.add(bm);
        bounceShards.push({ mesh: bm, phase: i / 12, lane: i % 4 });
      }
      slotsGrp.userData = { slotFrameMat, slotBackMat };

      /* 我們的做法（第 13 幕前半）：只有一小片，沿著同一條線往上走，過窄縫不用切，從天線送出去 */
      oneFrame = new T.Mesh(boxmm(2.2, 1.2, 0.7), new T.MeshBasicMaterial({ color: hdr(0.22, 0.90, 0.70, 1.9), transparent: true, opacity: 0, fog: false }));
      pcbGrp.add(oneFrame);
      for (let i = 0; i < 3; i++) {
        const rg = new T.Mesh(new T.RingGeometry(0.96, 1.0, 72, 1, Math.PI * 0.12, Math.PI * 0.76), new T.MeshBasicMaterial({ color: hdr(0.22, 0.90, 0.70, 1.6), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, fog: false }));
        rg.position.set(FX * MM, 45.0 * MM, (Z0 + 0.5) * MM);
        rg.renderOrder = 4;
        pcbGrp.add(rg);
        ripples.push(rg);
      }

      /* 7. 一個訊框（第 13 幕）：一顆綠色的光點沿著細細的光線，從門鎖穿過門送到屋裡的閘道 */
      const pCurve = new T.CatmullRomCurve3([
        new T.Vector3(LOCK.x, LOCK.y - 0.004, LOCK.z),
        new T.Vector3(0.32, 1.18, -2.6),
        new T.Vector3(0.0, 1.02, -6.4),
      ]);
      pulseTrail = new T.Mesh(new T.TubeGeometry(pCurve, 64, 0.0035, 8, false), new T.MeshBasicMaterial({ color: hdr(0.20, 1.0, 0.70, 2.2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      pulseTrail.userData.curve = pCurve;
      scene.add(pulseTrail);
      pulseGlow = new T.Mesh(new T.TubeGeometry(pCurve, 64, 0.010, 8, false), new T.MeshBasicMaterial({ color: hdr(0.15, 0.9, 0.6, 0.25), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      scene.add(pulseGlow);
      pulseFar = new T.Mesh(new T.TubeGeometry(pCurve, 64, 0.026, 8, false), new T.MeshBasicMaterial({ color: hdr(0.20, 1.0, 0.70, 1.3), transparent: true, opacity: 0, depthWrite: false, fog: false }));
      scene.add(pulseFar);
      pulseOrb = new T.Mesh(new T.OctahedronGeometry(0.03, 1), new T.MeshBasicMaterial({ color: hdr(0.35, 1.0, 0.75, 3.5), transparent: true, opacity: 0, fog: false }));
      scene.add(pulseOrb);
    },

    update() {
      const t = D.EXPORT ? 2.0 : (D.time || 0);
      const open = D.v('micro.open');
      const xr = D.v('micro.xray');

      /* 面板打開：往鏡頭這邊抬起來、淡掉 */
      coverGrp.position.z = open * 0.095;
      coverGrp.position.x = open * 0.025;
      const covOp = Math.max(0, 1 - Math.max(open * 1.15, xr * 1.2));
      coverGrp.visible = covOp > 0.01;
      for (const m of coverMats) m.opacity = covOp;

      /* 穿門的時候門鎖和電路板淡掉 */
      const pcbOp = Math.max(0, 1 - xr * 1.1);
      lockGrp.visible = pcbOp > 0.01 || xr < 0.5;
      pcbGrp.visible = (open > 0.004 || xr > 0.004) && pcbOp > 0.01;
      for (const m of fadeMats) { m.opacity = pcbOp; m.depthWrite = pcbOp > 0.5; }
      pcbWireMat.opacity = xr * (1 - xr) * 2.2;

      /* 四疊大小：一片一片往上疊 */
      const kv = D.v('micro.keys');
      keyMesh.visible = kv > 0.004 && xr < 0.5;
      if (keyMesh.visible) {
        keyBars.forEach((b, bi) => {
          const local = D.out3(D.sat(kv * 1.35 - bi * 0.1));
          const shown = local * b.n;
          b.shown = shown;
          for (let i = 0; i < b.n; i++) {
            const k = D.sat(shown - i);
            _o.position.set(b.x, (i + 0.5) * b.pitch, 0);
            _o.scale.set(k > 0.001 ? 1 : 0, k > 0.001 ? Math.max(0.05, k) : 0, k > 0.001 ? 1 : 0);
            _o.rotation.set(0, 0, 0);
            _o.updateMatrix();
            keyMesh.setMatrixAt(b.first + i, _o.matrix);
          }
        });
        keyMesh.instanceMatrix.needsUpdate = true;
        keyMesh.material.opacity = D.sat(kv * 3);
      }

      /* 晶片外殼打開 */
      const dOpen = D.v('micro.dieOpen');
      dieLid.position.z = 0.0013 + dOpen * 0.012;
      const lidOp = Math.max(0, 1 - Math.max(dOpen * 1.2, xr * 1.2));
      dieLid.visible = lidOp > 0.01;
      for (const m of lidMats) m.opacity = lidOp;

      /* 64 格記憶體：換方案的時候一格一格變。變多：從第一個要變的格子往後一格一格長出來，超過 64 格的從右邊擠到外面；
         變少：從最後面往前一格一格收回去 */
      const sr = D.v('micro.sram') * (1 - xr);
      const instant = document.body.classList.contains('instant');
      const dt = D.dt || 0;
      baseMesh.visible = cellMesh.visible = sr > 0.01;
      if (!cellMesh.visible) {
        if (cellShown !== null) { cellShown = null; cellN = 0; cellFill.fill(0); cellTarget.fill(0); cellHexT.fill(-1); }
      } else {
        /* 鏡頭到晶片前面才開始變，不然還在路上就變完了 */
        const gate = instant || (sr > 0.6 && D.world.dist < 0.048);
        if (gate && cellShown !== activeProfile) {
          const cells = buildCells(activeProfile).slice(0, NCELL);
          const n = cells.length, prevN = cellN;
          let k0 = 0;
          while (k0 < Math.min(n, prevN) && cellHexT[k0] === cells[k0]) k0++;
          for (let i = 0; i < NCELL; i++) {
            if (i < n) { cellColT[i].setHex(cells[i]); cellHexT[i] = cells[i]; cellTarget[i] = 1; cellDelay[i] = Math.max(0, i - k0) * STEP; }
            else { cellHexT[i] = -1; cellTarget[i] = 0; cellDelay[i] = Math.max(0, prevN - 1 - i) * STEP; }
          }
          /* 變少的時候：留下來、但要換顏色的格子，等後面的收得差不多再換 */
          if (n < prevN) for (let i = k0; i < n; i++) cellDelay[i] = (prevN - n) * STEP * 0.7 + (i - k0) * STEP * 0.5;
          cellN = n; cellShown = activeProfile; cellClock = 0;
        }
        if (gate) cellClock += dt;
        const a = instant ? 1 : 1 - Math.exp(-dt / 0.075);
        for (let i = 0; i < NCELL; i++) {
          if (instant || cellClock >= cellDelay[i]) {
            if (cellTarget[i] > 0.5) { if (cellFill[i] < 0.02) cellCol[i].copy(cellColT[i]); else cellCol[i].lerp(cellColT[i], a); }
            cellFill[i] += (cellTarget[i] - cellFill[i]) * a;
            if (cellFill[i] < 0.004) cellFill[i] = 0;
          }
          const f = cellFill[i], e = D.out3(f);
          _col.copy(cellCol[i]);
          if (i < 64) {
            _o.position.set(-0.00455 + (i % 8) * 0.0013, 0.00455 - Math.floor(i / 8) * 0.0013, 0.00064 + 0.00056 * e);
            const k = f > 0 ? 0.5 + 0.5 * e : 0;
            _o.scale.set(k, k, f > 0 ? 0.15 + 1.15 * e : 0);
          } else {
            /* 放不下的：從晶片最右邊那一排翻過金色的框，擠到外面排成一塊 */
            const q = i - 64, y = 0.0032 - Math.floor(q / 5) * 0.0013, x0 = 0.0046, x1 = 0.0074 + (q % 5) * 0.0013;
            _o.position.set(x0 + (x1 - x0) * e, y, 0.0011 + Math.sin(Math.PI * f) * 0.0017);
            const k = f > 0 ? 0.3 + 0.7 * e : 0;
            _o.scale.set(k, k, f > 0 ? 1.6 * e : 0);
            _col.multiplyScalar(0.92 + 0.26 * Math.sin(t * 5.0 + q * 0.45));
          }
          _o.rotation.set(0, 0, 0);
          _o.updateMatrix();
          cellMesh.setMatrixAt(i, _o.matrix);
          cellMesh.setColorAt(i, _col);
        }
        cellMesh.instanceMatrix.needsUpdate = true;
        cellMesh.instanceColor.needsUpdate = true;
        cellMat.opacity = sr;
      }

      /* 時鐘 */
      const clk = D.v('micro.clock') * (1 - xr);
      clockGrp.visible = clk > 0.01;
      if (clockGrp.visible) {
        clockGrp.userData.ringMat.opacity = clk * 0.85;
        clockGrp.userData.handMat.opacity = clk;
        clockHand.rotation.z = -t * 1.15;
      }

      /* 窄縫 */
      const fr = D.v('micro.frag') * (1 - xr);
      fragGrp.visible = fr > 0.01;
      if (fragGrp.visible) {
        fragGrp.userData.slitMat.opacity = fr;
      }
      /* 大封包和切出來的片段：往下（往晶片）走，第 10 片掉出去 */
      const fl = D.v('micro.flood') * (1 - xr), atkNow = D.v('micro.attack');
      floodGrp.visible = fl > 0.01;
      if (floodGrp.visible) {
        fragBeamIn.material.opacity = fl * 0.92;
        fragBeamIn.userData.edge.opacity = fl;
        fragBeamIn.position.y = (SLIT_Y + 3.9 + 0.45 * Math.sin(t * 2.0)) * MM;      // 一直往窄縫擠
        for (const sh of fragShards) {
          const u = ((t * 0.18) + sh.idx / fragShards.length) % 1;
          const span = 12.5 + 5.6 * D.sat(D.v('micro.slots')) * (1 - D.sat(atkNow));
          let x = FX + Math.sin(u * 12 + sh.idx) * 0.10, y = SLIT_Y - 0.9 - u * span, rot = 0, op = u < 0.05 ? u * 20 : (u > 0.92 ? (1 - u) * 12.5 : 0.95);
          if (y < 22.0) x += (BAYX(sh.idx % 4) - FX) * D.smooth((22.0 - y) / 4.6);      // 分到四個槽
          if (sh.isDrop && u > 0.35) {
            const d = (u - 0.35) * 18;                 // 掉的那一片往旁邊飛出去
            x += d * d * 0.22; rot = d * 1.1; op = Math.max(0, 1 - (u - 0.35) * 2.2);
          }
          sh.mesh.position.set(x * MM, y * MM, (Z0 + 0.5) * MM);
          sh.mesh.rotation.z = rot;
          sh.mesh.material.opacity = fl * op;
        }
      }

      /* 重組槽 */
      const sl = D.v('micro.slots') * (1 - xr);
      const atk = D.v('micro.attack');
      slotsGrp.visible = sl > 0.01;
      if (slotsGrp.visible) {
        slotsGrp.userData.slotFrameMat.opacity = sl * 0.9;
        slotsGrp.userData.slotBackMat.opacity = sl * 0.55;
        for (const w of slotWedges) {
          w.mesh.visible = atk > 0.05;
          w.mat.opacity = sl * atk * (0.82 + 0.18 * Math.sin(t * 5 + w.idx));
          w.mesh.position.y = (BAY_Y + (1 - atk) * 3.0) * MM;
        }
        for (const b of bounceShards) {
          b.mesh.visible = atk > 0.1;
          const u = (t * 0.42 + b.phase) % 1, x = BAYX(b.lane), dir = b.lane < 2 ? -1 : 1;
          if (u < 0.5) {
            const k = u * 2;                           // 往下走到槽口
            b.mesh.position.set(x * MM, (22.0 - k * 5.6) * MM, (Z0 + 0.5) * MM);
            b.mesh.rotation.z = 0;
            b.mesh.material.opacity = sl * atk * Math.min(1, k * 5) * 0.95;
          } else {
            const k = (u - 0.5) * 2;                   // 位子被佔住，彈開
            b.mesh.position.set((x + dir * k * 2.4) * MM, (16.4 + k * 3.4) * MM, (Z0 + 0.5 + k * 2.4) * MM);
            b.mesh.rotation.z = dir * k * 1.6;
            b.mesh.material.opacity = sl * atk * (1 - k);
          }
        }
      }

      /* 一個訊框：沿著饋線往上走，過窄縫不用切，到天線送出去（一圈一圈的電波） */
      const pu = D.v('micro.pulse');
      const puNear = pu * Math.max(0, 1 - xr * 1.6);
      oneFrame.visible = puNear > 0.02;
      for (const rg of ripples) rg.visible = puNear > 0.02;
      if (oneFrame.visible) {
        const tau = D.EXPORT ? 0.5 : (t % 3.4) / 3.4, go = D.sat(tau / 0.8);
        oneFrame.position.set(FX * MM, (6.0 + 38.0 * go) * MM, (Z0 + 0.5) * MM);
        oneFrame.rotation.z = Math.PI / 2;
        oneFrame.material.opacity = puNear * Math.min(1, go * 14, (1 - go) * 9 + 0.001);
        ripples.forEach((rg, i) => {
          const r = D.sat((tau - 0.74 - i * 0.07) / 0.26);
          rg.scale.setScalar((1.5 + 9.5 * r) * MM);
          rg.material.opacity = puNear * (r > 0 && r < 1 ? (1 - r) * 0.9 : 0);
        });
      }
      const farK = pu * D.smooth(D.seg(D.world.dist, 6, 13));
      pulseFar.visible = farK > 0.02;
      pulseFar.material.opacity = farK * 0.9;
      pulseOrb.visible = pulseTrail.visible = pulseGlow.visible = pu > 0.02;
      if (pulseOrb.visible) {
        const u = D.EXPORT ? 0.52 : ((t * 0.45) % 1);
        pulseTrail.userData.curve.getPointAt(u, pulseOrb.position);
        pulseOrb.rotation.y = t * 2.4;
        /* 光點在門鎖旁邊（近拍）時縮得很小，才不會蓋住晶片 */
        const near = D.sat(pulseOrb.position.distanceTo(D.world.camera.position) / 0.6);
        pulseOrb.scale.setScalar((0.08 + 0.92 * near) * (1 + 2.2 * D.smooth(D.seg(D.world.dist, 6, 13))));
        pulseOrb.material.opacity = pu;
        pulseTrail.material.opacity = pu * 0.9;
        pulseGlow.material.opacity = pu * 0.55;
      }
    }
  });
})();
