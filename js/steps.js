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
    2: '第二段　拆開門鎖看硬體卡在哪裡',
    3: '第三段　加裝屋內邊界閘道與風險評估',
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
      tab: '專題總覽', cam: CAM.s01, dur: 1.4, scale: '2.0 公里',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.gates': 0, 'macro.tap': 0, 'macro.xray': 0, 'macro.roofCut': 0 }
    }],
    hud: [
      { t: 'title', cls: 'hero', x: 88, y: 155, w: 980, delay: 0.1, eyebrow: '物聯網應用資訊安全與風險管理　期末專題', text: '這顆 64 KB 的晶片，<br>撐得過量子時代嗎？', sub: 'iMessage、Chrome 都換上後量子加密了，64 KB 的智慧門鎖怎麼跟上？' },
      { t: 'text', x: 88, y: 495, w: 860, card: true, delay: 0.2, html: `<b>這份專題做了四件事</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:calc(4 * var(--u)) calc(18 * var(--u));margin-top:calc(6 * var(--u));font-size:calc(21 * var(--u))"><span>① 算 64 KB 記憶體裝不裝得下新加密</span><span>② 測資料切太碎會不會被假碎片卡住</span><span>③ 寫出門鎖、閘道與雲端程式跑實測</span><span>④ 評估改用閘道後的風險與防守做法</span></div><span style="display:block;height:calc(16 * var(--u))"></span><b>主要結論</b><br><span style="font-size:calc(21 * var(--u))">64 KB 智慧門鎖很難自己跑後量子加密，資料切太碎也很容易被假碎片卡住。<br>已經裝好的舊鎖先靠屋內邊界閘道保護，新買的直接選 128 KB 以上記憶體。</span>` },
      { t: 'cite', x: 88, y: 825, card: true, delay: 0.25, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>授課教師：邱建樺教授　｜　課號 MI5124701' }
    ]
  });

  /* ===== 2 量子電腦破什麼 ===== */
  S.push({
    id: 'step-02-quantum', act: 1, who: 'A', name: '量子電腦會破解哪一段加密', strongVeil: true,
    builds: [
      { tab: '平常怎麼安全連線', cam: CAM.s02, dur: 1.9, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 0 } },
      { tab: '量子電腦會破解哪一段', cam: CAM.s02, dur: 1.0, scale: '1.2 公里', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1 }, sound: 'alert' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 165, w: 920, delay: 0.65, eyebrow: '門鎖連線怎麼加密 · 延續第五週課程', text: '平常的智慧門鎖，<br>怎麼安全連上雲端？', sub: '剛連上線時會先用公開金鑰確認身分、約好這次連線用的金鑰，<br>後面傳開關門紀錄時，再拿這把金鑰把資料內容鎖起來。' },
      { t: 'title', from: 1, x: 88, y: 165, w: 920, delay: 0.15, eyebrow: '門鎖連線怎麼加密 · 延續第五週課程', text: '量子電腦出現後，<br>開頭的公開金鑰會被算破', sub: '大型量子電腦有演算法能直接解開傳統的公開金鑰，<br>只要開頭約好的金鑰被算出來，後面鎖住的資料就全部解得開。' },
      { t: 'legend', from: 1, x: 88, y: 575, card: true, delay: 0.25, items: [
        { big: '開頭確認身分與交換金鑰', v: '靠傳統公開金鑰（RSA、橢圓曲線），<br>以後會被大型量子電腦直接算破', tone: 'red' },
        { big: '後面鎖住資料的對稱加密', v: '雙方拿同一把金鑰鎖資料（AES-256），<br>安全強度雖減半到 128 位元，但還是大到算不完', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -26, align: 'l', text: '雲端伺服器', sub: '負責確認身分與管理門禁' }]
  });

  /* ===== 3 量子電腦還沒出來，為什麼現在就要擔心？ ===== */
  S.push({
    id: 'step-03-hndl', act: 1, who: 'A', name: '為什麼現在就要擔心', strongVeil: true,
    builds: [{
      tab: '先偷錄存檔再破解', cam: CAM.s03, dur: 2.0, scale: '180 公尺',
      set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1, 'macro.tap': 1 }, sound: 'thud'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 860, delay: 0.7, eyebrow: '為什麼不能等以後再處理', text: '量子電腦還沒出來，<br>為什麼現在就要擔心？', sub: '駭客現在就能先把加密封包錄下來存著，等量子電腦出來再解，<br>而且門鎖一裝上去就是用十年，等到那時候才想換根本來不及。' },
      { t: 'points', x: 88, y: 515, w: 610, delay: 0.85, items: [
        { k: '今天被錄走的紀錄，以後會被解開看光', v: '現在連線開頭還是靠舊版公開金鑰保護，<br>以後量子電腦一算破，今天錄下的進出時間就全看得到。', tone: 'amber' },
        { k: '舊門鎖一用十年，以後會被假指令開門', v: '遠端開門要靠數位簽章確認指令真的來自雲端，<br>以後舊簽章一旦能被偽造，駭客就能假裝雲端直接開門。', tone: 'red' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.tapPos(), dx: 52, dy: -46, align: 'l', tone: 'amber', text: '網路竊聽設備', sub: '先把加密封包錄下來，留到以後破解' }]
  });

  /* ===== 4 美國標準淘汰時程 ===== */
  S.push({
    id: 'step-04-deadline', act: 1, who: 'A', name: '國際標準淘汰期限',
    builds: [{
      tab: '兩個淘汰期限', cam: CAM.s04, dur: 1.9, scale: '45 公尺',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.tap': 0, 'macro.gates': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 860, delay: 0.7, eyebrow: `美國國家標準暨技術研究院（NIST）淘汰時程 · ${MO.nist_ir_8547.published.replace('-', ' 年 ')} 月定稿`, text: `${MO.nist_ir_8547.deprecated_after} 年後開始淘汰，<br>${MO.nist_ir_8547.disallowed_after} 年後全面禁用`, sub: '後量子新標準在 2024 年公布後，手機跟電腦推個軟體更新就能換，<br>但是裝在大門上跟牆壁裡的設備，一裝上去就是用十幾年。' },
      { t: 'points', x: 88, y: 515, w: 600, delay: 0.85, items: [
        { k: `${MO.nist_ir_8547.deprecated_after} 年後不建議再用舊版公開金鑰`, v: '一般設備還能短暫過渡，但美國重要聯邦系統已要求<br>2030 年底前換完金鑰交換、2031 年底前換完數位簽章。', tone: 'amber' },
        { k: `${MO.nist_ir_8547.disallowed_after} 年後正式全面禁用舊版公開金鑰`, v: '到時候各大雲端服務會陸續關掉舊連線，沒換的舊設備<br>不只是怕被破解，可能連雲端都連不上。', tone: 'red' }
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
      { t: 'title', x: 88, y: 150, w: 820, delay: 0.9, eyebrow: '算一算換新時間夠不夠', text: '今天裝上去的設備，<br>2035 年全都還在用', sub: '從 2026 年裝上去起算，門鎖、電表跟汽車都會用十年以上，<br>東西都還沒壞，就已經先撞上 2035 年的禁用期限。' },
      { t: 'text', from: 1, x: 88, y: 520, w: 830, card: true, delay: 0.15, html: `<b>Mosca 時間檢核：還要用幾年 ＋ 全部換掉要幾年 ＞ 量子電腦幾年內出現</b><br>拿智慧門鎖來算：<b>保守使用 ${lockD.x_years} 年 ＋ 分批換新抓 ${lockD.y_years} 年 ＝ ${lockD.x_plus_y} 年</b><br><b class="r">只要能破解密碼的量子電腦在 ${lockD.x_plus_y} 年內出現，門鎖還沒換完就會先出事</b>` },
      { t: 'cite', from: 1, x: 88, y: 745, w: 780, delay: 0.25, html: `2025 年全球風險研究院專家調查：<br>專家估計這類量子電腦 10 年內出現的機率有 <b>${MO.z_survey.within_10_years_pct.replace('～', '% 到 ')}</b>，15 年內更達 <b>${MO.z_survey.within_15_years_pct.replace('～', '% 到 ')}</b>` }
    ],
    tags: [
      { at: () => D.MACRO.meterPos(), dx: 55, dy: -125, align: 'l', text: '智慧電表', sub: `規劃使用 ${meter.x_years} 年，會用到 ${meter.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.lockPos(),  dx: -20, dy: 145, align: 'c', tone: 'green', text: '智慧門鎖', sub: `保守估計用 ${lockD.x_years} 年，會用到 ${lockD.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.carPos(),   dx: -6, dy: -130, align: 'l', text: '車用電子系統', sub: `平均車齡 12.8 年，會用到 ${car.retire_year_if_installed_2026} 年` }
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
      { t: 'title', x: 88, y: 165, w: 860, delay: 0.75, eyebrow: '直接更新舊門鎖行不行？先拆開看硬體', text: '門鎖只靠乾電池供電，<br>晶片記憶體只有 64 KB', sub: `為了壓低成本並讓電池撐一兩年，門鎖不走耗電的 Wi-Fi，<br>改走智慧家庭常見的 Thread 省電網路，一包最多只傳 ${FR.sizes.phy_max} 位元組。` },
      { t: 'points', from: 1, x: 88, y: 530, w: 760, delay: 0.25, items: [
        { k: '第一個限制：晶片記憶體總共只有 64 KB', v: '作業系統、無線網路程式、收發緩衝區跟密碼運算，全部都要擠在這裡。', tone: 'cyan' },
        { k: `第二個限制：無線封包一包最多 ${FR.sizes.phy_max} 位元組`, v: '資料超過上限就得切成小碎片分批收，靠晶片裡僅有的 4 格封包重組槽拼回來。', tone: 'amber' }
      ] }
    ],
    tags: [
      { from: 1, at: () => D.MICRO.mcuPos(), dx: 80, dy: 70, align: 'l', text: '門鎖主控晶片', sub: '全部記憶體只有 64 KB' },
      { from: 1, at: () => D.MICRO.antPos(), dx: 64, dy: -20, align: 'l', tone: 'amber', text: '省電無線天線', sub: `一包最多傳 ${FR.sizes.phy_max} 位元組` }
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
    id: 'step-07-size', act: 2, who: 'B', name: '後量子新加密大了快 40 倍',
    builds: [{
      tab: '實測金鑰與簽章大小', cam: CAM.s07, dur: 1.9, scale: '5 公分',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 900, delay: 0.65, eyebrow: '實際量測新舊密碼大小 · 美國 NIST 後量子新標準', text: '換成後量子新加密，<br>金鑰與簽章大了快 40 倍', sub: '照美國 NIST 新標準實測，公開金鑰跟數位簽章都比舊版大上近四十倍，<br>不只無線傳輸要切很多片，晶片算密碼跟放憑證的空間也很吃緊。' },
      { t: 'legend', x: 88, y: 525, card: true, delay: 0.85, items: [
        { big: `${BM.ratios.kem768_pk_vs_x25519} 倍`, v: `交換金鑰用的公開金鑰（ML-KEM-768）<br>從 ${kx.pk_bytes} 位元組變成 ${N0(kmm.pk_bytes)} 位元組`, tone: 'green' },
        { big: `${BM.ratios.dsa44_sig_vs_ed25519} 倍`, v: `確認身分的數位簽章（最小規格 ML-DSA-44）<br>從 ${ed.sig_bytes} 位元組變成 ${N0(md.sig_bytes)} 位元組`, tone: 'red' }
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
      { t: 'title', x: 88, y: 165, w: 880, delay: 0.65, eyebrow: '第一個限制 · 把 64 KB 記憶體畫成 64 格來算', text: '門鎖不做數位簽章，<br>記憶體勉強還塞得下', sub: `出廠先寫好共享金鑰、只換後量子交換，加密與暫存佔 ${kemCryptoBufKb} KB，<br>最多剩 ${pKem.max_os_net_kb.toFixed(1)} KB 給系統與網路，搭 18 KB 精簡系統共 ${pKem.total_kb} KB。` },
      { t: 'points', x: 88, y: 520, w: 740, delay: 0.8, items: [
        { k: '金鑰交換本身很省，真正吃空間的是無線網路', v: `新的金鑰交換運算只要 ${(pKem.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存，真正吃記憶體的是底層無線網路程式。`, tone: 'green' },
        { k: '實際上線還是會遇到兩個麻煩', v: '晶片大廠最小 Thread 裝置範例就要約 79 KB，<br>而且雲端還得幫賣出去的每把門鎖各管一把共享金鑰。', tone: 'amber' }
      ] },
      SRAM_LEGEND(0.85)
    ]
  });

  /* ===== 9 門鎖自己做數位簽章就爆掉 ===== */
  S.push({
    id: 'step-09-dsa', act: 2, who: 'B', name: '門鎖自己做數位簽章直接超出 64 KB',
    builds: [
      { tab: '雙方都做數位簽章 88.4 KB', cam: CAM.chip, dur: 1.3, scale: '9 毫米', sram: 'pqc_mutual_m4f', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'alert' },
      { tab: '只檢查雲端數位簽章 47.0 KB', cam: CAM.chip, dur: 1.1, scale: '9 毫米', sram: 'pqc_verify_only', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 165, w: 820, delay: 0.35, eyebrow: '第一個限制 · 門鎖與雲端雙向檢查數位簽章', text: '門鎖自己做數位簽章，<br>直接超出 64 KB', sub: `門鎖跟雲端互相檢查後量子數位簽章時，整套共需 ${pMut.total_kb} KB，<br>直接超出上限 ${(pMut.total_kb - 64).toFixed(1)} KB，就算拿掉 18 KB 系統還是裝不下。` },
      { t: 'title', from: 1, x: 88, y: 165, w: 820, delay: 0.15, eyebrow: '第一個限制 · 折衷只檢查雲端的數位簽章', text: '只檢查雲端數位簽章，<br>總用量縮回 47.0 KB', sub: '門鎖只檢查雲端的數位簽章、自己不簽，就能放進 64 KB 內，<br>但門鎖要向雲端證明自己是誰，還是得回頭靠預先共享金鑰。' },
      { t: 'points', to: 0, x: 88, y: 515, w: 735, delay: 0.5, items: [
        { k: '最吃空間的是門鎖自己算數位簽章', v: `光算一次簽章就要 ${(pMut.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存空間，旁邊還得留地方放憑證跟 4 格重組槽。`, tone: 'red' }
      ] },
      { t: 'points', from: 1, x: 88, y: 515, w: 735, delay: 0.2, items: [
        { k: `留給系統與網路最多只剩 ${pVer.max_os_net_kb.toFixed(1)} KB`, v: `只檢查簽章只要 ${(pVer.crypto_peak_bytes / 1024).toFixed(1)} KB 暫存，但剩餘空間仍遠小於大廠 79 KB 範例，<br>而且雲端一樣得幫每把門鎖各管一把共享金鑰。`, tone: 'green' }
      ] },
      SRAM_LEGEND(0.45)
    ],
    tags: [{ to: 0, at: () => D.MICRO.overPos(), w: () => D.MICRO.overOn(), dx: 40, dy: -52, align: 'l', tone: 'red', text: `超出 ${(pMut.total_kb - 64).toFixed(1)} KB`, sub: '直接超過 64 KB 容量上限' }]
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
      { t: 'title', x: 88, y: 165, w: 900, delay: 0.35, eyebrow: '第一個限制 · 用時間換空間的省記憶體寫法', text: '改用省記憶體寫法，<br>塞得進去但會變很慢', sub: `加密與暫存壓到 ${stkCryptoBufKb} KB，搭 18 KB 系統共 ${pStk.total_kb} KB，<br>系統最多剩 ${pStk.max_os_net_kb.toFixed(1)} KB，但簽章遇到重算最慢會超過 1 秒。` },
      { t: 'figs', x: 88, y: 525, delay: 0.5, items: [
        { big: `${(pStk.sign_avg_ms_48mhz / 1000).toFixed(2)} 秒`, k: `平均簽章時間（慢 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍）`, v: `48 MHz 晶片約 ${pStk.sign_avg_ms_48mhz} 毫秒，<br>比標準版 ${fastSignMs} 毫秒慢三倍多`, tone: 'amber' },
        { big: `${(pStk.sign_max_ms_48mhz / 1000).toFixed(2)} 秒`, k: '連續重算時的最慢時間', v: `單次最慢達 ${MS(pStk.sign_max_ms_48mhz)} 毫秒，<br>超過 1 秒就會引起網路重傳`, tone: 'red' }
      ] },
      SRAM_LEGEND(0.55)
    ]
  });

  /* ===== 11 第二個瓶頸：127 位元組切碎成 67 片 ===== */
  const lockTxFrags = FL.pqc_client_hello.total_frags + FL.pqc_client_auth.total_frags;
  S.push({
    id: 'step-11-frag', act: 2, who: 'B', name: '一筆雲端回應要切 67 片',
    builds: [{
      tab: '127 位元組上限', cam: CAM.run, dur: 2.1, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.clock': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 880, delay: 0.55, eyebrow: `第二個限制 · 無線封包一包最多 ${FR.sizes.phy_max} 位元組`, text: `就算記憶體塞得進去，<br>雲端回應也要切 ${FL.pqc_compact.total_frags} 片`, sub: `每片扣掉標頭與底層加密後，實際只剩 ${FR.sizes.frag_payload} 位元組能裝資料。<br>只要無線干擾讓 1% 碎片掉包，第一輪全部收齊的機率就只剩 ${q1.pqc_compact.first_round_all_pct.toFixed(1)}%。` },
      { t: 'figs', x: 88, y: 515, delay: 0.7, items: [
        { big: `${FL.pqc_compact.total_frags} 片`, k: `雲端 ${N0(FL.pqc_compact.bytes)} 位元組連線回應`, v: `含金鑰與簽章，先拆 ${FL.pqc_compact.ip_packets} 個上層封包再切成 ${FL.pqc_compact.total_frags} 片`, tone: 'amber' },
        { big: `${q1.pqc_compact.first_round_all_pct.toFixed(1)}%`, k: '第一輪全部收齊機率', v: '只要漏掉任何 1 片，沒拼完就得佔著格子等重傳', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 470, card: true, delay: 0.8, html: `<b>如果門鎖自己也要算數位簽章傳回去</b><br>門鎖往雲端方向，還得再切出 <b>${lockTxFrags} 片</b>送回雲端。` }
    ],
    tags: [
      { at: () => D.MICRO.slitPos(), dx: 44, dy: -64, align: 'l', tone: 'amber', text: `無線封包上限 ${FR.sizes.phy_max} 位元組`, sub: `扣掉標頭與加密，每片只裝 ${FR.sizes.frag_payload} 位元組` },
      { at: () => D.MICRO.packetPos(), dx: 24, dy: -34, align: 'l', text: `${N0(FL.pqc_compact.bytes)} 位元組雲端回應`, sub: '含金鑰與簽章（已省去憑證鏈）' },
      { at: () => D.MICRO.slotPos(), dx: 36, dy: -34, align: 'l', text: `只有 ${s60.slots} 格封包重組槽`, sub: '收齊碎片拼回原狀，才能檢查簽章真假' }
    ]
  });

  /* ===== 12 重組槽佔滿攻擊 ===== */
  const aCl = atk('drop_60s', 'random', 1.0, 0.1, 'classical'), aPq = atk('drop_60s', 'random', 1.0, 0.1, 'pqc_compact');
  S.push({
    id: 'step-12-slots', act: 2, who: 'B', name: '假碎片卡住封包重組槽',
    builds: [{
      tab: '假碎片卡住重組槽', cam: CAM.run, dur: 1.2, scale: '4 公分', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1, 'micro.attack': 1 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 860, delay: 0.5, eyebrow: '第二個限制 · 4 格封包重組槽被假碎片塞滿', text: '駭客只要丟假碎片，<br>就能卡住門鎖重組槽', sub: `拆院子舊燈泡就能讀出全屋無線密碼，讓門鎖收下假碎片。<br>每格等 ${s60.timeout} 秒才清，1% 掉片時每 ${Math.round(1 / aPq.attack_pps)} 秒隨機丟 1 片假開頭碎片就會塞住。` },
      { t: 'figs', x: 88, y: 515, delay: 0.65, items: [
        { big: `${Math.round(aCl.success_pct)}%`, k: `舊版加密（只切 ${FL.classical.total_frags} 片）`, v: '很快拼完把格子讓出來，四輪內連線成功率', tone: 'amber' },
        { big: `${Math.round(aPq.success_pct)}%`, k: `後量子加密（要切 ${FL.pqc_compact.total_frags} 片）`, v: '缺片資料跟假碎片一起佔住 4 格，四輪內成功率', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 490, card: true, delay: 0.75, html: '<b>就算改成滿格時先清掉最舊那格也沒用</b><br>單丟假開頭碎片雖然會被擠掉，<br>但底層只靠全屋共用的無線密碼檢查，<br>駭客改塞位置重疊的假碎片，整包一樣會作廢斷線。' }
    ],
    tags: [{ at: () => D.MICRO.slotPos(), dx: 36, dy: -34, align: 'l', tone: 'red', text: '4 格重組槽滿了就拒收新封包', sub: `每格最多等 ${s60.timeout} 秒，新來的正常碎片直接被丟掉` }]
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
      { t: 'title', x: 88, y: 165, w: 825, delay: 0.55, eyebrow: '我們的過渡期做法 · 加裝屋內邊界閘道', text: '門鎖只送一個小封包，<br>後量子加密交給閘道', sub: `裝門鎖時接線寫入專屬 AES-256 金鑰，平常只送 ${fB}小封包，<br>完全不用切片、帶流水編號防重送，門鎖連同系統只要 ${pEdge.total_kb} KB。` },
      { t: 'points', from: 1, x: 88, y: 525, w: 770, delay: 0.25, items: [
        { k: '屋內閘道先解開檢查，再換成後量子加密送去雲端', v: '每把門鎖各有獨立金鑰，拆一台不會影響別台，只是過渡期閘道會看到幾點開關門。', tone: 'green' },
        { k: '遠端開門金鑰只放在屋主手機跟門鎖裡，不交給閘道', v: '每次開門都要拿門鎖剛給的隨機號碼算一次性驗證碼，就算閘道被攻破也開不了門。', tone: 'cyan' }
      ] }
    ],
    tags: [
      { to: 0, at: () => D.MICRO.framePos(), w: () => D.MICRO.frameOn(), dx: -44, dy: 0, align: 'r', tone: 'green', text: `單一封包 ${fB}`, sub: `小於 ${FR.sizes.phy_max} 位元組，完全不用切片` },
      { from: 1, at: () => D.GW.topPos(), dx: 24, dy: -112, align: 'l', tone: 'green', text: '屋內邊界閘道', sub: '插在家裡插座，具備安全晶片與安全開機' }
    ]
  });

  /* ===== 14 本機原型 12 項測試 ===== */
  S.push({
    id: 'step-14-proto', act: 3, who: 'C', name: '三節點實作 12 項功能與攻防測試',
    builds: [{
      tab: '12 項測試全部過關', cam: CAM.s14, dur: 1.5, scale: '1.2 公尺', linear: true,
      set: { 'env.macro': 0.15, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 940, delay: 0.4, eyebrow: '程式實作測試 · 門鎖、屋內邊界閘道、雲端三方連線', text: `三方程式實際連線測試，<br>${ES.tests_total} 項測試全部過關`, sub: '在電腦上寫出門鎖、屋內閘道跟雲端三個程式實際連線，<br>包含手機遠端授權開門，以及換電池斷電後流水編號不會重頭撞號。' },
      { t: 'figs', x: 88, y: 515, delay: 0.55, items: [
        { big: `${ES.legit_delivered}`, k: '筆正常開關門與控制資料', v: '全部成功加密送到雲端', tone: 'green' },
        { big: `${ES.attack_packets_blocked}`, k: '個測試用的攻擊封包', v: '9 種攻擊情境全部攔下來', tone: 'cyan' }
      ] },
      { t: 'cite', x: 88, y: 715, w: 760, card: true, delay: 0.7, html: '<b>12 項測試包含</b>　正常連線與遠端開門、重送舊封包、偷改密文、拿別把鎖冒充、<br>一次灌入 200 個垃圾封包、假造開門指令、竄改簽章，以及換電池斷電編號保護。' }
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
      { t: 'title', x: 88, y: 155, w: 800, delay: 0.6, eyebrow: '風險怎麼變 · 零信任三道邊界與 STRIDE 威脅盤點', text: '門鎖的弱點拿掉了，<br>風險改集中到閘道', sub: '切成三道邊界重新盤點後，門鎖原本三個無線弱點都拿掉了，<br>風險改集中到插著電、能隨時更新，又有安全晶片的屋內閘道。' },
      { t: 'figs', x: 88, y: 505, delay: 0.75, items: [
        { big: '移除', k: '門鎖原本的三個弱點', v: `重組槽卡住、先偷錄再解、假冒簽章<br>原本 CVSS 嚴重度 ${C1(cv.reasm_dos.base)} 到 ${C1(cv.forgery.base)} 分（滿分 10 分）`, tone: 'green' },
        { big: C1(cv.gw_compromise.base), k: '閘道被入侵的新風險', v: '未計硬體防護的 CVSS 基本評分（因同時管多把鎖）<br>實際靠安全晶片、安全開機與手機獨立開門防守', tone: 'amber' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 1080, card: true, delay: 0.85, html: `<b>納入硬體防線與攻擊難度（DREAD，滿分 50 分）</b>　重組槽攻擊 <b>${RK.dread.reasm_dos.total} 分</b>降到閘道被入侵 <b>${RK.dread.gw_compromise.total} 分</b>，雖同屬高風險但集中更好守。<br>照零信任原則，不預設相信屋內任何無線封包，全部由屋內邊界閘道逐一檢查通過才放行。` }
    ],
    tags: [
      { at: () => D.GW.tb1Pos(), dx: 60, dy: 36,  align: 'l', text: '第一道邊界：屋內無線傳輸', sub: '單一封包對稱加密，完全不切片' },
      { at: () => D.GW.tb2Pos(), dx: 72, dy: -26, align: 'l', tone: 'amber', text: '第二道邊界：屋內邊界閘道', sub: 'CVSS 8.0 分，集中防守重點' },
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
      { t: 'title', x: 88, y: 160, w: 860, delay: 0.75, eyebrow: '第三道邊界 · 屋內邊界閘道連往雲端', text: '傳統加後量子雙重保護，<br>全部交給屋內閘道跑', sub: '閘道插著家用電、走一般寬頻網路，沒有小記憶體跟小封包的限制，<br>吃資源的傳統加後量子雙重金鑰交換跟雙向簽章，就全部放在這裡跑。' },
      { t: 'legend', x: 88, y: 520, card: true, delay: 0.9, items: [
        { big: `${N0(ES.upstream_handshake_crypto_bytes)} 位元組`, v: `對外連線交換的金鑰與雙向簽章總量，<br>Python 實測約 ${ES.upstream_handshake_ms.toFixed(1)} 毫秒就跑完`, tone: 'green' },
        { big: '新舊雙重保護', v: '新標準剛上路，多留一層傳統加密當保險，<br>駭客得同時攻破新舊兩套才拿得到資料', tone: 'blue' }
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
      { t: 'title', x: 88, y: 155, w: 920, delay: 0.5, eyebrow: '三種抗量子做法比較 · 1% 掉片率下的無線封包數與記憶體', text: '三種做法各有取捨，<br>舊門鎖交給閘道最合適', sub: '要選哪一種，主要看門鎖記憶體夠不夠大，是不是已經裝在門上的舊鎖。' },
      { t: 'figs', x: 88, y: 495, delay: 0.65, items: [
        { big: `${R0(fMut)} 個`, k: '門鎖自己做雙向簽章', v: `建一次連線含重傳的平均封包數<br>要吃 ${pStk.total_kb} 到 ${pMut.total_kb} KB，碎片多最怕假碎片`, tone: 'red' },
        { big: `${R0(fPsk)} 個`, k: '共享金鑰配後量子交換', v: `建一次連線含重傳的平均封包數<br>最少需 ${pKem.total_kb} KB，雲端得管每把鎖金鑰且要切片`, tone: 'amber' },
        { big: `${R0(2 * ex.edge_proxy_frame.expected_frames)} 個`, k: '交給屋內邊界閘道轉送', v: `免交握，傳一筆狀態加確認的平均封包數<br>只要 ${pEdge.total_kb} KB 不切片，過渡期閘道會看到紀錄`, tone: 'green' }
      ] },
      { t: 'cite', x: 88, y: 730, w: 790, card: true, delay: 0.8, html: '<b>新舊設備分開處理</b>　已經裝在門上的 64 KB 舊門鎖，先靠屋內邊界閘道保護，<br>以後新買的直接挑 128 KB 以上規格，把重組槽等待時間縮短後直連雲端。' }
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
      { t: 'title', x: 88, y: 150, w: 980, delay: 0.55, eyebrow: '趕在 2035 年全面禁用之前', text: '新舊門鎖分開處理，<br>在 2035 年禁用前分批換完', sub: '新買的門鎖直接拉高規格，已經裝好的舊鎖先加裝閘道、再分批換新。' },
      { t: 'strip', x: 88, y: 735, w: 1744, delay: 0.7, card: true, cells: [
        { k: '現在開始',      big: '提高新買門鎖的硬體門檻', v: '大廠 79 KB 範例加後量子約需 98 到 111 KB，新購直接選 128 KB 以上並支援安全開機。若走共享金鑰配後量子交換仍切 17 到 19 片，重組槽改設 4 格、最多等 1 秒，滿格先清最舊那格。' },
        { k: '2026 到 2027', big: '盤點設備並保護韌體更新', v: '盤點會用到 2035 年後的小記憶體設備。只要開機程式還能更新，就先把系統更新檢查換成很省空間的後量子雜湊簽章，只在更新韌體時檢查一次，避免被灌入假韌體。' },
        { k: '2027 到 2030', big: '舊門鎖先加裝屋內閘道',   v: '已經裝在門上的 64 KB 舊門鎖，全面加裝屋內邊界閘道接手後量子加密，撐過中間這段過渡期，並排定時程，趕在 2035 年全面禁用前分批換成新硬體。' }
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
      { t: 'title', to: 0, x: 88, y: 120, w: 920, delay: 0.45, eyebrow: '專題結論總整理', text: '64 KB 小晶片撐不住，<br>過渡期交給屋內閘道', sub: '已經裝好的舊門鎖先靠屋內邊界閘道保護，在 2035 年前分批換完，<br>以後新買的門鎖直接選 128 KB 以上記憶體。' },
      { t: 'points', to: 0, x: 88, y: 490, w: 1045, delay: 0.6, items: [
        { k: '64 KB 記憶體跑不動完整的後量子數位簽章', v: `標準版要 ${pMut.total_kb} KB 直接超標，省記憶體版雖塞得下，但平均簽章慢 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍、最慢 1.36 秒會引起重傳。` },
        { k: `一筆雲端回應要切 ${FL.pqc_compact.total_frags} 片，重組槽很容易被假碎片卡住`, v: `重組槽等 ${s60.timeout} 秒且滿格拒收時，1% 掉片加每 ${Math.round(1 / aPq.attack_pps)} 秒隨機丟 1 片假開頭碎片，成功率就從舊版 ${Math.round(aCl.success_pct)}% 掉到 ${Math.round(aPq.success_pct)}%。` },
        { k: '實作門鎖、屋內閘道與雲端三個程式連線測試', v: `門鎖只送 ${fB}單一封包不切片，${ES.tests_total} 項功能與攻防測試全部過關，攔下 ${ES.attack_packets_blocked} 個攻擊封包。` },
        { k: '拿掉門鎖三個無線弱點，把防守集中在屋內邊界閘道', v: `閘道 CVSS 基本分 ${C1(cv.gw_compromise.base)} 分（計入硬體防線後 DREAD 由 ${RK.dread.reasm_dos.total} 降到 ${RK.dread.gw_compromise.total} 分），靠安全晶片、安全開機與手機獨立開門防守。` }
      ] },
      { t: 'title', cls: 'hero', from: 1, x: 88, y: 180, w: 920, delay: 0.45, eyebrow: '這顆 64 KB 的晶片，撐得過量子時代嗎？', text: '感謝聆聽', sub: '64 KB 小晶片撐不住，過渡期交給屋內閘道' },
      { t: 'cite', from: 1, x: 88, y: 865, card: true, delay: 0.7, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>物聯網應用資訊安全與風險管理　｜　課號 MI5124701　｜　授課教師：邱建樺教授' }
    ]
  });
})();
