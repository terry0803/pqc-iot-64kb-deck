/* 18 幕單向線性「宏觀 → 微觀 → X 光穿門 → 單次拉升」運鏡劇本
   全程沿 -Z 單軸推進（絕無 120° 甩頭、絕無迴力鏢甩飛、絕無 DIE↔ANT 溜溜球、絕無翻牆掀屋頂），
   所有數據 100% 讀取自 window.DECK_DATA（data.js）。 */
(function () {
  'use strict';
  const D = window.Deck, d = D.DATA, S = D.steps;
  const BM = d.benchmark, MO = BM.mosca_matrix, FR = d.frag_dos;
  const ES = d.edge_proxy.summary, RK = d.risks;

  D.ACTS = {
    1: '第一段　量子電腦的威脅與裝置年限',
    2: '第二段　64 KB 記憶體與無線封包限制',
    3: '第三段　屋內邊界閘道解法與風險評估',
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
      SW(0xE89535, '金鑰與交握'), SW(0x38D39F, '金鑰交換運算'), SW(0xFF4F46, '數位簽章運算'),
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
      { t: 'title', cls: 'hero', x: 88, y: 170, w: 960, delay: 0.1, eyebrow: '物聯網應用資訊安全與風險管理　期末專題', text: '這顆 64 KB 的晶片，<br>撐得過量子時代嗎？', sub: '智慧門鎖升級後量子密碼的硬體限制、無線攻擊與屋內閘道防禦' },
      { t: 'text', x: 88, y: 500, w: 850, card: true, delay: 0.2, html: `<b>專題做的四件事</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:calc(4 * var(--u)) calc(18 * var(--u));margin-top:calc(6 * var(--u));font-size:calc(21 * var(--u))"><span>① 估算門鎖 64 KB 記憶體夠不夠用</span><span>② 模擬封包切碎後的無線阻斷攻擊</span><span>③ 做出門鎖到雲端的三節點原型</span><span>④ 評估威脅分類、風險分數與嚴重度</span></div><span style="display:block;height:calc(16 * var(--u))"></span><b>主要結論</b><br><span style="font-size:calc(21 * var(--u))">64 KB 的舊門鎖沒辦法靠自己跑完後量子加密，封包切太碎也容易被攻擊卡住。<br>已經裝好的舊門鎖先由屋內閘道保護，新買的門鎖則直接選用 128 KB 以上記憶體。</span>` },
      { t: 'cite', x: 88, y: 830, card: true, delay: 0.25, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>授課教師：邱建樺教授　｜　課號 MI5124701' }
    ]
  });

  /* ===== 2 量子電腦破什麼 ===== */
  S.push({
    id: 'step-02-quantum', act: 1, who: 'A', name: '量子威脅與公開金鑰密碼',
    builds: [
      { tab: '跨海連線', cam: CAM.s02, dur: 1.9, scale: '1.2 km', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 0 } },
      { tab: '量子破解目標', cam: CAM.s02, dur: 1.0, scale: '1.2 km', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1 }, sound: 'alert' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 860, delay: 0.65, eyebrow: '銜接第五週課程 · 公開金鑰密碼與憑證', text: '量子電腦出現後，<br>現有公開金鑰會失效', sub: '現在的網路連線都靠公開金鑰來交換金鑰、確認對方身分，<br>一旦大型量子電腦問世，這套保護機制就會被直接算破。' },
      { t: 'legend', from: 1, x: 88, y: 585, card: true, delay: 0.2, items: [
        { big: '公開金鑰加密', v: '負責交換金鑰與數位簽章（RSA 與橢圓曲線），會被量子電腦直接破解', tone: 'red' },
        { big: '對稱加密 AES-256', v: '負責加密傳輸中的資料內容，安全性折半後仍有 128 位元強度', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -26, align: 'l', text: '雲端資料中心', sub: '負責遠端驗證與門禁管理' }]
  });

  /* ===== 3 先存後解（幽靈側錄光幕） ===== */
  S.push({
    id: 'step-03-hndl', act: 1, who: 'A', name: '先側錄以後再解密',
    builds: [{
      tab: '側錄加密流量', cam: CAM.s03, dur: 2.0, scale: '180 m',
      set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1, 'macro.tap': 1 }, sound: 'thud'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.7, eyebrow: '先側錄保存，以後再解密', text: '今天先偷偷錄下來，<br>以後再用量子電腦解開', sub: '攔截加密訊號現在就能做，不需要等到量子電腦出現。<br>只要資料需要保密好幾年，門鎖的風險從今天就開始了。' },
      { t: 'points', x: 88, y: 515, w: 540, delay: 0.85, items: [
        { k: '現在錄下的紀錄未來會曝光', v: '今天被複製存檔的加密訊號，<br>以後解開就能還原住戶進出時間與連線金鑰。', tone: 'amber' },
        { k: '以後還能假裝雲端直接開門', v: '只要現有的數位簽章被算破，<br>攻擊者就能偽造雲端身分，直接送出開門指令。', tone: 'red' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.tapPos(), dx: 52, dy: -46, align: 'l', tone: 'amber', text: '加密訊號側錄站', sub: '把經過的加密訊號全部複製存檔' }]
  });

  /* ===== 4 美國標準淘汰時程 ===== */
  S.push({
    id: 'step-04-deadline', act: 1, who: 'A', name: '國際標準淘汰時程',
    builds: [{
      tab: '兩個淘汰期限', cam: CAM.s04, dur: 1.9, scale: '45 m',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.tap': 0, 'macro.gates': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.7, eyebrow: `美國國家標準研究院淘汰時程 · ${MO.nist_ir_8547.published.replace('-', ' 年 ')} 月定稿`, text: `${MO.nist_ir_8547.deprecated_after} 年後開始棄用，<br>${MO.nist_ir_8547.disallowed_after} 年後全面禁用`, sub: '美國標準已經明訂現有公開金鑰加密的退場時間，<br>但物聯網不像手機，沒辦法按個軟體更新就換完。' },
      { t: 'points', x: 88, y: 515, w: 580, delay: 0.85, items: [
        { k: `${MO.nist_ir_8547.deprecated_after} 年後不再建議使用`, v: '舊密碼暫時還能撐幾年，但美國重要聯邦系統在<br>2030 年底前得換掉金鑰交換，2031 年底前換掉簽章。', tone: 'amber' },
        { k: `${MO.nist_ir_8547.disallowed_after} 年後標準體系全面禁用`, v: '雲端主機跟手機推個更新就能換掉密碼，<br>裝在大門與牆壁裡的硬體卻一用就是十幾年。', tone: 'red' }
      ] }
    ]
  });

  /* ===== 5 Mosca：穿過時間門抵達住宅 ===== */
  S.push({
    id: 'step-05-mosca', act: 1, who: 'A', name: '裝置使用年限與風險檢核',
    builds: [
      { tab: '裝置使用年限', cam: CAM.s05, dur: 2.3, scale: '10 m', linear: true, set: { 'env.macro': 1, 'macro.gates': 1 } },
      { tab: '風險檢核公式', cam: CAM.s05, dur: 0.8, scale: '10 m', set: { 'env.macro': 1, 'macro.gates': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 150, w: 820, delay: 0.9, eyebrow: '長使用年限裝置 · 風險檢核公式', text: '今天裝上去的裝置，<br>2035 年都還在用', sub: '門鎖、電表與車用電子一裝上去就是十年起跳，<br>硬體還沒到汰換時間，就已經超過 2035 年禁用期限。' },
      { t: 'text', from: 1, x: 88, y: 520, w: 790, card: true, delay: 0.15, html: `<b>風險檢核（Mosca 公式）：使用年數 ＋ 更換年數 &gt; 量子電腦出現年數</b><br>拿智慧門鎖來算：<b>保守估計 ${lockD.x_years} 年 ＋ 更換 ${lockD.y_years} 年 ＝ ${lockD.x_plus_y} 年</b><br><b class="r">只要能破密碼的量子電腦在 ${lockD.x_plus_y} 年內出現，風險今天已經開始</b>` },
      { t: 'cite', from: 1, x: 88, y: 720, w: 720, delay: 0.25, html: `全球風險研究院 2025 年專家調查：<br>10 年內出現可破解現有公開金鑰加密的量子電腦，機率估計 <b>${MO.z_survey.within_10_years_pct}</b>` }
    ],
    tags: [
      { at: () => D.MACRO.meterPos(), dx: 55, dy: -115, align: 'l', text: '智慧電表', sub: `規劃使用 ${meter.x_years} 年，會用到 ${meter.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.lockPos(),  dx: -20, dy: 145, align: 'c', tone: 'green', text: '智慧門鎖', sub: `保守估計 ${lockD.x_years} 年，會用到 ${lockD.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.carPos(),   dx: -6, dy: -150, align: 'l', text: '車用電子系統', sub: `平均車齡 12.8 年，會用到 ${car.retire_year_if_installed_2026} 年` }
    ]
  });

  /* ===== 6 門鎖與電路板（第二段開始） ===== */
  S.push({
    id: 'step-06-lock', act: 2, who: 'B', name: '門鎖裡的 64 KB 小晶片',
    builds: [
      { tab: '智慧門鎖外觀', cam: CAM.s06a, dur: 2.1, scale: '50 cm', set: { 'env.macro': 0.25, 'env.microKey': 0.85, 'micro.open': 0 } },
      { tab: '拆開外殼看電路板', cam: CAM.s06b, dur: 1.7, scale: '12 cm', set: { 'env.macro': 0.1, 'env.microKey': 1.0, 'micro.open': 1 }, sound: 'thud' }
    ],
    hud: [
      { t: 'title', x: 88, y: 170, w: 800, delay: 0.75, eyebrow: '拆開門鎖看硬體規格', text: '門鎖裡面只有一顆<br>64 KB 的小晶片', sub: `為了壓低成本、讓電池撐上一兩年，裡面用的是省電微控制器<br>搭配低功耗無線網路，一個封包最多只能裝 ${FR.sizes.phy_max} 位元組。` },
      { t: 'points', from: 1, x: 88, y: 525, w: 760, delay: 0.25, items: [
        { k: '第一個限制：晶片只有 64 KB 記憶體', v: '作業系統、無線網路程式、封包重組空間跟加密運算，全部都要擠在一起。', tone: 'cyan' },
        { k: `第二個限制：單一封包最多 ${FR.sizes.phy_max} 位元組`, v: '資料只要超過這個長度就得強制切碎傳送，也多出被攻擊阻斷的風險。', tone: 'amber' }
      ] }
    ],
    tags: [
      { from: 1, at: () => D.MICRO.mcuPos(), dx: 80, dy: 70, align: 'l', text: '門鎖主控晶片', sub: '記憶體總共只有 64 KB' },
      { from: 1, at: () => D.MICRO.antPos(), dx: 64, dy: -20, align: 'l', tone: 'amber', text: '低功耗無線天線', sub: `單一封包上限 ${FR.sizes.phy_max} 位元組` }
    ]
  });

  /* ===== 7 新的密碼大了快 40 倍 ===== */
  const STK = [
    ['現有金鑰交換', kx.pk_bytes],
    ['後量子金鑰交換', kmm.pk_bytes],
    ['現有數位簽章', ed.sig_bytes],
    ['後量子數位簽章', md.sig_bytes],
  ];
  S.push({
    id: 'step-07-size', act: 2, who: 'B', name: '後量子密碼放大快 40 倍',
    builds: [{
      tab: '實測資料大小', cam: CAM.s07, dur: 1.9, scale: '5 cm',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.65, eyebrow: '實際量測新舊密碼大小 · 美國後量子標準', text: '換成後量子密碼，<br>資料體積大了快 40 倍', sub: '我們實際用標準開源程式量測新舊密碼的輸出長度，<br>公開金鑰跟簽章一次放大將近 40 倍，記憶體跟無線傳輸都會吃緊。' },
      { t: 'legend', x: 88, y: 525, card: true, delay: 0.85, items: [
        { big: `${BM.ratios.kem768_pk_vs_x25519} 倍`, v: `金鑰交換的公開金鑰（${kx.pk_bytes} → ${N0(kmm.pk_bytes)} 位元組）`, tone: 'green' },
        { big: `${BM.ratios.dsa44_sig_vs_ed25519} 倍`, v: `數位簽章長度（${ed.sig_bytes} → ${N0(md.sig_bytes)} 位元組）`, tone: 'red' }
      ] }
    ],
    tags: STK.map(([name, bytes], i) => ({
      at: () => D.MICRO.keyTop(i), dx: 0, dy: i % 2 === 0 ? -24 : -34, align: 'c', valign: 'b',
      tone: i === 1 ? 'green' : (i === 3 ? 'red' : ''), text: name, sub: `${N0(bytes)} 位元組`
    }))
  });

  /* ===== 8 第一個限制：只換金鑰交換勉強放得下 ===== */
  S.push({
    id: 'step-08-kem', act: 2, who: 'B', name: '只換金鑰交換勉強放得下',
    builds: [{
      tab: '64 KB 記憶體格子', cam: CAM.chip, dur: 1.9, scale: '9 mm', sram: 'pqc_kem_only',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 0, 'micro.dieOpen': 1, 'micro.sram': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.65, eyebrow: '第一個限制 · 64 KB 記憶體容量估算', text: '只換金鑰交換，<br>記憶體勉強還裝得下', sub: `門鎖不自己簽章，改用預先共享金鑰搭配後量子金鑰交換，<br>合計約 ${pKem.total_kb} KB，留給系統跟網路程式的空間最多剩 ${pKem.max_os_net_kb.toFixed(1)} KB。` },
      { t: 'points', x: 88, y: 520, w: 720, delay: 0.8, items: [
        { k: '演算法本身不佔空間，卡在網路程式', v: `後量子金鑰交換運算只要 ${(pKem.crypto_peak_bytes / 1024).toFixed(1)} KB，真正吃記憶體的是無線網路程式。`, tone: 'green' },
        { k: '實際上線會遇到的兩個問題', v: '商用無線網路範例功能全開要約 79 KB，而且雲端得保管每一台門鎖的金鑰。', tone: 'amber' }
      ] },
      SRAM_LEGEND(0.85)
    ]
  });

  /* ===== 9 簽章塞不下 ===== */
  S.push({
    id: 'step-09-dsa', act: 2, who: 'B', name: '門鎖自己簽章會超出 64 KB',
    builds: [
      { tab: '雙方都要簽章 88.4 KB', cam: CAM.chip, dur: 1.3, scale: '9 mm', sram: 'pqc_mutual_m4f', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'alert' },
      { tab: '只驗證雲端 47.0 KB', cam: CAM.chip, dur: 1.1, scale: '9 mm', sram: 'pqc_verify_only', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.35, eyebrow: '第一個限制 · 後量子數位簽章速度版', text: '門鎖自己也要簽章，<br>直接超出 64 KB', sub: `雙方都要簽章時總需求高達 ${pMut.total_kb} KB，超出晶片 ${(pMut.total_kb - 64).toFixed(1)} KB，<br>就算把裡面的作業系統全部清空，還是裝不進去。` },
      { t: 'points', to: 0, x: 88, y: 515, w: 710, delay: 0.5, items: [
        { k: '最吃記憶體的是後量子簽章運算', v: `光簽一次名的暫存空間就要 ${(pMut.crypto_peak_bytes / 1024).toFixed(1)} KB，旁邊還得留憑證跟 4 個重組槽。`, tone: 'red' }
      ] },
      { t: 'points', from: 1, x: 88, y: 515, w: 710, delay: 0.15, items: [
        { k: `退一步：門鎖只驗證雲端、自己不簽章，共 ${C1(pVer.total_kb)} KB`, v: '只驗證伺服器簽章就能縮回 64 KB 以內，但門鎖身分得靠共享金鑰證明。', tone: 'green' }
      ] },
      SRAM_LEGEND(0.45)
    ],
    tags: [{ to: 0, at: () => D.MICRO.overPos(), w: () => D.MICRO.overOn(), dx: 40, dy: -52, align: 'l', tone: 'red', text: `超出 ${(pMut.total_kb - 64).toFixed(1)} KB`, sub: '超過晶片實體記憶體上限' }]
  });

  /* ===== 10 省記憶體版變慢 ===== */
  S.push({
    id: 'step-10-stack', act: 2, who: 'B', name: '省記憶體寫法會變很慢',
    builds: [{
      tab: '用時間換取空間', cam: CAM.chip, dur: 1.3, scale: '9 mm', sram: 'pqc_mutual_m4fstack',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1, 'micro.clock': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.35, eyebrow: '第一個限制 · 改用省記憶體寫法的代價', text: '硬塞進 64 KB 裡面，<br>代價就是變得很慢', sub: `總用量壓回 ${pStk.total_kb} KB，系統跟網路程式最多剩 ${pStk.max_os_net_kb.toFixed(1)} KB，<br>但門鎖晶片算一次簽章平均要 0.25 秒，最慢更會超過 1.36 秒。` },
      { t: 'figs', x: 88, y: 525, delay: 0.5, items: [
        { big: `${(pStk.sign_avg_ms_48mhz / 1000).toFixed(2)} 秒`, k: '平均簽章時間', v: `實測 ${pStk.sign_avg_ms_48mhz} 毫秒，比速度版慢 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍`, tone: 'amber' },
        { big: `${(pStk.sign_max_ms_48mhz / 1000).toFixed(2)} 秒`, k: '最慢單次延遲', v: `實測 ${MS(pStk.sign_max_ms_48mhz)} 毫秒，反覆重試取樣會卡住`, tone: 'red' }
      ] },
      SRAM_LEGEND(0.55)
    ]
  });

  /* ===== 11 第二個限制：127 位元組切碎成 67 片 ===== */
  const lockTxFrags = FL.pqc_client_hello.total_frags + FL.pqc_client_auth.total_frags;
  S.push({
    id: 'step-11-frag', act: 2, who: 'B', name: '單一封包上限切出 67 片',
    builds: [{
      tab: '127 位元組上限', cam: CAM.run, dur: 2.1, scale: '4 cm', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.clock': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.55, eyebrow: `第二個限制 · 無線封包最多 ${FR.sizes.phy_max} 位元組`, text: `光伺服器一次回應，<br>就要切碎成 ${FL.pqc_compact.total_frags} 片`, sub: `扣掉標頭跟無線加密後，每一片只裝得下 ${FR.sizes.frag_payload} 位元組資料。<br>只要有 1% 片段在空中遺失，第一輪全部收齊的機率就只剩 ${q1.pqc_compact.first_round_all_pct}%。` },
      { t: 'figs', x: 88, y: 515, delay: 0.7, items: [
        { big: `${FL.pqc_compact.total_frags} 片`, k: `${N0(FL.pqc_compact.bytes)} 位元組伺服器回應`, v: `先拆成 ${FL.pqc_compact.ip_packets} 個網路封包再切碎傳送`, tone: 'amber' },
        { big: `${q1.pqc_compact.first_round_all_pct}%`, k: '第一輪全部收齊機率', v: '只要漏掉 1 片，整包就得等重送', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 430, card: true, delay: 0.8, html: `<b>如果雙方都要驗證身分：</b><br>門鎖自己還得再切出 <b>${lockTxFrags} 片</b>送回雲端。` }
    ],
    tags: [
      { at: () => D.MICRO.slitPos(), dx: 44, dy: -64, align: 'l', tone: 'amber', text: `${FR.sizes.phy_max} 位元組無線上限`, sub: '超過就得切碎傳，掉 1 片就重送' },
      { at: () => D.MICRO.packetPos(), dx: -46, dy: -34, align: 'r', text: `${N0(FL.pqc_compact.bytes)} 位元組伺服器回應`, sub: '太大送不過去，只能切碎傳送' },
      { at: () => D.MICRO.slotPos(), dx: -18, dy: -66, align: 'r', text: `${s60.slots} 個封包重組槽`, sub: '全部拼回完整封包才能驗證簽章' }
    ]
  });

  /* ===== 12 重組槽佔滿攻擊 ===== */
  const aCl = atk('drop_60s', 'random', 1.0, 0.1, 'classical'), aPq = atk('drop_60s', 'random', 1.0, 0.1, 'pqc_compact');
  S.push({
    id: 'step-12-slots', act: 2, who: 'B', name: '重組槽被假封包卡滿',
    builds: [{
      tab: '假封包卡滿重組槽', cam: CAM.run, dur: 1.2, scale: '4 cm', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1, 'micro.attack': 1 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 800, delay: 0.5, eyebrow: '第二個限制 · 重組槽佔滿攻擊模擬', text: '只要送假的第一片，<br>就能把重組槽卡滿', sub: `附近攻擊者平均每 ${Math.round(1 / aPq.attack_pps)} 秒隨機丟 1 個假的第一片，加上 1% 遺失率，<br>還沒拼完的正常封包被迫跟假封包搶這 4 個位置。` },
      { t: 'figs', x: 88, y: 505, delay: 0.65, items: [
        { big: `${Math.round(aCl.success_pct)}%`, k: `傳統加密 · 只切 ${FL.classical.total_frags} 片`, v: '四輪內完成連線的成功率', tone: 'amber' },
        { big: `${Math.round(aPq.success_pct)}%`, k: `後量子加密 · 切 ${FL.pqc_compact.total_frags} 片`, v: '缺片的正常封包跟假封包搶同批槽位', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 735, w: 540, card: true, delay: 0.75, html: '<b>就算改規則優先清掉最舊槽位也不夠</b><br>每個片段只靠全網共用的無線金鑰保護，<br>還是擋不住攻擊者重複塞入假片段的攻擊。' }
    ],
    tags: [{ at: () => D.MICRO.slotPos(), dx: -54, dy: -40, align: 'r', tone: 'red', text: '4 個重組槽滿了就丟包', sub: `逾時 ${s60.timeout} 秒，新來的正常封包直接被丟掉` }]
  });

  /* ===== 13 邊界閘道解法（第三段開始） ===== */
  S.push({
    id: 'step-13-local', act: 3, who: 'C', name: '改送單一封包進屋內閘道',
    builds: [
      { tab: '單一加密封包', cam: CAM.run, dur: 1.2, scale: '4 cm', linear: true,
        set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 0, 'micro.slots': 0, 'micro.attack': 0, 'micro.pulse': 1 } },
      { tab: '穿門交給屋內閘道', cam: CAM.s13b, dur: 2.3, scale: '1.4 m', linear: true,
        set: { 'env.macro': 0.15, 'env.microKey': 0, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.55, eyebrow: '過渡期解法 · 屋內邊界閘道代理架構', text: '門鎖只送一個小封包，<br>交給屋內閘道處理', sub: `每台門鎖安裝時直接寫入專屬的對稱加密金鑰，<br>每次只送 ${fB} 的單一封包，完全不用切片與重組槽。` },
      { t: 'points', from: 1, x: 88, y: 520, w: 740, delay: 0.25, items: [
        { k: '安裝現場直接寫入獨立金鑰，不經過舊加密網路', v: '每台門鎖各有一把金鑰，單台被拆解也不會波及家裡其他裝置。', tone: 'green' },
        { k: '開門指令由手機與門鎖直接核對驗證碼', v: '屋內閘道只負責轉送資料，就算閘道真的被駭也假造不出開門指令。', tone: 'cyan' }
      ] }
    ],
    tags: [
      { to: 0, at: () => D.MICRO.framePos(), w: () => D.MICRO.frameOn(), dx: -44, dy: 0, align: 'r', tone: 'green', text: `單一封包 ${fBs}`, sub: '一次送完，完全不需要切片' },
      { from: 1, at: () => D.GW.topPos(), dx: -36, dy: -96, align: 'r', tone: 'green', text: '屋內邊界閘道', sub: '插家用插座，配硬體安全模組與安全開機' }
    ]
  });

  /* ===== 14 本機原型 12 項測試 ===== */
  S.push({
    id: 'step-14-proto', act: 3, who: 'C', name: '三節點原型 12 項測試',
    builds: [{
      tab: '12 項測試全數通過', cam: CAM.s14, dur: 1.5, scale: '1.2 m', linear: true,
      set: { 'env.macro': 0.15, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.4, eyebrow: '程式實作驗證 · 門鎖、閘道、雲端三節點', text: `三個節點實際對測，<br>${ES.tests_total} 項測試全部通過`, sub: '我們在電腦上寫出門鎖、閘道與雲端三個程式做網路攻防測試，<br>包含手機端對端開門授權，以及斷電重開機後防編號重複機制。' },
      { t: 'figs', x: 88, y: 495, delay: 0.55, items: [
        { big: `${ES.legit_delivered}`, k: '筆正常通訊資料', v: '100% 加密成功送到雲端', tone: 'green' },
        { big: `${ES.attack_packets_blocked}`, k: '個惡意攻擊封包', v: '9 種攻擊手法全部攔下來', tone: 'cyan' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 645, card: true, delay: 0.7, html: '<b>實際測過的項目：</b>重播舊封包、竄改內容、拿別台門鎖冒充、<br>200 個封包洪泛、無權限假造開門，以及快閃記憶體防重複計數器。' }
    ]
  });

  /* ===== 15 風險評估：三道同心信任邊界 ===== */
  const cv = RK.cvss;
  S.push({
    id: 'step-15-risk', act: 3, who: 'C', name: '信任邊界與風險集中', strongVeil: true,
    builds: [{
      tab: '三道信任邊界', cam: CAM.s15, dur: 2.1, scale: '16 m', linear: true,
      set: { 'env.macro': 0.6, 'env.gwKey': 1.0, 'macro.xray': 0, 'macro.roofCut': 1, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 1, 'gw.tb': 1, 'gw.up': 0.15 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 155, w: 800, delay: 0.6, eyebrow: '銜接第十、十一週課程 · 零信任與風險評分', text: '門鎖的弱點拿掉了，<br>風險改集中到閘道', sub: '門鎖無線通訊原本的三個弱點都移除了，但分散的風險也集中到<br>可以定期更新韌體、可以重點防護的屋內邊界閘道上。' },
      { t: 'figs', x: 88, y: 505, delay: 0.75, items: [
        { big: '移除', k: '門鎖原本的三項弱點', v: `重組槽佔滿、側錄後解密、偽造簽章，原嚴重度 ${C1(cv.reasm_dos.base)}～${C1(cv.forgery.base)}`, tone: 'green' },
        { big: C1(cv.gw_compromise.base), k: '閘道被入侵的新增風險', v: '弱點嚴重度分數，靠硬體安全模組與安全開機控管', tone: 'amber' }
      ] },
      { t: 'cite', x: 88, y: 735, w: 820, card: true, delay: 0.85, html: `<b>風險評分變化（DREAD）：</b>重組槽與片段攻擊 <b>${RK.dread.reasm_dos.total} 分（高）</b> → 閘道被入侵 <b>${RK.dread.gw_compromise.total} 分（高）</b><br>依照零信任架構原則，屋內閘道擔任把關節點，每一個封包都先驗證過才轉送。` }
    ],
    tags: [
      { at: () => D.GW.tb1Pos(), dx: 60, dy: 36,  align: 'l', text: '第一道邊界：屋內無線傳輸', sub: '單一封包對稱加密，不切片' },
      { at: () => D.GW.tb2Pos(), dx: -56, dy: -30, align: 'r', tone: 'amber', text: '第二道邊界：屋內閘道本身', sub: '嚴重度 8.0，重點加強防護' },
      { at: () => D.GW.tb3Pos(), dx: 56, dy: -40, align: 'l', text: '第三道邊界：閘道連往雲端', sub: '混合後量子加密與雙向簽章' }
    ]
  });

  /* ===== 16 閘道連往雲端 ===== */
  S.push({
    id: 'step-16-up', act: 3, who: 'C', name: '厚重後量子交握交給閘道',
    builds: [{
      tab: '對外混合連線', cam: CAM.s16, dur: 2.3, scale: '85 m', linear: true,
      set: { 'env.macro': 1, 'env.gwKey': 0.4, 'macro.xray': 0, 'macro.roofCut': 0, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 0, 'gw.tb': 0, 'gw.up': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 820, delay: 0.75, eyebrow: '第三道邊界 · 屋內閘道連往雲端', text: '厚重的後量子加密，<br>全部交給閘道處理', sub: '閘道插家用插座、走寬頻網路，沒有 64 KB 跟 127 位元組限制，<br>所以把傳統加後量子混合金鑰交換與雙向簽章全部移到這一段做。' },
      { t: 'legend', x: 88, y: 520, card: true, delay: 0.9, items: [
        { big: `${N0(ES.upstream_handshake_crypto_bytes)} 位元組`, v: `對外連線一次交握的金鑰與簽章（實測 ${ES.upstream_handshake_ms.toFixed(1)} 毫秒）`, tone: 'green' },
        { big: '混合雙重保護', v: '攻擊者必須同時破解傳統與後量子密碼才解得開', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -22, align: 'l', tone: 'green', text: '雲端伺服器', sub: '驗證屋內閘道的後量子簽章' }]
  });

  /* ===== 17 三種抗量子做法綜合比較 ===== */
  const ex = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const fMut = ex.pqc_compact.dtls13_expected_frags + ex.pqc_client_hello.dtls13_expected_frags + ex.pqc_client_auth.dtls13_expected_frags;
  const fPsk = ex.psk_mlkem_server.dtls13_expected_frags + ex.psk_mlkem_client.dtls13_expected_frags;
  S.push({
    id: 'step-17-compare', act: 3, who: 'C', name: '抗量子方案綜合比較', strongVeil: true,
    builds: [{
      tab: '三種做法比較', cam: CAM.s17, dur: 1.9, scale: '220 m', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 155, w: 920, delay: 0.5, eyebrow: '單次連線來回平均封包數 · 封包遺失率 1% 條件', text: '三種做法各有代價，<br>舊門鎖交給閘道過渡', sub: '門鎖還剩多少記憶體、硬體能不能直接換掉，決定該走哪一條路線。' },
      { t: 'figs', x: 88, y: 495, delay: 0.65, items: [
        { big: `${R0(fMut)}`, k: '門鎖自己做雙向簽章', v: `需要 ${pStk.total_kb}～${pMut.total_kb} KB 記憶體<br>而且還是要大量切碎封包`, tone: 'red' },
        { big: `${R0(fPsk)}`, k: '共享金鑰加後量子交換', v: `需要 ${pKem.total_kb} KB，雲端得管金鑰<br>建立連線時還是要切片`, tone: 'amber' },
        { big: `${R0(2 * ex.edge_proxy_frame.expected_frames)}`, k: '屋內邊界閘道代理', v: `只要 ${pEdge.total_kb} KB，不用交握與切片<br>代價是過渡期閘道看得到明文`, tone: 'green' }
      ] },
      { t: 'cite', x: 88, y: 730, w: 720, card: true, delay: 0.8, html: '<b>最實際的分工方式：</b>已經裝在門上的 64 KB 舊門鎖，先交給屋內閘道保護。<br>未來新買的門鎖直接選大記憶體規格，改用門鎖直連雲端的後量子通訊。' }
    ]
  });

  /* ===== 18 三階段遷移路線 ===== */
  S.push({
    id: 'step-18-plan', act: 3, who: 'C', name: '三項遷移建議',
    builds: [{
      tab: '三件事同步進行', cam: CAM.s18, dur: 2.0, scale: '380 m', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 150, w: 860, delay: 0.55, eyebrow: '趕在 2035 年全面禁用之前', text: '從清點到換掉硬體，<br>三件事同步進行', sub: '把舊門鎖跟新門鎖分開處理，在 2035 年前順利完成汰換。' },
      { t: 'strip', x: 88, y: 735, w: 1744, delay: 0.7, card: true, cells: [
        { k: '2026～2027', big: '清點設備與升級韌體', v: '先盤點會用到 2035 年以後的小記憶體設備，開機程式還能更新的，先把韌體更新簽章換成抗量子的雜湊簽章' },
        { k: '現在開始',   big: '提高新買門鎖的規格', v: '新採購的門鎖要求 128 KB 以上記憶體、開機驗證可更新，原生支援後量子加密，並把封包重組逾時縮短到 1 秒' },
        { k: '2027～2030', big: '舊門鎖先用閘道過渡', v: '已經裝在門上的 64 KB 舊門鎖全面加裝屋內邊界閘道保護，再安排在 2035&nbsp;年禁用前分批更換硬體' }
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
      { t: 'title', to: 0, x: 88, y: 120, w: 900, delay: 0.45, eyebrow: '專題總結', text: '單靠 64 KB 晶片不夠，<br>過渡期交給屋內閘道', sub: '已經裝好的舊門鎖先由屋內閘道保護、2035 年前分批換掉，<br>未來新買的門鎖直接選用 128 KB 以上記憶體。' },
      { t: 'points', to: 0, x: 88, y: 490, w: 940, delay: 0.6, items: [
        { k: '估算 64 KB 晶片記憶體用量', v: `只換金鑰交換勉強裝得下，但門鎖也要自己簽章時要 ${pMut.total_kb} KB，直接超出容量。` },
        { k: '模擬封包切碎與重組槽攻擊', v: `後量子回應切 ${FL.pqc_compact.total_frags} 片，逾時 ${s60.timeout} 秒且槽滿丟棄新封包下，遇假封包成功率掉到 ${Math.round(aPq.success_pct)}%，傳統 ${Math.round(aCl.success_pct)}%。` },
        { k: '實作門鎖到雲端三節點原型', v: `門鎖改送單一封包完全不用切片，${ES.tests_total} 項測試全部通過，成功攔截 ${ES.attack_packets_blocked} 個攻擊封包。` },
        { k: '完整威脅與風險評估', v: `移除門鎖原本的三項通訊弱點，把風險集中在可更新、可重點防守的閘道，嚴重度 ${C1(cv.gw_compromise.base)}。` }
      ] },
      { t: 'title', cls: 'hero', from: 1, x: 88, y: 180, w: 920, delay: 0.45, eyebrow: '問答與交流 · 歡迎提問與指教', text: '感謝聆聽', sub: '歡迎針對報告內容與實作細節提出討論' },
      { t: 'cite', x: 88, y: 920, w: 900, delay: 0.7, html: '物聯網應用資訊安全與風險管理　｜　課號 MI5124701　｜　授課教師：邱建樺教授' }
    ]
  });
})();
