/* 18 幕單向線性「宏觀 → 微觀 → X 光穿門 → 單次拉升」運鏡劇本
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
    3: '第三段　改用屋內閘道保護與風險評估',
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
  const MS = x => x.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const C1 = x => Number(x).toFixed(1);
  const R0 = x => Math.round(x);
  const fB = `${ES.local_frame_bytes_min} 到 ${ES.local_frame_bytes_max} 位元組`;
  const fBs = `${ES.local_frame_bytes_min}～${ES.local_frame_bytes_max} 位元組`;

  /* 18 幕單軸線性相機定點（全部朝 -Z 視線連貫推進，偏航角全程柔和） */
  const CAM = {
    s01: { p: [14.0, 14.5, 68.0],  t: [0.5, 3.8, -30.0],    fov: 36, ox: 0.14 },  // 封面：海岸別墅與遠岸天際線
    s02: { p: [11.0, 12.2, 52.0],  t: [0.0, 8.0, -140.0],   fov: 38, ox: 0.14 },  // 跨海連線光弧
    s03: { p: [8.4,  7.6,  38.5],  t: [1.6, 2.8, 12.0],     fov: 36, ox: 0.15 },  // 幽靈側錄光幕（HNDL）
    s04: { p: [4.6,  4.5,  33.0],  t: [0.6, 2.6, 12.0],     fov: 38, ox: 0.16 },  // 2030 / 2035 玻璃時間門正跨軸線
    s05: { p: [3.2,  2.45, 12.2],  t: [1.8, 1.45, 0.0],     fov: 40, ox: 0.14 },  // 直線穿過時間門抵達住宅立面
    s06a:{ p: [0.78, 1.30, 0.56],  t: [0.62, 1.28, 0.02],   fov: 32, ox: 0.18 },  // 推近陽極鈦黑門鎖
    s06b:{ p: [0.69, 1.29, 0.25],  t: [0.62, 1.28, 0.02],   fov: 34, ox: 0.18 },  // 拆殼露出霧黑沉金 PCB
    s07: { p: [0.640, 1.300, 0.120], t: [0.629, 1.298, 0.022], fov: 33, ox: 0.18 }, // 4 根發光晶體尺寸柱（全柱入鏡）
    /* 晶片那一站：第 8、9、10 幕鏡頭都停在這裡不動，只有格子在變（稍微從上面看，格子才有厚度） */
    chip: { p: [0.63006, 1.28462, 0.06639], t: [0.6255, 1.2755, 0.0225], fov: 33, ox: 0.22 },
    /* 天線那一站：第 11、12 幕和第 13 幕前半都停在這裡。貼近電路板、斜著往天線的方向看：
       近的是四個重組槽，中間是窄縫，遠的是天線 */
    run:  { p: [0.6418, 1.2730, 0.0470], t: [0.6432, 1.3060, 0.0222], fov: 36, ox: 0.20 },
    s13b:{ p: [0.35, 1.48, -4.35],   t: [0.15, 1.05, -6.42],   fov: 38, ox: 0.16 }, // X 光直線穿門抵達屋內邊界閘道！
    s14: { p: [0.85, 1.44, -3.55],   t: [0.58, 1.18, -6.42],   fov: 39, ox: 0.17 }, // 完整框住閘道＋監控螢幕（T1~T12 不切邊）
    s15: { p: [3.3,  9.8,   6.4],    t: [0.2,  1.1,  -6.6],    fov: 40, ox: 0.16 }, // 拉高到屋外，往下看整層樓的剖面：三道信任邊界各在資料跨過去的地方
    s16: { p: [11.0, 15.0, 28.0],    t: [0.0,  12.0, -180.0],  fov: 38, ox: 0.14 }, // 單次平順拉升：雙螺旋混合後量子光橋
    s17: { p: [17.0, 26.0, 56.0],    t: [0.0,   4.0, -160.0],  fov: 38, ox: 0.14 }, // 持續同軸拉升：平靜海面承載三方案對照
    s18: { p: [20.0, 24.0, 74.0],    t: [0.0,  -4.0, -90.0],   fov: 38, ox: 0.10 }, // 拉升終景：別墅位於底部路線圖之上
    s19: { p: [16.5, 16.0, 76.0],    t: [0.0,   4.5, -55.0],   fov: 36, ox: 0.14 }, // 謝幕與 Q&A：呼應開頭海岸別墅與抗量子光橋
  };

  const SW = (hex, txt) => `<span class="sw" style="background:#${hex.toString(16).padStart(6, '0')}"></span>${txt}`;
  const SRAM_LEGEND = (delay) => ({
    t: 'text', x: 88, y: 956, w: 1280, delay, cls: 'swatch',
    html: [
      SW(0x6E7F94, '系統與網路'), SW(0xD6B46C, '連線狀態'), SW(0x5BA8E8, '重組槽'),
      SW(0xE89535, '金鑰與交握'), SW(0x38D39F, '約定金鑰運算'), SW(0xFF4F46, '數位簽章運算'),
    ].join('') + '<span class="sw-note">1 格 = 1 KB 記憶體</span>'
  });

  /* ===== 1 封面 ===== */
  S.push({
    id: 'step-01-cover', act: 1, who: 'A', name: '封面',
    builds: [{
      tab: '海岸宏觀', cam: CAM.s01, dur: 1.4, scale: '2.0 km',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.gates': 0, 'macro.tap': 0, 'macro.xray': 0, 'macro.roofCut': 0 }
    }],
    hud: [
      { t: 'title', cls: 'hero', x: 88, y: 170, w: 960, delay: 0.1, eyebrow: '物聯網應用資訊安全與風險管理　期末專題', text: '這顆 64 KB 的晶片，<br>撐得過量子時代嗎？', sub: '智慧門鎖想換成防量子電腦的新密碼，為什麼裝不下、又該怎麼救？' },
      { t: 'text', x: 88, y: 500, w: 860, card: true, delay: 0.2, html: `<b>這份專題做了四件事</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:calc(4 * var(--u)) calc(18 * var(--u));margin-top:calc(6 * var(--u));font-size:calc(21 * var(--u))"><span>① 算 64 KB 記憶體裝不裝得下新密碼</span><span>② 模擬資料切太碎會不會被假訊號卡死</span><span>③ 寫出門鎖、屋內閘道與雲端實測程式</span><span>④ 盤點轉移後的風險與對應防守方法</span></div><span style="display:block;height:calc(16 * var(--u))"></span><b>主要結論</b><br><span style="font-size:calc(21 * var(--u))">64 KB 的舊門鎖靠自己跑不動防量子新密碼，資料切太碎也容易被惡意卡住。<br>已經裝在門上的舊門鎖先交給屋內閘道保護，以後新買的門鎖再選 128 KB 以上。</span>` },
      { t: 'cite', x: 88, y: 830, card: true, delay: 0.25, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>授課教師：邱建樺教授　｜　課號 MI5124701' }
    ]
  });

  /* ===== 2 量子電腦破什麼 ===== */
  S.push({
    id: 'step-02-quantum', act: 1, who: 'A', name: '量子電腦會打破什麼防護',
    builds: [
      { tab: '跨海連線', cam: CAM.s02, dur: 1.9, scale: '1.2 km', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 0 } },
      { tab: '會被打破的地方', cam: CAM.s02, dur: 1.0, scale: '1.2 km', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1 }, sound: 'alert' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 860, delay: 0.65, eyebrow: '先弄懂背景 · 延續第五週課程', text: '量子電腦出現後，<br>現有的連線防護會被打破', sub: '門鎖每次連上雲端，都要先用「公開金鑰」確認身分、約定暗號。<br>以後大型量子電腦一出來，這層開頭的保護就會直接失效。' },
      { t: 'legend', from: 1, x: 88, y: 585, card: true, delay: 0.2, items: [
        { big: '開頭約定暗號與認身分', v: '現在靠 RSA 跟橢圓曲線保護，以後會被量子電腦直接算破', tone: 'red' },
        { big: '中間傳資料的加密鎖', v: '現在用的是 AES-256，面對量子電腦還有足夠強度、撐得住', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -26, align: 'l', text: '雲端伺服器', sub: '負責確認身分與管理門禁' }]
  });

  /* ===== 3 量子電腦還沒出來，為什麼現在就要擔心？ ===== */
  S.push({
    id: 'step-03-hndl', act: 1, who: 'A', name: '為什麼現在就要擔心',
    builds: [{
      tab: '先偷存再破解', cam: CAM.s03, dur: 2.0, scale: '180 m',
      set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1, 'macro.tap': 1 }, sound: 'thud'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.7, eyebrow: '為什麼不能等以後再處理', text: '量子電腦還沒出來，<br>為什麼現在就要擔心？', sub: '駭客今天就能先偷存加密資料，等以後量子電腦出來再慢慢解開，<br>而且門鎖一裝上去就是十年，等到出事才想換也來不及。' },
      { t: 'points', x: 88, y: 515, w: 580, delay: 0.85, items: [
        { k: '現在被偷存的資料，以後會被看光', v: '雖然現在有加密鎖住，但駭客可以先複製存起來，<br>以後一解開就能看到住戶進出時間與連線暗號。', tone: 'amber' },
        { k: '以後量子電腦一出來，駭客就能遠端開門', v: '門鎖用來確認「是不是真的雲端」的簽章會失效，<br>舊門鎖如果沒換掉，就會被假冒指令直接打開。', tone: 'red' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.tapPos(), dx: 52, dy: -46, align: 'l', tone: 'amber', text: '網路竊聽設備', sub: '先複製加密資料，留到以後破解' }]
  });

  /* ===== 4 美國標準淘汰時程 ===== */
  S.push({
    id: 'step-04-deadline', act: 1, who: 'A', name: '國際標準淘汰期限',
    builds: [{
      tab: '兩個淘汰期限', cam: CAM.s04, dur: 1.9, scale: '45 m',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.tap': 0, 'macro.gates': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.7, eyebrow: `美國國家標準研究院淘汰時程 · ${MO.nist_ir_8547.published.replace('-', ' 年 ')} 月定稿`, text: `${MO.nist_ir_8547.deprecated_after} 年後開始淘汰，<br>${MO.nist_ir_8547.disallowed_after} 年後全面禁用`, sub: '手機跟電腦按個更新就能換掉舊密碼，不用換機器。<br>但裝在大門跟牆壁裡的硬體，根本沒辦法說換就換。' },
      { t: 'points', x: 88, y: 515, w: 580, delay: 0.85, items: [
        { k: `${MO.nist_ir_8547.deprecated_after} 年後不建議再用舊密碼`, v: '舊的保護方式暫時還能過渡幾年，但美國重要單位<br>要求 2030 年底前先換金鑰交換、2031 年底前換簽章。', tone: 'amber' },
        { k: `${MO.nist_ir_8547.disallowed_after} 年後標準體系全面禁用`, v: '到時候還在用舊密碼的設備就算不合規、也暴露在風險下，<br>但許多家電跟門鎖買了都是用十幾年。', tone: 'red' }
      ] }
    ]
  });

  /* ===== 5 Mosca：穿過時間門抵達住宅 ===== */
  S.push({
    id: 'step-05-mosca', act: 1, who: 'A', name: '設備壽命與時間檢核',
    builds: [
      { tab: '設備使用年限', cam: CAM.s05, dur: 2.3, scale: '10 m', linear: true, set: { 'env.macro': 1, 'macro.gates': 1 } },
      { tab: '算時間來不來得及', cam: CAM.s05, dur: 0.8, scale: '10 m', set: { 'env.macro': 1, 'macro.gates': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 150, w: 820, delay: 0.9, eyebrow: '算一算時間來不來得及', text: '今天裝上去的設備，<br>2035 年全都還在用', sub: '門鎖、電表跟汽車買了都會用超過十年，<br>還沒等到它壞掉換新，就已經撞上 2035 年的禁用期限。' },
      { t: 'text', from: 1, x: 88, y: 520, w: 800, card: true, delay: 0.15, html: `<b>算時間（Mosca 檢核）：使用年數 ＋ 更換年數 &gt; 量子電腦出現年數</b><br>拿智慧門鎖來算：<b>保守用 ${lockD.x_years} 年 ＋ 全面更換要 ${lockD.y_years} 年 ＝ ${lockD.x_plus_y} 年</b><br><b class="r">只要破密碼的量子電腦在 ${lockD.x_plus_y} 年內出來，門鎖還沒換掉就會先出事</b>` },
      { t: 'cite', from: 1, x: 88, y: 720, w: 740, delay: 0.25, html: `全球風險研究院 2025 年找專家評估：<br>10 年內出現這類量子電腦的機率，估計有 <b>${MO.z_survey.within_10_years_pct}</b>` }
    ],
    tags: [
      { at: () => D.MACRO.meterPos(), dx: 55, dy: -115, align: 'l', text: '智慧電表', sub: `規劃用 ${meter.x_years} 年，會用到 ${meter.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.lockPos(),  dx: -20, dy: 145, align: 'c', tone: 'green', text: '智慧門鎖', sub: `保守用 ${lockD.x_years} 年，會用到 ${lockD.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.carPos(),   dx: -6, dy: -150, align: 'l', text: '車用電子', sub: `平均車齡 12.8 年，會用到 ${car.retire_year_if_installed_2026} 年` }
    ]
  });

  /* ===== 6 門鎖與電路板（第二段開始） ===== */
  S.push({
    id: 'step-06-lock', act: 2, who: 'B', name: '拆開門鎖看 64 KB 小晶片',
    builds: [
      { tab: '智慧門鎖外觀', cam: CAM.s06a, dur: 2.1, scale: '50 cm', set: { 'env.macro': 0.25, 'env.microKey': 0.85, 'micro.open': 0 } },
      { tab: '拆開外殼看電路板', cam: CAM.s06b, dur: 1.7, scale: '12 cm', set: { 'env.macro': 0.1, 'env.microKey': 1.0, 'micro.open': 1 }, sound: 'thud' }
    ],
    hud: [
      { t: 'title', x: 88, y: 170, w: 800, delay: 0.75, eyebrow: '直接更新舊門鎖行不行？先拆開看硬體', text: '門鎖裡面只有一顆<br>64 KB 的超小晶片', sub: `為了省錢、讓電池撐一兩年，門鎖用的是極度省電的小晶片，<br>搭配省電無線網路，一次最多只能傳 ${FR.sizes.phy_max} 位元組的小封包。` },
      { t: 'points', from: 1, x: 88, y: 525, w: 760, delay: 0.25, items: [
        { k: '第一個瓶頸：晶片記憶體只有 64 KB', v: '作業系統、無線網路程式、收發緩衝跟加密計算，全部都要擠在這一點空間。', tone: 'cyan' },
        { k: `第二個瓶頸：無線封包一次最多 ${FR.sizes.phy_max} 位元組`, v: '資料只要超過這個大小，就得切成好幾十片慢慢送，也容易被壞人干擾。', tone: 'amber' }
      ] }
    ],
    tags: [
      { from: 1, at: () => D.MICRO.mcuPos(), dx: 80, dy: 70, align: 'l', text: '門鎖主控晶片', sub: '全部記憶體只有 64 KB' },
      { from: 1, at: () => D.MICRO.antPos(), dx: 64, dy: -20, align: 'l', tone: 'amber', text: '省電無線天線', sub: `一個封包最多 ${FR.sizes.phy_max} 位元組` }
    ]
  });

  /* ===== 7 新的密碼大了快 40 倍 ===== */
  const STK = [
    ['舊版約定金鑰', kx.pk_bytes],
    ['新版約定金鑰', kmm.pk_bytes],
    ['舊版數位簽章', ed.sig_bytes],
    ['新版數位簽章', md.sig_bytes],
  ];
  S.push({
    id: 'step-07-size', act: 2, who: 'B', name: '防量子新密碼大了快 40 倍',
    builds: [{
      tab: '實測資料大小', cam: CAM.s07, dur: 1.9, scale: '5 cm',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.65, eyebrow: '實際量測新舊密碼大小 · 美國後量子標準', text: '換成防量子新密碼，<br>資料體積大了快 40 倍', sub: '我們照美國新標準跑程式實際量過，防量子密碼的公鑰跟簽章<br>一次膨脹將近 40 倍，對小晶片跟無線網路都是大考驗。' },
      { t: 'legend', x: 88, y: 525, card: true, delay: 0.85, items: [
        { big: `${BM.ratios.kem768_pk_vs_x25519} 倍`, v: `約定暗號用的公開金鑰（${kx.pk_bytes} → ${N0(kmm.pk_bytes)} 位元組）`, tone: 'green' },
        { big: `${BM.ratios.dsa44_sig_vs_ed25519} 倍`, v: `用來證明身分的數位簽章（${ed.sig_bytes} → ${N0(md.sig_bytes)} 位元組）`, tone: 'red' }
      ] }
    ],
    tags: STK.map(([name, bytes], i) => ({
      at: () => D.MICRO.keyTop(i), dx: 0, dy: i % 2 === 0 ? -24 : -34, align: 'c', valign: 'b',
      tone: i === 1 ? 'green' : (i === 3 ? 'red' : ''), text: name, sub: `${N0(bytes)} 位元組`
    }))
  });

  /* ===== 8 第一個瓶頸：只換一半勉強塞得下 ===== */
  S.push({
    id: 'step-08-kem', act: 2, who: 'B', name: '門鎖不簽名勉強塞得下',
    builds: [{
      tab: '64 KB 記憶體格子', cam: CAM.chip, dur: 1.9, scale: '9 mm', sram: 'pqc_kem_only',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 0, 'micro.dieOpen': 1, 'micro.sram': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.65, eyebrow: '第一個瓶頸 · 把 64 KB 拆成 64 格來算', text: '如果門鎖自己不簽名，<br>記憶體勉強還塞得下', sub: `退一步只換「約定暗號」那一半，門鎖身分靠共享金鑰證明，<br>總共約 ${pKem.total_kb} KB，留給系統跟網路程式的空間最多剩 ${pKem.max_os_net_kb.toFixed(1)} KB。` },
      { t: 'points', x: 88, y: 520, w: 720, delay: 0.8, items: [
        { k: '演算法本身很小，真正佔位的是網路程式', v: `新的金鑰交換計算只要 ${(pKem.crypto_peak_bytes / 1024).toFixed(1)} KB，但要把整套無線網路跑起來非常吃空間。`, tone: 'green' },
        { k: '這樣做還是有兩個麻煩', v: '晶片大廠的完整無線範例就要約 79 KB，而且雲端得替每台門鎖保管金鑰。', tone: 'amber' }
      ] },
      SRAM_LEGEND(0.85)
    ]
  });

  /* ===== 9 門鎖自己簽名就爆掉 ===== */
  S.push({
    id: 'step-09-dsa', act: 2, who: 'B', name: '門鎖自己簽名直接爆出 64 KB',
    builds: [
      { tab: '雙方都要簽名 88.4 KB', cam: CAM.chip, dur: 1.3, scale: '9 mm', sram: 'pqc_mutual_m4f', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'alert' },
      { tab: '只檢查雲端 47.0 KB', cam: CAM.chip, dur: 1.1, scale: '9 mm', sram: 'pqc_verify_only', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.35, eyebrow: '第一個瓶頸 · 雙方都要做防量子簽章', text: '門鎖自己也要簽名，<br>記憶體直接爆出 64 KB', sub: `如果要門鎖跟雲端互相用新密碼簽名確認身分，總共需要 ${pMut.total_kb} KB，<br>直接超出晶片容量 ${(pMut.total_kb - 64).toFixed(1)} KB，就算把作業系統全刪掉也裝不下。` },
      { t: 'points', to: 0, x: 88, y: 515, w: 710, delay: 0.5, items: [
        { k: '最佔空間的是門鎖自己算簽章', v: `光簽一次名就要 ${(pMut.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存空間，旁邊還得留地方放憑證跟 4 個重組槽。`, tone: 'red' }
      ] },
      { t: 'points', from: 1, x: 88, y: 515, w: 710, delay: 0.15, items: [
        { k: `如果退一步：只檢查雲端簽名、自己不簽，共 ${C1(pVer.total_kb)} KB`, v: '總用量確實能縮回 64 KB 裡面，但門鎖還是得靠共享金鑰證明自己是誰。', tone: 'green' }
      ] },
      SRAM_LEGEND(0.45)
    ],
    tags: [{ to: 0, at: () => D.MICRO.overPos(), w: () => D.MICRO.overOn(), dx: 40, dy: -52, align: 'l', tone: 'red', text: `超出 ${(pMut.total_kb - 64).toFixed(1)} KB`, sub: '直接爆出晶片實體上限' }]
  });

  /* ===== 10 省記憶體版變慢 ===== */
  S.push({
    id: 'step-10-stack', act: 2, who: 'B', name: '硬塞進去會變很慢',
    builds: [{
      tab: '用時間換空間', cam: CAM.chip, dur: 1.3, scale: '9 mm', sram: 'pqc_mutual_m4fstack',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1, 'micro.clock': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.35, eyebrow: '第一個瓶頸 · 硬把程式壓小塞進去的代價', text: '改用省記憶體寫法，<br>塞進去了但會變很慢', sub: `把程式壓小後總用量降回 ${pStk.total_kb} KB，系統跟網路最多剩 ${pStk.max_os_net_kb.toFixed(1)} KB，<br>代價是簽一次名平均要 0.25 秒，最慢更會卡住超過 1.36 秒。` },
      { t: 'figs', x: 88, y: 525, delay: 0.5, items: [
        { big: `${(pStk.sign_avg_ms_48mhz / 1000).toFixed(2)} 秒`, k: '平均簽名時間', v: `實測 ${pStk.sign_avg_ms_48mhz} 毫秒，比一般版本慢 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍`, tone: 'amber' },
        { big: `${(pStk.sign_max_ms_48mhz / 1000).toFixed(2)} 秒`, k: '最慢單次延遲', v: `實測 ${MS(pStk.sign_max_ms_48mhz)} 毫秒，演算法重試會卡一秒多`, tone: 'red' }
      ] },
      SRAM_LEGEND(0.55)
    ]
  });

  /* ===== 11 第二個瓶頸：127 位元組切碎成 67 片 ===== */
  const lockTxFrags = FL.pqc_client_hello.total_frags + FL.pqc_client_auth.total_frags;
  S.push({
    id: 'step-11-frag', act: 2, who: 'B', name: '傳一筆資料要切 67 片',
    builds: [{
      tab: '127 位元組上限', cam: CAM.run, dur: 2.1, scale: '4 cm', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.clock': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.55, eyebrow: `第二個瓶頸 · 無線封包一次最多 ${FR.sizes.phy_max} 位元組`, text: `就算記憶體塞進去了，<br>傳一筆資料要切 ${FL.pqc_compact.total_frags} 片`, sub: `一個無線封包扣掉基本標頭跟加密後，每片只能裝 ${FR.sizes.frag_payload} 位元組資料。<br>只要空中干擾掉 1% 碎片，第一輪全部收齊的機率就掉到 ${q1.pqc_compact.first_round_all_pct}%。` },
      { t: 'figs', x: 88, y: 515, delay: 0.7, items: [
        { big: `${FL.pqc_compact.total_frags} 片`, k: `雲端一次 ${N0(FL.pqc_compact.bytes)} 位元組回應`, v: `拆成 ${FL.pqc_compact.ip_packets} 個封包，再切碎成 ${FL.pqc_compact.total_frags} 片傳送`, tone: 'amber' },
        { big: `${q1.pqc_compact.first_round_all_pct}%`, k: '第一輪完整收齊機率', v: '只要漏掉任何 1 片，整包就得重傳', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 440, card: true, delay: 0.8, html: `<b>如果門鎖自己也要簽名確認身分：</b><br>門鎖還得再切出 <b>${lockTxFrags} 片</b>送回雲端。` }
    ],
    tags: [
      { at: () => D.MICRO.slitPos(), dx: 44, dy: -64, align: 'l', tone: 'amber', text: `${FR.sizes.phy_max} 位元組無線上限`, sub: '超過就得切碎傳，掉 1 片就重送' },
      { at: () => D.MICRO.packetPos(), dx: -46, dy: -34, align: 'r', text: `${N0(FL.pqc_compact.bytes)} 位元組雲端回應`, sub: '一次送不過去，只能切碎傳' },
      { at: () => D.MICRO.slotPos(), dx: -18, dy: -66, align: 'r', text: `${s60.slots} 個封包重組槽`, sub: '拼回完整資料才能檢查簽名' }
    ]
  });

  /* ===== 12 重組槽佔滿攻擊 ===== */
  const aCl = atk('drop_60s', 'random', 1.0, 0.1, 'classical'), aPq = atk('drop_60s', 'random', 1.0, 0.1, 'pqc_compact');
  S.push({
    id: 'step-12-slots', act: 2, who: 'B', name: '假碎片一丟門鎖就卡死',
    builds: [{
      tab: '假碎片卡滿重組槽', cam: CAM.run, dur: 1.2, scale: '4 cm', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1, 'micro.attack': 1 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 800, delay: 0.5, eyebrow: '第二個瓶頸 · 重組槽被假封包卡滿', text: '駭客只要丟假碎片，<br>就能卡滿門鎖接收格', sub: `附近駭客平均每 ${Math.round(1 / aPq.attack_pps)} 秒丟 1 個假的第一片，加上 1% 遺失率，<br>門鎖還沒拼完的正常資料，就被迫跟假碎片搶這 4 個位置。` },
      { t: 'figs', x: 88, y: 505, delay: 0.65, items: [
        { big: `${Math.round(aCl.success_pct)}%`, k: `舊密碼只切 ${FL.classical.total_frags} 片`, v: '四輪內順利連上線的成功率', tone: 'amber' },
        { big: `${Math.round(aPq.success_pct)}%`, k: `新密碼要切 ${FL.pqc_compact.total_frags} 片`, v: '缺片的正常封包跟假碎片搶這 4 格', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 735, w: 525, card: true, delay: 0.75, html: '<b>就算改成「滿了就踢掉最舊的那一格」也沒用</b><br>因為碎片只用全屋共用的無線密碼保護，<br>駭客只要不斷重複塞假碎片，一樣能把連線打斷。' }
    ],
    tags: [{ at: () => D.MICRO.slotPos(), dx: -54, dy: -40, align: 'r', tone: 'red', text: '4 個重組槽滿了就丟包', sub: `逾時 ${s60.timeout} 秒，新來的正常封包直接被丟掉` }]
  });

  /* ===== 13 邊界閘道解法（第三段開始） ===== */
  S.push({
    id: 'step-13-local', act: 3, who: 'C', name: '改由屋內閘道接手處理',
    builds: [
      { tab: '單一加密封包', cam: CAM.run, dur: 1.2, scale: '4 cm', linear: true,
        set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 0, 'micro.slots': 0, 'micro.attack': 0, 'micro.pulse': 1 } },
      { tab: '穿門交給屋內閘道', cam: CAM.s13b, dur: 2.3, scale: '1.4 m', linear: true,
        set: { 'env.macro': 0.15, 'env.microKey': 0, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 820, delay: 0.55, eyebrow: '我們的過渡解法 · 屋內邊界閘道', text: '門鎖只送一個小封包，<br>防量子交給屋內閘道', sub: `門鎖不再自己跑厚重的防量子密碼，安裝時直接寫入專屬對稱金鑰，<br>平常只送 ${fB} 的小封包，完全不用切片、不怕被卡槽。` },
      { t: 'points', from: 1, x: 88, y: 520, w: 740, delay: 0.25, items: [
        { k: '每台門鎖各自一把金鑰，現場安裝時寫入', v: '不經過原本脆弱的網路傳送，就算一台被拆解也不會波及別台。', tone: 'green' },
        { k: '開門指令由屋主手機直接對門鎖核對', v: '屋內閘道只負責轉傳，就算閘道真的被駭也假造不出開門指令。', tone: 'cyan' }
      ] }
    ],
    tags: [
      { to: 0, at: () => D.MICRO.framePos(), w: () => D.MICRO.frameOn(), dx: -44, dy: 0, align: 'r', tone: 'green', text: `單一封包 ${fBs}`, sub: '一次就送完，完全不需要切片' },
      { from: 1, at: () => D.GW.topPos(), dx: -36, dy: -96, align: 'r', tone: 'green', text: '屋內邊界閘道', sub: '插家裡插座，配安全晶片與安全開機' }
    ]
  });

  /* ===== 14 本機原型 12 項測試 ===== */
  S.push({
    id: 'step-14-proto', act: 3, who: 'C', name: '三節點原型 12 項攻防測試',
    builds: [{
      tab: '12 項測試全數過關', cam: CAM.s14, dur: 1.5, scale: '1.2 m', linear: true,
      set: { 'env.macro': 0.15, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.4, eyebrow: '程式實作驗證 · 門鎖、閘道、雲端三節點', text: `三個節點實際對測，<br>${ES.tests_total} 項測試全部過關`, sub: '我們把門鎖、屋內閘道跟雲端三個程式寫出來透過網路互相對測，<br>包含手機遠端授權開門，以及斷電重開機後防止編號重複的保護。' },
      { t: 'figs', x: 88, y: 495, delay: 0.55, items: [
        { big: `${ES.legit_delivered}`, k: '筆正常通訊資料', v: '100% 加密成功送到雲端', tone: 'green' },
        { big: `${ES.attack_packets_blocked}`, k: '個惡意攻擊封包', v: '9 種攻擊手法全部擋下來', tone: 'cyan' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 645, card: true, delay: 0.7, html: '<b>實際測過哪些攻擊：</b>重送舊封包、偷改資料、拿別台門鎖冒充、<br>一次灌 200 個垃圾封包、無權限假造開門，以及斷電重開計數保護。' }
    ]
  });

  /* ===== 15 風險評估：三道同心信任邊界 ===== */
  const cv = RK.cvss;
  S.push({
    id: 'step-15-risk', act: 3, who: 'C', name: '加了閘道後的風險轉移', strongVeil: true,
    builds: [{
      tab: '三道信任邊界', cam: CAM.s15, dur: 2.1, scale: '16 m', linear: true,
      set: { 'env.macro': 0.6, 'env.gwKey': 1.0, 'macro.xray': 0, 'macro.roofCut': 1, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 1, 'gw.tb': 1, 'gw.up': 0.15 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 155, w: 820, delay: 0.6, eyebrow: '看清楚風險變化 · 銜接第十、十一週課程', text: '門鎖的弱點消除了，<br>風險改集中到閘道', sub: '門鎖無線通訊原本的三個弱點全部拿掉，風險並沒有消失，<br>而是集中到同一台能定期更新、也能加裝安全晶片的屋內閘道上。' },
      { t: 'figs', x: 88, y: 505, delay: 0.75, items: [
        { big: '移除', k: '門鎖原本的三個弱點', v: `重組槽卡滿、偷存解密、假冒簽章，原嚴重度 ${C1(cv.reasm_dos.base)}～${C1(cv.forgery.base)}`, tone: 'green' },
        { big: C1(cv.gw_compromise.base), k: '閘道被駭的新增風險', v: '弱點嚴重度分數，要靠安全晶片與安全開機重點防守', tone: 'amber' }
      ] },
      { t: 'cite', x: 88, y: 735, w: 820, card: true, delay: 0.85, html: `<b>風險評分變化（DREAD）：</b>重組槽與碎片攻擊 <b>${RK.dread.reasm_dos.total} 分（高）</b> → 閘道被駭 <b>${RK.dread.gw_compromise.total} 分（高）</b><br>照零信任架構原則，屋內閘道擔任把關節點，每個封包都先驗證過才放行。` }
    ],
    tags: [
      { at: () => D.GW.tb1Pos(), dx: 60, dy: 36,  align: 'l', text: '第一道邊界：屋內無線傳輸', sub: '單一封包對稱加密，完全不切片' },
      { at: () => D.GW.tb2Pos(), dx: -56, dy: -30, align: 'r', tone: 'amber', text: '第二道邊界：屋內閘道本身', sub: '嚴重度 8.0，是重點防守對象' },
      { at: () => D.GW.tb3Pos(), dx: 56, dy: -40, align: 'l', text: '第三道邊界：閘道連往雲端', sub: '用防量子雙重加密與雙向簽章' }
    ]
  });

  /* ===== 16 閘道連往雲端 ===== */
  S.push({
    id: 'step-16-up', act: 3, who: 'C', name: '厚重防量子加密交給閘道',
    builds: [{
      tab: '對外雙重保護', cam: CAM.s16, dur: 2.3, scale: '85 m', linear: true,
      set: { 'env.macro': 1, 'env.gwKey': 0.4, 'macro.xray': 0, 'macro.roofCut': 0, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 0, 'gw.tb': 0, 'gw.up': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 820, delay: 0.75, eyebrow: '第三道邊界 · 屋內閘道連往雲端', text: '厚重的防量子加密，<br>全部交給屋內閘道來跑', sub: '閘道插家裡插座、走一般寬頻網路，沒有 64 KB 跟 127 位元組限制，<br>所以把「舊密碼加新密碼」的雙重防護跟雙向簽章，全部放這裡做。' },
      { t: 'legend', x: 88, y: 520, card: true, delay: 0.9, items: [
        { big: `${N0(ES.upstream_handshake_crypto_bytes)} 位元組`, v: `對外建立連線的金鑰與簽章大小（實測只要 ${ES.upstream_handshake_ms.toFixed(1)} 毫秒）`, tone: 'green' },
        { big: '新舊雙重保護', v: '駭客必須同時打破舊密碼跟防量子新密碼才解得開', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -22, align: 'l', tone: 'green', text: '雲端伺服器', sub: '驗證屋內閘道的防量子簽章' }]
  });

  /* ===== 17 三種抗量子做法綜合比較 ===== */
  const ex = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const fMut = ex.pqc_compact.dtls13_expected_frags + ex.pqc_client_hello.dtls13_expected_frags + ex.pqc_client_auth.dtls13_expected_frags;
  const fPsk = ex.psk_mlkem_server.dtls13_expected_frags + ex.psk_mlkem_client.dtls13_expected_frags;
  S.push({
    id: 'step-17-compare', act: 3, who: 'C', name: '三種抗量子做法比一比', strongVeil: true,
    builds: [{
      tab: '三種做法比較', cam: CAM.s17, dur: 1.9, scale: '220 m', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 155, w: 920, delay: 0.5, eyebrow: '建立一次連線來回要傳幾個封包 · 1% 遺失率條件', text: '三種做法各有代價，<br>舊門鎖先交給閘道最划算', sub: '要選哪一種，關鍵看門鎖記憶體夠不夠大、硬體能不能直接換新。' },
      { t: 'figs', x: 88, y: 495, delay: 0.65, items: [
        { big: `${R0(fMut)}`, k: '門鎖自己做雙向簽章', v: `要 ${pStk.total_kb}～${pMut.total_kb} KB 記憶體<br>還要切一大堆碎片，容易被卡`, tone: 'red' },
        { big: `${R0(fPsk)}`, k: '共享金鑰加防量子交換', v: `要 ${pKem.total_kb} KB，雲端得替每台管金鑰<br>連線時一樣要切碎片`, tone: 'amber' },
        { big: `${R0(2 * ex.edge_proxy_frame.expected_frames)}`, k: '屋內邊界閘道代理', v: `只要 ${pEdge.total_kb} KB、完全不用切片<br>代價是過渡期閘道看得到明文`, tone: 'green' }
      ] },
      { t: 'cite', x: 88, y: 730, w: 760, card: true, delay: 0.8, html: '<b>最務實的分工方式：</b>已經裝在門上的 64 KB 舊門鎖，先靠屋內閘道保護。<br>以後新買的門鎖直接買大記憶體規格，讓門鎖自己直連雲端跑防量子加密。' }
    ]
  });

  /* ===== 18 三階段遷移路線 ===== */
  S.push({
    id: 'step-18-plan', act: 3, who: 'C', name: '2035 年前怎麼分批換',
    builds: [{
      tab: '三件事同時進行', cam: CAM.s18, dur: 2.0, scale: '380 m', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 150, w: 860, delay: 0.55, eyebrow: '趕在 2035 年全面禁用之前', text: '從盤點到換掉舊鎖，<br>三件事可以同時進行', sub: '把舊門鎖跟新門鎖分開處理，在 2035 年前順利完成汰換。' },
      { t: 'strip', x: 88, y: 735, w: 1744, delay: 0.7, card: true, cells: [
        { k: '2026～2027', big: '先盤點設備並升級更新驗證', v: '找出會用到 2035 年以後的小記憶體設備，只要開機程式能改，先把韌體更新簽章換成抗量子雜湊簽章' },
        { k: '現在開始',   big: '提高新買門鎖的硬體門檻', v: '新採購的門鎖要 128 KB 以上記憶體、開機驗證能更新、原生支援防量子加密，並把封包重組逾時縮到 1 秒' },
        { k: '2027～2030', big: '舊門鎖先加裝屋內閘道', v: '已經裝在門上的 64 KB 舊門鎖全面交給屋內邊界閘道保護，再排定時間在 2035&nbsp;年禁用前分批換硬體' }
      ] }
    ]
  });

  /* ===== 19 結論與問答 ===== */
  S.push({
    id: 'step-19-qa', act: 3, who: 'C', name: '結論與問答交流',
    builds: [
      { tab: '專題總結', cam: CAM.s19, dur: 1.8, scale: '500 m', linear: true, set: { 'env.macro': 1, 'gw.up': 1 } },
      { tab: '問答交流', cam: CAM.s19, dur: 0.8, scale: '500 m', set: { 'env.macro': 1, 'gw.up': 1 } }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 120, w: 920, delay: 0.45, eyebrow: '最後幫大家整理重點', text: '64 KB 小晶片撐不住，<br>過渡期交給屋內閘道', sub: '已經裝好的舊門鎖先靠屋內閘道擋著、2035 年前分批換新，<br>以後新買的門鎖直接選用 128 KB 以上記憶體。' },
      { t: 'points', to: 0, x: 88, y: 490, w: 940, delay: 0.6, items: [
        { k: '門鎖 64 KB 記憶體裝不下完整防量子簽章', v: `只換金鑰交換勉強塞得下，但門鎖自己也要簽名時要 ${pMut.total_kb} KB，直接爆掉。` },
        { k: `資料切碎成 ${FL.pqc_compact.total_frags} 片，很容易被假碎片卡滿`, v: `逾時 ${s60.timeout} 秒、槽滿丟棄新封包時遇假碎片，成功率只剩 ${Math.round(aPq.success_pct)}%，舊密碼還有 ${Math.round(aCl.success_pct)}%。` },
        { k: '我們做出門鎖、閘道、雲端三節點實測程式', v: `門鎖只送單一封包不切片，${ES.tests_total} 項測試全部過關、成功攔下 ${ES.attack_packets_blocked} 個攻擊封包。` },
        { k: '拿掉門鎖三個弱點，改把防護集中在閘道', v: `閘道被駭嚴重度是 ${C1(cv.gw_compromise.base)}，要靠安全晶片與安全開機重點防守。` }
      ] },
      { t: 'title', cls: 'hero', from: 1, x: 88, y: 180, w: 920, delay: 0.45, eyebrow: '問答與交流 · 歡迎提問與指教', text: '感謝聆聽', sub: '歡迎針對報告內容與實作細節提出討論' },
      { t: 'cite', x: 88, y: 920, w: 900, delay: 0.7, html: '物聯網應用資訊安全與風險管理　｜　課號 MI5124701　｜　授課教師：邱建樺教授' }
    ]
  });
})();
