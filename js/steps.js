/* 19 幕單向線性「宏觀 → 微觀 → X 光穿門 → 單次拉升」運鏡劇本
   全程沿 -Z 單軸推進（絕無 120° 甩頭、絕無迴力鏢甩飛、絕無 DIE↔ANT 溜溜球、絕無翻牆掀屋頂），
   所有數據 100% 讀取自 window.DECK_DATA（data.js）。 */
(function () {
  'use strict';
  const D = window.Deck, d = D.DATA, S = D.steps;
  const BM = d.benchmark, MO = BM.mosca_matrix, FR = d.frag_dos;
  const ES = d.edge_proxy.summary, RK = d.risks;

  D.ACTS = {
    1: '第一段　量子威脅與標準淘汰時程',
    2: '第二段　智慧門鎖的記憶體與無線限制',
    3: '第三段　屋內邊界閘道實作與風險評估',
  };

  const dev = MO.devices, byName = n => dev.find(x => x.device.indexOf(n) >= 0);
  const meter = byName('電表'), car = byName('汽車'), lockD = byName('門鎖');
  const CM = BM.crypto_measurements;
  const kx = CM.kem_and_kex.find(x => x.name.startsWith('X25519'));
  const kmm = CM.kem_and_kex.find(x => x.name === 'ML-KEM-768');
  const ed = CM.signatures.find(x => x.name.startsWith('Ed25519'));
  const md = CM.signatures.find(x => x.name === 'ML-DSA-44');
  const PR = id => BM.sram_budgets.profiles.find(x => x.id === id);
  const pKem = PR('pqc_kem_only'), pMut = PR('pqc_mutual_m4f'), pVer = PR('pqc_verify_only'), pStk = PR('pqc_mutual_m4fstack'), pEdge = PR('edge_proxy_device');
  const kemCryptoBufKb = (64 - pKem.max_os_net_kb).toFixed(1);
  const verCryptoBufKb = (64 - pVer.max_os_net_kb).toFixed(1);
  const stkCryptoBufKb = (64 - pStk.max_os_net_kb).toFixed(1);
  const FL = FR.flights, q1 = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const SC = id => FR.slot_cfgs.find(c => c.id === id), s60 = SC('drop_60s');
  const atk = (cfg, mode, q, a, flight) => FR.attack.find(r => r.cfg === cfg && r.mode === mode && r.q_pct === q && r.flight === flight && r.attack_pps === a);
  const N0 = n => D.int(n);
  const MS = x => x.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const C1 = x => Number(x).toFixed(1);
  const R0 = x => Math.round(x);
  const fB = `${ES.local_frame_bytes_min} 到 ${ES.local_frame_bytes_max} 位元組`;

  /* 19 幕單軸線性相機定點（全部朝 -Z 視線連貫推進，偏航角全程柔和） */
  const CAM = {
    s01: { p: [14.0, 14.5, 68.0],  t: [0.5, 3.8, -30.0],    fov: 36, ox: 0.14 },
    s02: { p: [11.0, 12.2, 52.0],  t: [0.0, 8.0, -140.0],   fov: 38, ox: 0.14 },
    s03: { p: [8.4,  7.6,  38.5],  t: [1.6, 2.8, 12.0],     fov: 36, ox: 0.15 },
    s04: { p: [4.6,  4.5,  33.0],  t: [0.6, 2.6, 12.0],     fov: 38, ox: 0.16 },
    s05: { p: [3.2,  2.45, 12.2],  t: [1.8, 1.45, 0.0],     fov: 40, ox: 0.14 },
    s06a:{ p: [0.78, 1.30, 0.56],  t: [0.62, 1.28, 0.02],   fov: 32, ox: 0.18 },
    s06b:{ p: [0.69, 1.29, 0.25],  t: [0.62, 1.28, 0.02],   fov: 34, ox: 0.18 },
    s07: { p: [0.640, 1.300, 0.120], t: [0.629, 1.298, 0.022], fov: 33, ox: 0.18 },
    chip: { p: [0.63006, 1.28462, 0.06639], t: [0.6255, 1.2755, 0.0225], fov: 33, ox: 0.22 },
    run:  { p: [0.6418, 1.2730, 0.0470], t: [0.6432, 1.3060, 0.0222], fov: 36, ox: 0.20 },
    s13b:{ p: [0.35, 1.48, -4.35],   t: [0.15, 1.05, -6.42],   fov: 38, ox: 0.16 },
    s14: { p: [0.85, 1.44, -3.55],   t: [0.58, 1.18, -6.42],   fov: 39, ox: 0.17 },
    s15: { p: [3.3,  9.8,   6.4],    t: [0.2,  1.1,  -6.6],    fov: 40, ox: 0.16 },
    s16: { p: [11.0, 15.0, 28.0],    t: [0.0,  12.0, -180.0],  fov: 38, ox: 0.14 },
    s17: { p: [17.0, 26.0, 56.0],    t: [0.0,   4.0, -160.0],  fov: 38, ox: 0.14 },
    s18: { p: [20.0, 24.0, 74.0],    t: [0.0,  -4.0, -90.0],   fov: 38, ox: 0.10 },
    s19: { p: [16.5, 16.0, 76.0],    t: [0.0,   4.5, -55.0],   fov: 36, ox: 0.14 },
  };

  const SW = (hex, txt) => `<span class="sw" style="background:#${hex.toString(16).padStart(6, '0')}"></span>${txt}`;
  const SRAM_LEGEND = (delay) => ({
    t: 'text', x: 88, y: 956, delay, cls: 'swatch',
    html: [
      SW(0x6E7F94, '系統與網路'), SW(0xD6B46C, '連線狀態'), SW(0x5BA8E8, '封包重組槽'),
      SW(0xE89535, '金鑰與連線暫存'), SW(0x38D39F, '金鑰交換運算'), SW(0xFF4F46, '數位簽章運算'),
    ].join('') + '<span class="sw-note">1 格 = 1 KB 記憶體</span>'
  });

  /* ===== 1 封面 ===== */
  S.push({
    id: 'step-01-cover', act: 1, who: 'A', name: '封面',
    builds: [{
      tab: '專題總覽', cam: CAM.s01, dur: 1.4, scale: '2.0 公里',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.gates': 0, 'macro.tap': 0, 'macro.xray': 0, 'macro.roofCut': 0 }
    }],
    hud: [
      { t: 'title', cls: 'hero', x: 88, y: 132, w: 980, delay: 0.1, eyebrow: '物聯網應用資訊安全與風險管理　期末專題', text: '這顆 64 KB 的晶片，<br>撐得過量子時代嗎？', sub: 'iMessage 與 Chrome 已陸續換上後量子加密，<br>本專題評估 64 KB 智慧門鎖的升級限制與過渡做法。' },
      { t: 'text', x: 88, y: 500, w: 860, card: true, delay: 0.2, html: `<b>專題四項工作</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:calc(4 * var(--u)) calc(18 * var(--u));margin-top:calc(6 * var(--u));font-size:calc(21 * var(--u))"><span>① 估算不同加密設定在 64 KB 的用量</span><span>② 模擬小封包切片與重組槽佔用</span><span>③ 實作門鎖、閘道與雲端連線程式</span><span>④ 盤點三道邊界風險與換新規劃</span></div><span style="display:block;height:calc(16 * var(--u))"></span><b>實測結果摘要</b><br><span style="font-size:calc(21 * var(--u))">64 KB 門鎖跑一般速度版雙向簽章會超出記憶體，長封包切 67 片也容易佔滿重組槽。<br>已安裝的舊門鎖可由屋內邊界閘道代跑後量子加密，新買門鎖建議選 128 KB 以上。</span>` },
      { t: 'cite', x: 88, y: 826, card: true, delay: 0.25, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>授課教師：邱建樺教授　｜　課號 MI5124701' }
    ]
  });

  /* ===== 2 門鎖雲端連線的兩段加密 ===== */
  S.push({
    id: 'step-02-quantum', act: 1, who: 'A', name: '門鎖雲端連線與兩段加密', strongVeil: true,
    builds: [
      { tab: '兩段式加密連線', cam: CAM.s02, dur: 1.9, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 0 } },
      { tab: '公開金鑰與對稱加密', cam: CAM.s02, dur: 1.0, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1 }, sound: 'alert' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 175, w: 960, delay: 0.65, eyebrow: '門鎖連線架構 · 延續第五週加密課程', text: '智慧門鎖與雲端的加密連線', sub: '連線開頭先用公開金鑰確認身分並約定連線金鑰，<br>後面傳送開關門紀錄時，再用對稱加密把資料鎖起來。' },
      { t: 'title', from: 1, x: 88, y: 175, w: 960, delay: 0.15, eyebrow: '門鎖連線架構 · 延續第五週加密課程', text: '公開金鑰與對稱加密的差異', sub: '大型量子電腦有演算法能解開傳統公開金鑰的數學題，<br>後面鎖資料的 AES-256 強度減半成 128 位元，組合仍多到算不完。' },
      { t: 'legend', from: 1, x: 88, y: 475, card: true, delay: 0.25, items: [
        { big: '開頭確認身分與交換金鑰', v: '使用傳統公開金鑰（RSA、橢圓曲線），<br>大型量子電腦出現後可算出私鑰或連線金鑰', tone: 'red' },
        { big: '後續鎖資料的對稱加密', v: '雙方拿同一把金鑰鎖資料（AES-256），<br>強度減半成 128 位元後，組合數仍無法算完', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -26, align: 'l', text: '雲端伺服器', sub: '負責確認身分與管理門禁' }]
  });

  /* ===== 3 先錄下再解密與偽造簽章 ===== */
  S.push({
    id: 'step-03-hndl', act: 1, who: 'A', name: '先錄下再解密與偽造簽章', strongVeil: true,
    builds: [{
      tab: '兩種量子資安威脅', cam: CAM.s03, dur: 2.0, scale: '180 公尺',
      set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1, 'macro.tap': 1 }, sound: 'thud'
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 920, delay: 0.7, eyebrow: '物聯網連線面臨的兩種量子威脅', text: '先錄下再解密與偽造簽章', sub: '現在就能在網路上把加密封包錄下來存檔，等以後再解開，<br>連線開頭靠舊版公開金鑰保護的數位簽章，以後也有被偽造的風險。' },
      { t: 'points', x: 88, y: 470, w: 620, delay: 0.85, items: [
        { k: '先錄下存檔、等量子電腦出現再解密', v: '連線開頭還在用舊版公開金鑰約定連線金鑰，<br>封包被錄下後，以後算出金鑰就能解出進出紀錄。', tone: 'amber' },
        { k: '連線開頭的數位簽章偽造風險', v: '門鎖連線時靠數位簽章確認對方是真的雲端伺服器，<br>如果舊版簽章被破解，外人就能冒充雲端送假開門指令。', tone: 'red' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.tapPos(), dx: 52, dy: -46, align: 'l', tone: 'amber', text: '中途偷錄封包', sub: '複製經過的加密封包並長期保存' }]
  });

  /* ===== 4 美國標準淘汰時程 ===== */
  S.push({
    id: 'step-04-deadline', act: 1, who: 'A', name: '舊版公開金鑰的淘汰時程',
    builds: [{
      tab: '2030 與 2035 期限', cam: CAM.s04, dur: 1.9, scale: '45 公尺',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.tap': 0, 'macro.gates': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 920, delay: 0.7, eyebrow: `美國國家標準暨技術研究院（NIST）升級時程 · ${MO.nist_ir_8547.published.replace('-', ' 年 ')} 月定稿`, text: '舊版公開金鑰的淘汰時程', sub: '美國 NIST 在 2024 年公布後量子加密正式標準，<br>並訂出 2030 年逐步淘汰、2035 年全面禁用的時間表。' },
      { t: 'points', x: 88, y: 470, w: 620, delay: 0.85, items: [
        { k: `${MO.nist_ir_8547.deprecated_after} 年後：不建議再用舊版公開金鑰`, v: '因為封包現在就能被錄下，美國重要聯邦系統規定<br>2030 年底前先換完金鑰交換、2031 年底前換完數位簽章。', tone: 'amber' },
        { k: `${MO.nist_ir_8547.disallowed_after} 年後：正式全面禁用舊版公開金鑰`, v: '雲端平台會陸續關閉舊版公開金鑰連線，<br>沒完成升級的舊設備以後會連不上雲端驗證。', tone: 'red' }
      ] }
    ]
  });

  /* ===== 5 設備使用年限與 Mosca 時間檢核 ===== */
  S.push({
    id: 'step-05-mosca', act: 1, who: 'A', name: '設備使用年限與時間檢核', strongVeil: true,
    builds: [
      { tab: '設備使用年限', cam: CAM.s05, dur: 2.3, scale: '10 公尺', linear: true, set: { 'env.macro': 1, 'macro.gates': 1 } },
      { tab: 'Mosca 時間檢核', cam: CAM.s05, dur: 0.8, scale: '10 公尺', set: { 'env.macro': 1, 'macro.gates': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 920, delay: 0.9, eyebrow: '物聯網設備使用年限與升級時間估算', text: '設備使用年限與時間檢核', sub: '從 2026 年安裝起算，門鎖、電表與汽車的使用年限都在 10 年以上，<br>到 2035 年舊版公開金鑰禁用時，這批設備還在使用期內。' },
      { t: 'text', from: 1, x: 88, y: 465, w: 830, card: true, delay: 0.15, html: `<b>Mosca 檢核：使用與資料保護年數 ＋ 全面換新年數 ＞ 量子電腦出現年數</b><br>以智慧門鎖估算：<b>保守使用與紀錄保護 ${lockD.x_years} 年 ＋ 分批換新 ${lockD.y_years} 年 ＝ ${lockD.x_plus_y} 年</b><br><b class="r">若破解公開金鑰的量子電腦在 ${lockD.x_plus_y} 年內出現，使用與保護期內就會受影響</b>` },
      { t: 'cite', from: 1, x: 88, y: 695, w: 780, delay: 0.25, html: `2025 年全球風險研究院專家調查：<br>專家估計這類量子電腦 10 年內出現的機率是 <b>${MO.z_survey.within_10_years_pct.replace('～', '% 到 ')}</b>，15 年內是 <b>${MO.z_survey.within_15_years_pct.replace('～', '% 到 ')}</b>` }
    ],
    tags: [
      { at: () => D.MACRO.meterPos(), dx: 55, dy: -125, align: 'l', text: '智慧電表', sub: `預計使用 ${meter.x_years} 年，會用到 ${meter.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.lockPos(),  dx: -20, dy: 145, align: 'c', tone: 'green', text: '智慧門鎖', sub: `保守估計 ${lockD.x_years} 年以上，至少用到 ${lockD.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.carPos(),   dx: -6, dy: -130, align: 'l', text: '車用電子系統', sub: `平均車齡 12.8 年，會用到 ${car.retire_year_if_installed_2026} 年` }
    ]
  });

  /* ===== 6 門鎖與電路板（第二段開始） ===== */
  S.push({
    id: 'step-06-lock', act: 2, who: 'B', name: '門鎖的晶片與無線規格',
    builds: [
      { tab: '門鎖供電與無線網路', cam: CAM.s06a, dur: 2.1, scale: '50 公分', set: { 'env.macro': 0.25, 'env.microKey': 0.85, 'micro.open': 0 } },
      { tab: '電路板兩項硬體限制', cam: CAM.s06b, dur: 1.7, scale: '12 公分', set: { 'env.macro': 0.1, 'env.microKey': 1.0, 'micro.open': 1 }, sound: 'thud' }
    ],
    hud: [
      { t: 'title', x: 88, y: 175, w: 860, delay: 0.75, eyebrow: '門鎖硬體架構 · 乾電池供電與省電無線網路', text: '門鎖的晶片與無線規格', sub: `門鎖靠乾電池撐一到兩年，用的是 64 KB 記憶體的省電晶片，<br>透過智慧家庭常見的 Thread 網路連線，單一封包上限 ${FR.sizes.phy_max} 位元組。` },
      { t: 'points', from: 1, x: 88, y: 475, w: 760, delay: 0.25, items: [
        { k: '主控晶片記憶體容量：總共 64 KB', v: '作業系統、無線網路程式、收發緩衝區與密碼運算共用這塊記憶體。', tone: 'cyan' },
        { k: `省電無線網路單一封包上限：最多 ${FR.sizes.phy_max} 位元組`, v: '超過上限的資料要切成小碎片分批傳，再靠記憶體裡切出的 4 格封包重組槽拼回原狀。', tone: 'amber' }
      ] }
    ],
    tags: [
      { from: 1, at: () => D.MICRO.mcuPos(), dx: 80, dy: 70, align: 'l', text: '門鎖主控晶片', sub: '總記憶體容量 64 KB' },
      { from: 1, at: () => D.MICRO.antPos(), dx: 64, dy: -20, align: 'l', tone: 'amber', text: '省電無線天線', sub: `單一封包上限 ${FR.sizes.phy_max} 位元組` }
    ]
  });

  /* ===== 7 新舊金鑰與數位簽章大小 ===== */
  const STK = [
    ['舊版公開金鑰', kx.pk_bytes],
    ['新版公開金鑰', kmm.pk_bytes],
    ['舊版數位簽章', ed.sig_bytes],
    ['新版數位簽章', md.sig_bytes],
  ];
  S.push({
    id: 'step-07-size', act: 2, who: 'B', name: '新舊金鑰與數位簽章大小',
    builds: [{
      tab: '新舊金鑰與簽章大小', cam: CAM.s07, dur: 1.9, scale: '5 公分',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 900, delay: 0.65, eyebrow: '密碼參數實測 · 美國 NIST 後量子標準對照傳統演算法', text: '新舊金鑰與數位簽章大小', sub: '照美國 NIST 新標準實測，公開金鑰與數位簽章是舊版的 37 到 38 倍，<br>除了傳輸要切更多碎片，裝金鑰與簽章的憑證跟運算暫存也會變大。' },
      { t: 'legend', x: 88, y: 475, card: true, delay: 0.85, items: [
        { big: `${BM.ratios.kem768_pk_vs_x25519} 倍`, v: `NIST 新標準金鑰交換（ML-KEM-768）<br>從 ${kx.pk_bytes} 位元組變成 ${N0(kmm.pk_bytes)} 位元組`, tone: 'green' },
        { big: `${BM.ratios.dsa44_sig_vs_ed25519} 倍`, v: `NIST 最小規格數位簽章（ML-DSA-44）<br>從 ${ed.sig_bytes} 位元組變成 ${N0(md.sig_bytes)} 位元組`, tone: 'red' }
      ] }
    ],
    tags: STK.map(([name, bytes], i) => ({
      at: () => D.MICRO.keyTop(i), dx: 0, dy: i % 2 === 0 ? -24 : -34, align: 'c', valign: 'b',
      tone: i === 1 ? 'green' : (i === 3 ? 'red' : ''), text: name, sub: `${N0(bytes)} 位元組`
    }))
  });

  /* ===== 8 不做簽章時的記憶體配置 ===== */
  S.push({
    id: 'step-08-kem', act: 2, who: 'B', name: '不做簽章時的記憶體配置',
    builds: [{
      tab: '不做簽章 36.8 KB', cam: CAM.chip, dur: 1.9, scale: '9 毫米', sram: 'pqc_kem_only',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 0, 'micro.dieOpen': 1, 'micro.sram': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 800, delay: 0.65, eyebrow: '記憶體預算估算 · 把 64 KB 記憶體畫成 64 格計算', text: '不做簽章時的記憶體', sub: `靠共享金鑰認身分、只跑後量子金鑰交換，加密與暫存佔 ${kemCryptoBufKb} KB，<br>64 KB 扣完剩 ${pKem.max_os_net_kb.toFixed(1)} KB 給系統與網路，搭 18 KB 系統共 ${pKem.total_kb} KB。` },
      { t: 'points', x: 88, y: 475, w: 740, delay: 0.8, items: [
        { k: `金鑰交換本身只要 ${(pKem.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存`, v: '密碼運算本身佔用不大，主要記憶體消耗在底層無線網路與連線緩衝。', tone: 'green' },
        { k: '實際上還會遇到的兩個限制', v: '晶片廠官方基本 Thread 範例就要約 79 KB，遠大於剩下的 45.2 KB，<br>而且雲端得幫賣出去的每把門鎖各存一把共享金鑰。', tone: 'amber' }
      ] },
      SRAM_LEGEND(0.85)
    ]
  });

  /* ===== 9 加入數位簽章時的記憶體配置 ===== */
  S.push({
    id: 'step-09-dsa', act: 2, who: 'B', name: '加入數位簽章的記憶體配置',
    builds: [
      { tab: '雙向數位簽章 88.4 KB', cam: CAM.chip, dur: 1.3, scale: '9 毫米', sram: 'pqc_mutual_m4f', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'alert' },
      { tab: '單向驗證簽章 47.0 KB', cam: CAM.chip, dur: 1.1, scale: '9 毫米', sram: 'pqc_verify_only', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 175, w: 800, delay: 0.35, eyebrow: '記憶體預算估算 · 門鎖與雲端雙向檢查數位簽章', text: '雙向簽章時的記憶體', sub: `門鎖與雲端互相檢查後量子數位簽章時，整套總計要 ${pMut.total_kb} KB，<br>比 64 KB 容量上限多出 ${(pMut.total_kb - 64).toFixed(1)} KB。` },
      { t: 'title', from: 1, x: 88, y: 175, w: 800, delay: 0.15, eyebrow: '記憶體預算估算 · 門鎖只檢查雲端的數位簽章', text: '單向驗證時的記憶體', sub: `門鎖只檢查雲端簽章、自己不簽，加密與憑證共佔 ${verCryptoBufKb} KB，<br>搭 18 KB 系統共 ${pVer.total_kb} KB，但門鎖認身分還是要搭配共享金鑰。` },
      { t: 'points', to: 0, x: 88, y: 475, w: 735, delay: 0.5, items: [
        { k: '門鎖自己產生簽章的暫存需求', v: `一般速度版簽章運算就要 ${(pMut.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存，還要留出雙方憑證、金鑰與 4 格重組槽。`, tone: 'red' }
      ] },
      { t: 'points', from: 1, x: 88, y: 475, w: 735, delay: 0.2, items: [
        { k: `64 KB 扣完最多剩 ${pVer.max_os_net_kb.toFixed(1)} KB 給系統與網路`, v: `只檢查簽章只要 ${(pVer.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存，剩餘空間仍遠小於晶片廠 79 KB 範例，<br>而且雲端一樣得幫每把門鎖各管一把共享金鑰。`, tone: 'green' }
      ] },
      SRAM_LEGEND(0.45)
    ],
    tags: [{ to: 0, at: () => D.MICRO.overPos(), w: () => D.MICRO.overOn(), dx: 40, dy: -52, align: 'l', tone: 'red', text: `超出 ${(pMut.total_kb - 64).toFixed(1)} KB`, sub: '超過 64 KB 容量上限' }]
  });

  /* ===== 10 省記憶體簽章的耗時 ===== */
  const fastSignMs = PR('pqc_mutual_m4f').sign_avg_ms_48mhz;
  S.push({
    id: 'step-10-stack', act: 2, who: 'B', name: '省記憶體簽章的運算時間',
    builds: [{
      tab: '省記憶體版簽章耗時', cam: CAM.chip, dur: 1.3, scale: '9 毫米', sram: 'pqc_mutual_m4fstack',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1, 'micro.clock': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 760, delay: 0.35, eyebrow: '記憶體預算估算 · 用運算時間換記憶體空間的寫法', text: '省記憶體簽章的耗時', sub: `加密暫存壓到 ${stkCryptoBufKb} KB、搭 18 KB 系統共 ${pStk.total_kb} KB，<br>扣完最多剩 ${pStk.max_os_net_kb.toFixed(1)} KB，簽章遇到連續重試會超過 1 秒。` },
      { t: 'figs', x: 88, y: 475, delay: 0.5, items: [
        { big: `${(pStk.sign_avg_ms_48mhz / 1000).toFixed(2)} 秒`, k: `平均簽章時間（慢 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍）`, v: `48 MHz 晶片換算約 ${pStk.sign_avg_ms_48mhz} 毫秒，<br>一般速度版為 ${fastSignMs} 毫秒`, tone: 'amber' },
        { big: `${(pStk.sign_max_ms_48mhz / 1000).toFixed(2)} 秒`, k: '連續重試時的最慢時間', v: `單次最慢會到 ${MS(pStk.sign_max_ms_48mhz)} 毫秒，<br>超過協定預設 1 秒重送等待`, tone: 'red' }
      ] },
      SRAM_LEGEND(0.55)
    ]
  });

  /* ===== 11 無線封包上限與切片數量 ===== */
  const lockTxFrags = FL.pqc_client_hello.total_frags + FL.pqc_client_auth.total_frags;
  S.push({
    id: 'step-11-frag', act: 2, who: 'B', name: '無線封包上限與切片數量',
    builds: [{
      tab: '127 位元組與 67 片切片', cam: CAM.run, dur: 2.1, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.clock': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 880, delay: 0.55, eyebrow: `無線傳輸限制 · Thread 網路單包上限 ${FR.sizes.phy_max} 位元組`, text: '無線封包上限與切片數量', sub: `每片扣掉標頭與底層加密剩 ${FR.sizes.frag_payload} 位元組，${N0(FL.pqc_compact.bytes)} 位元組回應要切 ${FL.pqc_compact.total_frags} 片。<br>在 1% 掉片率下，這 ${FL.pqc_compact.total_frags} 片第一輪全部收齊的機率只有 ${q1.pqc_compact.first_round_all_pct.toFixed(1)}%。` },
      { t: 'figs', x: 88, y: 465, delay: 0.7, items: [
        { big: `${FL.pqc_compact.total_frags} 片`, k: `雲端 ${N0(FL.pqc_compact.bytes)} 位元組連線回應`, v: `先拆 ${FL.pqc_compact.ip_packets} 個上層封包、各帶標頭再切 ${FL.pqc_compact.total_frags} 片`, tone: 'amber' },
        { big: `${q1.pqc_compact.first_round_all_pct.toFixed(1)}%`, k: '第一輪全部收齊機率', v: '漏 1 片就無法單片補送，會佔住重組槽到時間結束', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 500, card: true, delay: 0.8, html: `<b>雙向簽章時的門鎖上行片數</b><br>如果門鎖端也要傳回公開金鑰、憑證與簽章，<br>門鎖往雲端（起始 18 片與回傳 86 片）共切 <b>${lockTxFrags} 片</b>。` }
    ],
    tags: [
      { at: () => D.MICRO.slitPos(), dx: 44, dy: -64, align: 'l', tone: 'amber', text: `無線封包上限 ${FR.sizes.phy_max} 位元組`, sub: `扣掉標頭與加密，每片能裝 ${FR.sizes.frag_payload} 位元組` },
      { at: () => D.MICRO.packetPos(), dx: 24, dy: -34, align: 'l', text: `${N0(FL.pqc_compact.bytes)} 位元組雲端回應`, sub: '含金鑰與簽章（已省去一整串憑證）' },
      { at: () => D.MICRO.slotPos(), dx: 36, dy: -34, align: 'l', text: `晶片內 ${s60.slots} 格封包重組槽`, sub: '收齊碎片拼回原狀後，才能檢查簽章真假' }
    ]
  });

  /* ===== 12 封包重組槽與假碎片模擬 ===== */
  const aCl = atk('drop_60s', 'random', 1.0, 0.1, 'classical'), aPq = atk('drop_60s', 'random', 1.0, 0.1, 'pqc_compact');
  S.push({
    id: 'step-12-slots', act: 2, who: 'B', name: '封包重組槽與假碎片模擬',
    builds: [{
      tab: '重組槽佔用模擬', cam: CAM.run, dur: 1.2, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1, 'micro.attack': 1 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 170, w: 880, delay: 0.5, eyebrow: '無線傳輸限制 · 4 格封包重組槽與假碎片干擾模擬', text: '封包重組槽與假碎片模擬', sub: `全屋設備共用底層無線密碼，拆院子舊燈泡就能讀出並送假碎片。<br>照標準上限等 ${s60.timeout} 秒且滿格拒收，1% 掉片加每 ${Math.round(1 / aPq.attack_pps)} 秒隨機 1 片假開頭。` },
      { t: 'figs', x: 88, y: 465, delay: 0.65, items: [
        { big: `${Math.round(aCl.success_pct)}%`, k: `舊版加密（雲端回應切 ${FL.classical.total_frags} 片）`, v: '很快拼完並空出槽位，最多重試 4 輪內成功率', tone: 'amber' },
        { big: `${Math.round(aPq.success_pct)}%`, k: `後量子加密（雲端回應切 ${FL.pqc_compact.total_frags} 片）`, v: '缺片資料與假碎片同時佔住 4 格，4 輪內成功率', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 500, card: true, delay: 0.75, html: '<b>改成滿格時先清掉最舊槽位的狀況</b><br>單丟假開頭碎片雖然會被新來的封包擠掉，<br>但底層只靠全屋共用的無線密碼檢查，<br>改塞編號與正常碎片相撞的假碎片，整包仍會失敗。' }
    ],
    tags: [{ at: () => D.MICRO.slotPos(), dx: 36, dy: -34, align: 'l', tone: 'red', text: '4 格重組槽滿格就拒收新封包', sub: `每格最多等 ${s60.timeout} 秒，期間新到的正常碎片無法進入` }]
  });

  /* ===== 13 屋內邊界閘道轉送架構（第三段開始） ===== */
  S.push({
    id: 'step-13-local', act: 3, who: 'C', name: '屋內邊界閘道轉送架構',
    builds: [
      { tab: '門鎖單一加密封包', cam: CAM.run, dur: 1.2, scale: '4 公分', linear: true,
        set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 0, 'micro.slots': 0, 'micro.attack': 0, 'micro.pulse': 1 } },
      { tab: '穿過大門交給屋內邊界閘道', cam: CAM.s13b, dur: 2.3, scale: '1.4 公尺', linear: true,
        set: { 'env.macro': 0.15, 'env.microKey': 0, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 175, w: 825, delay: 0.55, eyebrow: '過渡期系統設計 · 由屋內邊界閘道代跑後量子連線', text: '屋內邊界閘道轉送架構', sub: `安裝時接線寫入專屬 AES-256 金鑰，平時只送 ${fB}小封包，<br>不用切片並附流水編號防舊封包重播，門鎖加系統只要 ${pEdge.total_kb} KB。` },
      { t: 'points', from: 1, x: 88, y: 475, w: 770, delay: 0.25, items: [
        { k: '屋內閘道解開檢查後，再換後量子加密送去雲端', v: '每把門鎖各有獨立金鑰，拆掉一把鎖不影響其他門鎖，<br>取捨是過渡期閘道看得到開關門時間。', tone: 'green' },
        { k: '遠端開門金鑰只放在屋主手機與門鎖裡，不存閘道', v: '每次開門都要拿門鎖剛給的隨機號碼算一次性驗證碼，<br>屋內閘道只負責轉傳開門指令與驗證碼，無法偽造開門。', tone: 'cyan' }
      ] }
    ],
    tags: [
      { to: 0, at: () => D.MICRO.framePos(), w: () => D.MICRO.frameOn(), dx: -44, dy: 0, align: 'r', tone: 'green', text: `單一封包 ${fB}`, sub: `小於 ${ES.max_local_frame_bytes} 位元組單框內容上限，不用切片` },
      { from: 1, at: () => D.GW.topPos(), dx: 24, dy: -112, align: 'l', tone: 'green', text: '屋內邊界閘道', sub: '插家裡插座，有防拆安全晶片與開機檢查' }
    ]
  });

  /* ===== 14 本機原型 12 項測試 ===== */
  S.push({
    id: 'step-14-proto', act: 3, who: 'C', name: '門鎖、閘道與雲端連線實測',
    builds: [{
      tab: '12 項功能與攻防測試', cam: CAM.s14, dur: 1.5, scale: '1.2 公尺', linear: true,
      set: { 'env.macro': 0.15, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 960, delay: 0.4, eyebrow: '原型程式驗證 · 門鎖、屋內邊界閘道與雲端三方連線', text: '門鎖、閘道與雲端連線實測', sub: `在電腦上寫出門鎖、屋內閘道與雲端三個程式完成 ${ES.tests_total} 項測試，<br>包括手機遠端授權開門、攻擊攔截，以及斷電時防流水編號歸零的保護。` },
      { t: 'figs', x: 88, y: 465, delay: 0.55, items: [
        { big: `${ES.legit_delivered}`, k: '筆正常上行狀態資料', v: '加上合法遠端開門控制，全部通過驗證', tone: 'green' },
        { big: `${ES.attack_packets_blocked}`, k: '個測試用攻擊封包', v: '9 種攻擊情境全部攔下來', tone: 'cyan' }
      ] },
      { t: 'cite', x: 88, y: 675, w: 760, card: true, delay: 0.7, html: '<b>12 項測試範圍</b>　正常連線與遠端開門、重送舊封包、竄改密文、拿別把鎖金鑰冒充、<br>一次灌入 200 個垃圾封包、偽造開門指令、竄改閘道簽章，以及換電池斷電編號保護。' }
    ]
  });

  /* ===== 15 風險評估：三道同心信任邊界 ===== */
  const cv = RK.cvss;
  S.push({
    id: 'step-15-risk', act: 3, who: 'C', name: '三道信任邊界與風險評估', strongVeil: true,
    builds: [{
      tab: '三道信任邊界盤點', cam: CAM.s15, dur: 2.1, scale: '16 公尺', linear: true,
      set: { 'env.macro': 0.6, 'env.gwKey': 1.0, 'macro.xray': 0, 'macro.roofCut': 1, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 1, 'gw.tb': 1, 'gw.up': 0.15 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 880, delay: 0.6, eyebrow: '資安風險盤點 · 零信任三道邊界與 STRIDE 威脅分析', text: '三道信任邊界與風險評估', sub: '把屋內無線、邊界閘道與對外連線分成三道信任邊界重新盤點，<br>門鎖原本的三個無線弱點拿掉了，防守重點集中到屋內邊界閘道。' },
      { t: 'figs', x: 88, y: 460, delay: 0.75, items: [
        { big: '移除', k: '門鎖原本的三個弱點', v: `重組槽卡住、先錄下再解密、偽造簽章<br>原本 CVSS 嚴重度 ${C1(cv.reasm_dos.base)} 到 ${C1(cv.forgery.base)} 分（滿分 10 分）`, tone: 'green' },
        { big: C1(cv.gw_compromise.base), k: '閘道被入侵的 CVSS 基本分', v: '還沒算進硬體防護（因一台管多把門鎖）<br>實際配安全晶片、安全開機與手機獨立握有開門金鑰', tone: 'amber' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 1080, card: true, delay: 0.85, html: `<b>算進硬體防線與攻擊難度（DREAD，滿分 50 分）</b>　從重組槽攻擊的 <b>${RK.dread.reasm_dos.total} 分</b>降到閘道被入侵的 <b>${RK.dread.gw_compromise.total} 分</b>。<br>照零信任原則，閘道不預設相信屋內任何無線封包，逐包檢查內容與流水編號才放行。` }
    ],
    tags: [
      { at: () => D.GW.tb1Pos(), dx: 60, dy: 36,  align: 'l', text: '第一道邊界：屋內無線傳輸', sub: '單一封包對稱加密，不用切封包' },
      { at: () => D.GW.tb2Pos(), dx: 72, dy: -26, align: 'l', tone: 'amber', text: '第二道邊界：屋內邊界閘道', sub: 'CVSS 基本分 8.0 分，集中防護重點' },
      { at: () => D.GW.tb3Pos(), dx: 56, dy: -40, align: 'l', text: '第三道邊界：閘道連往雲端', sub: '傳統加後量子雙重金鑰與雙向簽章' }
    ]
  });

  /* ===== 16 閘道連往雲端的雙重加密 ===== */
  S.push({
    id: 'step-16-up', act: 3, who: 'C', name: '閘道連往雲端的雙重加密',
    builds: [{
      tab: '對外混合後量子連線', cam: CAM.s16, dur: 2.3, scale: '85 公尺', linear: true,
      set: { 'env.macro': 1, 'env.gwKey': 0.4, 'macro.xray': 0, 'macro.roofCut': 0, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 0, 'gw.tb': 0, 'gw.up': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 170, w: 880, delay: 0.75, eyebrow: '第三道信任邊界 · 屋內邊界閘道連往雲端伺服器', text: '閘道連往雲端的雙重加密', sub: '閘道插在家裡插座、走一般寬頻網路，不受小記憶體與小封包限制，<br>由閘道跟雲端跑傳統加後量子的雙重金鑰交換與雙向數位簽章。' },
      { t: 'legend', x: 88, y: 475, card: true, delay: 0.9, items: [
        { big: `${N0(ES.upstream_handshake_crypto_bytes)} 位元組`, v: `單次對外連線交換的金鑰與雙向簽章總量，<br>電腦 Python 實測約 ${ES.upstream_handshake_ms.toFixed(1)} 毫秒完成`, tone: 'green' },
        { big: '傳統加後量子並列', v: '並用傳統橢圓曲線（X25519）與後量子（ML-KEM-768），<br>萬一新演算法有漏洞還有舊的頂著，須兩套全破才拿得到金鑰', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -22, align: 'l', tone: 'green', text: '雲端伺服器', sub: '與屋內閘道完成後量子金鑰交換與雙向簽章' }]
  });

  /* ===== 17 三種抗量子連線架構比較 ===== */
  const ex = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const fMut = ex.pqc_compact.dtls13_expected_frags + ex.pqc_client_hello.dtls13_expected_frags + ex.pqc_client_auth.dtls13_expected_frags;
  const fPsk = ex.psk_mlkem_server.dtls13_expected_frags + ex.psk_mlkem_client.dtls13_expected_frags;
  S.push({
    id: 'step-17-compare', act: 3, who: 'C', name: '三種抗量子連線架構比較', strongVeil: true,
    builds: [{
      tab: '三種架構數據對照', cam: CAM.s17, dur: 1.9, scale: '220 公尺', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 920, delay: 0.5, eyebrow: '架構數據對照 · 1% 掉片率下的無線封包數（DTLS 1.3）與記憶體', text: '三種抗量子連線架構比較', sub: '在 1% 掉片率下，對照門鎖直連雙向簽章、<br>預先共享金鑰配後量子交換，以及屋內邊界閘道轉送三種做法。' },
      { t: 'figs', x: 88, y: 460, delay: 0.65, items: [
        { big: `${R0(fMut)} 個`, k: '門鎖直連雙向簽章', v: `建一次連線含重傳的平均封包數<br>要 ${pStk.total_kb} 到 ${pMut.total_kb} KB，來回都要切很多片`, tone: 'red' },
        { big: `${R0(fPsk)} 個`, k: '共享金鑰配後量子交換', v: `來回切 17 片跟 19 片，含重傳平均封包數<br>搭 18 KB 系統要 ${pKem.total_kb} KB，雲端得管每把鎖金鑰`, tone: 'amber' },
        { big: `${R0(2 * ex.edge_proxy_frame.expected_frames)} 個`, k: '屋內邊界閘道轉送', v: `不用跑建連線流程，傳狀態加確認平均封包數<br>只要 ${pEdge.total_kb} KB 不用切片，過渡期閘道會看到時間`, tone: 'green' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 800, card: true, delay: 0.8, html: '<b>新舊設備分工方式</b>　已經裝好的 64 KB 舊門鎖，先透過屋內邊界閘道轉送過渡，<br>新買或新設計的門鎖直接挑 128 KB 以上記憶體，縮短重組槽等待時間後直連雲端。' }
    ]
  });

  /* ===== 18 三階段升級規劃 ===== */
  S.push({
    id: 'step-18-plan', act: 3, who: 'C', name: '2035 年前的分階段升級規劃',
    builds: [{
      tab: '三階段升級時程', cam: CAM.s18, dur: 2.0, scale: '380 公尺', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 1040, delay: 0.55, eyebrow: '升級路線規劃 · 對齊美國 NIST 2030 與 2035 年時程', text: '2035 年前的分階段升級規劃', sub: '把新買門鎖跟已安裝的 64 KB 舊門鎖分開，照時程分三階段完成升級。' },
      { t: 'strip', x: 88, y: 735, w: 1744, delay: 0.7, card: true, cells: [
        { k: '現在開始',      big: '新買門鎖拉高硬體規格', v: '晶片廠 79 KB 範例加共享金鑰交換或省記憶體簽章需 98 到 111 KB，新買選 128 KB 以上並支援可更新驗章的安全開機。若走共享金鑰配後量子交換仍切 17 片跟 19 片，重組槽設 4 格、等 1 秒、滿格清最舊，先清掉包殘留與假開頭。' },
        { k: '2026 到 2027', big: '盤點設備與韌體更新簽章', v: '盤點會用到 2035 年後的小記憶體設備。開機程式還能更新的話，先把韌體更新檢查換成省記憶體、適合久久驗一次的後量子雜湊簽章，只在更新韌體時驗一次，防止被灌入假韌體。' },
        { k: '2027 到 2030', big: '舊門鎖加裝閘道並分批換新', v: '已經裝好的 64 KB 舊門鎖加裝屋內邊界閘道接手後量子加密，先完成過渡期連線保護，並排好換新時間，在 2035 年全面禁用前分批換成新硬體。' }
      ] }
    ]
  });

  /* ===== 19 專題結果整理與問答 ===== */
  S.push({
    id: 'step-19-qa', act: 3, who: 'C', name: '專題實測結果與問答', strongVeil: true,
    builds: [
      { tab: '專題結果整理', cam: CAM.s19, dur: 1.8, scale: '500 公尺', linear: true, set: { 'env.macro': 1, 'gw.up': 1 } },
      { tab: '問答交流', cam: CAM.s19, dur: 0.8, scale: '500 公尺', set: { 'env.macro': 1, 'gw.up': 1 } }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 135, w: 940, delay: 0.45, eyebrow: '專題四項工作與實測數據整理', text: '專題實測結果與升級規劃', sub: '整理 64 KB 門鎖的記憶體估算、封包重組槽模擬、<br>三方連線原型實測，以及新舊設備的分階段升級做法。' },
      { t: 'points', to: 0, x: 88, y: 425, w: 1045, delay: 0.6, items: [
        { k: '64 KB 記憶體預算估算', v: `一般速度版雙向簽章要 ${pMut.total_kb} KB 超出上限，省記憶體版雖能壓到 ${pStk.total_kb} KB，但平均簽章慢 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍、最慢到 1.36 秒。` },
        { k: `無線封包切 ${FL.pqc_compact.total_frags} 片與重組槽模擬`, v: `重組槽等 ${s60.timeout} 秒且滿格拒收下，1% 掉片加每 ${Math.round(1 / aPq.attack_pps)} 秒隨機 1 片假開頭，4 輪內連線成功率從舊版 ${Math.round(aCl.success_pct)}% 降到 ${Math.round(aPq.success_pct)}%。` },
        { k: '門鎖、屋內閘道與雲端三方連線實測', v: `門鎖改送 ${fB}單一封包不用切片、記憶體降到 ${pEdge.total_kb} KB，${ES.tests_total} 項測試全部通過，攔下 ${ES.attack_packets_blocked} 個攻擊封包。` },
        { k: '三道信任邊界風險評估與新舊分工', v: `門鎖三項無線弱點移除，閘道 CVSS 基本分 ${C1(cv.gw_compromise.base)} 分（DREAD ${RK.dread.reasm_dos.total} 降至 ${RK.dread.gw_compromise.total} 分），舊鎖由閘道過渡，新買選 128 KB 以上。` }
      ] },
      { t: 'title', cls: 'hero', from: 1, x: 88, y: 180, w: 920, delay: 0.45, eyebrow: '這顆 64 KB 的晶片，撐得過量子時代嗎？', text: '感謝聆聽' },
      { t: 'cite', from: 1, x: 88, y: 865, card: true, delay: 0.7, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>物聯網應用資訊安全與風險管理　｜　課號 MI5124701　｜　授課教師：邱建樺教授' }
    ]
  });
})();
