/* 海邊別墅：模型和光影是 Blender 預先算好的（assets/villa.js），這裡負責讀進來、配材質。
   - 烘焙的部分（牆、地板、家具、庭院）：顏色 × 細節貼圖 × 光照貼圖，不用即時打光，所以又好看又省顯示卡
   - 玻璃、水面、燈具發光面：即時畫
   - 樹葉：即時畫（很多小葉片），樹幹和樹影是烘焙的
   - 穿門進屋時門會淡掉；鏡頭從屋裡往上拉出去時，屋頂先不見、拉高以後再出現 */
(function () {
  'use strict';
  const D = window.Deck, T = window.THREE, A = window.DECK_VILLA;
  const V = D.VILLA = { fades: { door: [], roof: [] }, meta: A ? A.meta : null };
  if (!A) { console.error('找不到 assets/villa.js（先跑 tools/blender 的烘焙）'); return; }

  const dec = (s, Type) => {
    const bin = atob(s), n = bin.length, u8 = new Uint8Array(n);
    for (let i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
    return new Type(u8.buffer);
  };
  function geom(c) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(dec(c.pos, Float32Array), 3));
    g.setAttribute('normal', new T.BufferAttribute(dec(c.nrm, Int8Array), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(dec(c.uv, Float32Array), 2));
    if (c.lm) g.setAttribute('uv1', new T.BufferAttribute(dec(c.lm, Uint16Array), 2, true));
    g.setIndex(new T.BufferAttribute(dec(c.idx, c.i32 ? Uint32Array : Uint16Array), 1));
    g.computeBoundingSphere();
    return g;
  }
  const lin = hex => new T.Color(hex);          // THREE.Color 讀 #RRGGBB 時會自己轉成線性

  /* 光照貼圖（base64 → 圖 → 貼圖），全部讀完才算準備好 */
  const waits = [];
  function loadTex(uri) {
    const img = new Image(), tex = new T.Texture(img);
    tex.colorSpace = T.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = tex.magFilter = T.LinearFilter;
    waits.push(new Promise(res => { img.onload = () => { tex.needsUpdate = true; res(); }; img.onerror = () => { console.error('光照貼圖讀不出來'); res(); }; }));
    img.src = uri;
    return tex;
  }
  const LM = {};
  for (const k in A.atlas) LM[k] = loadTex(A.atlas[k]);
  (D.waits = D.waits || []).push(Promise.all(waits));

  /* 哪個材質用哪張細節貼圖、地板和石材要不要帶一點反光（[強度, 1 = 室內只反射落地窗外的天空]） */
  const TEXMAP = {
    plaster: 'plaster', plaster_in: 'plaster', ceiling: 'plaster', concrete: 'speckle', gravel: 'speckle', basalt: 'speckle', kerb: 'speckle',
    soffit: 'boards_v', deck: 'boards_v', batten: 'wood_v', timber_dark: 'wood_v', door_wood: 'wood_v', oak: 'planks_v', walnut: 'wood_u',
    paver: 'pavers', paver_dark: 'slabs', roof_paver: 'slabs', lawn: 'lawn', hedge: 'hedge', stone_wall: 'ledge',
    fabric: 'fabric', fabric_dark: 'fabric', rug: 'fabric', curtain: 'fabric', bed: 'fabric', pool_tile: 'mosaic', solar: 'solar', soil: 'speckle',
  };
  const GLOSS = { oak: [0.55, 1], stone_dark: [0.6, 1], walnut: [0.16, 1], paver_dark: [0.22, 0], paver: [0.10, 0], basalt: [0.10, 0], solar: [0.9, 0], roof_paver: [0.06, 0] };

  const BAKED_VS = `

    varying vec2 vUv, vUv1; varying vec3 vW, vN;
    #include <fog_pars_vertex>
    void main() {
      vUv = uv; vUv1 = uv1; vN = normal;
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz;
      vec4 mvPosition = viewMatrix * w;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`;
  const BAKED_FS = `
    uniform sampler2D tLM, tMap;
    uniform vec3 uColor;
    uniform float uLM, uHasMap, uOpacity, uGloss, uWin, uScale, uExposure;
    varying vec2 vUv, vUv1; varying vec3 vW, vN;
    ${D.world.SKY_GLSL}
    #include <fog_pars_fragment>
    void main() {
      vec3 lm = texture2D(tLM, vUv1).rgb * uLM;
      vec3 alb = uColor;
      if (uHasMap > 0.5) alb *= texture2D(tMap, vUv * uScale).rgb * 2.0;
      vec3 col = alb * lm * uExposure;
      if (uGloss > 0.0) {
        vec3 Vd = normalize(cameraPosition - vW), N = normalize(vN);
        float f = pow(1.0 - max(dot(N, Vd), 0.0), 5.0);
        vec3 R = reflect(-Vd, N);
        vec3 env = skyColor(normalize(R));
        if (uWin > 0.5) {
          /* 室內的亮面只反射落地窗（z = -12.1）外面的天空 */
          float t = (-12.1 - vW.z) / min(R.z, -1e-4);
          vec3 hp = vW + R * t;
          env *= step(R.z, 0.0) * smoothstep(0.30, 0.55, hp.y) * (1.0 - smoothstep(3.75, 3.94, hp.y)) * step(-6.4, hp.x) * step(hp.x, 7.0);
        }
        col += env * (0.04 + 0.96 * f) * uGloss;
      }
      gl_FragColor = vec4(col, uOpacity);
      #include <fog_fragment>
    }`;

  function bakedMat(c) {
    const def = A.meta.mats[c.mat] || { color: '#888888' };
    const tx = TEXMAP[c.mat] ? D.tex(TEXMAP[c.mat]) : null;
    const gl = GLOSS[c.mat] || [0, 0];
    const m = new T.ShaderMaterial({
      uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {
        tLM: { value: null }, tMap: { value: null }, uColor: { value: lin(def.color) }, uLM: { value: A.lmScale },
        uHasMap: { value: tx ? 1 : 0 }, uOpacity: { value: 1 }, uGloss: { value: gl[0] }, uWin: { value: gl[1] },
        uScale: { value: tx ? 1 / tx.m : 1 }, uExposure: { value: 1 },
      }]),
      vertexShader: BAKED_VS, fragmentShader: BAKED_FS, fog: true,
    });
    m.uniforms.tLM.value = LM[c.atlas];
    m.uniforms.tMap.value = tx ? tx.tex : null;
    return m;
  }

  /* 玻璃：正看幾乎透明，斜看反射天空 */
  const GLASS_VS = `varying vec3 vW, vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const GLASS_FS = `
    uniform float uOpacity; varying vec3 vW, vN;
    ${D.world.SKY_GLSL}
    void main() {
      vec3 Vd = normalize(cameraPosition - vW), N = normalize(vN);
      if (dot(N, Vd) < 0.0) N = -N;
      float f = pow(1.0 - max(dot(N, Vd), 0.0), 4.0);
      vec3 env = skyColor(normalize(reflect(-Vd, N)));
      gl_FragColor = vec4(env * 1.15 + vec3(0.004, 0.007, 0.010), (0.07 + 0.80 * f) * uOpacity);
    }`;
  function glassMat() {
    return new T.ShaderMaterial({ uniforms: { uOpacity: { value: 1 } }, vertexShader: GLASS_VS, fragmentShader: GLASS_FS, transparent: true, depthWrite: false, side: T.DoubleSide });
  }

  /* 泳池的水：池底的燈把水照成藍綠色，上面有水波的光紋，斜看反射天空 */
  const WATER_FS = `
    uniform float uTime; varying vec3 vW, vN;
    ${D.world.SKY_GLSL}
    ${D.world.NOISE_GLSL}
    void main() {
      vec2 p = vW.xz;
      float a = vn(p * 2.6 + vec2(uTime * 0.35, uTime * 0.21)), b = vn(p * 5.3 - vec2(uTime * 0.27, -uTime * 0.31));
      float c = 1.0 - abs(a + b - 1.0) * 2.2;
      c = pow(clamp(c, 0.0, 1.0), 3.0);
      vec3 N = normalize(vec3((a - 0.5) * 0.10, 1.0, (b - 0.5) * 0.10));
      vec3 Vd = normalize(cameraPosition - vW);
      float f = 0.02 + 0.98 * pow(1.0 - max(dot(N, Vd), 0.0), 5.0);
      vec3 body = vec3(0.07, 0.36, 0.42) * (0.75 + 1.3 * c);
      vec3 col = mix(body, skyColor(normalize(reflect(-Vd, N))), clamp(f, 0.0, 1.0) * 0.45);
      gl_FragColor = vec4(col, 1.0);
    }`;

  /* 燈具發光面的亮度（比白還亮的部分會被光暈暈開） */
  const EMIT = {
    emit_warm: [1.0, 0.76, 0.50, 6.0], emit_soft: [1.0, 0.80, 0.58, 1.3], emit_line: [1.0, 0.82, 0.60, 2.2], emit_pool: [0.3, 1.0, 0.95, 2.0],
    emit_screen: [0.45, 0.95, 0.88, 1.4], emit_num: [1.0, 0.82, 0.6, 5.0], emit_tail: [1.0, 0.12, 0.08, 4.0], emit_head: [0.85, 0.92, 1.0, 5.0],
  };

  let waterMat, meshes = [], leafMat;

  /* ---------- 樹葉：每棵樹幾百片小葉簇 ---------- */
  function leafTexture(kind) {
    const S = 256, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d'), rng = D.rng(kind === 'pine' ? 77 : 33);
    g.clearRect(0, 0, S, S);
    if (kind === 'pine') {
      for (let k = 0; k < 9; k++) {
        const cx = 40 + rng() * 176, cy = 40 + rng() * 176;
        for (let i = 0; i < 46; i++) {
          const a = rng() * 6.283, l = 22 + rng() * 30, v = 150 + rng() * 105;
          g.strokeStyle = `rgba(${v},${v},${v},1)`; g.lineWidth = 2.2;
          g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); g.stroke();
        }
      }
    } else {
      for (let i = 0; i < 60; i++) {
        const x = 24 + rng() * 208, y = 24 + rng() * 208, v = 140 + rng() * 115;
        g.fillStyle = `rgba(${v},${v},${v},1)`;
        g.beginPath(); g.ellipse(x, y, 17 + rng() * 9, 5 + rng() * 3, rng() * 3.14, 0, 6.283); g.fill();
      }
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  function buildTrees(scene) {
    const trees = A.meta.trees || [];
    const per = { olive: 420, pine: 700 };
    const groups = { olive: [], pine: [] };
    for (const t of trees) groups[t.kind].push(t);
    for (const kind of ['olive', 'pine']) {
      const list = groups[kind];
      if (!list.length) continue;
      const n = list.length * per[kind];
      const geo = new T.PlaneGeometry(1, 1);
      const info = new Float32Array(n * 3);
      const mat = new T.ShaderMaterial({
        uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { tLeaf: { value: null }, uTime: { value: 0 }, uPine: { value: kind === 'pine' ? 1 : 0 } }]),
        vertexShader: `
          attribute vec3 aInfo; uniform float uTime; varying vec2 vUv; varying vec3 vInfo;
          #include <fog_pars_vertex>
          void main() {
            vUv = uv; vInfo = aInfo;
            vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
            w.x += sin(uTime * 0.9 + w.z * 0.7 + aInfo.y * 6.0) * 0.012 * (0.4 + aInfo.x);
            vec4 mvPosition = viewMatrix * w;
            gl_Position = projectionMatrix * mvPosition;
            #include <fog_vertex>
          }`,
        fragmentShader: `
          uniform sampler2D tLeaf; uniform float uPine; varying vec2 vUv; varying vec3 vInfo;
          #include <fog_pars_fragment>
          void main() {
            vec4 t = texture2D(tLeaf, vUv);
            if (t.a < 0.5) discard;
            vec3 base = mix(mix(vec3(0.060, 0.082, 0.052), vec3(0.100, 0.122, 0.082), vInfo.y), mix(vec3(0.034, 0.054, 0.040), vec3(0.058, 0.082, 0.058), vInfo.y), uPine);
            vec3 sky = vec3(0.060, 0.090, 0.210) * (0.30 + 1.0 * vInfo.x);                /* 天光從上面來：樹頂比較亮、偏藍 */
            vec3 up = vec3(1.0, 0.80, 0.58) * pow(1.0 - vInfo.x, 2.8) * 0.36 * vInfo.z;     /* 投樹燈從底下往上打：樹冠底部一點暖光 */
            vec3 col = base * (sky + up) * (0.55 + 0.9 * t.r);
            gl_FragColor = vec4(col, 1.0);
            #include <fog_fragment>
          }`,
        side: T.DoubleSide, fog: true,
      });
      mat.uniforms.tLeaf.value = leafTexture(kind);
      const im = new T.InstancedMesh(geo, mat, n);
      const o = new T.Object3D();
      let k = 0;
      for (const t of list) {
        const rng = D.rng(1000 + t.seed * 17);
        const ry = kind === 'olive' ? 0.78 : 0.42, cy = t.h + t.r * (kind === 'olive' ? 0.75 : 0.45);
        for (let i = 0; i < per[kind]; i++) {
          /* 在橢圓球裡取點，偏向外圈，樹冠才會蓬鬆、中間不會太密 */
          let x, y, z, d;
          do { x = rng() * 2 - 1; y = rng() * 2 - 1; z = rng() * 2 - 1; d = x * x + y * y + z * z; } while (d > 1 || d < 0.12);
          const s = 0.55 + 0.45 * Math.sqrt(d);
          const px = t.x + x * t.r * s / Math.sqrt(d) * Math.sqrt(d), py = cy + y * t.r * ry, pz = t.z + z * t.r;
          o.position.set(px, py, pz);
          o.rotation.set(rng() * 6.283, rng() * 6.283, rng() * 6.283);
          const sc = t.r * (kind === 'olive' ? 0.30 : 0.26) * (0.7 + rng() * 0.6);
          o.scale.set(sc, sc, sc);
          o.updateMatrix();
          im.setMatrixAt(k, o.matrix);
          info[k * 3] = D.sat((y + 1) / 2);
          info[k * 3 + 1] = rng();
          info[k * 3 + 2] = t.up === 0 ? 0 : 1;
          k++;
        }
      }
      geo.setAttribute('aInfo', new T.InstancedBufferAttribute(info, 3));
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      scene.add(im);
      (V.leafMats = V.leafMats || []).push(mat);
    }
  }

  D.props.push({
    init(scene) {
      const root = V.root = new T.Group();
      scene.add(root);
      for (const c of A.chunks) {
        const m = bakedMat(c);
        const mesh = new T.Mesh(geom(c), m);
        mesh.userData = { mat: c.mat, fade: c.fade, atlas: c.atlas };
        root.add(mesh);
        meshes.push(mesh);
        /* 吊燈的吊線雖然掛在天花板上，天花板不畫的時候還是留著 */
        if (c.fade && V.fades[c.fade] && !(c.fade === 'roof' && c.mat === 'metal_black')) { V.fades[c.fade].push(mesh); m.transparent = true; }
      }
      for (const c of A.rt) {
        const kind = (A.meta.mats[c.mat] || {}).kind;
        let m;
        if (kind === 'glass') m = glassMat();
        else if (kind === 'water') {
          m = waterMat = waterMat || new T.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: GLASS_VS, fragmentShader: WATER_FS });
        } else {
          const e = EMIT[c.mat] || [1, 1, 1, 1];
          m = new T.MeshBasicMaterial({ color: new T.Color().setRGB(e[0] * e[3], e[1] * e[3], e[2] * e[3], T.LinearSRGBColorSpace), fog: false });
          m.userData.base = m.color.clone();
        }
        const mesh = new T.Mesh(geom(c), m);
        mesh.userData = { mat: c.mat, fade: c.fade, kind };
        if (kind === 'glass') mesh.renderOrder = 5;
        root.add(mesh);
        if (c.fade && V.fades[c.fade]) V.fades[c.fade].push(mesh);
      }
      V.cap = new T.Mesh(new T.BoxGeometry(3.75, 0.06, 5.66), new T.MeshBasicMaterial({ color: new T.Color().setRGB(0.024, 0.028, 0.036, T.LinearSRGBColorSpace), transparent: true, opacity: 0, fog: false }));
      V.cap.position.set(5.2, 3.95, -2.95);
      scene.add(V.cap);
      buildTrees(scene);
      /* 鄰居：沿著海岸另外幾戶，直接拿同一棟烘焙好的別墅來擺（左右鏡射、稍微轉一點），遠遠看一樣有光影 */
      const statics = new Map();
      for (const [nx, nz, sx, ry] of [[-44, -1.0, -1, 0.04], [47, -1.5, 1, -0.03], [-93, -2.0, 1, 0.05], [97, -2.5, -1, -0.04], [-150, -1.0, -1, 0.02], [152, -2.0, 1, -0.02]]) {
        const g = new T.Group();
        for (const m of root.children) {
          if (m.userData.atlas === 'site' || m.userData.atlas === 'lawn' || m.userData.mat === 'water' || m.userData.mat === 'emit_line') continue;
          let mat = m.material;
          if (m.userData.fade) {            // 會淡出的那幾塊另外複製一份材質，鄰居的屋頂才不會跟著主角一起消失
            if (!statics.has(mat)) {
              const c = mat.clone();
              if (c.uniforms && c.uniforms.tLM) { c.uniforms.tLM.value = mat.uniforms.tLM.value; c.uniforms.tMap.value = mat.uniforms.tMap.value; }
              statics.set(mat, c);
            }
            mat = statics.get(mat);
          }
          const k = new T.Mesh(m.geometry, mat);
          k.renderOrder = m.renderOrder;
          g.add(k);
        }
        g.position.set(nx, 0, nz);
        g.rotation.y = ry;
        g.scale.x = sx;
        scene.add(g);
      }
    },
    update() {
      const t = D.EXPORT ? 1.3 : (D.time || 0);
      if (waterMat) waterMat.uniforms.uTime.value = t;
      if (V.leafMats) for (const m of V.leafMats) m.uniforms.uTime.value = D.EXPORT ? 0 : t;
      /* 門：穿門的時候淡掉 */
      const xr = D.v('macro.xray');
      setFade('door', Math.max(0, 1 - xr * 1.15));
      /* 屋頂和二樓：鏡頭在屋子裡面、還沒高過屋頂板的時候不畫（這樣從屋裡往上拉出去時，不會看到屋頂板從眼前切過去），
         高過屋頂板或離開屋子以後才出現 */
      const cx = D.v('cam.px'), cy = D.v('cam.py'), cz = D.v('cam.pz');
      const inside = D.smooth(D.seg(cx, -8.4, -7.6)) * (1 - D.smooth(D.seg(cx, 8.2, 9.0))) * D.smooth(D.seg(cz, -14.0, -13.2)) * (1 - D.smooth(D.seg(cz, 0.1, 0.9)));
      /* 鏡頭在屋裡、升到接近天花板（2.4 公尺以上）又還沒高過屋頂板的時候才不畫；平常站著的高度看得到天花板 */
      const low = D.smooth(D.seg(cy, 2.4, 3.2)) * (1 - D.smooth(D.seg(cy, 4.45, 5.3)));
      V.cap.material.opacity = D.v('macro.roofCut');
      V.cap.visible = V.cap.material.opacity > 0.01;
      /* macro.roofCut = 1：從外面往下看整層樓的剖面，不管鏡頭多高都不畫屋頂 */
      setFade('roof', 1 - Math.max(inside * low, D.v('macro.roofCut')));
    },
  });

  function setFade(name, op) {
    for (const mesh of V.fades[name]) {
      const m = mesh.material;
      mesh.visible = op > 0.01;
      if (m.uniforms && m.uniforms.uOpacity) {
        m.uniforms.uOpacity.value = op;
        if (mesh.userData.kind !== 'glass') m.depthWrite = op > 0.5;
      } else if (m.isMeshBasicMaterial) {
        m.color.copy(m.userData.base).multiplyScalar(op);
      }
    }
  }
  V.setExposure = k => { for (const mesh of meshes) mesh.material.uniforms.uExposure.value = k; };
})();
