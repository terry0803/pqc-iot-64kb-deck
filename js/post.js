/* 畫面最後幾道（12/03 第三輪重寫，比舊版精簡）：
   1 場景先畫在一張高動態範圍的圖上（燈可以比白還亮）
   2 光暈：很亮的地方往外暈開（窗戶、嵌燈、泳池、光束）
   3 近拍時的景深：對焦在鏡頭看的那一點，前後微微模糊（post.dof > 0 才做）
   4 調色：曝光、對比、飽和度、暗角，再轉成螢幕的顏色，最後加一點點雜訊讓漸層不會一條一條 */
(function () {
  'use strict';
  const D = window.Deck, T = window.THREE, P = D.post = {};

  D.param('post.exposure', 1.0, 0.5);
  D.param('post.bloom', 0.85, 0.5);
  D.param('post.dof', 0, 0.45);          // 0 = 全部清楚；1 = 近拍的淺景深
  D.param('post.vig', 0.22, 0.5);

  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const mk = (fs, uniforms, add) => new T.ShaderMaterial({
    vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false,
    blending: add ? T.AdditiveBlending : T.NoBlending, transparent: !!add,
  });
  const LEVELS = 6;
  let rtScene = null, rtDepth = null, rtDof = null, mips = [], quad, qScene, qCam, mDown, mUp, mFinal, mDof, mDepth, W = 0, H = 0;

  P.init = () => {
    qScene = new T.Scene();
    qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), null);
    quad.frustumCulled = false;
    qScene.add(quad);

    mDown = mk(`
      uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst, uThresh; varying vec2 vUv;
      vec3 S(float x, float y){ return texture2D(tSrc, vUv + vec2(x, y) * uTexel).rgb; }
      float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
      void main(){
        vec3 a = S(-2., 2.), b = S(0., 2.), c = S(2., 2.), d = S(-2., 0.), e = S(0., 0.), f = S(2., 0.), g = S(-2., -2.), h = S(0., -2.), i = S(2., -2.);
        vec3 j = S(-1., 1.), k = S(1., 1.), l = S(-1., -1.), m = S(1., -1.);
        vec3 col;
        if (uFirst > 0.5) {
          vec3 g0 = (a + b + d + e) * 0.25, g1 = (b + c + e + f) * 0.25, g2 = (d + e + g + h) * 0.25, g3 = (e + f + h + i) * 0.25, g4 = (j + k + l + m) * 0.25;
          float w0 = 0.125 / (1.0 + lum(g0)), w1 = 0.125 / (1.0 + lum(g1)), w2 = 0.125 / (1.0 + lum(g2)), w3 = 0.125 / (1.0 + lum(g3)), w4 = 0.5 / (1.0 + lum(g4));
          col = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4);
          float br = max(col.r, max(col.g, col.b)), knee = uThresh * 0.6;
          float soft = clamp(br - uThresh + knee, 0.0, 2.0 * knee);
          soft = soft * soft / (4.0 * knee + 1e-4);
          col *= max(soft, br - uThresh) / max(br, 1e-4);
        } else {
          col = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
        }
        gl_FragColor = vec4(max(col, 0.0), 1.0);
      }`, { tSrc: { value: null }, uTexel: { value: new T.Vector2() }, uFirst: { value: 0 }, uThresh: { value: 0.9 } });

    mUp = mk(`
      uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uGain; varying vec2 vUv;
      void main(){
        vec2 d = uTexel;
        vec3 s = texture2D(tSrc, vUv).rgb * 4.0;
        s += (texture2D(tSrc, vUv + vec2(d.x, 0.)).rgb + texture2D(tSrc, vUv - vec2(d.x, 0.)).rgb + texture2D(tSrc, vUv + vec2(0., d.y)).rgb + texture2D(tSrc, vUv - vec2(0., d.y)).rgb) * 2.0;
        s += texture2D(tSrc, vUv + d).rgb + texture2D(tSrc, vUv - d).rgb + texture2D(tSrc, vUv + vec2(d.x, -d.y)).rgb + texture2D(tSrc, vUv + vec2(-d.x, d.y)).rgb;
        gl_FragColor = vec4(s / 16.0 * uGain, 1.0);
      }`, { tSrc: { value: null }, uTexel: { value: new T.Vector2() }, uGain: { value: 1 } }, true);

    /* 景深：照深度算模糊程度，用一圈取樣把不在焦點上的地方模糊 */
    mDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    mDof = mk(`
      #include <packing>
      uniform sampler2D tSrc, tDepth; uniform vec2 uTexel; uniform float uNear, uFar, uFocus, uRange, uMax; varying vec2 vUv;
      float viewZ(vec2 uv){ float d = unpackRGBAToDepth(texture2D(tDepth, uv)); return -perspectiveDepthToViewZ(d, uNear, uFar); }
      float coc(float z){ return clamp(abs(z - uFocus) / max(uFocus * uRange, 1e-5) - 0.35, 0.0, 1.0); }
      void main(){
        float c0 = coc(viewZ(vUv));
        vec3 acc = texture2D(tSrc, vUv).rgb; float wsum = 1.0;
        float rad = c0 * uMax;
        if (rad > 0.6) {
          for (int i = 1; i <= 16; i++) {
            float fi = float(i), a = fi * 2.39996323, r = sqrt(fi / 16.0) * rad;
            vec2 uv = vUv + vec2(cos(a), sin(a)) * r * uTexel;
            float cs = coc(viewZ(uv));
            float w = smoothstep(0.0, 1.0, cs * uMax / max(r, 0.5));
            acc += texture2D(tSrc, uv).rgb * w; wsum += w;
          }
        }
        gl_FragColor = vec4(acc / wsum, c0);
      }`, { tSrc: { value: null }, tDepth: { value: null }, uTexel: { value: new T.Vector2() }, uNear: { value: 0.1 }, uFar: { value: 100 }, uFocus: { value: 1 }, uRange: { value: 0.5 }, uMax: { value: 9 } });

    mFinal = mk(`
      uniform sampler2D tScene, tBloom, tDof; uniform float uBloom, uExposure, uVig, uTime, uDof; varying vec2 vUv;
      /* AgX 色調對應（和 Blender 預覽用的一樣，亮的燈不會變成一片死橘色；程式取自 three.js r160） */
      vec3 agxContrast(vec3 x){ vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; }
      vec3 agx(vec3 color){
        const mat3 toRec2020 = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.0880), vec3(0.0433, 0.0113, 0.8956));
        const mat3 fromRec2020 = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
        const mat3 inset = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
        const mat3 outset = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
        const float minEv = -12.47393, maxEv = 4.026069;
        color = inset * (toRec2020 * color);
        color = clamp((log2(max(color, 1e-10)) - minEv) / (maxEv - minEv), 0.0, 1.0);
        color = outset * agxContrast(color);
        color = pow(max(vec3(0.0), color), vec3(2.2));
        return clamp(fromRec2020 * color, 0.0, 1.0);
      }
      float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      void main(){
        vec3 col = texture2D(tScene, vUv).rgb;
        if (uDof > 0.5) { vec4 d = texture2D(tDof, vUv); col = mix(col, d.rgb, smoothstep(0.03, 0.45, d.a)); }
        col += texture2D(tBloom, vUv).rgb * uBloom;
        vec2 q = (vUv - 0.5) * vec2(1.0, 0.82);
        col *= 1.0 - uVig * smoothstep(0.30, 0.95, length(q) * 1.35);
        col = agx(col * uExposure * 2.3);
        /* 稍微加一點對比和飽和度（相當於 Blender 的 Medium High Contrast） */
        col = pow(col, vec3(1.16));
        float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = clamp(mix(vec3(l), col, 1.03), 0.0, 1.0);
        col = mix(col * 12.92, 1.055 * pow(col, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));
        col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
        gl_FragColor = vec4(col, 1.0);
      }`, { tScene: { value: null }, tBloom: { value: null }, tDof: { value: null }, uDof: { value: 0 }, uBloom: { value: 0.85 }, uExposure: { value: 1 }, uVig: { value: 0.22 }, uTime: { value: 0 } });
  };

  P.resize = (w, h, pr) => {
    const nw = Math.max(2, Math.round(w * pr)), nh = Math.max(2, Math.round(h * pr));
    if (nw === W && nh === H) return;
    W = nw; H = nh;
    if (rtScene) { rtScene.dispose(); rtDof.dispose(); rtDepth.dispose(); mips.forEach(m => m.dispose()); }
    const opt = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false };
    rtScene = new T.WebGLRenderTarget(W, H, Object.assign({}, opt, { depthBuffer: true, samples: pr >= 1.75 ? 2 : 4 }));
    rtDof = new T.WebGLRenderTarget(Math.round(W / 2), Math.round(H / 2), opt);
    rtDepth = new T.WebGLRenderTarget(Math.round(W / 2), Math.round(H / 2), { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
    mips = [];
    let mw = Math.round(W / 2), mh = Math.round(H / 2);
    for (let i = 0; i < LEVELS; i++) {
      mips.push(new T.WebGLRenderTarget(Math.max(2, mw), Math.max(2, mh), opt));
      mw = Math.round(mw / 2); mh = Math.round(mh / 2);
    }
  };

  const pass = (r, mat, target) => { quad.material = mat; r.setRenderTarget(target); r.render(qScene, qCam); };

  P.render = (r, scene, cam) => {
    r.setRenderTarget(rtScene);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(scene, cam);

    const src = rtScene.texture;
    /* 景深自動跟著鏡頭距離：近拍（1 公尺內）最明顯，室內看閘道時只帶一點，戶外不做 */
    const dd = D.world.dist || 100;
    const auto = Math.max(1 - D.smooth(D.seg(dd, 0.35, 1.3)), 0.20 * (1 - D.smooth(D.seg(dd, 3.2, 7.5))));
    const dof = Math.max(D.v('post.dof'), auto);
    if (dof > 0.02) {
      /* 另外用半解析度畫一張深度（天空和半透明的東西不畫進去） */
      const sky = D.world.sky.visible;
      D.world.sky.visible = false;
      scene.overrideMaterial = mDepth;
      r.setRenderTarget(rtDepth);
      r.setClearColor(0xffffff, 1);
      r.clear();
      r.render(scene, cam);
      scene.overrideMaterial = null;
      D.world.sky.visible = sky;
      mDof.uniforms.tSrc.value = src;
      mDof.uniforms.tDepth.value = rtDepth.texture;
      mDof.uniforms.uTexel.value.set(1 / W, 1 / H);
      mDof.uniforms.uNear.value = cam.near; mDof.uniforms.uFar.value = cam.far;
      mDof.uniforms.uFocus.value = D.world.dist;
      mDof.uniforms.uRange.value = 0.55;
      mDof.uniforms.uMax.value = 11 * dof * (H / 1080);
      pass(r, mDof, rtDof);
    }

    /* 光暈：一路縮小，再一路放大疊回來 */
    for (let i = 0; i < LEVELS; i++) {
      const from = i === 0 ? src : mips[i - 1].texture;
      const fw = i === 0 ? W : mips[i - 1].width, fh = i === 0 ? H : mips[i - 1].height;
      mDown.uniforms.tSrc.value = from;
      mDown.uniforms.uTexel.value.set(1 / fw, 1 / fh);
      mDown.uniforms.uFirst.value = i === 0 ? 1 : 0;
      pass(r, mDown, mips[i]);
    }
    r.autoClear = false;
    for (let i = LEVELS - 1; i > 0; i--) {
      mUp.uniforms.tSrc.value = mips[i].texture;
      mUp.uniforms.uTexel.value.set(1 / mips[i].width, 1 / mips[i].height);
      mUp.uniforms.uGain.value = 1.0;
      pass(r, mUp, mips[i - 1]);
    }
    r.autoClear = true;

    mFinal.uniforms.tScene.value = src;
    mFinal.uniforms.tDof.value = rtDof.texture;
    mFinal.uniforms.uDof.value = dof > 0.02 ? 1 : 0;
    mFinal.uniforms.tBloom.value = mips[0].texture;
    mFinal.uniforms.uBloom.value = D.v('post.bloom') * 0.16;
    mFinal.uniforms.uExposure.value = D.v('post.exposure');
    mFinal.uniforms.uVig.value = D.v('post.vig');
    mFinal.uniforms.uTime.value = D.EXPORT ? 0.37 : (D.time || 0);
    pass(r, mFinal, null);
  };
})();
