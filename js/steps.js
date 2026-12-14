/* 19 幕單向線性「宏觀 → 微觀 → X 光穿門 → 單次拉升」運鏡劇本
   全程沿 -Z 單軸推進（絕無 120° 甩頭、絕無迴力鏢甩飛、絕無 DIE↔ANT 溜溜球、絕無翻牆掀屋頂），
   所有數據 100% 讀取自 window.DECK_DATA（data.js）。 */
(function () {
  'use strict';
  const D = window.Deck, d = D.DATA, S = D.steps;
  const BM = d.benchmark, MO = BM.mosca_matrix, FR = d.frag_dos;
  const ES = d.edge_proxy.summary, RK = d.risks;

  D.ACTS = {
    1: '第一段　為什麼現在就要擔心量子電腦',
    2: '第二段　拆開門鎖看兩大硬體瓶頸',
    3: '第三段　改用屋內邊界閘道保護與評估風險',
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
      tab: '海岸別墅全覽', cam: CAM.s01, dur: 1.4, scale: '2.0 公里',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.gates': 0, 'macro.tap': 0, 'macro.xray': 0, 'macro.roofCut': 0 }
    }],
    hud: [
      { t: 'title', cls: 'hero', x: 88, y: 165, w: 980, delay: 0.1, eyebrow: '物聯網應用資訊安全與風險管理　期末專題', text: '這顆 64 KB 的晶片，<br>撐得過量子時代嗎？', sub: 'iMessage、Chrome 都已開始升級後量子加密，但門鎖晶片只有 64 KB，為什麼裝不下、又該怎麼救？' },
      { t: 'text', x: 88, y: 495, w: 860, card: true, delay: 0.2, html: `<b>這份專題做了四件事</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:calc(4 * var(--u)) calc(18 * var(--u));margin-top:calc(6 * var(--u));font-size:calc(21 * var(--u))"><span>① 算 64 KB 記憶體裝不裝得下新加密</span><span>② 測資料切太碎會不會被假封包卡住</span><span>③ 寫出門鎖、閘道、雲端三方連線程式</span><span>④ 算出改用閘道後的新風險跟防守方法</span></div><span style="display:block;height:calc(16 * var(--u))"></span><b>主要結論</b><br><span style="font-size:calc(21 * var(--u))">64 KB 的舊門鎖很難靠自己跑後量子加密，資料切太碎也很容易被假封包卡住。<br>已裝好的舊門鎖先靠屋內邊界閘道保護，新買的直接選 128 KB 以上記憶體。</span>` },
      { t: 'cite', x: 88, y: 830, card: true, delay: 0.25, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>授課教師：邱建樺教授　｜　課號 MI5124701' }
    ]
  });

  /* ===== 2 量子電腦破什麼 ===== */
  S.push({
    id: 'step-02-quantum', act: 1, who: 'A', name: '量子電腦會打破什麼防護', strongVeil: true,
    builds: [
      { tab: '平常怎麼安全連線', cam: CAM.s02, dur: 1.9, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 0 } },
      { tab: '量子電腦會打破哪一段', cam: CAM.s02, dur: 1.0, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1 }, sound: 'alert' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 165, w: 860, delay: 0.65, eyebrow: '先弄懂背景 · 延續第五週課程', text: '平常的智慧門鎖，<br>怎麼安全連上雲端？', sub: '每次連線都要先用「公開金鑰」確認身分、交換連線金鑰，<br>再用這把金鑰把傳送的資料內容鎖起來。' },
      { t: 'title', from: 1, x: 88, y: 165, w: 860, delay: 0.15, eyebrow: '先弄懂背景 · 延續第五週課程', text: '量子電腦出現後，<br>開頭的防護會被打破', sub: '大型量子電腦能直接算破開頭的「公開金鑰」，<br>一旦開頭交換的金鑰被破解，整段加密連線就不再安全。' },
      { t: 'legend', from: 1, x: 88, y: 575, card: true, delay: 0.25, items: [
        { big: '開頭確認身分跟交換金鑰', v: '靠傳統公開金鑰（RSA 與橢圓曲線）保護，<br>以後會被量子電腦直接算破', tone: 'red' },
        { big: '後面鎖住資料的對稱加密', v: '雙方拿同一把金鑰鎖資料（AES-256），<br>強度減半到 128 位元但組合仍算不破、撐得住', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -26, align: 'l', text: '雲端伺服器', sub: '負責確認身分與管理門禁' }]
  });

  /* ===== 3 量子電腦還沒出來，為什麼現在就要擔心？ ===== */
  S.push({
    id: 'step-03-hndl', act: 1, who: 'A', name: '為什麼現在就要擔心', strongVeil: true,
    builds: [{
      tab: '先偷存加密資料再破解', cam: CAM.s03, dur: 2.0, scale: '180 公尺',
      set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1, 'macro.tap': 1 }, sound: 'thud'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.7, eyebrow: '為什麼不能等以後再處理', text: '量子電腦還沒出來，<br>為什麼現在就要擔心？', sub: '駭客今天就能先偷存加密資料，等以後量子電腦出來再解開，<br>而且門鎖一裝上去就是十年，等到出事才想換也來不及。' },
      { t: 'points', x: 88, y: 515, w: 610, delay: 0.85, items: [
        { k: '現在被偷存的資料，以後會被看光', v: '開頭交換金鑰靠的還是舊公開金鑰，<br>以後量子電腦一算破這把鑰匙，今天偷存的紀錄就會全曝光。', tone: 'amber' },
        { k: '以後量子電腦一出來，駭客就能遠端開門', v: '雲端遠端開門靠「數位簽章」證明指令是真的、沒被改過，<br>門鎖一掛十年不換，以後簽章被偽造就會直接被開門。', tone: 'red' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.tapPos(), dx: 52, dy: -46, align: 'l', tone: 'amber', text: '網路竊聽設備', sub: '先複製加密資料，留到以後破解' }]
  });

  /* ===== 4 美國標準淘汰時程 ===== */
  S.push({
    id: 'step-04-deadline', act: 1, who: 'A', name: '國際標準淘汰期限',
    builds: [{
      tab: '兩個淘汰期限', cam: CAM.s04, dur: 1.9, scale: '45 公尺',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.tap': 0, 'macro.gates': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 860, delay: 0.7, eyebrow: `美國國家標準研究院（NIST）淘汰時程 · ${MO.nist_ir_8547.published.replace('-', ' 年 ')} 月定稿`, text: `${MO.nist_ir_8547.deprecated_after} 年後開始淘汰，<br>${MO.nist_ir_8547.disallowed_after} 年後全面禁用`, sub: '美國 2024 年 8 月公布新標準後，手機跟 Chrome 推個更新就能換，<br>但裝在大門跟牆壁裡的硬體，一裝上去就是用十幾年。' },
      { t: 'points', x: 88, y: 515, w: 590, delay: 0.85, items: [
        { k: `${MO.nist_ir_8547.deprecated_after} 年後不建議再用舊版公開金鑰`, v: '舊保護暫時還能過渡，但美國重要聯邦系統要求<br>2030 年底前先換金鑰交換、2031 年底前換掉數位簽章。', tone: 'amber' },
        { k: `${MO.nist_ir_8547.disallowed_after} 年後美國國家標準全面禁用`, v: '到時候全球雲端服務會陸續停掉舊連線，沒換的舊設備<br>不只暴露在破解風險下，還可能連不上線。', tone: 'red' }
      ] }
    ]
  });

  /* ===== 5 Mosca：穿過時間門抵達住宅 ===== */
  S.push({
    id: 'step-05-mosca', act: 1, who: 'A', name: '設備壽命與時間檢核', strongVeil: true,
    builds: [
      { tab: '設備使用年限', cam: CAM.s05, dur: 2.3, scale: '10 公尺', linear: true, set: { 'env.macro': 1, 'macro.gates': 1 } },
      { tab: '算時間來不來得及', cam: CAM.s05, dur: 0.8, scale: '10 公尺', set: { 'env.macro': 1, 'macro.gates': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 150, w: 820, delay: 0.9, eyebrow: '算一算時間來不來得及', text: '今天裝上去的設備，<br>2035 年全都還在用', sub: '以 2026 年安裝來算，門鎖、電表跟汽車都會用十年以上，<br>還沒等到壞掉換新，就已經撞上 2035 年的禁用期限。' },
      { t: 'text', from: 1, x: 88, y: 520, w: 820, card: true, delay: 0.15, html: `<b>算時間（Mosca 公式）：使用年數 ＋ 更換年數 ＞ 量子電腦出現年數</b><br>拿智慧門鎖來算：<b>保守壽命 ${lockD.x_years} 年 ＋ 研發到全面換新期（假設 ${lockD.y_years} 年） ＝ ${lockD.x_plus_y} 年</b><br><b class="r">只要破密碼的量子電腦在 ${lockD.x_plus_y} 年內出來，門鎖還沒換掉就會先出事</b>` },
      { t: 'cite', from: 1, x: 88, y: 720, w: 760, delay: 0.25, html: `全球風險研究院 2025 年專家調查：<br>出現這類量子電腦的機率，10 年內估計 <b>${MO.z_survey.within_10_years_pct.replace('～', '% 到 ')}</b>、15 年內達 <b>${MO.z_survey.within_15_years_pct.replace('～', '% 到 ')}</b>` }
    ],
    tags: [
      { at: () => D.MACRO.meterPos(), dx: 55, dy: -115, align: 'l', text: '智慧電表', sub: `規劃使用 ${meter.x_years} 年，會用到 ${meter.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.lockPos(),  dx: -20, dy: 145, align: 'c', tone: 'green', text: '智慧門鎖', sub: `保守估計 ${lockD.x_years} 年，會用到 ${lockD.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.carPos(),   dx: -6, dy: -150, align: 'l', text: '車用電子系統', sub: `平均車齡 12.8 年，會用到 ${car.retire_year_if_installed_2026} 年` }
    ]
  });

  /* ===== 6 門鎖與電路板（第二段開始） ===== */
  S.push({
    id: 'step-06-lock', act: 2, who: 'B', name: '拆開門鎖看 64 KB 小晶片',
    builds: [
      { tab: '智慧門鎖外觀', cam: CAM.s06a, dur: 2.1, scale: '50 公分', set: { 'env.macro': 0.25, 'env.microKey': 0.85, 'micro.open': 0 } },
      { tab: '拆開外殼看電路板', cam: CAM.s06b, dur: 1.7, scale: '12 公分', set: { 'env.macro': 0.1, 'env.microKey': 1.0, 'micro.open': 1 }, sound: 'thud' }
    ],
    hud: [
      { t: 'title', x: 88, y: 170, w: 840, delay: 0.75, eyebrow: '直接更新舊門鎖行不行？先拆開看硬體', text: '門鎖裡面只有一顆<br>64 KB 的超小晶片', sub: `為了省錢、讓電池撐一兩年，門鎖用的是超省電的小晶片，<br>走智慧家庭常見的省電無線網路（Thread），一包最多 ${FR.sizes.phy_max} 位元組（約四十幾個中文字）。` },
      { t: 'points', from: 1, x: 88, y: 525, w: 760, delay: 0.25, items: [
        { k: '第一個瓶頸：晶片記憶體只有 64 KB', v: '作業系統、無線網路程式、暫存收發資料的空間跟加密計算，全都擠在一起。', tone: 'cyan' },
        { k: `第二個瓶頸：無線封包一次最多 ${FR.sizes.phy_max} 位元組`, v: '資料超過這個大小就得一片片切碎，送進晶片裡僅有的 4 格拼裝暫存區（重組槽）。', tone: 'amber' }
      ] }
    ],
    tags: [
      { from: 1, at: () => D.MICRO.mcuPos(), dx: 80, dy: 70, align: 'l', text: '門鎖主控晶片', sub: '全部記憶體只有 64 KB' },
      { from: 1, at: () => D.MICRO.antPos(), dx: 64, dy: -20, align: 'l', tone: 'amber', text: '省電無線天線', sub: `一個封包最多 ${FR.sizes.phy_max} 位元組` }
    ]
  });

  /* ===== 7 新的密碼大了快 40 倍 ===== */
  const STK = [
    ['舊版公開金鑰', kx.pk_bytes],
    ['新版公開金鑰', kmm.pk_bytes],
    ['舊版數位簽章', ed.sig_bytes],
    ['新版數位簽章', md.sig_bytes],
  ];
  S.push({
    id: 'step-07-size', act: 2, who: 'B', name: '後量子新加密放大到快 40 倍',
    builds: [{
      tab: '實測資料大小', cam: CAM.s07, dur: 1.9, scale: '5 公分',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.65, eyebrow: '實際量測新舊密碼大小 · 美國 NIST 後量子新標準', text: '換成後量子加密，<br>資料量放大到近 40 倍', sub: '照美國新標準實測，金鑰跟數位簽章的大小一口氣暴增數十倍，<br>不只無線傳輸要切很多片，晶片計算跟放憑證的空間也很吃緊。' },
      { t: 'legend', x: 88, y: 525, card: true, delay: 0.85, items: [
        { big: `${BM.ratios.kem768_pk_vs_x25519} 倍`, v: `交換金鑰用的公開金鑰（ML-KEM-768）<br>從 ${kx.pk_bytes} 放大到 ${N0(kmm.pk_bytes)} 位元組`, tone: 'green' },
        { big: `${BM.ratios.dsa44_sig_vs_ed25519} 倍`, v: `確認身分的數位簽章（ML-DSA-44 最小級）<br>從 ${ed.sig_bytes} 放大到 ${N0(md.sig_bytes)} 位元組`, tone: 'red' }
      ] }
    ],
    tags: STK.map(([name, bytes], i) => ({
      at: () => D.MICRO.keyTop(i), dx: 0, dy: i % 2 === 0 ? -24 : -34, align: 'c', valign: 'b',
      tone: i === 1 ? 'green' : (i === 3 ? 'red' : ''), text: name, sub: `${N0(bytes)} 位元組`
    }))
  });

  /* ===== 8 第一個瓶頸：只換一半勉強塞得下 ===== */
  S.push({
    id: 'step-08-kem', act: 2, who: 'B', name: '門鎖不做數位簽章勉強塞得下',
    builds: [{
      tab: '64 KB 記憶體格子', cam: CAM.chip, dur: 1.9, scale: '9 毫米', sram: 'pqc_kem_only',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 0, 'micro.dieOpen': 1, 'micro.sram': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.65, eyebrow: '第一個瓶頸 · 把 64 KB 拆成 64 格來算', text: '門鎖不做數位簽章，<br>記憶體勉強還塞得下', sub: `門鎖改靠預先寫入的共享金鑰認身分，密碼與緩衝佔 ${kemCryptoBufKb} KB（加預設 18 KB 系統共 ${pKem.total_kb} KB），<br>扣掉密碼與緩衝後，64 KB 裡最多剩 ${pKem.max_os_net_kb.toFixed(1)} KB 可放系統跟無線網路。` },
      { t: 'points', x: 88, y: 520, w: 740, delay: 0.8, items: [
        { k: '演算法本身很小，真正佔空間的是無線網路程式', v: `新的金鑰交換計算只要 ${(pKem.crypto_peak_bytes / 1024).toFixed(1)} KB，但要把整套無線網路跑起來非常吃空間。`, tone: 'green' },
        { k: '實際上線還是會撞上兩個麻煩', v: '晶片大廠最基本的 Thread 裝置完整範例就要約 79 KB，而且雲端得替每台門鎖各管一把金鑰。', tone: 'amber' }
      ] },
      SRAM_LEGEND(0.85)
    ]
  });

  /* ===== 9 門鎖自己做數位簽章就爆掉 ===== */
  S.push({
    id: 'step-09-dsa', act: 2, who: 'B', name: '門鎖自己做數位簽章直接超出 64 KB',
    builds: [
      { tab: '雙方都做數位簽章 88.4 KB', cam: CAM.chip, dur: 1.3, scale: '9 毫米', sram: 'pqc_mutual_m4f', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'alert' },
      { tab: '只驗證雲端數位簽章 47.0 KB', cam: CAM.chip, dur: 1.1, scale: '9 毫米', sram: 'pqc_verify_only', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 165, w: 820, delay: 0.35, eyebrow: '第一個瓶頸 · 雙方都要做後量子數位簽章', text: '門鎖自己做數位簽章，<br>直接超出 64 KB', sub: `門鎖跟雲端都要做後量子數位簽章確認身分時，總共要 ${pMut.total_kb} KB，<br>直接超出容量 ${(pMut.total_kb - 64).toFixed(1)} KB，就算把 18 KB 系統全刪掉也還多出 6.4 KB。` },
      { t: 'title', from: 1, x: 88, y: 165, w: 820, delay: 0.15, eyebrow: '第一個瓶頸 · 折衷只檢查雲端簽章', text: '只檢查雲端數位簽章，<br>總用量縮回 47.0 KB', sub: '門鎖只負責驗證雲端的數位簽章、自己不簽，就能放回 64 KB 內，<br>但門鎖向雲端證明身分還是得回頭靠預先共享金鑰。' },
      { t: 'points', to: 0, x: 88, y: 515, w: 710, delay: 0.5, items: [
        { k: '最佔空間的是門鎖自己計算數位簽章', v: `光算一次簽章就要 ${(pMut.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存空間，旁邊還得留地方放憑證跟 4 個重組槽。`, tone: 'red' }
      ] },
      { t: 'points', from: 1, x: 88, y: 515, w: 720, delay: 0.2, items: [
        { k: `最多只剩 ${pVer.max_os_net_kb.toFixed(1)} KB 給系統與網路`, v: `只驗章只要 ${(pVer.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存，但空間仍遠小於 79 KB 完整範例，雲端也照樣得管每台金鑰。`, tone: 'green' }
      ] },
      SRAM_LEGEND(0.45)
    ],
    tags: [{ to: 0, at: () => D.MICRO.overPos(), w: () => D.MICRO.overOn(), dx: 40, dy: -52, align: 'l', tone: 'red', text: `超出 ${(pMut.total_kb - 64).toFixed(1)} KB`, sub: '直接超出晶片容量上限' }]
  });

  /* ===== 10 省記憶體版變慢 ===== */
  const fastSignMs = PR('pqc_mutual_m4f').sign_avg_ms_48mhz;
  S.push({
    id: 'step-10-stack', act: 2, who: 'B', name: '硬塞進去會變很慢',
    builds: [{
      tab: '用時間換空間', cam: CAM.chip, dur: 1.3, scale: '9 毫米', sram: 'pqc_mutual_m4fstack',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1, 'micro.clock': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.35, eyebrow: '第一個瓶頸 · 用時間換空間的省記憶體寫法', text: '改用省記憶體寫法，<br>塞進去了但會變很慢', sub: `密碼與緩衝壓到 ${stkCryptoBufKb} KB（加 18 KB 系統共 ${pStk.total_kb} KB，最多剩 ${pStk.max_os_net_kb.toFixed(1)} KB），<br>以 48 MHz 換算平均簽一次要 0.25 秒、最慢 1.36 秒，卡過 1 秒會害網路誤判斷線重傳。` },
      { t: 'figs', x: 88, y: 525, delay: 0.5, items: [
        { big: `${(pStk.sign_avg_ms_48mhz / 1000).toFixed(2)} 秒`, k: '平均計算數位簽章時間', v: `48 MHz 換算約 ${pStk.sign_avg_ms_48mhz} 毫秒，<br>是一般版 ${fastSignMs} 毫秒的 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍`, tone: 'amber' },
        { big: `${(pStk.sign_max_ms_48mhz / 1000).toFixed(2)} 秒`, k: '最慢單次延遲', v: `換算約 ${MS(pStk.sign_max_ms_48mhz)} 毫秒，<br>超過 1 秒就會觸發網路重傳`, tone: 'red' }
      ] },
      SRAM_LEGEND(0.55)
    ]
  });

  /* ===== 11 第二個瓶頸：127 位元組切碎成 67 片 ===== */
  const lockTxFrags = FL.pqc_client_hello.total_frags + FL.pqc_client_auth.total_frags;
  S.push({
    id: 'step-11-frag', act: 2, who: 'B', name: '傳一筆回應要切 67 片',
    builds: [{
      tab: '127 位元組上限', cam: CAM.run, dur: 2.1, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.clock': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.55, eyebrow: `第二個瓶頸 · 無線封包一次最多 ${FR.sizes.phy_max} 位元組`, text: `記憶體就算塞進去，<br>傳一筆回應要切 ${FL.pqc_compact.total_frags} 片`, sub: `一個無線封包扣掉標頭跟加密後，每片只剩 ${FR.sizes.frag_payload} 位元組資料。<br>只要空中干擾讓 1% 碎片不見，第一輪收齊機率只剩 ${q1.pqc_compact.first_round_all_pct.toFixed(1)}%。` },
      { t: 'figs', x: 88, y: 515, delay: 0.7, items: [
        { big: `${FL.pqc_compact.total_frags} 片`, k: `雲端 ${N0(FL.pqc_compact.bytes)} 位元組連線回應`, v: `含金鑰與簽章，先拆 ${FL.pqc_compact.ip_packets} 個上層封包再切 ${FL.pqc_compact.total_frags} 片`, tone: 'amber' },
        { big: `${q1.pqc_compact.first_round_all_pct.toFixed(1)}%`, k: '第一輪完整收齊機率', v: '只要漏掉任何 1 片，整包就得等重傳', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 440, card: true, delay: 0.8, html: `<b>如果門鎖自己也要做數位簽章：</b><br>門鎖還得再切出 <b>${lockTxFrags} 片</b>送回雲端伺服器。` }
    ],
    tags: [
      { at: () => D.MICRO.slitPos(), dx: 44, dy: -64, align: 'l', tone: 'amber', text: `無線封包上限 ${FR.sizes.phy_max} 位元組`, sub: `扣掉標頭加密，每片只載 ${FR.sizes.frag_payload} 位元組` },
      { at: () => D.MICRO.packetPos(), dx: -46, dy: -34, align: 'r', text: `${N0(FL.pqc_compact.bytes)} 位元組雲端回應`, sub: '含金鑰與簽章（已省去憑證鏈）' },
      { at: () => D.MICRO.slotPos(), dx: -18, dy: -66, align: 'r', text: `僅 ${s60.slots} 個封包重組槽`, sub: '收齊碎片拼回原狀才能驗證簽章' }
    ]
  });

  /* ===== 12 重組槽佔滿攻擊 ===== */
  const aCl = atk('drop_60s', 'random', 1.0, 0.1, 'classical'), aPq = atk('drop_60s', 'random', 1.0, 0.1, 'pqc_compact');
  S.push({
    id: 'step-12-slots', act: 2, who: 'B', name: '假碎片卡滿封包重組槽',
    builds: [{
      tab: '假碎片卡滿重組槽', cam: CAM.run, dur: 1.2, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1, 'micro.attack': 1 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 860, delay: 0.5, eyebrow: '第二個瓶頸 · 封包重組槽被假碎片卡滿', text: '駭客只要丟假碎片，<br>就能卡滿門鎖重組槽', sub: `拔一顆同網路舊燈泡就能讀出全屋共用無線密碼，讓假碎片通過底層檢查；<br>逾時 ${s60.timeout} 秒、每 ${Math.round(1 / aPq.attack_pps)} 秒隨機丟 1 個假的第一片與 1% 掉片下，殘片與假片搶滿 4 格。` },
      { t: 'figs', x: 88, y: 505, delay: 0.65, items: [
        { big: `${Math.round(aCl.success_pct)}%`, k: `舊版加密只切 ${FL.classical.total_frags} 片`, v: '很快拼完不佔格，四輪內連上成功率', tone: 'amber' },
        { big: `${Math.round(aPq.success_pct)}%`, k: `後量子加密要切 ${FL.pqc_compact.total_frags} 片`, v: '缺片封包與假碎片互搶 4 格，四輪成功率', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 735, w: 480, card: true, delay: 0.75, html: '<b>就算改成「滿了踢掉最舊那格」也不夠</b><br>單丟假的第一片雖然會被踢掉，<br>但碎片只靠全屋共用無線密碼保護，<br>改塞位置重疊的假碎片一樣會作廢斷線。' }
    ],
    tags: [{ at: () => D.MICRO.slotPos(), dx: -16, dy: -68, align: 'r', tone: 'red', text: '4 個重組槽滿了就拒收新封包', sub: `逾時 ${s60.timeout} 秒，新來的正常碎片直接被彈開` }]
  });

  /* ===== 13 邊界閘道解法（第三段開始） ===== */
  S.push({
    id: 'step-13-local', act: 3, who: 'C', name: '改由屋內邊界閘道接手處理',
    builds: [
      { tab: '單一加密封包', cam: CAM.run, dur: 1.2, scale: '4 公分', linear: true,
        set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 0, 'micro.slots': 0, 'micro.attack': 0, 'micro.pulse': 1 } },
      { tab: '穿過大門交給屋內邊界閘道', cam: CAM.s13b, dur: 2.3, scale: '1.4 公尺', linear: true,
        set: { 'env.macro': 0.15, 'env.microKey': 0, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.55, eyebrow: '我們的過渡解法 · 屋內邊界閘道', text: '門鎖只送一個小封包，<br>後量子加密交給閘道', sub: `安裝時實體寫入每台專屬對稱金鑰（AES-256），只送 ${fB}的單一封包<br>（附遞增編號防重送），免切片、門鎖含系統只需 ${pEdge.total_kb} KB。` },
      { t: 'points', from: 1, x: 88, y: 520, w: 760, delay: 0.25, items: [
        { k: '屋內邊界閘道先解開檢查，再換後量子加密送往雲端', v: '每台門鎖獨立一把金鑰，被拆一台不波及別台；代價是過渡期閘道看得到回報內容。', tone: 'green' },
        { k: '開門指令由屋主手機直接跟門鎖驗證授權碼', v: '手機配門鎖隨機挑戰值、用獨立金鑰簽一次性驗證碼，閘道被駭也假造或重播不了。', tone: 'cyan' }
      ] }
    ],
    tags: [
      { to: 0, at: () => D.MICRO.framePos(), w: () => D.MICRO.frameOn(), dx: -44, dy: 0, align: 'r', tone: 'green', text: `單一封包 ${fB}`, sub: '直接穿過 127 B 天線窄縫，免切片' },
      { from: 1, at: () => D.GW.topPos(), dx: -18, dy: -104, align: 'r', tone: 'green', text: '屋內邊界閘道', sub: '插家裡插座，搭配安全晶片跟安全開機' }
    ]
  });

  /* ===== 14 本機原型 12 項測試 ===== */
  S.push({
    id: 'step-14-proto', act: 3, who: 'C', name: '三節點實作 12 項功能與攻防測試',
    builds: [{
      tab: '12 項測試全數過關', cam: CAM.s14, dur: 1.5, scale: '1.2 公尺', linear: true,
      set: { 'env.macro': 0.15, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 820, delay: 0.4, eyebrow: '程式實作驗證 · 門鎖、屋內邊界閘道、雲端三方對測', text: `三方程式模擬連線實測，<br>${ES.tests_total} 項測試全部過關`, sub: '我們在電腦上寫出門鎖、屋內邊界閘道跟雲端三個程式模擬網路對測，<br>包含手機遠端授權開門，以及換電池斷電重開機後編號不歸零撞號。' },
      { t: 'figs', x: 88, y: 495, delay: 0.55, items: [
        { big: `${ES.legit_delivered}`, k: '筆正常通訊資料', v: '100% 加密成功送到雲端', tone: 'green' },
        { big: `${ES.attack_packets_blocked}`, k: '個惡意攻擊封包', v: '9 項攻防場景全部擋下來', tone: 'cyan' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 690, card: true, delay: 0.7, html: '<b>實際測過哪些項目：</b>重送舊封包、偷改資料、拿別台或未註冊裝置冒充、<br>一次灌 200 個垃圾封包、無權限假造開門、竄改簽章與斷電編號保護等共 12 項。' }
    ]
  });

  /* ===== 15 風險評估：三道同心信任邊界 ===== */
  const cv = RK.cvss;
  S.push({
    id: 'step-15-risk', act: 3, who: 'C', name: '加了閘道後的風險集中', strongVeil: true,
    builds: [{
      tab: '三道信任邊界', cam: CAM.s15, dur: 2.1, scale: '16 公尺', linear: true,
      set: { 'env.macro': 0.6, 'env.gwKey': 1.0, 'macro.xray': 0, 'macro.roofCut': 1, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 1, 'gw.tb': 1, 'gw.up': 0.15 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 155, w: 840, delay: 0.6, eyebrow: '看清楚風險變化 · 三道信任邊界與威脅盤點', text: '門鎖的弱點消除了，<br>風險改集中到閘道', sub: '先切三道信任邊界並盤點威脅，門鎖無線通訊三個弱點全數拿掉，<br>風險集中到能定期更新軟體、也能加裝安全晶片的屋內邊界閘道。' },
      { t: 'figs', x: 88, y: 495, delay: 0.75, items: [
        { big: '移除', k: '門鎖原本的三個弱點', v: `重組槽卡滿、先偷存再解密、假冒簽章<br>原本 CVSS 嚴重度 ${C1(cv.reasm_dos.base)} 到 ${C1(cv.forgery.base)} 分（滿分 10 分）`, tone: 'green' },
        { big: C1(cv.gw_compromise.base), k: '閘道被入侵的新增風險', v: 'CVSS 基本分數（未計硬體防護，因管多台門鎖故較高）<br>靠安全晶片、安全開機跟手機獨立授權防守', tone: 'amber' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 960, card: true, delay: 0.85, html: `<b>計入硬體防線與攻擊難度後（DREAD，滿分 50 分）：</b>重組槽攻擊 <b>${RK.dread.reasm_dos.total} 分</b> → 閘道被入侵 <b>${RK.dread.gw_compromise.total} 分</b>（同列高風險但好守很多）<br>照零信任做法，不預設相信任何封包，由屋內邊界閘道逐一驗證過才放行。` }
    ],
    tags: [
      { at: () => D.GW.tb1Pos(), dx: 60, dy: 36,  align: 'l', text: '第一道邊界：屋內無線傳輸', sub: '單一封包對稱加密，完全不切片' },
      { at: () => D.GW.tb2Pos(), dx: -56, dy: -30, align: 'r', tone: 'amber', text: '第二道邊界：屋內邊界閘道', sub: 'CVSS 8.0 / 10，重點防守對象' },
      { at: () => D.GW.tb3Pos(), dx: 56, dy: -40, align: 'l', text: '第三道邊界：閘道連往雲端', sub: '傳統加後量子雙重保護與雙向簽章' }
    ]
  });

  /* ===== 16 閘道連往雲端 ===== */
  S.push({
    id: 'step-16-up', act: 3, who: 'C', name: '後量子加密交給屋內閘道',
    builds: [{
      tab: '對外連線雙重保護', cam: CAM.s16, dur: 2.3, scale: '85 公尺', linear: true,
      set: { 'env.macro': 1, 'env.gwKey': 0.4, 'macro.xray': 0, 'macro.roofCut': 0, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 0, 'gw.tb': 0, 'gw.up': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 860, delay: 0.75, eyebrow: '第三道邊界 · 屋內邊界閘道連往雲端', text: '傳統加後量子雙重保護，<br>全部交給屋內閘道跑', sub: '閘道插家裡插座、走一般寬頻網路，沒有 64 KB 跟 127 位元組限制，<br>所以把「傳統加後量子」雙重金鑰交換跟雙向簽章全部放這裡做。' },
      { t: 'legend', x: 88, y: 520, card: true, delay: 0.9, items: [
        { big: `${N0(ES.upstream_handshake_crypto_bytes)} 位元組`, v: `對外交換的金鑰與雙向簽章總量<br>Python 實測密碼交握運算只要 ${ES.upstream_handshake_ms.toFixed(1)} 毫秒`, tone: 'green' },
        { big: '新舊雙重保護', v: '防範新演算法有未知漏洞，<br>駭客得同時打破新舊兩種密碼', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -22, align: 'l', tone: 'green', text: '雲端伺服器', sub: '與屋內閘道完成後量子金鑰交換跟雙向簽章' }]
  });

  /* ===== 17 三種抗量子做法綜合比較 ===== */
  const ex = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const fMut = ex.pqc_compact.dtls13_expected_frags + ex.pqc_client_hello.dtls13_expected_frags + ex.pqc_client_auth.dtls13_expected_frags;
  const fPsk = ex.psk_mlkem_server.dtls13_expected_frags + ex.psk_mlkem_client.dtls13_expected_frags;
  S.push({
    id: 'step-17-compare', act: 3, who: 'C', name: '三種抗量子做法比一比', strongVeil: true,
    builds: [{
      tab: '三種做法比較', cam: CAM.s17, dur: 1.9, scale: '220 公尺', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 155, w: 920, delay: 0.5, eyebrow: '1% 掉片率下，建立一次連線（或閘道傳單筆資料）平均來回幾個無線封包', text: '三種做法各有取捨，<br>舊門鎖交給閘道最划算', sub: '要選哪一種，關鍵看門鎖記憶體夠不夠大、硬體能不能直接換新。' },
      { t: 'figs', x: 88, y: 495, delay: 0.65, items: [
        { big: `${R0(fMut)} 個`, k: '門鎖自己做雙向簽章', v: `交握含重傳期望值（吃 ${pStk.total_kb}～${pMut.total_kb} KB）<br>切大量碎片、最容易被假片卡住`, tone: 'red' },
        { big: `${R0(fPsk)} 個`, k: '預先共享金鑰＋後量子交換', v: `交握含重傳期望值（吃 ${pKem.total_kb} KB）<br>雲端得管每台金鑰、一樣要切片`, tone: 'amber' },
        { big: `${R0(2 * ex.edge_proxy_frame.expected_frames)} 個`, k: '改由屋內邊界閘道轉送', v: `傳單筆狀態＋確認（免交握，只要 ${pEdge.total_kb} KB）<br>不切片，過渡期閘道看得到回報內容`, tone: 'green' }
      ] },
      { t: 'cite', x: 88, y: 730, w: 780, card: true, delay: 0.8, html: '<b>合理的分工方式：</b>已經裝在門上的 64 KB 舊門鎖，先靠屋內邊界閘道保護。<br>以後新買的直接挑 128 KB 以上規格，把重組逾時縮短後直連雲端。' }
    ]
  });

  /* ===== 18 三階段遷移路線 ===== */
  S.push({
    id: 'step-18-plan', act: 3, who: 'C', name: '2035 年前怎麼分批換新',
    builds: [{
      tab: '三件事同時進行', cam: CAM.s18, dur: 2.0, scale: '380 公尺', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 150, w: 880, delay: 0.55, eyebrow: '趕在 2035 年全面禁用之前', text: '新舊門鎖分開處理，<br>三條路線在 2035 年前換新', sub: '先替新鎖拉高規格，同時替舊鎖補上防線、再分批汰換。' },
      { t: 'strip', x: 88, y: 735, w: 1744, delay: 0.7, card: true, cells: [
        { k: '現在開始',      big: '提高新買門鎖的硬體門檻', v: '79 KB 基本範例加後量子要 98～111 KB，選 128 KB 以上、支援開機驗證更新；<br>若走預先共享金鑰＋後量子交換仍切 17～19 片，重組槽設 4 格、逾時 1 秒並踢最舊格' },
        { k: '2026 到 2027', big: '盤點設備並保護韌體更新', v: '找出會用到 2035 年後的小記憶體設備，只要開機程式還能改，<br>先把韌體更新驗證換成極省空間的「後量子雜湊簽章」（更新時才驗一次）' },
        { k: '2027 到 2030', big: '舊門鎖先加裝屋內閘道',   v: '已經裝在門上的 64 KB 舊門鎖全面交給屋內邊界閘道保護，<br>並排定時程，趕在 2035 年全面禁用前分批換新硬體' }
      ] }
    ]
  });

  /* ===== 19 結論與問答 ===== */
  S.push({
    id: 'step-19-qa', act: 3, who: 'C', name: '結論與問答交流', strongVeil: true,
    builds: [
      { tab: '專題總結', cam: CAM.s19, dur: 1.8, scale: '500 公尺', linear: true, set: { 'env.macro': 1, 'gw.up': 1 } },
      { tab: '問答交流', cam: CAM.s19, dur: 0.8, scale: '500 公尺', set: { 'env.macro': 1, 'gw.up': 1 } }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 120, w: 920, delay: 0.45, eyebrow: '最後整理重點', text: '64 KB 小晶片撐不住，<br>過渡期交給屋內閘道', sub: '已經裝好的舊門鎖先靠屋內邊界閘道保護、2035 年前分批換新，<br>以後新買的門鎖直接挑 128 KB 以上記憶體。' },
      { t: 'points', to: 0, x: 88, y: 490, w: 940, delay: 0.6, items: [
        { k: '門鎖 64 KB 記憶體裝不下完整後量子數位簽章', v: `標準寫法要 ${pMut.total_kb} KB 直接超出容量，省記憶體版雖塞得下但最慢卡 1.36 秒（慢 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍）會觸發重傳。` },
        { k: `資料切碎成 ${FL.pqc_compact.total_frags} 片，很容易被假碎片卡滿重組槽`, v: `1% 掉片加每 ${Math.round(1 / aPq.attack_pps)} 秒隨機假首片（逾時 ${s60.timeout} 秒、滿格拒收），4 格槽被搶滿，成功率剩 ${Math.round(aPq.success_pct)}%（舊版 ${Math.round(aCl.success_pct)}%）。` },
        { k: '寫出門鎖、閘道、雲端三方連線實測程式', v: `門鎖只送單一封包不切片，${ES.tests_total} 項功能與攻防測試全部過關、攔下 ${ES.attack_packets_blocked} 個攻擊封包。` },
        { k: '拿掉門鎖三個弱點，改把防護集中在屋內邊界閘道', v: `閘道被入侵 CVSS ${C1(cv.gw_compromise.base)} / 10（DREAD 由 ${RK.dread.reasm_dos.total} 降至 ${RK.dread.gw_compromise.total}），靠安全晶片、安全開機跟手機獨立授權防守。` }
      ] },
      { t: 'title', cls: 'hero', from: 1, x: 88, y: 180, w: 920, delay: 0.45, eyebrow: '問答時間 · 歡迎大家提問', text: '感謝聆聽', sub: '對報告內容或實作細節有任何疑問，都歡迎一起討論' },
      { t: 'cite', from: 1, x: 88, y: 895, card: true, delay: 0.7, html: '<b>物聯網應用資訊安全與風險管理</b>　｜　課號 MI5124701　｜　授課教師：邱建樺教授' }
    ]
  });
})();
