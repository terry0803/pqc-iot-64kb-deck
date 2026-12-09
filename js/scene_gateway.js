/* 屋內的邊界閘道、本機原型的監控螢幕、三道信任邊界（TB1～TB3）、閘道到雲端的光橋。
   位置和出現的時機沿用 Gemini 版；12/03 第三輪把畫面重做：玄關櫃、客廳是 Blender 烘焙的（villa.js），
   這裡只畫放在櫃子上的閘道和螢幕，還有光的效果。 */
(function () {
  'use strict';
  const D = window.Deck, T = window.THREE;
  const G = D.GW = {};
  const hdr = (r, g, b, k) => new T.Color().setRGB(r * k, g * k, b * k, T.LinearSRGBColorSpace);

  const GW_POS = new T.Vector3(0.0, 0.96, -6.4);
  const CLOUD_POS = new T.Vector3(0, 62, -1200);
  const TOP = 0.91;      // 玄關櫃的頂面高度

  D.param('gw.show', 1, 0.45);
  D.param('gw.tb', 0, 0.5);       // 三道信任邊界的光環
  D.param('gw.up', 0, 0.55);      // 閘道到雲端的光橋

  G.topPos = () => [GW_POS.x, GW_POS.y + 0.14, GW_POS.z];
  /* 三道信任邊界畫在資料真的跨過去的地方：
     TB1 門鎖 → 閘道那一段無線電（玄關中間）、TB2 閘道本身、TB3 閘道連出屋外的地方（後面那面落地窗） */
  const TB1_POS = new T.Vector3(0.27, 1.32, -3.2), TB3_POS = new T.Vector3(0.0, 2.45, -12.0);
  G.tb1Pos = () => [TB1_POS.x + 0.75, TB1_POS.y + 0.6, TB1_POS.z];
  G.tb2Pos = () => [GW_POS.x - 0.66, GW_POS.y + 0.6, GW_POS.z];
  G.tb3Pos = () => [TB3_POS.x + 0.85, TB3_POS.y + 0.7, TB3_POS.z];

  /* 監控螢幕的畫面：本機原型的三個程式和測試結果（數字都從 data.js 來） */
  function makeMonitorTex() {
    const es = D.DATA.edge_proxy.summary;
    const c = document.createElement('canvas');
    c.width = 1280; c.height = 800;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, 800);
    bg.addColorStop(0, '#0A1220'); bg.addColorStop(1, '#060B14');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1280, 800);
    g.fillStyle = '#5BE7D6';
    g.font = '600 28px "Consolas", "Microsoft JhengHei", sans-serif';
    g.fillText('三節點原型 · UDP / TCP 加密攻防測試', 60, 84);
    g.fillStyle = 'rgba(91,231,214,0.25)';
    g.fillRect(60, 104, 1160, 2);

    const nodes = [
      { x: 60,  t: '門鎖（64 KB）', s: `AES-256-GCM　${es.local_frame_bytes_min}～${es.local_frame_bytes_max} B`, col: '#38D39F' },
      { x: 465, t: '邊界閘道', s: `交握金鑰與簽章　${es.upstream_handshake_crypto_bytes.toLocaleString('en-US')} B`, col: '#F5B041' },
      { x: 870, t: '雲端伺服器', s: 'ML-DSA-44 雙向驗章', col: '#5EA6FF' },
    ];
    nodes.forEach(n => {
      g.fillStyle = 'rgba(18, 30, 50, 0.95)';
      g.strokeStyle = n.col; g.lineWidth = 3;
      g.beginPath(); g.roundRect(n.x, 150, 350, 160, 14); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.font = '700 34px "Microsoft JhengHei", sans-serif';
      g.fillText(n.t, n.x + 24, 216);
      g.fillStyle = n.col;
      g.font = '600 24px "Consolas", "Microsoft JhengHei", sans-serif';
      g.fillText(n.s, n.x + 24, 268);
    });
    g.strokeStyle = '#6FF5E8'; g.lineWidth = 4; g.fillStyle = '#6FF5E8';
    for (const ax of [415, 820]) {
      g.beginPath(); g.moveTo(ax, 230); g.lineTo(ax + 38, 230); g.stroke();
      g.beginPath(); g.moveTo(ax + 46, 230); g.lineTo(ax + 32, 220); g.lineTo(ax + 32, 240); g.closePath(); g.fill();
    }

    g.fillStyle = '#38D39F';
    g.font = '700 124px "Consolas", sans-serif';
    const score = `${es.tests_passed} / ${es.tests_total}`;
    g.fillText(score, 60, 500);
    const sw = g.measureText(score).width;
    g.fillStyle = '#E8F2FF';
    g.font = '700 40px "Microsoft JhengHei", sans-serif';
    g.fillText('項功能與攻防測試通過', 60 + sw + 30, 452);
    g.fillStyle = '#9FB6D4';
    g.font = '500 28px "Microsoft JhengHei", sans-serif';
    g.fillText(`正常通訊 ${es.legit_delivered} 筆全數送達 · 攔截 ${es.attack_packets_blocked} 個攻擊封包`, 60 + sw + 30, 500);

    const n = es.tests_total, bw = (1160 - (n - 1) * 12) / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = '#38D39F';
      g.beginPath(); g.roundRect(60 + i * (bw + 12), 600, bw, 54, 8); g.fill();
      g.fillStyle = '#061218';
      g.font = '700 24px "Consolas", sans-serif';
      g.textAlign = 'center';
      g.fillText(`T${i + 1}`, 60 + i * (bw + 12) + bw / 2, 636);
      g.textAlign = 'left';
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  /* 櫃面上的接觸陰影（閘道和螢幕不是烘焙的，補一塊柔和的影子才不會像浮在上面） */
  function blobShadow(w, d, x, z, op) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    gr.addColorStop(0, `rgba(0,0,0,${op})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, TOP + 0.002, z);
    m.renderOrder = 2;
    return m;
  }

  let tbGrp, tbParts = [], upGrp, upMats = [], upBeads = [], hsmCore, ledRing;

  D.props.push({
    init(scene) {
      const root = new T.Group();
      scene.add(root);

      /* 1. 閘道本體：陽極處理的鋁殼圓盤，腰上一圈狀態燈，頂上玻璃罩裡是金鑰保管核心（HSM） */
      const gw = new T.Group();
      gw.position.copy(GW_POS);
      root.add(gw);
      const alu = new T.MeshPhysicalMaterial({ color: 0x2A3340, metalness: 0.92, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 1.3 });
      const prof = [[0, -0.05], [0.235, -0.05], [0.252, -0.044], [0.262, -0.03], [0.262, 0.012], [0.254, 0.03], [0.236, 0.042], [0.205, 0.046], [0.17, 0.046], [0.16, 0.040], [0, 0.040]].map(p => new T.Vector2(p[0], p[1]));
      const body = new T.Mesh(new T.LatheGeometry(prof, 72), alu);
      gw.add(body);
      ledRing = new T.Mesh(new T.TorusGeometry(0.2635, 0.0045, 10, 96), new T.MeshBasicMaterial({ color: hdr(0.25, 1.0, 0.72, 3.2), fog: false }));
      ledRing.rotation.x = Math.PI / 2; ledRing.position.y = -0.012;
      gw.add(ledRing);
      const foot = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.008, 48), new T.MeshStandardMaterial({ color: 0x0A0C10, roughness: 0.9 }));
      foot.position.y = -0.049;
      gw.add(foot);
      hsmCore = new T.Mesh(new T.OctahedronGeometry(0.058, 0), new T.MeshStandardMaterial({ color: 0xF5B041, emissive: hdr(1.0, 0.62, 0.18, 1.6), metalness: 0.5, roughness: 0.25 }));
      hsmCore.position.y = 0.118;
      gw.add(hsmCore);
      const dome = new T.Mesh(new T.SphereGeometry(0.155, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.16, envMapIntensity: 2.2, depthWrite: false }));
      dome.position.y = 0.040;
      dome.renderOrder = 6;
      gw.add(dome);
      root.add(blobShadow(1.0, 1.0, GW_POS.x, GW_POS.z, 0.55));
      /* 閘道在櫃面上照出來的一小圈綠光 */
      const gl = new T.PointLight(0x45F0B0, 0.5, 1.6, 2.0);
      gl.position.set(GW_POS.x, TOP + 0.06, GW_POS.z + 0.2);
      root.add(gl);

      /* 2. 監控螢幕：薄邊框，放在櫃子右邊 */
      const mon = new T.Group();
      mon.position.set(1.12, 1.30, -6.42);
      mon.rotation.y = -0.18;
      root.add(mon);
      const dark = new T.MeshPhysicalMaterial({ color: 0x14181E, metalness: 0.85, roughness: 0.35, envMapIntensity: 1.0 });
      mon.add(new T.Mesh(new T.BoxGeometry(1.15, 0.73, 0.022), dark));
      const scr = new T.Mesh(new T.PlaneGeometry(1.11, 0.69), new T.MeshBasicMaterial({ map: makeMonitorTex(), color: hdr(1, 1, 1, 1.35), fog: false }));
      scr.position.z = 0.0115;
      mon.add(scr);
      const neck = new T.Mesh(new T.BoxGeometry(0.07, 0.34, 0.02), dark);
      neck.position.set(0, -0.26, -0.03);
      mon.add(neck);
      const base = new T.Mesh(new T.BoxGeometry(0.36, 0.012, 0.2), dark);
      base.position.set(0, TOP + 0.006 - 1.30, 0.0);
      mon.add(base);
      root.add(blobShadow(0.9, 0.5, 1.12, -6.42, 0.5));

      /* 3. 三道信任邊界（示意的線，不是實體）：各畫在資料跨過去的那個位置。
            TB1：門鎖到閘道的無線電，一圈青綠色的環套在那道光束上；
            TB2：閘道本身，琥珀色的罩子；
            TB3：閘道連到外網，一圈藍色的環套在往雲端的光束穿出落地窗的地方 */
      tbGrp = new T.Group();
      root.add(tbGrp);
      const line = (rgb, k) => new T.MeshBasicMaterial({ color: hdr(rgb[0], rgb[1], rgb[2], k), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, fog: false });
      const ringAt = (pos, r, mat, tilt) => {
        const g = new T.Group();
        g.position.copy(pos);
        g.add(new T.Mesh(new T.TorusGeometry(r, 0.032, 10, 96), mat));
        const fillMat = mat.clone(); fillMat.color.multiplyScalar(0.16); fillMat.blending = T.AdditiveBlending;
        g.add(new T.Mesh(new T.CircleGeometry(r, 64), fillMat));
        if (tilt) g.rotation.y = tilt;
        tbGrp.add(g);
        return fillMat;
      };
      const tb1Mat = line([0.25, 1.0, 0.85], 2.2);
      const tb1Fill = ringAt(TB1_POS, 0.98, tb1Mat, 0.09);          // 光束從門口斜斜過來，環跟著轉一點
      const tb2Mat = new T.MeshBasicMaterial({ color: hdr(1.0, 0.62, 0.18, 1.0), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false });
      const tb2Shell = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, 1.05, 48, 1, true), tb2Mat);
      tb2Shell.position.set(GW_POS.x, GW_POS.y + 0.47, GW_POS.z);
      tbGrp.add(tb2Shell);
      const tb2Wire = new T.LineSegments(new T.EdgesGeometry(new T.CylinderGeometry(0.73, 0.73, 1.07, 16)), new T.LineBasicMaterial({ color: hdr(1.0, 0.68, 0.25, 2.4), transparent: true, opacity: 0 }));
      tb2Wire.position.copy(tb2Shell.position);
      tbGrp.add(tb2Wire);
      const tb3Mat = line([0.32, 0.62, 1.0], 2.4);
      const tb3Fill = ringAt(TB3_POS, 1.1, tb3Mat, 0);
      tbParts.push(tb1Mat, tb1Fill, tb2Mat, tb2Wire.material, tb3Mat, tb3Fill);

      /* 4. 閘道到雲端的光橋：兩股纏在一起（X25519 藍、ML-KEM-768 青綠），從閘道一路到對岸的主塔 */
      upGrp = new T.Group();
      root.add(upGrp);
      const spine = new T.CatmullRomCurve3([
        new T.Vector3(GW_POS.x, GW_POS.y + 0.1, GW_POS.z),
        new T.Vector3(GW_POS.x, 22, -90),
        new T.Vector3(2, 78, -460),
        new T.Vector3(0, 94, -860),
        CLOUD_POS,
      ]);
      [0, Math.PI].forEach((phaseOff, idx) => {
        const hPts = [];
        const steps = 220;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const p = spine.getPointAt(u);
          const env = Math.sin(u * Math.PI);
          const amp = env * env * 3.6 + 0.10;
          const ang = u * Math.PI * 10 + phaseOff;
          hPts.push(new T.Vector3(p.x + Math.cos(ang) * amp, p.y + Math.sin(ang) * amp * 0.55, p.z));
        }
        const curve = new T.CatmullRomCurve3(hPts);
        const rgb = idx === 0 ? [0.25, 1.0, 0.72] : [0.32, 0.62, 1.0];
        const mat = new T.MeshBasicMaterial({ color: hdr(rgb[0], rgb[1], rgb[2], 1.5), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false });
        const tube = new T.Mesh(new T.TubeGeometry(curve, 240, 0.26, 8, false), mat);
        upGrp.add(tube);
        upMats.push(mat);
        for (let b = 0; b < 5; b++) {
          const bead = new T.Mesh(
            new T.SphereGeometry(1.05, 12, 12),
            new T.MeshBasicMaterial({ color: hdr(rgb[0], rgb[1], rgb[2], 2.6), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })
          );
          upGrp.add(bead);
          upBeads.push({ mesh: bead, curve, phase: (b * 0.2 + idx * 0.1) % 1 });
        }
      });
    },

    update() {
      const t = D.EXPORT ? 2.2 : (D.time || 0);
      hsmCore.rotation.y = t * 1.1;
      hsmCore.rotation.x = Math.sin(t * 0.8) * 0.25;
      hsmCore.position.y = 0.118 + Math.sin(t * 1.3) * 0.006;

      /* 鏡頭還在屋裡、離得很近的時候先不畫（不然往上拉的時候會從圈圈中間穿過去），拉遠了才出現 */
      const tb = D.v('gw.tb') * D.smooth(D.seg(D.world.dist, 5, 10));
      tbGrp.visible = tb > 0.01;
      if (tbGrp.visible) {
        tbParts[0].opacity = tb * 0.95; tbParts[1].opacity = tb;
        tbParts[2].opacity = tb * 0.12; tbParts[3].opacity = tb * 0.9;
        tbParts[4].opacity = tb * 0.95; tbParts[5].opacity = tb;
      }

      const up = D.v('gw.up');
      upGrp.visible = up > 0.01;
      if (upGrp.visible) {
        for (const m of upMats) m.opacity = up * 0.9;
        for (const b of upBeads) {
          const u = (b.phase + t * 0.16) % 1;
          b.curve.getPointAt(u, b.mesh.position);
          b.mesh.material.opacity = up * 0.95;
        }
      }
    }
  });
})();
