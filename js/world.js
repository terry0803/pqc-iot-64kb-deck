/* 世界引擎（Three.js r160）：鏡頭、天空、燈、每一格怎麼畫。
   鏡頭的算法是 Gemini 版的（同一條軸線直線推進、近遠裁切面跟著距離變），沒有動。
   12/03 第三輪：天空換成藍調時刻的漸層（和 Blender 烘焙光影時用的是同一組顏色）、加薄雲和星星；
   畫面改成先畫在高動態範圍的圖上，再經過 post.js 加光暈、調色。 */
(function () {
  'use strict';
  const D = window.Deck, T = window.THREE;
  const W = D.world = {};

  /* 相機基本參數 */
  D.param('cam.px', 14, 0.55); D.param('cam.py', 15, 0.55); D.param('cam.pz', 72, 0.55);
  D.param('cam.tx', 0, 0.55);  D.param('cam.ty', 4, 0.55);  D.param('cam.tz', -80, 0.55);
  D.param('cam.fov', 36, 0.55);
  D.param('cam.ox', 0.14, 0.55);
  D.param('cam.oy', 0.0, 0.55);
  D.param('cam.shake', 0, 0.18);

  /* 場景氣氛：1 = 戶外海景，0 = 近拍（門鎖、電路板、晶片）或室內 */
  D.param('env.macro', 1, 0.5);
  D.param('env.microKey', 0, 0.45);
  D.param('env.gwKey', 0, 0.45);

  /* 天空的顏色。結構和 tools/blender/villa.py 的 SKY 一樣（烘焙光影時用的天空），畫面上的比較深一點，藍調才夠濃 */
  const SKY = W.SKY = {
    zen: [0.0040, 0.0085, 0.028], mid: [0.012, 0.022, 0.066], hor: [0.036, 0.048, 0.092],
    glow1: [0.92, 0.44, 0.19], glow2: [0.150, 0.105, 0.120], below: [0.008, 0.014, 0.032],
    sun: new T.Vector3(0.16, 0.03, -0.98).normalize(),
  };
  const v3 = a => `vec3(${a[0].toFixed(4)}, ${a[1].toFixed(4)}, ${a[2].toFixed(4)})`;
  /* 給任何著色器用的天空函式：skyColor(方向) */
  W.SKY_GLSL = `
    const vec3 SKY_ZEN = ${v3(SKY.zen)}; const vec3 SKY_MID = ${v3(SKY.mid)}; const vec3 SKY_HOR = ${v3(SKY.hor)};
    const vec3 SKY_G1 = ${v3(SKY.glow1)}; const vec3 SKY_G2 = ${v3(SKY.glow2)}; const vec3 SKY_BELOW = ${v3(SKY.below)};
    const vec3 SKY_SUN = ${v3([SKY.sun.x, SKY.sun.y, SKY.sun.z])};
    vec3 skyColor(vec3 d) {
      float h = d.y;
      vec3 base = mix(SKY_HOR, SKY_MID, smoothstep(-0.02, 0.24, h));
      base = mix(base, SKY_ZEN, smoothstep(0.2, 0.9, h));
      float sd = max(dot(d, SKY_SUN), 0.0);
      float low = 1.0 - smoothstep(0.005, 0.15, h);
      float lower = 1.0 - smoothstep(0.0, 0.05, h);
      vec3 col = mix(base, SKY_G2, pow(sd, 2.2) * low * 0.9);
      col = mix(col, SKY_G1, pow(sd, 5.0) * lower * 0.95);
      col = mix(col, SKY_BELOW, 1.0 - smoothstep(-0.06, 0.0, h));
      return col;
    }`;

  /* 雜訊函式（所有著色器共用）。雜湊用整數運算：用小數的寫法在這台的顯示卡上，同一個格點從兩邊算會差一點點，
     畫面上就出現一條直直的接縫（天空的雲、海面的方塊都是這個原因）。 */
  W.NOISE_GLSL = `
    float h21(vec2 p) {
      ivec2 i = ivec2(floor(p));
      uint x = uint(i.x + 100000), y = uint(i.y + 100000);
      uint h = x * 1597334677u ^ y * 3812015801u;
      h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16;
      return float(h >> 8) * (1.0 / 16777216.0);
    }
    float vn(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float a = 0.5, s = 0.0;
      mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
      for (int i = 0; i < 5; i++) { s += a * vn(p); p = r * p * 2.03 + 11.7; a *= 0.5; }
      return s;
    }`;

  const SKY_FS = `
    uniform float uTime, uStars;
    varying vec3 vDir;
    ${W.SKY_GLSL}
    ${W.NOISE_GLSL}
    void main() {
      vec3 d = normalize(vDir);
      vec3 col = skyColor(d);
      float h = d.y;
      if (h > 0.0) {
        /* 貼著地平線的長條薄雲：照方位角和仰角取雜訊（橫向拉長），夕陽那一側被照成粉橘色，背光的地方是暗紫色 */
        float az = atan(d.x, -d.z);
        float el = asin(clamp(h, 0.0, 1.0));
        float c = fbm(vec2(az * 2.2 + uTime * 0.0015, el * 30.0));
        c += 0.35 * fbm(vec2(az * 6.0 - 3.0, el * 70.0 + 5.0)) - 0.17;
        float band = smoothstep(0.50, 0.74, c) * smoothstep(0.012, 0.05, h) * (1.0 - smoothstep(0.16, 0.34, h));
        float sd = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(SKY_SUN.x, 0.0, SKY_SUN.z))), 0.0);
        vec3 lit = mix(vec3(0.018, 0.022, 0.046), vec3(0.62, 0.30, 0.17), pow(sd, 3.0) * (1.0 - smoothstep(0.02, 0.20, h)));
        col = mix(col, lit, band * 0.45);
        /* 星星：小而零星，越高越多，靠近晚霞和雲的地方看不到 */
        vec2 sp = vec2(az * 140.0 * cos(el), el * 140.0);
        vec2 ip = floor(sp);
        float r = h21(ip);
        vec2 off = (vec2(h21(ip + 3.1), h21(ip + 7.7)) - 0.5) * 0.6;
        float st = step(0.90, r) * smoothstep(0.16, 0.0, length(fract(sp) - 0.5 - off));
        col += vec3(0.78, 0.88, 1.0) * st * uStars * (0.3 + 1.4 * h21(ip + 1.7)) * smoothstep(0.12, 0.45, h) * (0.75 + 0.25 * sin(uTime * 1.7 + r * 60.0)) * (1.0 - band);
      }
      gl_FragColor = vec4(col, 1.0);
    }`;

  W.init = canvas => {
    const r = W.renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
    r.shadowMap.enabled = false;
    r.toneMapping = T.NoToneMapping;          // 調色和色調對應在 post.js 最後一道做
    r.outputColorSpace = T.SRGBColorSpace;
    r.info.autoReset = true;

    const s = W.scene = new T.Scene();
    s.background = null;
    s.fog = new T.FogExp2(new T.Color().setRGB(0.050, 0.058, 0.125, T.LinearSRGBColorSpace), 0.00055);

    const cam = W.camera = new T.PerspectiveCamera(36, 16 / 9, 0.5, 4000);
    s.add(cam);

    /* 天空球 */
    W.skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, depthTest: true, fog: false,
      uniforms: { uTime: { value: 0 }, uStars: { value: 0.85 } },
      /* 天空畫在最遠的地方、排在其他東西後面畫：被房子、海面、電路板擋住的部分顯示卡會直接跳過，不用算雲和星星 */
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: SKY_FS,
    });
    W.sky = new T.Mesh(new T.SphereGeometry(2400, 48, 24), W.skyMat);
    W.sky.frustumCulled = false;
    W.sky.renderOrder = 50;
    s.add(W.sky);

    /* 反射用的環境圖：把同一片天空加上幾盞暖色的燈烘成一張，門鎖的金屬、玻璃、車漆、電路板的金線都會反射它 */
    {
      const envScene = new T.Scene();
      envScene.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), W.skyMat.clone()));
      const strip = (x, y, z, sx, sy, sz, rgb) => {
        const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), new T.MeshBasicMaterial({ color: new T.Color().setRGB(rgb[0], rgb[1], rgb[2], T.LinearSRGBColorSpace) }));
        m.position.set(x, y, z); envScene.add(m);
      };
      strip(0, 9, 6, 10, 0.4, 3, [5.0, 3.6, 2.3]);       // 頭頂屋簷的暖色嵌燈
      strip(-12, 3, 8, 0.4, 5, 6, [1.1, 1.5, 2.2]);      // 左邊一片冷色的天光
      strip(12, 2, 4, 0.4, 3, 4, [2.2, 1.5, 0.9]);       // 右邊遠處的暖光
      strip(0, -9, 0, 40, 0.4, 40, [0.02, 0.025, 0.04]); // 地面
      const pmrem = new T.PMREMGenerator(r);
      W.envTex = pmrem.fromScene(envScene, 0.03).texture;
      s.environment = W.envTex;
      pmrem.dispose();
    }

    /* 即時打光只給「不是烘焙」的東西用：門鎖、電路板、晶片、車、閘道 */
    W.hemi = new T.HemisphereLight(0x8FB0E8, 0x1A1410, 0.55);
    s.add(W.hemi);
    W.porch = new T.DirectionalLight(0xFFD9B0, 1.6);      // 屋簷嵌燈的方向：從上面偏前方打下來
    W.porch.position.set(0.4, 6, 3.2);
    s.add(W.porch);
    W.keyFront = new T.DirectionalLight(0xA6C8FF, 0.5);   // 天光補一點正面
    W.keyFront.position.set(-22, 24, 48);
    s.add(W.keyFront);

    /* 近拍用的小燈（照門鎖裡的電路板和晶片） */
    W.microLight1 = new T.PointLight(0xEAF3FF, 0, 1.4, 1.5);
    W.microLight1.position.set(0.50, 1.42, 0.10);       // 左上、貼近板面：斜斜打過去，零件才有立體感
    s.add(W.microLight1);
    W.microLight2 = new T.PointLight(0xFFD8A0, 0, 1.0, 1.5);
    W.microLight2.position.set(0.72, 1.22, 0.06);       // 右下的暖色輪廓光
    s.add(W.microLight2);

    /* 屋內閘道旁的補光（閘道本身是即時畫的） */
    W.gwLight1 = new T.PointLight(0xFFE2C0, 0, 9, 1.6);
    W.gwLight1.position.set(0.3, 3.6, -6.0);
    s.add(W.gwLight1);
    W.gwLight2 = new T.PointLight(0x9FD8FF, 0, 9, 1.6);
    W.gwLight2.position.set(-1.2, 2.2, -9.4);
    s.add(W.gwLight2);

    if (D.post) D.post.init(r);
  };

  W.resize = (w, h, pr) => {
    W.w = w; W.h = h; W.pr = pr;
    W.renderer.setPixelRatio(pr);
    W.renderer.setSize(w, h, false);
    W.camera.aspect = w / h;
    W.camera.updateProjectionMatrix();
    if (D.post) D.post.resize(w, h, pr);
  };

  const _tgt = new T.Vector3(), _v = new T.Vector3();
  W.frame = () => {
    const cam = W.camera, v = D.v, t = D.time || 0;
    cam.position.set(v('cam.px'), v('cam.py'), v('cam.pz'));
    _tgt.set(v('cam.tx'), v('cam.ty'), v('cam.tz'));

    const live = D.EXPORT || D.REDUCED ? 0 : 1;
    const dist0 = Math.max(1e-4, cam.position.distanceTo(_tgt));
    const amp = Math.min(1, dist0 / 12) * 0.03;
    const sh = v('cam.shake');
    cam.position.x += (live * Math.sin(t * 0.35) * amp + sh * Math.sin(t * 68) * dist0 * 0.008);
    cam.position.y += (live * Math.cos(t * 0.27) * amp * 0.7 + sh * Math.cos(t * 79) * dist0 * 0.006);

    cam.fov = v('cam.fov');
    cam.lookAt(_tgt);

    /* 近遠裁切面跟著距離變：從 2 公里到 5 毫米都不會破圖 */
    const dist = cam.position.distanceTo(_tgt);
    W.dist = dist;
    W.target = _tgt;
    cam.near = D.clamp(dist * 0.04, 0.0005, 1.2);
    cam.far = Math.max(3600, dist * 40);

    const ox = v('cam.ox'), oy = v('cam.oy');
    if (Math.abs(ox) > 1e-4 || Math.abs(oy) > 1e-4) {
      cam.setViewOffset(W.w, W.h, -ox * W.w, -oy * W.h, W.w, W.h);
    } else {
      cam.clearViewOffset();
    }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);

    W.sky.position.copy(cam.position);
    W.skyMat.uniforms.uTime.value = D.EXPORT ? 0 : t;

    const mk = v('env.microKey'), gk = v('env.gwKey'), mac = v('env.macro');
    /* 近拍時把環境光壓低，改由兩盞小燈打出金屬和線路的光澤 */
    W.hemi.intensity = 0.55 * (1 - 0.5 * mk);
    W.porch.intensity = 1.6 * (1 - 0.55 * mk);
    W.microLight1.intensity = mk * 0.5;
    W.microLight2.intensity = mk * 0.16;
    W.gwLight1.intensity = gk * 5.0;
    W.gwLight2.intensity = gk * 1.6;
    W.scene.fog.density = 0.00052 * mac + 0.00005;

    if (D.post) D.post.render(W.renderer, W.scene, cam);
    else W.renderer.render(W.scene, cam);
  };

  W.project = (x, y, z) => {
    _v.set(x, y, z).project(W.camera);
    return {
      x: (_v.x * 0.5 + 0.5) * 1920,
      y: (-_v.y * 0.5 + 0.5) * 1080,
      ok: _v.z < 1 && _v.z > -1,
    };
  };
})();
