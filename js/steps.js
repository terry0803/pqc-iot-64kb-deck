/* 18 幕單向線性「宏觀 → 微觀 → X 光穿門 → 單次拉升」運鏡劇本
   全程沿 -Z 單軸推進（絕無 120° 甩頭、絕無迴力鏢甩飛、絕無 DIE↔ANT 溜溜球、絕無翻牆掀屋頂），
   所有數據 100% 讀取自 window.DECK_DATA（data.js）。 */
(function () {
  'use strict';
  const D = window.Deck, d = D.DATA, S = D.steps;
  const BM = d.benchmark, MO = BM.mosca_matrix, FR = d.frag_dos;
  const ES = d.edge_proxy.summary, RK = d.risks;

  D.ACTS = {
    1: '第一段　量子威脅與服役年限',
    2: '第二段　64 KB 晶片與 127 B 封包上限',
    3: '第三段　屋內邊界閘道與風險集中',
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
  const fB = `${ES.local_frame_bytes_min}～${ES.local_frame_bytes_max} B`;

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
    t: 'text', x: 88, y: 956, w: 1200, delay, cls: 'swatch',
    html: [
      SW(0x6E7F94, '系統與網路'), SW(0xD6B46C, '連線狀態'), SW(0x5BA8E8, '重組槽'),
      SW(0xE89535, '金鑰與交握'), SW(0x38D39F, 'ML-KEM'), SW(0xFF4F46, 'ML-DSA'),
    ].join('') + '<span class="sw-note">1 格 = 1 KB SRAM</span>'
  });

  /* ===== 1 封面 ===== */
  S.push({
    id: 'step-01-cover', act: 1, who: 'A', name: '封面',
    builds: [{
      tab: '海岸宏觀', cam: CAM.s01, dur: 1.4, scale: '2.0 km',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.gates': 0, 'macro.tap': 0, 'macro.xray': 0, 'macro.roofCut': 0 }
    }],
    hud: [
      { t: 'title', cls: 'hero', x: 88, y: 170, w: 960, delay: 0.1, eyebrow: '物聯網應用資訊安全與風險管理　期末專題', text: '這顆 64 KB 的晶片，<br>撐得過量子時代嗎？', sub: '資源受限物聯網的後量子瓶頸、切片攻擊與邊界閘道防禦' },
      { t: 'text', x: 88, y: 500, w: 820, card: true, delay: 0.2, html: `<b>專題內容</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:calc(4 * var(--u)) calc(18 * var(--u));margin-top:calc(6 * var(--u));font-size:calc(21 * var(--u))"><span>① 估算 64 KB 晶片記憶體用量</span><span>② 模擬封包切片與重組槽攻擊</span><span>③ 實作門鎖到雲端三節點原型</span><span>④ STRIDE、DREAD、CVSS 風險評估</span></div><span style="display:block;height:calc(16 * var(--u))"></span><b>主要結論</b><br><span style="font-size:calc(21 * var(--u))">64 KB 門鎖很難靠自己完成後量子交握，切片後也更容易被佔位攻擊拖垮。<br>已安裝的舊門鎖先由屋內閘道保護，新採購門鎖直接選用 128 KB 以上 RAM。</span>` },
      { t: 'cite', x: 88, y: 830, card: true, delay: 0.25, html: '<b>林廷叡　蔡語涵　陳緯哲</b><br>授課教師：邱建樺教授　｜　課號 MI5124701' }
    ]
  });

  /* ===== 2 量子電腦破什麼 ===== */
  S.push({
    id: 'step-02-quantum', act: 1, who: 'A', name: '量子威脅與公鑰密碼',
    builds: [
      { tab: '跨海連線', cam: CAM.s02, dur: 1.9, scale: '1.2 km', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 0 } },
      { tab: '量子破解目標', cam: CAM.s02, dur: 1.0, scale: '1.2 km', set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1 }, sound: 'alert' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 860, delay: 0.65, eyebrow: '接續 W5 公鑰密碼與憑證', text: '量子電腦<br>專破 RSA 與 ECC', sub: '現在的加密連線都靠它們交換金鑰、確認身分，<br>只要大型量子電腦出現，這套加密機制就會直接失效。' },
      { t: 'legend', from: 1, x: 88, y: 585, card: true, delay: 0.2, items: [
        { big: 'RSA、ECC', v: '金鑰交換與數位簽章，Shor 演算法可以直接破解', tone: 'red' },
        { big: 'AES-256', v: '對稱加密資料本體，Grover 折半後仍有 128 位元強度', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -26, align: 'l', text: '雲端資料中心', sub: '遠端驗證與門禁管理主機' }]
  });

  /* ===== 3 先存後解（幽靈側錄光幕） ===== */
  S.push({
    id: 'step-03-hndl', act: 1, who: 'A', name: '先存後解威脅',
    builds: [{
      tab: '側錄流量', cam: CAM.s03, dur: 2.0, scale: '180 m',
      set: { 'env.macro': 1, 'macro.net': 1, 'macro.quantum': 1, 'macro.tap': 1 }, sound: 'thud'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.7, eyebrow: 'Harvest Now, Decrypt Later', text: '今天先偷偷錄下來，<br>以後再用量子電腦解開', sub: '側錄現在就能做，根本不用等量子電腦出現。<br>只要資料需要保密好幾年，風險其實今天已經開始了。' },
      { t: 'points', x: 88, y: 515, w: 500, delay: 0.85, items: [
        { k: '出入紀錄跟金鑰會外洩', v: '現在被錄下的加密流量，<br>未來解開就能還原住戶進出作息跟連線金鑰。', tone: 'amber' },
        { k: '以後還能冒充雲端開門', v: '只要 ECC 簽章一被算破，<br>攻擊者就能假裝雲端直接發開門指令。', tone: 'red' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.tapPos(), dx: 52, dy: -46, align: 'l', tone: 'amber', text: '先存後解側錄站', sub: '把經過的加密流量全部複製存檔' }]
  });

  /* ===== 4 NIST IR 8547（2030 / 2035 玻璃時間門） ===== */
  S.push({
    id: 'step-04-deadline', act: 1, who: 'A', name: 'NIST 淘汰時程',
    builds: [{
      tab: '兩個期限', cam: CAM.s04, dur: 1.9, scale: '45 m',
      set: { 'env.macro': 1, 'macro.net': 0, 'macro.tap': 0, 'macro.gates': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 840, delay: 0.7, eyebrow: `NIST IR 8547 · ${MO.nist_ir_8547.published.replace('-', ' 年 ')} 月定稿`, text: `${MO.nist_ir_8547.deprecated_after} 年後棄用，<br>${MO.nist_ir_8547.disallowed_after} 年後全面禁用`, sub: 'NIST 已經把 RSA 與 ECC 的退場期限畫出來了，<br>但物聯網不像手機，沒辦法按個軟體更新就換完。' },
      { t: 'points', x: 88, y: 515, w: 540, delay: 0.85, items: [
        { k: `${MO.nist_ir_8547.deprecated_after} 年後棄用`, v: '舊演算法還能撐一陣子，不過美國重要聯邦系統<br>2030 年底前就要換掉金鑰交換，2031 年底前換掉簽章。', tone: 'amber' },
        { k: `${MO.nist_ir_8547.disallowed_after} 年後全面禁用`, v: '雲端跟手機推個更新就能換密碼，<br>裝在門上跟牆裡的硬體卻一用就是十幾年。', tone: 'red' }
      ] }
    ]
  });

  /* ===== 5 Mosca：穿過時間門抵達住宅 ===== */
  S.push({
    id: 'step-05-mosca', act: 1, who: 'A', name: '服役週期與 Mosca 檢核',
    builds: [
      { tab: '越過兩個期限', cam: CAM.s05, dur: 2.3, scale: '10 m', linear: true, set: { 'env.macro': 1, 'macro.gates': 1 } },
      { tab: 'Mosca 風險檢核', cam: CAM.s05, dur: 0.8, scale: '10 m', set: { 'env.macro': 1, 'macro.gates': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 150, w: 820, delay: 0.9, eyebrow: '長生命週期物聯網 · Mosca 風險檢核', text: '今天裝上去的裝置，<br>2035 年都還在用', sub: '門鎖、電表跟車用電子一裝就是十年起跳，<br>硬體還沒到汰換時間，就已經超過 2035 禁用期限。' },
      { t: 'text', from: 1, x: 88, y: 525, w: 720, card: true, delay: 0.15, html: `<b>Mosca 檢核：服役年數 X ＋ 遷移年數 Y &gt; 量子倒數 Z</b><br>拿門鎖來算：<b>${lockD.x_years} 年 ＋ ${lockD.y_years} 年 ＝ ${lockD.x_plus_y} 年</b><br><b class="r">只要量子電腦在 ${lockD.x_plus_y} 年內出現，風險今天已經開始</b>` },
      { t: 'cite', from: 1, x: 88, y: 720, w: 690, delay: 0.25, html: `Global Risk Institute 2025 專家調查：<br>10 年內出現能破解 RSA-2048 的量子電腦，機率估計 <b>${MO.z_survey.within_10_years_pct}</b>` }
    ],
    tags: [
      { at: () => D.MACRO.meterPos(), dx: 55, dy: -115, align: 'l', text: '智慧電表', sub: `壽命 ${meter.x_years} 年 → 用到 ${meter.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.lockPos(),  dx: -20, dy: 145, align: 'c', tone: 'green', text: '智慧門鎖', sub: `保守估 ${lockD.x_years} 年 → 用到 ${lockD.retire_year_if_installed_2026} 年` },
      { at: () => D.MACRO.carPos(),   dx: -6, dy: -150, align: 'l', text: '車用電子系統', sub: `平均車齡 12.8 年 → 用到 ${car.retire_year_if_installed_2026} 年` }
    ]
  });

  /* ===== 6 門鎖與霧黑沉金 PCB（第二段開始） ===== */
  S.push({
    id: 'step-06-lock', act: 2, who: 'B', name: '門鎖裡的 64 KB 晶片',
    builds: [
      { tab: '智慧門鎖', cam: CAM.s06a, dur: 2.1, scale: '50 cm', set: { 'env.macro': 0.25, 'env.microKey': 0.85, 'micro.open': 0 } },
      { tab: '拆殼見 PCB', cam: CAM.s06b, dur: 1.7, scale: '12 cm', set: { 'env.macro': 0.1, 'env.microKey': 1.0, 'micro.open': 1 }, sound: 'thud' }
    ],
    hud: [
      { t: 'title', x: 88, y: 170, w: 800, delay: 0.75, eyebrow: '門鎖的硬體限制', text: '門鎖裡面只有一顆<br>64 KB 的晶片', sub: `為了壓低成本、讓電池撐上一兩年，裡面常見的是 Cortex-M4<br>配 IEEE 802.15.4 的 Thread 無線電，一個封包最多只能裝 ${FR.sizes.phy_max} B。` },
      { t: 'points', from: 1, x: 88, y: 525, w: 760, delay: 0.25, items: [
        { k: '硬體限制一：64 KB SRAM', v: '作業系統、網路堆疊、重組槽跟密碼運算，全部都要擠在 64 KB 裡面。', tone: 'cyan' },
        { k: `硬體限制二：${FR.sizes.phy_max} B 單框上限`, v: '封包超過上限就得強制切片重組，也多出被阻斷連線的風險。', tone: 'amber' }
      ] }
    ],
    tags: [
      { from: 1, at: () => D.MICRO.mcuPos(), dx: 80, dy: 70, align: 'l', text: 'Cortex-M4 主控晶片', sub: '只有 64 KB SRAM' },
      { from: 1, at: () => D.MICRO.antPos(), dx: 64, dy: -20, align: 'l', tone: 'amber', text: '2.4 GHz 沉金天線', sub: `IEEE 802.15.4 上限 ${FR.sizes.phy_max} B` }
    ]
  });

  /* ===== 7 新的密碼大了快 40 倍 ===== */
  const STK = [['X25519', kx.pk_bytes], ['ML-KEM-768', kmm.pk_bytes], ['Ed25519', ed.sig_bytes], ['ML-DSA-44', md.sig_bytes]];
  S.push({
    id: 'step-07-size', act: 2, who: 'B', name: '密碼尺寸放大近 40 倍',
    builds: [{
      tab: '實測位元組', cam: CAM.s07, dur: 1.9, scale: '5 cm',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.65, eyebrow: '本機實測 · FIPS 203 與 204 開源程式庫', text: '換成後量子密碼，<br>體積放大將近 40 倍', sub: '實際量測 kyber-py 跟 dilithium-py 開源實作的輸出長度，<br>公鑰跟簽章一次放大近 40 倍，記憶體跟無線通道都更吃緊。' },
      { t: 'legend', x: 88, y: 525, card: true, delay: 0.85, items: [
        { big: `${BM.ratios.kem768_pk_vs_x25519} 倍`, v: '金鑰交換公鑰（X25519 → ML-KEM-768）', tone: 'green' },
        { big: `${BM.ratios.dsa44_sig_vs_ed25519} 倍`, v: '數位簽章（Ed25519 → ML-DSA-44）', tone: 'red' }
      ] }
    ],
    tags: STK.map(([name, bytes], i) => ({
      at: () => D.MICRO.keyTop(i), dx: 0, dy: i % 2 === 0 ? -24 : -34, align: 'c', valign: 'b',
      cls: 'mono', tone: i === 1 ? 'green' : (i === 3 ? 'red' : ''), text: name, sub: `${N0(bytes)} B`
    }))
  });

  /* ===== 8 第一道牆：只換金鑰裝得下 ===== */
  S.push({
    id: 'step-08-kem', act: 2, who: 'B', name: '只換金鑰裝得下',
    builds: [{
      tab: '64 KB 矽晶粒', cam: CAM.chip, dur: 1.9, scale: '9 mm', sram: 'pqc_kem_only',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.keys': 0, 'micro.dieOpen': 1, 'micro.sram': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.65, eyebrow: '硬體限制一 · 64 KB SRAM 容量估算', text: '只換金鑰交換，<br>晶片還放得下', sub: `用預先共享金鑰 PSK 配 ML-KEM-768，合計約 ${pKem.total_kb} KB。<br>扣完這些，留給系統跟網路堆疊的空間最多只剩 ${pKem.max_os_net_kb.toFixed(1)} KB。` },
      { t: 'points', x: 88, y: 520, w: 690, delay: 0.8, items: [
        { k: '演算法本身不重，卡在系統堆疊', v: `ML-KEM-768 本身運算只要 ${(pKem.crypto_peak_bytes / 1024).toFixed(1)} KB（pqm4），真正吃緊的是系統堆疊。`, tone: 'green' },
        { k: '實際上線的兩個門檻', v: 'Nordic 的 Thread 範例功能全開約 79 KB，而且雲端得幫每台門鎖管金鑰。', tone: 'amber' }
      ] },
      SRAM_LEGEND(0.85)
    ]
  });

  /* ===== 9 簽章塞不下（物理溢流護城河） ===== */
  S.push({
    id: 'step-09-dsa', act: 2, who: 'B', name: '端點簽章超出 64 KB',
    builds: [
      { tab: '雙向簽章 88.4 KB', cam: CAM.chip, dur: 1.3, scale: '9 mm', sram: 'pqc_mutual_m4f', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'alert' },
      { tab: '僅驗章 47.0 KB', cam: CAM.chip, dur: 1.1, scale: '9 mm', sram: 'pqc_verify_only', set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.35, eyebrow: 'ML-DSA-44 速度版 · 依 pqm4 數據推算', text: '門鎖也要簽章，<br>直接超出 64 KB', sub: `雙方都要簽章時總需求達 ${pMut.total_kb} KB，超出晶片 ${(pMut.total_kb - 64).toFixed(1)} KB，<br>就算把作業系統全清空也塞不進去。` },
      { t: 'points', to: 0, x: 88, y: 515, w: 690, delay: 0.5, items: [
        { k: '主要佔記憶體的是 ML-DSA 簽章', v: `光簽一次名的暫存堆疊就要 ${(pMut.crypto_peak_bytes / 1024).toFixed(1)} KB，旁邊還得留憑證緩衝跟 4 個重組槽。`, tone: 'red' }
      ] },
      { t: 'points', from: 1, x: 88, y: 515, w: 690, delay: 0.15, items: [
        { k: `退一步：門鎖只驗章不簽章（${C1(pVer.total_kb)} KB）`, v: '只驗證伺服器簽章就能縮回 64 KB 裡面，但門鎖身分得靠 PSK 證實。', tone: 'green' }
      ] },
      SRAM_LEGEND(0.45)
    ],
    tags: [{ to: 0, at: () => D.MICRO.overPos(), w: () => D.MICRO.overOn(), dx: 40, dy: -52, align: 'l', tone: 'red', text: `超出 ${(pMut.total_kb - 64).toFixed(1)} KB`, sub: '超出實體 SRAM 上限' }]
  });

  /* ===== 10 省記憶體版變慢（延遲時脈環） ===== */
  S.push({
    id: 'step-10-stack', act: 2, who: 'B', name: '省記憶體就變慢',
    builds: [{
      tab: '時間換空間', cam: CAM.chip, dur: 1.3, scale: '9 mm', sram: 'pqc_mutual_m4fstack',
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 1, 'micro.clock': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.35, eyebrow: 'ML-DSA-44 省記憶體版 · m4fstack', text: '硬塞進 64 KB，<br>代價就是變很慢', sub: `總用量壓回 ${pStk.total_kb} KB，系統跟網路堆疊最多只剩 ${pStk.max_os_net_kb.toFixed(1)} KB，<br>而且 48 MHz 下簽章平均要 ${pStk.sign_avg_ms_48mhz} ms，最慢還會衝到 ${MS(pStk.sign_max_ms_48mhz)} ms。` },
      { t: 'figs', x: 88, y: 525, delay: 0.5, items: [
        { big: `${pStk.sign_avg_ms_48mhz} ms`, k: '平均簽章時間', v: `比速度版慢了 ${BM.ratios.dsa44_m4fstack_slowdown_vs_m4f} 倍`, tone: 'amber' },
        { big: `${MS(pStk.sign_max_ms_48mhz)} ms`, k: '最慢單次延遲', v: '演算法重試取樣，一次交握破一秒', tone: 'red' }
      ] },
      SRAM_LEGEND(0.55)
    ]
  });

  /* ===== 11 第二道牆：127 B 物理狹縫切碎 67 片（微距橫移，零拉遠！） ===== */
  const lockTxFrags = FL.pqc_client_hello.total_frags + FL.pqc_client_auth.total_frags;
  S.push({
    id: 'step-11-frag', act: 2, who: 'B', name: '127 B 上限切出 67 片',
    builds: [{
      tab: '127 B 上限', cam: CAM.run, dur: 2.1, scale: '4 cm', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.clock': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.55, eyebrow: `硬體限制二 · IEEE 802.15.4 單框上限 ${FR.sizes.phy_max} B`, text: `光伺服器回應，<br>就要切成 ${FL.pqc_compact.total_frags} 片`, sub: `扣掉各種標頭跟鏈結層加密，每片只裝得下 ${FR.sizes.frag_payload} B 資料。<br>只要有 1% 片段遺失，第一輪一次收齊的機率就只剩 ${q1.pqc_compact.first_round_all_pct}%。` },
      { t: 'figs', x: 88, y: 515, delay: 0.7, items: [
        { big: `${FL.pqc_compact.total_frags} 片`, k: `${N0(FL.pqc_compact.bytes)} B 伺服器回應`, v: `先拆成 ${FL.pqc_compact.ip_packets} 個 IPv6 封包再切片`, tone: 'amber' },
        { big: `${q1.pqc_compact.first_round_all_pct}%`, k: '第一輪一次收齊', v: '只要漏掉 1 片，整包就得等重送', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 745, w: 540, card: true, delay: 0.8, html: `<b>如果做雙向驗證：</b>門鎖自己還得再切出 <b>${lockTxFrags} 片</b>送回雲端。` }
    ],
    tags: [
      { at: () => D.MICRO.slitPos(), dx: 44, dy: -64, align: 'l', tone: 'amber', text: '127 B 實體層上限', sub: '超過就強制切片，掉 1 片得重送' },
      { at: () => D.MICRO.packetPos(), dx: -46, dy: -34, align: 'r', text: `${N0(FL.pqc_compact.bytes)} B 伺服器回應`, sub: '太大過不去，只能切碎傳' },
      { at: () => D.MICRO.slotPos(), dx: -54, dy: -40, align: 'r', text: `${s60.slots} 個 6LoWPAN 重組槽`, sub: '全拼回完整封包才能驗簽章' }
    ]
  });

  /* ===== 12 重組槽佔位攻擊（順走線微移 9mm，零溜溜球！） ===== */
  const aCl = atk('drop_60s', 'random', 1.0, 0.1, 'classical'), aPq = atk('drop_60s', 'random', 1.0, 0.1, 'pqc_compact');
  S.push({
    id: 'step-12-slots', act: 2, who: 'B', name: '重組槽佔位攻擊',
    builds: [{
      tab: '偽造首片卡住重組槽', cam: CAM.run, dur: 1.2, scale: '4 cm', linear: true,
      set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 1, 'micro.slots': 1, 'micro.attack': 1 }, sound: 'alert'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 800, delay: 0.5, eyebrow: '6LoWPAN 重組槽佔位攻擊 · 離散事件模擬', text: '只送偽造首片，<br>就能卡住重組槽', sub: `鄰近攻擊者平均每 ${Math.round(1 / aPq.attack_pps)} 秒隨機送 1 個假首片，配上 1% 遺失率，<br>合法封包還沒拼完，就被迫跟假首片搶這 4 個槽位。` },
      { t: 'figs', x: 88, y: 505, delay: 0.65, items: [
        { big: `${Math.round(aCl.success_pct)}%`, k: `傳統 DTLS（${FL.classical.total_frags} 片）`, v: '四輪內交握成功率', tone: 'amber' },
        { big: `${Math.round(aPq.success_pct)}%`, k: `後量子（${FL.pqc_compact.total_frags} 片）`, v: '缺片合法封包跟假首片搶同批槽位', tone: 'red' }
      ] },
      { t: 'cite', x: 88, y: 735, w: 500, card: true, delay: 0.75, html: '<b>就算改用淘汰最舊槽位的規則也不夠</b><br>每個片段只用全網共用的鏈結層金鑰保護，<br>還是擋不住片段重複攻擊。' }
    ],
    tags: [{ at: () => D.MICRO.slotPos(), dx: -54, dy: -40, align: 'r', tone: 'red', text: '4 個重組槽滿了就丟包', sub: `逾時 ${s60.timeout} 秒，新來的合法封包直接被丟掉` }]
  });

  /* ===== 13 邊界閘道：單顆 44 B 翠綠脈衝 → X 光直線穿門（第三段開始） ===== */
  S.push({
    id: 'step-13-local', act: 3, who: 'C', name: '單框通訊與穿門直達閘道',
    builds: [
      { tab: '44 B 單片封包', cam: CAM.run, dur: 1.2, scale: '4 cm', linear: true,
        set: { 'env.macro': 0.05, 'env.microKey': 1.0, 'micro.open': 1, 'micro.dieOpen': 1, 'micro.sram': 0, 'micro.frag': 1, 'micro.flood': 0, 'micro.slots': 0, 'micro.attack': 0, 'micro.pulse': 1 } },
      { tab: 'X 光穿門進閘道', cam: CAM.s13b, dur: 2.3, scale: '1.4 m', linear: true,
        set: { 'env.macro': 0.15, 'env.microKey': 0, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }, sound: 'page' }
    ],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.55, eyebrow: '屋內邊界閘道代理架構', text: '門鎖只送一小片，<br>穿門交給屋內閘道', sub: `每台門鎖安裝時直接寫入獨立的 AES-256-GCM 預先共享金鑰，<br>每次只送 ${fB} 單一訊框，完全不用切片，也不留重組槽。` },
      { t: 'points', from: 1, x: 88, y: 520, w: 710, delay: 0.25, items: [
        { k: '現場直接寫入獨立金鑰，不走舊 ECC', v: '每台門鎖各有一把金鑰，單台被拆出來也不會連累家裡其他裝置。', tone: 'green' },
        { k: '開門指令靠手機端對端 HMAC 授權', v: '閘道只負責轉送，就算真的被攻破也假造不出開門指令。', tone: 'cyan' }
      ] }
    ],
    tags: [
      { to: 0, at: () => D.MICRO.framePos(), w: () => D.MICRO.frameOn(), dx: -44, dy: 0, align: 'r', tone: 'green', text: `單筆 ${fB}`, sub: '一框直出，完全免切片' },
      { from: 1, at: () => D.GW.topPos(), dx: -36, dy: -96, align: 'r', tone: 'green', text: '屋內邊界閘道', sub: '插市電，配 HSM 跟安全開機' }
    ]
  });

  /* ===== 14 本機原型 12 項測試 ===== */
  S.push({
    id: 'step-14-proto', act: 3, who: 'C', name: '本機原型 12 項測試',
    builds: [{
      tab: '12/12 測試通過', cam: CAM.s14, dur: 1.5, scale: '1.2 m', linear: true,
      set: { 'env.macro': 0.15, 'env.gwKey': 1.0, 'macro.xray': 1, 'micro.xray': 1, 'micro.pulse': 1, 'gw.tb': 0 }
    }],
    hud: [
      { t: 'title', x: 88, y: 165, w: 800, delay: 0.4, eyebrow: '三節點原型實作測試', text: `門鎖、閘道、雲端，<br>${ES.tests_total} 項測試全部過關`, sub: '透過 UDP 跟 TCP 在電腦上實際建出三個節點做攻防測試，<br>包含手機端對端開門授權，以及斷電重開機防 nonce 重複。' },
      { t: 'figs', x: 88, y: 495, delay: 0.55, items: [
        { big: `${ES.legit_delivered}`, k: '筆正常通訊', v: '100% 加密送到雲端', tone: 'green' },
        { big: `${ES.attack_packets_blocked}`, k: '個攻擊封包', v: '9 類攻擊全部攔下來', tone: 'cyan' }
      ] },
      { t: 'cite', x: 88, y: 695, w: 550, card: true, delay: 0.7, html: '<b>測過的項目：</b>重播、竄改、跨裝置冒用、200 封包洪泛、<br>無權限假造開門，跟快閃記憶體區間計數器（T1～T12）。' }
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
      { t: 'title', x: 88, y: 155, w: 780, delay: 0.6, eyebrow: 'W10 零信任與 W11 威脅建模 · STRIDE / DREAD / CVSS 3.0', text: '端點弱點拿掉了，<br>風險集中到閘道', sub: '門鎖通訊的弱點移除了，但原本分散的風險也集中到<br>可更新韌體、可做重點防護的屋內邊界閘道。' },
      { t: 'figs', x: 88, y: 505, delay: 0.75, items: [
        { big: '移除', k: '佔位／先存後解／偽造', v: `原門鎖通訊 CVSS ${C1(cv.reasm_dos.base)}～${C1(cv.forgery.base)}`, tone: 'green' },
        { big: C1(cv.gw_compromise.base), k: '閘道被入侵（新增）', v: '靠 HSM、安全開機跟手機授權控管', tone: 'amber' }
      ] },
      { t: 'cite', x: 88, y: 735, w: 730, card: true, delay: 0.85, html: `<b>DREAD 風險分數：</b>重組槽跟片段重複攻擊 <b>${RK.dread.reasm_dos.total} 分（高）</b> → 閘道被入侵 <b>${RK.dread.gw_compromise.total} 分（高）</b><br>照 NIST SP 800-207，閘道當作策略執行點（PEP），每個封包都先驗過才轉送。` }
    ],
    tags: [
      { at: () => D.GW.tb1Pos(), dx: 60, dy: 36,  align: 'l', text: 'TB1 近場無線', sub: '802.15.4 單框 AES-256-GCM' },
      { at: () => D.GW.tb2Pos(), dx: -56, dy: -30, align: 'r', tone: 'amber', text: 'TB2 閘道核心', sub: 'CVSS 8.0 重點防守節點' },
      { at: () => D.GW.tb3Pos(), dx: 56, dy: -40, align: 'l', text: 'TB3 外網後量子', sub: '混合交握加雙向簽章' }
    ]
  });

  /* ===== 16 單次平順拉升：雙螺旋混合後量子光橋 ===== */
  S.push({
    id: 'step-16-up', act: 3, who: 'C', name: '後量子交握卸載至閘道',
    builds: [{
      tab: '外網混合連線', cam: CAM.s16, dur: 2.3, scale: '85 m', linear: true,
      set: { 'env.macro': 1, 'env.gwKey': 0.4, 'macro.xray': 0, 'macro.roofCut': 0, 'micro.xray': 0, 'micro.open': 0, 'micro.pulse': 0, 'gw.tb': 0, 'gw.up': 1 }, sound: 'page'
    }],
    hud: [
      { t: 'title', x: 88, y: 160, w: 820, delay: 0.75, eyebrow: '閘道連到雲端 · 信任邊界 TB3', text: '後量子交握太重，<br>全部交給閘道處理', sub: '外網改用 X25519 加 ML-KEM-768 混合交換金鑰，<br>搭配 ML-DSA-44 雙向簽章，跟目前 TLS 1.3 的做法一致。' },
      { t: 'legend', x: 88, y: 520, card: true, delay: 0.9, items: [
        { big: `${N0(ES.upstream_handshake_crypto_bytes)} B`, v: `外網交握的金鑰跟簽章（原型實測 ${ES.upstream_handshake_ms.toFixed(1)} ms）`, tone: 'green' },
        { big: '混合加密', v: '得同時破解古典跟後量子才解得開', tone: 'blue' }
      ] }
    ],
    tags: [{ at: () => D.MACRO.cloudPos(), dx: 54, dy: -22, align: 'l', tone: 'green', text: '雲端伺服器', sub: '驗證閘道 ML-DSA-44 簽章' }]
  });

  /* ===== 17 持續同軸拉升：三種方案綜合比較 ===== */
  const ex = FR.loss_sweep.find(r => r.q_pct === 1.0);
  const fMut = ex.pqc_compact.dtls13_expected_frags + ex.pqc_client_hello.dtls13_expected_frags + ex.pqc_client_auth.dtls13_expected_frags;
  const fPsk = ex.psk_mlkem_server.dtls13_expected_frags + ex.psk_mlkem_client.dtls13_expected_frags;
  S.push({
    id: 'step-17-compare', act: 3, who: 'C', name: '抗量子方案綜合對照', strongVeil: true,
    builds: [{
      tab: '方案對照', cam: CAM.s17, dur: 1.9, scale: '220 m', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 155, w: 920, delay: 0.5, eyebrow: '單次連線上下行平均訊框數 · 片段遺失率 q = 1%', text: '三種做法各有代價，<br>舊門鎖用閘道過渡', sub: '裝置剩多少記憶體、硬體能不能換，決定要走哪一條路線。' },
      { t: 'figs', x: 88, y: 495, delay: 0.65, items: [
        { big: `${R0(fMut)}`, k: '門鎖雙向簽章', v: `要 ${pStk.total_kb}～${pMut.total_kb} KB<br>還是得大量切片重組`, tone: 'red' },
        { big: `${R0(fPsk)}`, k: 'PSK＋ML-KEM', v: `要 ${pKem.total_kb} KB，雲端管金鑰<br>交握還是要切片`, tone: 'amber' },
        { big: `${R0(2 * ex.edge_proxy_frame.expected_frames)}`, k: '邊界閘道代理', v: `只要 ${pEdge.total_kb} KB，免交握零切片<br>過渡期閘道看得到明文`, tone: 'green' }
      ] },
      { t: 'cite', x: 88, y: 730, w: 640, card: true, delay: 0.8, html: '<b>最實際的分工：</b>已經裝在門上的 64 KB 舊門鎖，先交給閘道保護。<br>新買的門鎖直接拉高規格，改用端對端後量子通訊。' }
    ]
  });

  /* ===== 18 三階段遷移路線 ===== */
  S.push({
    id: 'step-18-plan', act: 3, who: 'C', name: '三項遷移建議',
    builds: [{
      tab: '三項建議', cam: CAM.s18, dur: 2.0, scale: '380 m', linear: true,
      set: { 'env.macro': 1, 'gw.up': 1 }
    }],
    hud: [
      { t: 'title', x: 88, y: 150, w: 860, delay: 0.55, eyebrow: '趕在 2035 禁用期限之前', text: '從盤點到汰換，<br>三件事同步進行', sub: '依裝置新舊分開處理，把十年服役期排進 2035 年前汰換。' },
      { t: 'strip', x: 88, y: 735, w: 1744, delay: 0.7, card: true, cells: [
        { k: '2026～2027', big: '盤點與韌體升級', v: '清出會用到 2035 年後的受限裝置，開機程式能更新的，先將韌體簽章換成 LMS' },
        { k: '現在開始',   big: '提高新機規格', v: '新買的門鎖要求 128 KB 以上 RAM 跟可更新開機驗章，原生用後量子交握或 OSCORE，並把重組槽逾時縮短' },
        { k: '2027～2030', big: '舊機閘道過渡', v: '已經裝在門上的 64 KB 舊門鎖導入邊界閘道保護，排定在 2035&nbsp;年前分批換掉硬體' }
      ] }
    ]
  });

  /* ===== 19 結論與 Q&A：第 1 段收「我們做了什麼、各自的結果」，第 2 段才謝幕 ===== */
  S.push({
    id: 'step-19-qa', act: 3, who: 'C', name: '結論與 Q&A',
    builds: [
      { tab: '結論', cam: CAM.s19, dur: 1.8, scale: '500 m', linear: true, set: { 'env.macro': 1, 'gw.up': 1 } },
      { tab: 'Q&A 交流', cam: CAM.s19, dur: 0.8, scale: '500 m', set: { 'env.macro': 1, 'gw.up': 1 } }
    ],
    hud: [
      { t: 'title', to: 0, x: 88, y: 120, w: 900, delay: 0.45, eyebrow: '專題結論', text: '單靠 64 KB 晶片不夠，<br>過渡期交給屋內閘道', sub: '舊門鎖先交給屋內閘道保護、2035 年前換掉，<br>新買的門鎖直接選 128 KB 以上 RAM。' },
      { t: 'points', to: 0, x: 88, y: 490, w: 840, delay: 0.6, items: [
        { k: '估算 64 KB 晶片記憶體用量', v: `只換金鑰交換還放得下，但門鎖也要簽章時，速度版達 ${pMut.total_kb} KB，超出晶片容量。` },
        { k: '模擬封包切片與重組槽攻擊', v: `後量子回應要切 ${FL.pqc_compact.total_frags} 片，逾時 ${s60.timeout} 秒滿載丟包時遇隨機假首片，成功率只剩 ${Math.round(aPq.success_pct)}%（傳統 ${Math.round(aCl.success_pct)}%）。` },
        { k: '實作三節點邊界閘道原型', v: `門鎖一次只送單一訊框、不用切片，${ES.tests_total} 項測試全過，攔截 ${ES.attack_packets_blocked} 個攻擊封包。` },
        { k: 'STRIDE、DREAD、CVSS 風險評估', v: `移除門鎖通訊的三項高風險弱點，風險改集中在可管控的閘道（CVSS ${C1(cv.gw_compromise.base)}）。` }
      ] },
      { t: 'title', cls: 'hero', from: 1, x: 88, y: 180, w: 920, delay: 0.45, eyebrow: 'Q & A · 歡迎提問與指教', text: '感謝聆聽', sub: '歡迎針對報告與實作細節提出討論' },
      { t: 'cite', x: 88, y: 920, w: 900, delay: 0.7, html: '物聯網應用資訊安全與風險管理（MI5124701）　｜　授課教師：邱建樺教授' }
    ]
  });
})();
