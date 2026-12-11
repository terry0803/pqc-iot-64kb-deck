/* 戶外大場景（12/03 第三輪重做畫面，鏡位和動態的邏輯沿用 Gemini 版）：
   海面、對岸市區和雲端主塔、遠處的地面和鄰居、車子、門牌，
   加上會跟著幕次出現的東西：跨海的加密連線、先存後解的側錄、2030／2035 兩道門。
   別墅本身在 villa.js（Blender 烘焙）。 */
(function () {
  'use strict';
  const D = window.Deck, T = window.THREE;
  const M = D.MACRO = {};
  const SKY = D.world.SKY_GLSL;
  const hdr = (r, g, b, k) => new T.Color().setRGB(r * k, g * k, b * k, T.LinearSRGBColorSpace);

  D.param('macro.net', 0, 0.55);
  D.param('macro.quantum', 0, 0.45);
  D.param('macro.tap', 0, 0.5);
  D.param('macro.gates', 0, 0.5);
  D.param('macro.xray', 0, 0.55);     // 穿門：門淡掉
  D.param('macro.roofCut', 0, 0.55);  // 鏡頭在屋裡：屋頂不畫

  const SEA_Y = -4.5;
  const CLOUD_POS = new T.Vector3(0, 62, -1200);
  M.cloudPos = () => [CLOUD_POS.x, CLOUD_POS.y, CLOUD_POS.z];
  const TAP = new T.Vector3(-6.75, 0.0, 14.7);      // 側錄設備：大門左邊的矮牆前面，路邊
  M.tapPos = () => [TAP.x + 0.4, 1.7, TAP.z + 0.6];
  M.carPos = () => [4.5, 1.1, 3.0];
  M.meterPos = () => [2.45, 1.65, 0.22];
  M.lockPos = () => [0.62, 1.28, 0.05];

  const NOISE = D.world.NOISE_GLSL + `
    vec2 grad(vec2 p){ float e = 0.35; float c = vn(p); return vec2(vn(p + vec2(e, 0.0)) - c, vn(p + vec2(0.0, e)) - c) / e; }
    /* 一道往 dir 方向走的波：回傳水面高度的斜率 */
    vec2 swell(vec2 p, vec2 dir, float freq, float speed, float amp, float t){ return dir * (cos(dot(p, dir) * freq + t * speed) * amp * freq); }`;

  /* ---------- 海：反射整片天空，近處看得到水波，對岸的燈在水面上拉成一條一條 ---------- */
  const OCEAN_FS = `
    uniform float uTime; varying vec3 vW;
    ${SKY} ${NOISE}
    void main() {
      vec3 toCam = cameraPosition - vW;
      float dist = length(toCam);
      vec3 Vd = toCam / dist;
      vec2 p = vW.xz;
      float near = 1.0 / (1.0 + dist * 0.006);
      vec2 g = swell(p, vec2(0.80, 0.60), 0.060, 0.42, 1.30, uTime);
      g += swell(p, vec2(-0.52, 0.854), 0.110, 0.55, 0.70, uTime);
      g += swell(p, vec2(0.23, -0.973), 0.230, 0.80, 0.32, uTime);
      g += swell(p, vec2(-0.93, -0.367), 0.470, 1.10, 0.15, uTime) * (0.4 + 0.6 * near);
      g += swell(p, vec2(0.58, -0.815), 0.910, 1.50, 0.07, uTime) * near;
      g += grad(p * 0.9 + vec2(-uTime * 0.11, uTime * 0.13)) * 0.10 * near;
      float rough = mix(0.45, 1.0, near);
      vec3 N = normalize(vec3(-g.x * rough, 1.0, -g.y * rough));
      vec3 R = reflect(-Vd, N);
      R.y = abs(R.y) + 0.002;
      R = normalize(R);
      float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, Vd), 0.0), 5.0);
      vec3 refl = skyColor(R);
      /* 夕陽餘暉在水面上的亮帶 */
      refl += SKY_G1 * pow(max(dot(R, SKY_SUN), 0.0), 90.0) * 1.4;
      /* 對岸的燈：反射方向落在市區那一段時，照水平方向切成一條一條的光柱 */
      float el = R.y / max(length(R.xz), 1e-4);
      float az = R.x / max(-R.z, 1e-3);
      float band = smoothstep(0.004, 0.02, el) * (1.0 - smoothstep(0.035, 0.11, el)) * step(R.z, 0.0);
      float cityMask = 1.0 - smoothstep(0.42, 0.60, abs(az));
      float colm = pow(vn(vec2(az * 260.0, 3.0)), 3.0) * 2.4 + 0.25;
      vec3 cityCol = vec3(1.0, 0.80, 0.58);
      refl += cityCol * band * cityMask * colm * 0.22;
      vec3 deep = vec3(0.006, 0.014, 0.034);
      vec3 col = mix(deep, refl, clamp(max(F, 0.30), 0.0, 1.0));
      /* 遠處融進地平線的霧氣 */
      float haze = 1.0 - exp(-pow(dist * 0.00042, 2.0));
      col = mix(col, skyColor(normalize(vec3(-Vd.x, 0.012, -Vd.z))), clamp(haze, 0.0, 0.9));
      gl_FragColor = vec4(col, 1.0);
    }`;

  /* ---------- 對岸大樓：暗色的玻璃帷幕，窗戶零星亮著 ---------- */
  const CITY_VS = `
    attribute vec3 aSize; attribute float aSeed;
    varying vec3 vLocal, vN, vW; varying float vSeed; varying vec3 vSize;
    void main() {
      vLocal = position * aSize; vN = normal; vSeed = aSeed; vSize = aSize;
      vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const CITY_FS = `
    uniform float uTime; varying vec3 vLocal, vN, vW; varying float vSeed; varying vec3 vSize;
    ${SKY} ${NOISE}
    void main() {
      vec3 toCam = cameraPosition - vW;
      float dist = length(toCam);
      vec3 Vd = toCam / dist;
      vec3 N = normalize(vN);
      vec2 uv = abs(N.x) > 0.5 ? vLocal.zy : vLocal.xy;
      uv += 500.0;
      vec2 cs = vec2(5.6, 4.6);
      vec2 cell = floor(uv / cs), f = fract(uv / cs);
      float r = h21(cell + vSeed * 17.0);
      float floorOn = step(0.45, h21(vec2(cell.y, vSeed * 7.0)));           /* 有些樓層整層亮 */
      float lit = step(0.90 - 0.26 * floorOn, r);
      float win = step(0.24, f.x) * step(f.x, 0.76) * step(0.34, f.y) * step(f.y, 0.72);
      vec3 wcol = mix(vec3(1.0, 0.80, 0.58), vec3(0.82, 0.90, 1.0), step(0.86, h21(cell * 1.7 + vSeed)));
      vec3 col = vec3(0.004, 0.006, 0.013);
      /* 帷幕反射一點天空：朝向晚霞的那一面帶粉橘 */
      col += skyColor(normalize(reflect(-Vd, N) * vec3(1.0, 0.35, 1.0) + vec3(0.0, 0.25, 0.0))) * 0.05;
      float side = step(abs(N.y), 0.5);
      col += wcol * lit * win * side * (0.5 + 1.4 * h21(cell + 3.3));
      /* 樓頂的紅色警示燈 */
      float top = step(0.5, N.y);
      col += vec3(1.0, 0.08, 0.05) * top * step(0.93, vSeed) * step(length(vLocal.xz), 1.6) * (0.5 + 0.5 * sin(uTime * 2.0 + vSeed * 40.0)) * 6.0;
      float haze = 1.0 - exp(-pow(dist * 0.00052, 2.0));
      col = mix(col, skyColor(normalize(vec3(-Vd.x, 0.02, -Vd.z))) * 0.30 + vec3(0.010, 0.013, 0.030), clamp(haze, 0.0, 0.85) * 0.55);
      gl_FragColor = vec4(col, 1.0);
    }`;

  /* 鋪在車道上的年份（像路面標字）：「2030 年後棄用」一整行、同樣大小、置中，只有最後兩個字上色 */
  function makeYearTex(year, word, accent) {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 384;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 2048, 384);
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    const parts = [
      [year, '600 310px "Bahnschrift", "DIN Alternate", "Segoe UI", sans-serif', '#FFFFFF', 46],
      ['年後', '500 262px "Microsoft JhengHei", sans-serif', 'rgba(255,255,255,0.90)', 34],
      [word, '700 272px "Microsoft JhengHei", sans-serif', accent, 0],
    ];
    let total = 0;
    for (const p of parts) { g.font = p[1]; p.push(g.measureText(p[0]).width); total += p[4] + p[3]; }
    let x = (2048 - total) / 2;
    for (const p of parts) { g.font = p[1]; g.fillStyle = p[2]; g.fillText(p[0], x, 200); x += p[4] + p[3]; }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 16;
    return tex;
  }

  function makeNumberTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = '#FFFFFF';
    g.font = '300 190px "Segoe UI", "Helvetica Neue", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('64', 128, 138);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 8;
    return t;
  }

  /* 車：一圈一圈的截面沿著車長排起來（車身、車頂各一組），比方塊擠出來的像車；車漆會反射天空和屋簷的燈 */
  function buildCar() {
    const car = new T.Group();
    const L = 2.35, W2 = 0.93;
    const sm = (a, b, x) => { const t = D.sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const sup = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
    function loft(N, M, f) {
      const pos = [], idx = [];
      for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) { const q = f(i / N, j / M); pos.push(q[0], q[1], q[2]); }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const p0 = i * M + j, p1 = i * M + (j + 1) % M, p2 = p0 + M, p3 = p1 + M;
        idx.push(p0, p2, p1, p1, p2, p3);
      }
      for (const i of [0, N]) {
        const c = pos.length / 3;
        let cx = 0, cy = 0, cz = 0;
        for (let j = 0; j < M; j++) { cx += pos[(i * M + j) * 3]; cy += pos[(i * M + j) * 3 + 1]; cz += pos[(i * M + j) * 3 + 2]; }
        pos.push(cx / M, cy / M, cz / M);
        for (let j = 0; j < M; j++) { const p0 = i * M + j, p1 = i * M + (j + 1) % M; if (i === 0) idx.push(c, p0, p1); else idx.push(c, p1, p0); }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    const bodyGeo = loft(84, 40, (u, v) => {
      const x = -L + 2 * L * u, e = Math.abs(2 * u - 1);
      const w = W2 * Math.pow(1 - Math.pow(e, 5.0), 1 / 5.0) * (1 - 0.10 * sm(0.62, 1.0, u));      // 從上面看：兩端收圓，車頭窄一點
      let yb = 0.20 + 0.13 * Math.pow(e, 7);
      for (const xw of [1.42, -1.42]) {                                                            // 輪拱
        const dx = x - xw;
        if (Math.abs(dx) < 0.43) yb = Math.max(yb, 0.345 + Math.sqrt(0.43 * 0.43 - dx * dx) * 0.98);
      }
      let yt = 1.0 - 0.30 * Math.pow(sm(0.60, 1.0, u), 1.25) - 0.07 * Math.pow(sm(0.16, 0.0, u), 1.5);   // 引擎蓋往車頭斜下去
      yt = Math.max(yt, yb + 0.12);
      const ang = v * Math.PI * 2, cz = sup(Math.cos(ang), 0.42), cy = sup(Math.sin(ang), 0.42);
      const yc = (yb + yt) / 2, hh = (yt - yb) / 2;
      return [x, yc + cy * hh, cz * w * (1 - 0.09 * (cy * 0.5 + 0.5))];
    });
    const cabGeo = loft(48, 28, (u, v) => {
      const x = -1.90 + 3.08 * u;
      const bump = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.80)), 0.55);
      const yr = 0.96 + 0.46 * bump;                                                               // 車頂線：後面長、前擋比較陡
      const wb = 0.80 * (0.72 + 0.28 * Math.pow(Math.sin(Math.PI * u), 0.4)), wt = wb * 0.78;
      const ang = v * Math.PI * 2, c = Math.cos(ang), sn = Math.sin(ang);
      const yy = sn > 0 ? 0.94 + (yr - 0.94) * sup(sn, 0.5) : 0.94 + 0.08 * sn;
      const t = D.sat((yy - 0.94) / Math.max(0.01, yr - 0.94));
      return [x, yy, sup(c, 0.5) * (wb + (wt - wb) * t)];
    });
    const paint = new T.MeshPhysicalMaterial({ color: 0x1B222D, metalness: 0.78, roughness: 0.28, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.35, side: T.DoubleSide });
    const glass = new T.MeshPhysicalMaterial({ color: 0x04070B, metalness: 0.9, roughness: 0.04, clearcoat: 1.0, envMapIntensity: 1.8, side: T.DoubleSide });
    car.add(new T.Mesh(bodyGeo, paint));
    car.add(new T.Mesh(cabGeo, glass));
    const tyre = new T.MeshStandardMaterial({ color: 0x08080A, roughness: 0.9 });
    const rim = new T.MeshStandardMaterial({ color: 0x9299A2, metalness: 0.95, roughness: 0.28 });
    const wg = new T.CylinderGeometry(0.345, 0.345, 0.24, 36); wg.rotateX(Math.PI / 2);
    const rg = new T.CylinderGeometry(0.225, 0.225, 0.25, 28); rg.rotateX(Math.PI / 2);
    const hub = new T.CylinderGeometry(0.06, 0.06, 0.262, 14); hub.rotateX(Math.PI / 2);
    for (const [x, z] of [[1.42, 0.79], [1.42, -0.79], [-1.42, 0.79], [-1.42, -0.79]]) {
      const w = new T.Mesh(wg, tyre); w.position.set(x, 0.345, z); car.add(w);
      const r = new T.Mesh(rg, rim); r.position.set(x, 0.345, z); car.add(r);
      const h = new T.Mesh(hub, tyre); h.position.set(x, 0.345, z); car.add(h);
    }
    /* 前面一條白色日行燈、後面一條紅色尾燈 */
    const head = new T.Mesh(new T.BoxGeometry(0.03, 0.028, 1.30), new T.MeshBasicMaterial({ color: hdr(0.85, 0.92, 1.0, 6), fog: false }));
    head.position.set(2.305, 0.66, 0); car.add(head);
    const tail = new T.Mesh(new T.BoxGeometry(0.03, 0.026, 1.42), new T.MeshBasicMaterial({ color: hdr(1.0, 0.10, 0.06, 4), fog: false }));
    tail.position.set(-2.322, 0.80, 0); car.add(tail);
    /* 車的長邊原本沿 x，轉成沿 z、車頭朝外（+z，面對來的方向） */
    const meta = (D.VILLA && D.VILLA.meta && D.VILLA.meta.car) || { x: 4.5, z: 3.0, rot: -0.22 };
    car.rotation.y = -Math.PI / 2 + meta.rot;
    car.position.set(meta.x, 0.0, meta.z);
    return car;
  }

  let oceanMat, cityMat, netGrp, netMats = [], netPulses = [], tapGrp, tapRibbons = [], gatesGrp, gateMeshes = [];

  D.props.push({
    init(scene) {
      const root = new T.Group();
      scene.add(root);

      /* 1. 海面 */
      oceanMat = new T.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: OCEAN_FS,
      });
      const ocean = new T.Mesh(new T.PlaneGeometry(7000, 3600), oceanMat);
      ocean.rotation.x = -Math.PI / 2;
      ocean.position.set(0, SEA_Y, -1800 + 60);
      root.add(ocean);

      /* 2. 對岸市區 */
      const rng = D.rng(2026);
      const N = 170;
      const geo = new T.BoxGeometry(1, 1, 1);
      const aSize = new Float32Array(N * 3), aSeed = new Float32Array(N);
      cityMat = new T.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: CITY_VS, fragmentShader: CITY_FS });
      const city = new T.InstancedMesh(geo, cityMat, N);
      const dummy = new T.Object3D();
      for (let i = 0; i < N; i++) {
        let x = (rng() - 0.5) * 1500, w = 16 + rng() * 26, d = 16 + rng() * 26;
        let h = Math.max(14, (128 - Math.abs(x) * 0.115) * (0.30 + rng() * 0.95));
        let z = -1195 - rng() * 150;
        if (i === 0) { x = 0; z = -1200; w = 24; d = 24; h = 152; }           // 雲端資料中心主塔
        if (i > 0 && Math.abs(x) < 34) x += x < 0 ? -40 : 40;                   // 主塔旁邊留一點空
        dummy.position.set(x, SEA_Y + h / 2, z);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        city.setMatrixAt(i, dummy.matrix);
        aSize[i * 3] = w; aSize[i * 3 + 1] = h; aSize[i * 3 + 2] = d;
        aSeed[i] = i === 0 ? 0.5 : rng();
      }
      geo.setAttribute('aSize', new T.InstancedBufferAttribute(aSize, 3));
      geo.setAttribute('aSeed', new T.InstancedBufferAttribute(aSeed, 1));
      city.instanceMatrix.needsUpdate = true;
      city.frustumCulled = false;
      root.add(city);
      /* 主塔頂的光冠：雲端的記號 */
      const crown = new T.Mesh(new T.CylinderGeometry(1.6, 5.0, 36, 16), new T.MeshBasicMaterial({ color: hdr(0.72, 0.95, 0.95, 2.2), fog: false }));
      crown.position.set(0, SEA_Y + 152 + 18, -1200);
      root.add(crown);
      const halo = new T.Mesh(new T.TorusGeometry(15, 0.9, 10, 48), new T.MeshBasicMaterial({ color: hdr(0.62, 0.80, 1.0, 1.4), fog: false }));
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, SEA_Y + 150, -1200);
      root.add(halo);
      for (const sx of [-12.2, 12.2]) {
        const strip = new T.Mesh(new T.BoxGeometry(0.8, 150, 0.8), new T.MeshBasicMaterial({ color: hdr(0.70, 0.88, 1.0, 0.9), fog: false }));
        strip.position.set(sx, SEA_Y + 76, -1187.8);
        root.add(strip);
      }

      /* 3. 烘焙範圍以外的地面：顏色和烘焙的草地接起來，遠處融進霧裡 */
      const amb = (D.VILLA && D.VILLA.meta && D.VILLA.meta.groundAmbient) || [0.0035, 0.006, 0.008];
      const farMat = new T.ShaderMaterial({
        uniforms: { uCol: { value: new T.Vector3(amb[0], amb[1], amb[2]) } },
        vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform vec3 uCol; varying vec3 vW; ${SKY}
          void main(){ vec3 toCam = cameraPosition - vW; float dist = length(toCam); vec3 Vd = toCam / dist;
            float haze = 1.0 - exp(-pow(dist * 0.0011, 2.0));
            gl_FragColor = vec4(mix(uCol, skyColor(normalize(vec3(-Vd.x, 0.02, -Vd.z))) * 0.35, clamp(haze, 0.0, 0.8)), 1.0); }`,
      });
      const far = new T.Mesh(new T.PlaneGeometry(4000, 2400), farMat);
      far.rotation.x = -Math.PI / 2;
      far.position.set(0, -0.06, 1200 - 14.5);
      root.add(far);
      const cliff = new T.Mesh(new T.PlaneGeometry(4000, 6), farMat);
      cliff.position.set(0, -3.0, -14.5);
      cliff.rotation.y = Math.PI;
      root.add(cliff);

      /* 4. 鄰居改在 villa.js：直接用同一棟烘焙好的別墅複製 */

      /* 5. 車和門牌 */
      root.add(buildCar());
      const num = new T.Mesh(new T.PlaneGeometry(0.24, 0.24), new T.MeshBasicMaterial({ map: makeNumberTex(), color: hdr(1.0, 0.82, 0.58, 3.2), transparent: true, depthWrite: false, fog: false }));
      num.position.set(1.16, 1.87, 0.154);
      root.add(num);

      /* 6. 跨海的加密連線（第 2、3 幕）：每一戶一條，連到對岸的雲端主塔 */
      netGrp = new T.Group();
      root.add(netGrp);
      const origins = [
        new T.Vector3(0.6, 4.4, -2.0),
        new T.Vector3(-44, 4.2, -7),
        new T.Vector3(47, 4.2, -9),
        new T.Vector3(-93, 4.2, -10),
        new T.Vector3(97, 4.2, -12),
      ];
      origins.forEach((orig, idx) => {
        const mid = new T.Vector3(orig.x * 0.45, 72 + (idx % 2) * 28, -560);
        const curve = new T.CatmullRomCurve3([orig, mid, CLOUD_POS]);
        const isMain = idx === 0;
        const mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false });
        const tube = new T.Mesh(new T.TubeGeometry(curve, 96, isMain ? 0.42 : 0.28, 8, false), mat);
        netGrp.add(tube);
        netMats.push({ mat, isMain });
        for (let p = 0; p < 3; p++) {
          const bead = new T.Mesh(
            new T.SphereGeometry(isMain ? 1.5 : 1.0, 12, 12),
            new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })
          );
          netGrp.add(bead);
          netPulses.push({ mesh: bead, curve, phase: (idx * 0.19 + p * 0.33) % 1, speed: 0.12 + (idx % 3) * 0.02, isMain });
        }
      });

      /* 7. 先存後解（第 3 幕）：門口路邊一台側錄設備，把這一戶傳出去的加密連線複製一份存起來。
            放在大門左邊的矮牆前面（像路邊的電信箱），不擋車道也不擋房子 */
      tapGrp = new T.Group();
      tapGrp.position.copy(TAP);
      tapGrp.scale.setScalar(1.15);
      root.add(tapGrp);
      const vaultMat = new T.MeshStandardMaterial({ color: 0x0E1420, metalness: 0.8, roughness: 0.28, transparent: true, opacity: 0 });
      const padMat = new T.MeshStandardMaterial({ color: 0x3A3D42, roughness: 0.9, transparent: true, opacity: 0 });
      const pad = new T.Mesh(new T.BoxGeometry(3.3, 0.10, 1.5), padMat);
      pad.position.y = 0.05;
      tapGrp.add(pad);
      const vaultBase = new T.Mesh(new T.BoxGeometry(2.7, 1.3, 1.0), vaultMat);
      vaultBase.position.y = 0.75;
      tapGrp.add(vaultBase);
      const vaultWire = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.76, 1.36, 1.06)), new T.LineBasicMaterial({ color: hdr(1.0, 0.66, 0.22, 2.2), transparent: true, opacity: 0 }));
      vaultWire.position.y = 0.75;
      tapGrp.add(vaultWire);
      const cellMat = new T.MeshBasicMaterial({ color: hdr(1.0, 0.66, 0.24, 3.0), transparent: true, opacity: 0, fog: false });
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = 0; iy < 3; iy++) {
          const cell = new T.Mesh(new T.BoxGeometry(0.62, 0.20, 0.05), cellMat);
          cell.position.set(ix * 0.80, 0.42 + iy * 0.33, 0.515);
          tapGrp.add(cell);
        }
      }
      /* 複製下來的連線直接落進櫃子頂上（一圈亮的接口） */
      const MAST = new T.Vector3(0.0, 1.42, 0.0);
      const port = new T.Mesh(new T.BoxGeometry(1.5, 0.03, 0.34), cellMat);
      port.position.set(0, 1.415, 0);
      tapGrp.add(port);
      const tapGlow = new T.Mesh(new T.CircleGeometry(3.6, 40), new T.MeshBasicMaterial({ color: hdr(1.0, 0.55, 0.18, 0.30), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, map: radialTex() }));
      tapGlow.rotation.x = -Math.PI / 2; tapGlow.position.set(0, 0.03, 0.7);
      tapGrp.add(tapGlow);
      /* 從這一戶連到雲端的那條線上分出來的幾條細線，落到桿頂：經過的加密連線被複製一份 */
      const mainArc = netPulses[0].curve;
      for (let r = 0; r < 5; r++) {
        const src = mainArc.getPointAt(0.003 + r * 0.0075).sub(TAP).divideScalar(1.15);
        const end = MAST.clone().add(new T.Vector3((r - 2) * 0.30, 0, 0));
        const mid = src.clone().lerp(end, 0.5).add(new T.Vector3((r - 2) * 0.35, 1.5 + r * 0.35, 0));
        const curve = new T.CatmullRomCurve3([src, mid, end]);
        const rMat = new T.MeshBasicMaterial({ color: hdr(1.0, 0.62, 0.22, 1.7), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false });
        const ribbon = new T.Mesh(new T.TubeGeometry(curve, 72, 0.026, 6, false), rMat);
        tapGrp.add(ribbon);
        const beads = [];
        for (let k = 0; k < 2; k++) {
          const bead = new T.Mesh(new T.SphereGeometry(0.09, 10, 10), new T.MeshBasicMaterial({ color: hdr(1.0, 0.74, 0.36, 3.2), transparent: true, opacity: 0, depthWrite: false, fog: false }));
          tapGrp.add(bead);
          beads.push(bead);
        }
        tapRibbons.push({ mesh: ribbon, mat: rMat, curve, phase: r * 0.2, beads });
      }
      tapGrp.userData = { vaultMat, padMat, vaultWireMat: vaultWire.material, cellMat, glowMat: tapGlow.material };

      /* 8. 兩個期限（第 4 幕出現，第 5 幕鏡頭從上面飛過去）：車道就是時間軸，
            地上一道橫的光線是期限，年份用大字鋪在線的前面，兩端各一根細燈柱。不擋房子。 */
      gatesGrp = new T.Group();
      root.add(gatesGrp);
      const marks = [
        /* 每一行字緊貼在自己那條線的前面（0.35 公尺），兩組之間空 2 公尺以上，才看得出哪一行是哪一條線的 */
        { z: 18.4, len: 2.6, year: '2030', word: '淘汰', col: '#F5B041', rgb: [1.0, 0.70, 0.30] },
        { z: 12.5, len: 3.4, year: '2035', word: '禁用', col: '#FF6A5C', rgb: [1.0, 0.36, 0.28] },
      ];
      for (const mk of marks) {
        const g = new T.Group();
        const lineMat = new T.MeshBasicMaterial({ color: hdr(mk.rgb[0], mk.rgb[1], mk.rgb[2], 3.0), transparent: true, opacity: 0, fog: false });
        const line = new T.Mesh(new T.BoxGeometry(9.5, 0.014, 0.07), lineMat);
        line.position.set(0.6, 0.012, mk.z);
        g.add(line);
        for (const px of [-4.32, 5.52]) {
          const post = new T.Mesh(new T.BoxGeometry(0.035, 2.6, 0.035), lineMat);
          post.position.set(px, 1.3, mk.z);
          g.add(post);
        }
        const washMat = new T.MeshBasicMaterial({ color: hdr(mk.rgb[0], mk.rgb[1], mk.rgb[2], 0.28), map: radialTex(), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false });
        const wash = new T.Mesh(new T.PlaneGeometry(12.5, 2.6), washMat);
        wash.rotation.x = -Math.PI / 2;
        wash.position.set(0.6, 0.016, mk.z);
        g.add(wash);
        const textMat = new T.MeshBasicMaterial({ map: makeYearTex(mk.year, mk.word, mk.col), color: hdr(1.0, 0.95, 0.88, 1.5), transparent: true, opacity: 0, depthWrite: false, fog: false });
        const text = new T.Mesh(new T.PlaneGeometry(8.6, mk.len), textMat);
        text.rotation.x = -Math.PI / 2;
        text.position.set(0.6, 0.018, mk.z + 0.35 + mk.len / 2);
        text.renderOrder = 3;
        g.add(text);
        gatesGrp.add(g);
        gateMeshes.push({ lineMat, washMat, textMat });
      }
    },

    update() {
      const t = D.EXPORT ? 2.4 : (D.time || 0);
      oceanMat.uniforms.uTime.value = t;
      cityMat.uniforms.uTime.value = t;

      /* 跨海連線：平常是藍綠色，講到量子電腦時變紅 */
      const net = D.v('macro.net'), q = D.v('macro.quantum');
      netGrp.visible = net > 0.005;
      if (netGrp.visible) {
        const cBlue = hdr(0.30, 0.62, 1.0, 1.6), cRed = hdr(1.0, 0.24, 0.18, 1.8), cMix = new T.Color();
        cMix.lerpColors(cBlue, cRed, q);
        for (const item of netMats) {
          item.mat.opacity = net * (item.isMain ? 0.85 : 0.5);
          item.mat.color.copy(cMix);
        }
        for (const p of netPulses) {
          const u = (p.phase + t * p.speed) % 1;
          p.curve.getPointAt(u, p.mesh.position);
          p.mesh.material.opacity = net * (p.isMain ? 0.95 : 0.7);
          p.mesh.material.color.copy(q > 0.5 ? hdr(1.0, 0.35, 0.28, 2.6) : hdr(0.40, 1.0, 0.92, 2.6));
        }
      }

      const tap = D.v('macro.tap');
      tapGrp.visible = tap > 0.005;
      if (tapGrp.visible) {
        const ud = tapGrp.userData;
        ud.vaultMat.opacity = tap * 0.96;
        ud.padMat.opacity = tap;
        ud.vaultWireMat.opacity = tap * 0.9;
        ud.cellMat.opacity = tap * (0.65 + 0.35 * Math.sin(t * 4.5));
        ud.glowMat.opacity = tap;
        for (const r of tapRibbons) {
          r.mat.opacity = tap * 0.75;
          r.beads.forEach((bd, k) => {
            const u = (t * 0.22 + r.phase + k * 0.5) % 1;
            r.curve.getPointAt(u, bd.position);
            bd.material.opacity = tap * Math.min(1, u * 8, (1 - u) * 8);
          });
        }
      }

      const gt = D.v('macro.gates');
      gatesGrp.visible = gt > 0.005;
      if (gatesGrp.visible) {
        for (const gm of gateMeshes) {
          gm.lineMat.opacity = gt;
          gm.washMat.opacity = gt;
          gm.textMat.opacity = gt * 0.92;
        }
      }
    }
  });

  /* 圓形漸層（地上的光暈用） */
  let _radial = null;
  function radialTex() {
    if (_radial) return _radial;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    _radial = new T.CanvasTexture(c);
    return _radial;
  }
})();
