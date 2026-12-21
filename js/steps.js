/* 19 幕單向線性「宏觀 → 微觀 → X 光穿門 → 單次拉升」運鏡劇本
   全程沿 -Z 單軸推進（絕無 120° 甩頭、絕無迴力鏢甩飛、絕無 DIE↔ANT 溜溜球、絕無翻牆掀屋頂），
   所有數據 100% 讀取自 window.DECK_DATA（data.js）。 */
(function () {
  'use strict';
  const D = window.Deck, d = D.DATA, S = D.steps;
  const BM = d.benchmark, MO = BM.mosca_matrix, FR = d.frag_dos;
  const ES = d.edge_proxy.summary, RK = d.risks;

  D.ACTS = {
    1: '第一段　量子威脅、期限與門鎖硬體',
    2: '第二段　記憶體、切片瓶頸與閘道設計',
    3: '第三段　程式實測、風險與升級規劃',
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
  const FL = FR.flights, q1 = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const SC = id => FR.slot_cfgs.find(c => c.id === id), s60 = SC('drop_60s');
  const atk = (cfg, mode, q, a, flight) => FR.attack.find(r => r.cfg === cfg && r.mode === mode && r.q_pct === q && r.flight === flight && r.attack_pps === a);
  const N0 = n => D.int(n);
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
      SW(0x6E7F94, '系統網路'), SW(0xD6B46C, '連線資料'), SW(0x5BA8E8, '重組槽'),
      SW(0xE89535, '金鑰憑證'), SW(0x38D39F, '換鑰匙運算'), SW(0xFF4F46, '簽章運算'),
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
      { t: 'title', cls: 'hero', x: 88, y: 132, w: 980, delay: 0.1, eyebrow: '物聯網應用資訊安全與風險管理　期末專題', text: '這顆 64 KB 的晶片，<br>撐得過量子時代嗎？', sub: '手機跟電腦更新軟體就能防量子電腦，<br>但大門上只有 64 KB 的智慧門鎖要怎麼辦？' },
      { t: 'text', x: 88, y: 520, w: 720, card: true, delay: 0.2, html: `<b>今天報告的三個部分</b><div style="display:flex;flex-direction:column;gap:calc(10 * var(--u));margin-top:calc(10 * var(--u));font-size:calc(22 * var(--u))"><span>① 量子威脅、淘汰期限與門鎖硬體限制</span><span>② 記憶體與無線瓶頸，以及屋內閘道設計</span><span>③ 程式實測、三層風險與換新規劃</span></div>` },
      { t: 'cite', x: 88, y: 816, card: true, delay: 0.25, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>授課教師：邱建樺教授　｜　課號 MI5124701' }
    ]
  });

  /* ===== 2 門鎖雲端連線的兩道加密 ===== */
  S.push({
    id: 'step-02-quantum', act: 1, who: 'A', name: '門鎖跟雲端怎麼加密', strongVeil: true,
    builds: [
      { tab: '兩步加密連線', cam: CAM.s02, dur: 1.9, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 0 } },
      { tab: '遇到量子電腦', cam: CAM.s02, dur: 1.0, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1 }, sound: 'alert' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 175, w: 960, delay: 0.65, eyebrow: '背景概念 · 延續第五週課程', text: '門鎖怎麼跟雲端加密連線', sub: '門鎖連上雲端其實分兩步：先確認身分並約好連線鑰匙，<br>接著才拿這把鑰匙，把開關門紀錄鎖起來傳送。' },
      { t: 'title', from: 1, x: 88, y: 175, w: 960, delay: 0.15, eyebrow: '背景概念 · 延續第五週課程', text: '兩道加密遇到量子電腦', sub: '大型量子電腦能直接解開開頭約鑰匙的數學題，<br>後面鎖資料的對稱加密（AES-256）強度減半後，組合還是算不完。' },
      { t: 'legend', from: 1, x: 88, y: 475, card: true, delay: 0.25, items: [
        { big: '開頭：確認身分、約定鑰匙', v: '使用傳統公開金鑰（RSA、橢圓曲線），<br>大型量子電腦出現後能算出私鑰或連線鑰匙', tone: 'red' },
        { big: '後面：把開關門紀錄鎖起來', v: '雙方拿同一把鑰匙加密（AES-256），<br>強度減半後組合依然多到算不完', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -26, align: 'l', text: '雲端伺服器', sub: '確認身分與管理門禁' }]
  });

  /* ===== 3 被偷錄與被冒充的風險 ===== */
  S.push({
    id: 'step-03-hndl', act: 1, who: 'A', name: '被偷錄與被冒充的風險', strongVeil: true,
    builds: [{
      tab: '兩種量子風險', cam: CAM.s03, dur: 2.0, scale: '180 公尺',
      set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1, 'macro.tap': 1 }, sound: 'thud'
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 920, delay: 0.7, eyebrow: '量子資安威脅', text: '被偷錄與被冒充的風險', sub: '加密封包現在就能在網路上偷偷錄下來存檔，<br>以後大型量子電腦問世，還會多出冒充雲端開門的風險。' },
      { t: 'points', x: 88, y: 470, w: 620, delay: 0.85, items: [
        { k: '現在就能先錄下來，以後再解開', v: '攻擊者先偷錄門鎖傳出的加密封包存著，<br>以後算出連線鑰匙，就能還原住戶進出紀錄。', tone: 'amber' },
        { k: '以後可能偽造簽章冒充雲端', v: '門鎖靠數位簽章確認對方是真的雲端，<br>以後舊版簽章被破解，攻擊者就能冒充雲端送假開門指令。', tone: 'red' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.tapPos(), dx: 52, dy: -46, align: 'l', tone: 'amber', text: '中途偷錄封包', sub: '複製加密封包存起來以後再解' }]
  });

  /* ===== 4 舊加密的淘汰時間表 ===== */
  S.push({
    id: 'step-04-deadline', act: 1, who: 'A', name: '舊加密的淘汰時間表',
    builds: [{
      tab: '2030 與 2035 期限', cam: CAM.s04, dur: 1.9, scale: '45 公尺',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.tap': 0, 'macro.gates': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 920, delay: 0.7, eyebrow: '國際升級時程 · 美國 NIST 標準', text: '舊加密的淘汰時間表', sub: '美國標準機構 NIST 在 2024 年公布了防量子的新加密標準，<br>並訂出 2030 年開始淘汰、2035 年全面禁用的期限。' },
      { t: 'points', x: 88, y: 470, w: 620, delay: 0.85, items: [
        { k: `${MO.nist_ir_8547.deprecated_after} 年後：不再建議用舊版加密`, v: '各國政府與重要系統開始換成防量子的後量子加密，<br>新產品也要提早準備切換。', tone: 'amber' },
        { k: `${MO.nist_ir_8547.disallowed_after} 年後：正式全面禁用舊版加密`, v: '雲端平台會陸續關掉舊版連線，<br>沒升級的舊設備以後會連不上雲端。', tone: 'red' }
      ] }
    ]
  });

  /* ===== 5 這些設備能用幾年 ===== */
  S.push({
    id: 'step-05-mosca', act: 1, who: 'A', name: '這些設備能用幾年', strongVeil: true,
    builds: [
      { tab: '設備使用年限', cam: CAM.s05, dur: 2.3, scale: '10 公尺', linear: true, set: { 'env.macro': 1, 'macro.gates': 1 } },
      { tab: '換新時間估算', cam: CAM.s05, dur: 0.8, scale: '10 公尺', set: { 'env.macro': 1, 'macro.gates': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 920, delay: 0.9, eyebrow: '設備壽命與換新時間', text: '這些設備能用幾年', sub: '從 2026 年裝上去起算，門鎖、電表跟汽車一用都是 10 年以上，<br>等到 2035 年舊加密禁用時，這批設備都還在使用。' },
      { t: 'text', from: 1, x: 88, y: 465, w: 800, card: true, delay: 0.15, html: `<b>換新時間估算（Mosca 公式）：使用與保護年數 ＋ 換新年數</b><br>智慧門鎖估算：<b>保守估計 ${lockD.x_years} 年 ＋ 分批換新 ${lockD.y_years} 年 ＝ ${lockD.x_plus_y} 年</b><br><b class="r">只要能破解的量子電腦在 ${lockD.x_plus_y} 年內出現，使用與換新期間就會受影響</b>` },
      { t: 'cite', from: 1, x: 88, y: 695, w: 760, delay: 0.25, html: `2025 年全球風險研究院專家調查：<br>專家估計 10 年內出現的機率為 <b>${MO.z_survey.within_10_years_pct.replace('～', '% 到 ')}</b>，15 年內為 <b>${MO.z_survey.within_15_years_pct.replace('～', '% 到 ')}</b>` }
    ],
    tags: [
      { at: () => D.MACRO.meterPos(), dx: 55, dy: -125, align: 'l', text: '智慧電表', sub: `預計用 ${meter.x_years} 年，用到 ${meter.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.lockPos(),  dx: -20, dy: 145, align: 'c', tone: 'green', text: '智慧門鎖', sub: `保守估計 ${lockD.x_years} 年以上，至少用到 ${lockD.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.carPos(),   dx: -6, dy: -130, align: 'l', text: '車用電子系統', sub: `平均車齡 12.8 年，用到 ${car.retire_year_if_installed_2026} 年` }
    ]
  });

  /* ===== 6 門鎖的晶片與無線網路 ===== */
  S.push({
    id: 'step-06-lock', act: 1, who: 'A', name: '門鎖的晶片與無線網路',
    builds: [
      { tab: '乾電池與省電無線', cam: CAM.s06a, dur: 2.1, scale: '50 公分', set: { 'env.macro': 0.25, 'env.microKey': 0.85, 'micro.open': 0 } },
      { tab: '電路板兩項限制', cam: CAM.s06b, dur: 1.7, scale: '12 公分', set: { 'env.macro': 0.1, 'env.microKey': 1.0, 'micro.open': 1 }, sound: 'thud' }
    ],
    hud: [
      { t: 'title', x: 88, y: 175, w: 860, delay: 0.75, eyebrow: '硬體背景 · 電池與省電無線', text: '門鎖的晶片與無線網路', sub: `門鎖靠乾電池撐一到兩年，裡面是只有 64 KB 的省電晶片，<br>走智慧家庭常用的 Thread 省電網路，一包上限 ${FR.sizes.phy_max} 位元組。` },
      { t: 'points', from: 1, x: 88, y: 475, w: 740, delay: 0.25, items: [
        { k: '晶片記憶體總共只有 64 KB', v: '手機拍一張照就要幾千 KB，門鎖的系統、網路跟加密全要擠在這 64 KB 裡。', tone: 'cyan' },
        { k: `無線封包一次上限 ${FR.sizes.phy_max} 位元組`, v: '大概只裝得下幾十個中文字，資料太長就要切碎分批寄，收到再拼回原狀。', tone: 'amber' }
      ] }
    ],
    tags: [
      { from: 1, at: () => D.MICRO.mcuPos(), dx: 80, dy: 70, align: 'l', text: '門鎖主控晶片', sub: '總記憶體 64 KB' },
      { from: 1, at: () => D.MICRO.antPos(), dx: 64, dy: -20, align: 'l', tone: 'amber', text: '省電無線天線', sub: `一包上限 ${FR.sizes.phy_max} 位元組` }
    ]
  });

  /* ===== 7 新舊鑰匙與簽章有多大 ===== */
  const STK = [
    ['舊版公開金鑰', kx.pk_bytes],
    ['新版公開金鑰', kmm.pk_bytes],
    ['舊版數位簽章', ed.sig_bytes],
    ['新版數位簽章', md.sig_bytes],
  ];
  S.push({
    id: 'step-07-size', act: 1, who: 'A', name: '新舊鑰匙與簽章有多大',
    builds: [{
      tab: '體積放大近 38 倍', cam: CAM.s07, dur: 1.9, scale: '5 公分',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 900, delay: 0.65, eyebrow: '新舊加密體積對照', text: '新舊鑰匙與簽章有多大', sub: '照美國 NIST 新標準實測，新鑰匙跟新簽章是舊版的 37 到 38 倍，<br>不只要切更多碎片傳送，晶片計算時要用的暫存空間也跟著變大。' },
      { t: 'legend', x: 88, y: 475, card: true, delay: 0.85, items: [
        { big: `${BM.ratios.kem768_pk_vs_x25519} 倍`, v: `新版金鑰交換的公開金鑰<br>從 ${kx.pk_bytes} 位元組變成 ${N0(kmm.pk_bytes)} 位元組`, tone: 'green' },
        { big: `${BM.ratios.dsa44_sig_vs_ed25519} 倍`, v: `新版最小規格的數位簽章<br>從 ${ed.sig_bytes} 位元組變成 ${N0(md.sig_bytes)} 位元組`, tone: 'red' }
      ] }
    ],
    tags: STK.map(([name, bytes], i) => ({
      at: () => D.MICRO.keyTop(i), dx: 0, dy: i % 2 === 0 ? -24 : -34, align: 'c', valign: 'b',
      tone: i === 1 ? 'green' : (i === 3 ? 'red' : ''), text: name, sub: `${N0(bytes)} 位元組`
    }))
  });

  /* ===== 8 只換鑰匙要多少記憶體（第二段開始） ===== */
  S.push({
    id: 'step-08-kem', act: 2, who: 'B', name: '只換鑰匙要多少記憶體',
    builds: [{
      tab: '只換鑰匙 36.8 KB', cam: CAM.chip, dur: 1.9, scale: '9 毫米', sram: 'pqc_kem_only',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 0, 'micro.dieOpen': 1, 'micro.sram': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 800, delay: 0.65, eyebrow: '硬體限制一 · 把 64 KB 畫成 64 格', text: '只換鑰匙的記憶體', sub: `最省空間的做法是先寫死共享密碼認身分、只換新版連線鑰匙，<br>搭最精簡系統加起來要 ${pKem.total_kb} KB，表面上塞得進 64 KB。` },
      { t: 'points', x: 88, y: 475, w: 740, delay: 0.8, items: [
        { k: '實際系統空間非常緊繃', v: `64 KB 裡最多剩 ${pKem.max_os_net_kb.toFixed(1)} KB 給系統跟網路，<br>但晶片廠官方的基本 Thread 範例本身就要約 79 KB。`, tone: 'amber' },
        { k: '少了簽章，管理起來也麻煩', v: '雲端得幫賣出去的每把門鎖各存一把專屬密碼，管理成本高。', tone: 'cyan' }
      ] },
      SRAM_LEGEND(0.85)
    ]
  });

  /* ===== 9 自己簽章與只驗簽章的記憶體 ===== */
  S.push({
    id: 'step-09-dsa', act: 2, who: 'B', name: '加入數位簽章要多少記憶體',
    builds: [
      { tab: '自己簽章 88.4 KB', cam: CAM.chip, dur: 1.3, scale: '9 毫米', sram: 'pqc_mutual_m4f', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'alert' },
      { tab: '只驗簽章 47.0 KB', cam: CAM.chip, dur: 1.1, scale: '9 毫米', sram: 'pqc_verify_only', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 175, w: 800, delay: 0.35, eyebrow: '硬體限制一 · 加入數位簽章', text: '自己簽章的記憶體', sub: `改讓門鎖跟雲端互相檢查新版數位簽章，一般寫法總共要 ${pMut.total_kb} KB，<br>直接超出 64 KB 上限 ${(pMut.total_kb - 64).toFixed(1)} KB。` },
      { t: 'title', from: 1, x: 88, y: 175, w: 800, delay: 0.15, eyebrow: '硬體限制一 · 加入數位簽章', text: '只驗簽章的記憶體', sub: `退一步讓門鎖只檢查雲端的簽章、自己不簽，總用量降到 ${pVer.total_kb} KB，<br>雖然放得進 64 KB，實務上還是卡在兩個問題。` },
      { t: 'points', to: 0, x: 88, y: 475, w: 735, delay: 0.5, items: [
        { k: `光門鎖自己簽一次章就要 ${(pMut.crypto_peak_bytes / 1024).toFixed(1)} KB`, v: '算簽章用的暫存就吃掉超過一半空間，加上雙方憑證跟基本系統直接裝不下。', tone: 'red' }
      ] },
      { t: 'points', from: 1, x: 88, y: 475, w: 735, delay: 0.2, items: [
        { k: '剩餘系統空間更小，也逃不掉共享密碼', v: '留給系統跟網路的空間遠小於晶片廠 79 KB 範例，<br>而且門鎖自己沒簽章，雲端一樣得幫每把鎖各存一把密碼。', tone: 'green' }
      ] },
      SRAM_LEGEND(0.45)
    ],
    tags: [{ to: 0, at: () => D.MICRO.overPos(), w: () => D.MICRO.overOn(), dx: 40, dy: -52, align: 'l', tone: 'red', text: `超出 ${(pMut.total_kb - 64).toFixed(1)} KB`, sub: '超過 64 KB 容量上限' }]
  });

  /* ===== 10 省記憶體寫法要算多久 ===== */
  S.push({
    id: 'step-10-stack', act: 2, who: 'B', name: '省記憶體寫法要算多久',
    builds: [{
      tab: '省記憶體版耗時', cam: CAM.chip, dur: 1.3, scale: '9 毫米', sram: 'pqc_mutual_m4fstack',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1, 'micro.clock': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 760, delay: 0.35, eyebrow: '硬體限制一 · 用時間換空間的寫法', text: '省記憶體版要算多久', sub: `學界有省記憶體的簽章寫法，能把總用量壓到 ${pStk.total_kb} KB，<br>但換算到門鎖等級的省電晶片上，運算速度會慢很多。` },
      { t: 'figs', x: 88, y: 475, delay: 0.5, items: [
        { big: `${(pStk.sign_avg_ms_48mhz / 1000).toFixed(2)} 秒`, k: '平均簽一次的時間', v: '比一般寫法慢了 3 倍<br>（換算自開源省電晶片實測）', tone: 'amber' },
        { big: `${(pStk.sign_max_ms_48mhz / 1000).toFixed(2)} 秒`, k: '連續重試時的最慢時間', v: '算完不合安全條件就得重來，<br>會超過網路預設 1 秒等待上限', tone: 'red' }
      ] },
      SRAM_LEGEND(0.55)
    ]
  });

  /* ===== 11 一包太小，要切成幾片傳 ===== */
  S.push({
    id: 'step-11-frag', act: 2, who: 'B', name: '一包太小，要切成幾片傳',
    builds: [{
      tab: '切 67 片與掉片率', cam: CAM.run, dur: 2.1, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.clock': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 880, delay: 0.55, eyebrow: '硬體限制二 · 省電無線網路', text: '一包太小，要切成幾片傳', sub: `一包上限 ${FR.sizes.phy_max} 位元組，扣掉標頭跟加密後，每片只裝 ${FR.sizes.frag_payload} 位元組。<br>雲端傳下來的鑰匙跟簽章要切 ${FL.pqc_compact.total_frags} 片，1% 掉片一次收齊剩 ${q1.pqc_compact.first_round_all_pct.toFixed(1)}%。` },
      { t: 'figs', x: 88, y: 475, delay: 0.7, items: [
        { big: `${FL.pqc_compact.total_frags} 片`, k: '雲端一次回應要切的片數', v: `${N0(FL.pqc_compact.bytes)} 位元組鑰匙與簽章，<br>切碎分批傳送，收到再拼回來`, tone: 'amber' },
        { big: `${q1.pqc_compact.first_round_all_pct.toFixed(1)}%`, k: '1% 掉片下第一輪收齊機率', v: '漏掉 1 片沒辦法單片補寄，<br>沒拼完的封包會先佔住門鎖重組槽', tone: 'red' }
      ] }
    ],
    tags: [
      { at: () => D.MICRO.slitPos(), dx: 44, dy: -64, align: 'l', tone: 'amber', text: `封包上限 ${FR.sizes.phy_max} 位元組`, sub: `扣掉標頭與加密，每片裝 ${FR.sizes.frag_payload} 位元組` },
      { at: () => D.MICRO.packetPos(), dx: 24, dy: -34, align: 'l', text: `${N0(FL.pqc_compact.bytes)} 位元組雲端回應`, sub: '包含新版鑰匙與簽章' },
      { at: () => D.MICRO.slotPos(), dx: 36, dy: -34, align: 'l', text: `晶片內 ${s60.slots} 格重組槽`, sub: '收齊碎片拼回原狀，才能驗簽章' }
    ]
  });

  /* ===== 12 4 格重組槽遇到假碎片的測試 ===== */
  const aCl = atk('drop_60s', 'random', 1.0, 0.1, 'classical'), aPq = atk('drop_60s', 'random', 1.0, 0.1, 'pqc_compact');
  S.push({
    id: 'step-12-slots', act: 2, who: 'B', name: '4 格重組槽遇到假碎片的測試',
    builds: [{
      tab: '重組槽干擾模擬', cam: CAM.run, dur: 1.2, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1, 'micro.attack': 1 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 170, w: 880, delay: 0.5, eyebrow: '硬體限制二 · 4 格重組槽干擾模擬', text: '重組槽遇到假碎片的測試', sub: `全屋共用底層無線密碼，拆院子舊燈泡就能拿到並丟假開頭佔位。<br>模擬 4 格滿了拒收、等 ${s60.timeout} 秒，1% 掉片加每 ${Math.round(1 / aPq.attack_pps)} 秒隨機 1 片假開頭。` },
      { t: 'figs', x: 88, y: 465, delay: 0.65, items: [
        { big: `${Math.round(aCl.success_pct)}%`, k: `舊版加密（只切 ${FL.classical.total_frags} 片）`, v: '很快拼完就把格子空出來，<br>最多重試 4 輪內的連線成功率', tone: 'amber' },
        { big: `${Math.round(aPq.success_pct)}%`, k: `後量子加密（切 ${FL.pqc_compact.total_frags} 片）`, v: '漏片封包與假碎片塞滿 4 格，<br>最多重試 4 輪內的連線成功率', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 500, card: true, delay: 0.75, html: '<b>改成滿格先踢掉最舊的那格？</b><br>雖然能擠掉單純的假開頭，但全屋密碼還是共用，<br>對方改丟假碎片混進正在拼的封包裡，整包一樣拼壞。' }
    ],
    tags: [{ at: () => D.MICRO.slotPos(), dx: 36, dy: -34, align: 'l', tone: 'red', text: '4 格滿了就不收新封包', sub: `每格最多等 ${s60.timeout} 秒，新碎片進不來` }]
  });

  /* ===== 13 屋內邊界閘道的分工設計 ===== */
  S.push({
    id: 'step-13-local', act: 2, who: 'B', name: '屋內邊界閘道的分工設計',
    builds: [
      { tab: '門鎖只送小封包', cam: CAM.run, dur: 1.2, scale: '4 公分', linear: true,
        set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 0, 'micro.slots': 0, 'micro.attack': 0, 'micro.pulse': 1 } },
      { tab: '交給屋內邊界閘道', cam: CAM.s13b, dur: 2.3, scale: '1.4 公尺', linear: true,
        set: { 'env.macro': 0.15, 'env.microKey': 0, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 175, w: 825, delay: 0.55, eyebrow: '過渡解法 · 在屋裡加一台轉接盒', text: '屋內邊界閘道的分工', sub: `安裝時接線寫進獨立 AES-256 鑰匙，平常只送 ${fB}小封包，<br>一包送完不用切片、附遞增編號防舊封包重播，門鎖只要 ${pEdge.total_kb} KB。` },
      { t: 'points', from: 1, x: 88, y: 475, w: 760, delay: 0.25, items: [
        { k: '後量子加密交給插電的屋內閘道來跑', v: '每把鎖各有獨立鑰匙，拆一把不影響其他鎖；<br>缺點是換鎖以前閘道看得到開關門時間。', tone: 'green' },
        { k: '遠端開門鑰匙不放閘道，只留手機跟門鎖', v: '每次開門要拿門鎖給的一次性隨機碼算驗證碼，<br>閘道只負責轉傳開門指令跟驗證碼，沒辦法自己開門。', tone: 'cyan' }
      ] }
    ],
    tags: [
      { to: 0, at: () => D.MICRO.framePos(), w: () => D.MICRO.frameOn(), dx: -44, dy: 0, align: 'r', tone: 'green', text: `單一封包 ${fB}`, sub: '一包就裝完，完全不用切片' },
      { from: 1, at: () => D.GW.topPos(), dx: 24, dy: -112, align: 'l', tone: 'green', text: '屋內邊界閘道', sub: '插插座，配防拆安全晶片與開機檢查' }
    ]
  });

  /* ===== 14 門鎖、閘道與雲端的程式實測（第三段開始） ===== */
  S.push({
    id: 'step-14-proto', act: 3, who: 'C', name: '門鎖、閘道與雲端的程式實測',
    builds: [{
      tab: '12 項功能與攻防測試', cam: CAM.s14, dur: 1.5, scale: '1.2 公尺', linear: true,
      set: { 'env.macro': 0.15, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }
    }],
    hud: [
      { t: 'title', x: 88, y: 175, w: 960, delay: 0.4, eyebrow: '原型實作 · 電腦上三支程式實測', text: '門鎖、閘道與雲端實測', sub: `我們在電腦上寫出門鎖、屋內閘道跟雲端三個程式完成 ${ES.tests_total} 項測試，<br>驗證正常開關門、遠端授權、攻擊攔截與換電池斷電保護。` },
      { t: 'figs', x: 88, y: 465, delay: 0.55, items: [
        { big: `${ES.legit_delivered}`, k: '筆正常開關門紀錄', v: '加上合法手機遠端開門，全部順利通過', tone: 'green' },
        { big: `${ES.attack_packets_blocked}`, k: '個測試用攻擊封包', v: '測了 9 種攻擊情境，全部攔下來', tone: 'cyan' }
      ] },
      { t: 'cite', x: 88, y: 675, w: 760, card: true, delay: 0.7, html: '<b>實測情境</b>　重送舊封包、亂改密文、拿別把鎖鑰匙冒充、狂灌垃圾封包、<br>偽造開門指令、竄改閘道簽章，以及換電池斷電時防編號歸零。' }
    ]
  });

  /* ===== 15 屋內到雲端的三層風險盤點 ===== */
  const cv = RK.cvss;
  S.push({
    id: 'step-15-risk', act: 3, who: 'C', name: '屋內到雲端的三層風險盤點', strongVeil: true,
    builds: [{
      tab: '三層風險盤點', cam: CAM.s15, dur: 2.1, scale: '16 公尺', linear: true,
      set: { 'env.macro': 0.6, 'env.gwKey': 1.0, 'macro.xray': 0, 'macro.roofCut': 1, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 1, 'gw.tb': 1, 'gw.up': 0.15 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 880, delay: 0.6, eyebrow: '資安風險評估 · 零信任三層盤點', text: '屋內到雲端的三層風險', sub: '照零信任原則不預設相信內網，把屋內無線、閘道跟外網分成三層盤點：<br>門鎖原本三個無線弱點拿掉了，防守重點集中到屋內閘道。' },
      { t: 'figs', x: 88, y: 460, delay: 0.75, items: [
        { big: '移除', k: '門鎖原本三個無線弱點', v: `重組槽卡住、先錄後解、偽造簽章都拿掉<br>（原本 CVSS 嚴重度 ${C1(cv.reasm_dos.base)} 到 ${C1(cv.forgery.base)} 分）`, tone: 'green' },
        { big: C1(cv.gw_compromise.base), k: '閘道被入侵的 CVSS 基本分', v: '還沒算硬體防線（因一台管多把鎖）<br>實際靠安全晶片、開機檢查跟分區來守', tone: 'amber' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 980, card: true, delay: 0.85, html: `<b>把硬體防線跟攻擊難度也算進來（DREAD 評分）</b>　整體風險從重組槽攻擊的 <b>${RK.dread.reasm_dos.total} 分</b>降到閘道被入侵的 <b>${RK.dread.gw_compromise.total} 分</b>。<br>屋內每個無線封包閘道都會逐包驗證，不預設信任內網。` }
    ],
    tags: [
      { at: () => D.GW.tb1Pos(), dx: 60, dy: 36,  align: 'l', text: '第一層：屋內無線傳輸', sub: '單一封包加密，不用切片' },
      { at: () => D.GW.tb2Pos(), dx: 72, dy: -26, align: 'l', tone: 'amber', text: '第二層：屋內邊界閘道', sub: 'CVSS 基本分 8.0，集中防守重點' },
      { at: () => D.GW.tb3Pos(), dx: 56, dy: -40, align: 'l', text: '第三層：閘道連往雲端', sub: '傳統加後量子雙重加密' }
    ]
  });

  /* ===== 16 閘道連往雲端的雙重加密 ===== */
  S.push({
    id: 'step-16-up', act: 3, who: 'C', name: '閘道連往雲端的雙重加密',
    builds: [{
      tab: '對外雙重後量子連線', cam: CAM.s16, dur: 2.3, scale: '85 公尺', linear: true,
      set: { 'env.macro': 1, 'env.gwKey': 0.4, 'macro.xray': 0, 'macro.roofCut': 0, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 0, 'gw.tb': 0, 'gw.up': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 170, w: 880, delay: 0.75, eyebrow: '對外連線 · 閘道連往雲端', text: '閘道連往雲端的雙重加密', sub: '閘道插在家裡插座、走一般寬頻，沒有小記憶體跟小封包的限制，<br>對外直接跑傳統加後量子的雙重金鑰交換，以及後量子雙向簽章。' },
      { t: 'legend', x: 88, y: 475, card: true, delay: 0.9, items: [
        { big: `${N0(ES.upstream_handshake_crypto_bytes)} 位元組`, v: `單次對外連線交換的金鑰與簽章總量，<br>電腦實測約 ${R0(ES.upstream_handshake_ms)} 毫秒（約 0.06 秒）完成`, tone: 'green' },
        { big: '新舊加密同時上', v: '傳統加密跟後量子加密並用，萬一新方法有漏洞還有舊的頂著，<br>必須兩套全破才拿得到連線鑰匙', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -22, align: 'l', tone: 'green', text: '雲端伺服器', sub: '跟屋內閘道跑後量子金鑰與雙向簽章' }]
  });

  /* ===== 17 三種連線做法的數據比較 ===== */
  const ex = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const fMut = ex.pqc_compact.dtls13_expected_frags + ex.pqc_client_hello.dtls13_expected_frags + ex.pqc_client_auth.dtls13_expected_frags;
  const fPsk = ex.psk_mlkem_server.dtls13_expected_frags + ex.psk_mlkem_client.dtls13_expected_frags;
  S.push({
    id: 'step-17-compare', act: 3, who: 'C', name: '三種連線做法的數據比較', strongVeil: true,
    builds: [{
      tab: '三種做法數據比較', cam: CAM.s17, dur: 1.9, scale: '220 公尺', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 920, delay: 0.5, eyebrow: '三種做法比較 · 1% 掉片率環境', text: '三種連線做法的數據比較', sub: '同樣在 1% 輕微掉片環境下，對照門鎖直連雙向簽章、<br>共享密碼配新版鑰匙，以及屋內邊界閘道轉送三種做法。' },
      { t: 'figs', x: 88, y: 485, delay: 0.65, items: [
        { big: `${R0(fMut)} 個`, k: '門鎖直連跑雙向簽章', v: `建一次連線平均封包數<br>要 ${pStk.total_kb} 到 ${pMut.total_kb} KB，來回切很多片`, tone: 'red' },
        { big: `${R0(fPsk)} 個`, k: '共享密碼配新版鑰匙', v: `建一次連線平均封包數<br>要 ${pKem.total_kb} KB，雲端得管每把鎖密碼`, tone: 'amber' },
        { big: `${R0(2 * ex.edge_proxy_frame.expected_frames)} 個`, k: '屋內邊界閘道轉送', v: `不用建連線，傳狀態加確認封包數<br>只要 ${pEdge.total_kb} KB，換鎖前閘道看得到時間`, tone: 'green' }
      ] }
    ]
  });

  /* ===== 18 2035 年前的三階段升級 ===== */
  S.push({
    id: 'step-18-plan', act: 3, who: 'C', name: '2035 年前的三階段升級',
    builds: [{
      tab: '三階段升級時間表', cam: CAM.s18, dur: 2.0, scale: '380 公尺', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 1040, delay: 0.55, eyebrow: '分階段升級時間表 · 對齊 2030 與 2035', text: '2035 年前的三階段升級', sub: '依廠商規格、原廠韌體更新與舊門鎖過渡，對齊 2030 與 2035 年期限。' },
      { t: 'strip', x: 88, y: 745, w: 1744, delay: 0.7, card: true, cells: [
        { k: '現在開始',      big: '廠商與採購拉高規格', v: '新門鎖開出 128 KB 以上記憶體（容納 98～111 KB 需求）與短逾時重組槽，並要求可升級開機驗章。' },
        { k: '2026 到 2027', big: '清查舊機與確認原廠更新', v: '列出會用到 2035 年後的門鎖，確認原廠是否釋出抗量子韌體驗章；沒更新的機型先列汰換名單。' },
        { k: '2027 到 2030', big: '舊鎖加閘道並分批換新', v: '已裝好的 64 KB 舊門鎖先加裝屋內閘道負責對外連線，在 2035 年全面禁用前分批換成新硬體。' }
      ] }
    ]
  });

  /* ===== 19 專題重點回顧與問答 ===== */
  S.push({
    id: 'step-19-qa', act: 3, who: 'C', name: '專題重點回顧與問答', strongVeil: true,
    builds: [
      { tab: '專題重點回顧', cam: CAM.s19, dur: 1.8, scale: '500 公尺', linear: true, set: { 'env.macro': 1, 'gw.up': 1 } },
      { tab: '問答交流', cam: CAM.s19, dur: 0.8, scale: '500 公尺', set: { 'env.macro': 1, 'gw.up': 1 } }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 135, w: 940, delay: 0.45, eyebrow: '重點整理', text: '專題重點回顧', sub: '回到開頭的問題：這顆 64 KB 的晶片，撐得過量子時代嗎？' },
      { t: 'points', to: 0, x: 88, y: 410, w: 1020, delay: 0.6, items: [
        { k: '記憶體不夠自己扛', v: `一般寫法雙向簽章要 ${pMut.total_kb} KB 直接爆掉，省記憶體寫法最慢又會拖到 1.36 秒超時。` },
        { k: '省電無線太容易卡住', v: `雲端回應要切 ${FL.pqc_compact.total_frags} 片，在 60 秒滿格拒收遇假碎片時，四輪內成功率從 ${Math.round(aCl.success_pct)}% 掉到 ${Math.round(aPq.success_pct)}%。` },
        { k: '舊門鎖交給屋內閘道過渡', v: `門鎖改送單一加密小封包只要 ${pEdge.total_kb} KB 不用切片，${ES.tests_total} 項實測全過、攔下 ${ES.attack_packets_blocked} 個攻擊封包。` },
        { k: '新舊分工對齊 2035 期限', v: `集中防護 CVSS ${C1(cv.gw_compromise.base)} 分的屋內閘道（DREAD 降至 ${RK.dread.gw_compromise.total} 分），舊鎖先過渡、新買直上 128 KB 以上。` }
      ] },
      { t: 'title', cls: 'hero', from: 1, x: 88, y: 180, w: 920, delay: 0.45, eyebrow: '這顆 64 KB 的晶片，撐得過量子時代嗎？', text: '感謝聆聽' },
      { t: 'cite', from: 1, x: 88, y: 865, card: true, delay: 0.7, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>物聯網應用資訊安全與風險管理　｜　課號 MI5124701　｜　授課教師：邱建樺教授' }
    ]
  });
})();
