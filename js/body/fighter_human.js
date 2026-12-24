'use strict';
/* ---------- building a human fighter: body, clothes, face, hair (the look itself is in looks.js) ---------- */
// small pictures printed on clothes (made once, shared)
const CLOTH_TEX = {};
// a checked collar: thin light lines over the cloth's colour
function plaidTex(col) {
  const k = 'plaid' + col;
  if (!CLOTH_TEX[k]) {
    const t = canvasTex(64, 64, (g, w, h) => {
      g.fillStyle = hexCss(col); g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 3, h); g.fillRect(0, i, w, 3); }
      g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 8; i < 64; i += 16) { g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); CLOTH_TEX[k] = t;
  }
  return CLOTH_TEX[k];
}
// a name tag sewn on the chest
function nameTagTex(name, col) {
  const k = 'tag' + name;
  if (!CLOTH_TEX[k]) CLOTH_TEX[k] = canvasTex(128, 48, (g, w, h) => {
    g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, w, h);
    g.strokeStyle = hexCss(col); g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = hexCss(col); g.font = '700 28px "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(name, w / 2, h / 2 + 1);
  });
  return CLOTH_TEX[k];
}
// 한길's backpack: a block of blue pixels
function pixelTex() {
  if (!CLOTH_TEX.pixel) {
    const P = ['#2a44a8', '#3b5fd6', '#4d7bff', '#6f95ff', '#24366e'];
    let seed = 11; const R = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const t = canvasTex(8, 8, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = P[Math.floor(R() * P.length)]; g.fillRect(x, y, 1, 1); } g.fillStyle = '#1a2a66'; g.fillRect(0, 0, 8, 1); g.fillRect(0, 7, 8, 1); g.fillRect(0, 0, 1, 8); g.fillRect(7, 0, 1, 8); });
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; CLOTH_TEX.pixel = t;
  }
  return CLOTH_TEX.pixel;
}
Object.assign(Fighter.prototype, {
  build() {
    const s = this.s;
    if (s.body === 'panda') { this.buildPanda(); return; }
    this.buildJoints();
    this.dress();
    this.buildHead(0.174, s.jaw || (s.female ? 0.4 : 0.34)); // (V8) jaw: how much the face narrows to the chin
    this.buildMakeover((x, y, out) => this.headPt(x, y, out));
    this.props = buildProps(this);
  },
  // (V7.2) the head and everything on it. All of it is in the head's own space (this.headC: its middle), carried by the head's bone
  buildHead(R, jaw, scale) {
    const s = this.s, hc = new THREE.Group(), meta = (FACE_META && FACE_META[this.faceId]) || {}, w = meta.w || HEAD_W; hc.position.set(0, 0.15, 0.006); this.j.head.add(hc);
    if (scale) hc.scale.set(...scale); else if (s.female) hc.scale.set(0.96, 0.97, 0.97);
    this.headC = hc; this.R = R; this.skull = { R, jaw, w };
    const on = { at: hc, bone: 'head', soft: true };
    this.skinPart(shapeHead(new THREE.SphereGeometry(R, 28, 20), R, jaw, w), s.skin, Object.assign({ o: 0.008 }, on));
    this.buildEars(on);
    this.buildFace(hc, R, jaw);
    this.buildHair();
    if (s.cheekbones) {
      // big cheekbones, kept apart from the baked head so they can swell for a blow (cheekPop)
      const skin = this.mat(s.skin, { gradientMap: GRAD_SOFT });
      this.cheeks = [1, -1].map(sx => {
        const g = new THREE.Group(); g.position.copy(this.headPt(sx * 0.114, -0.046, -0.022)); g.userData.sep = true; hc.add(g);
        const m = part(ell(0.035, 0.03, 0.036, true), skin, g, 0, 0, 0, 0.003); m.rotation.z = sx * 0.3; g.userData.sx = sx; return g;
      });
    }
    if (s.crown) this.buildCrown();
    if (s.pot) {
      // a dark clay pot sitting on the crown, light glaze running down from its lip
      const pm = this.mat(s.pot, { side: THREE.DoubleSide });
      part(lathe([[0.1, 0], [0.15, 0.06], [0.16, 0.12], [0.12, 0.2], [0.085, 0.25], [0.1, 0.285], [0.092, 0.29]], 22), pm, hc, 0, R * 0.82, -0.01, 0.01);
      const dm = this.mat(s.potDrip);
      part(new THREE.TorusGeometry(0.096, 0.012, 6, 22), dm, hc, 0, R * 0.82 + 0.285, -0.01, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; part(capsule(0.012, 0.01, 0.05 + (i % 3) * 0.025, 6), dm, hc, Math.sin(a) * 0.1, R * 0.82 + 0.27, Math.cos(a) * 0.1 - 0.01, 0); }
    }
  },
  // a point on the front of the head at x, y, pushed out a little
  headPt(x, y, out) { const h = this.skull, z = headZ(x, y, h.R, h.jaw, h.w); return new V3(x, y, (z === null ? 0 : z) + (out || 0)); },
  // an ear is one bowl: out from the head, over the rim, in to the hollow; narrower at the lobe
  buildEars(on) {
    const h = this.skull;
    for (const sx of [1, -1]) {
      const g = new THREE.Group(); g.position.set(sx * (h.R * h.w - 0.004), -0.02, -0.014); g.rotation.set(-0.16, -sx * 0.42, 0); this.headC.add(g);
      const f = a => { const y = Math.sin(a); return y < 0 ? 1 - 0.34 * y * y : 1 + 0.06 * y; };
      this.skinPart(loft([[0, 0.014, 0.022, 1], [0.01, 0.018, 0.029, 1], [0.0185, 0.0235, 0.037, 1.02], [0.0215, 0.0215, 0.035, 1.04], [0.0185, 0.0175, 0.029, 0.9], [0.012, 0.0125, 0.021, 0.8], [0.008, 0.007, 0.012, 0.72]]
        .map(([x, rz, ry, t], i) => ({ p: [sx * x, i > 3 ? 0.001 : 0, i > 3 ? 0.0025 : 0], r: [rz, ry], X: [0, 0, 1], Z: [0, 1, 0], f, t })), { seg: 12, cap: true }), this.s.skin, Object.assign({}, on, { at: g, o: 0.0045 }));
    }
  },
  // (V66) 야동's 여장, stage by stage: 1 blush and lipstick, 2 the wig and the ribbon, 3 the dress; 4–6 the 여장괴물 grows bigger,
  // its eyes start to glow, and at 6 the horns come through (the change itself plays in doDress)
  setDress(lvl, instant) {
    if (!this.makeover) return;
    lvl = Math.max(0, Math.min(6, lvl | 0));
    if (lvl === this.dressLvl) return;
    this.dressLvl = lvl;
    const [wig, bow, blush, horns] = this.makeover;
    if (lvl >= 3 && !this.frock) this.buildFrock(); if (this.frock) for (const m of this.frock) m.visible = lvl >= 3;
    blush.visible = lvl >= 1; wig.visible = bow.visible = lvl >= 2; horns.visible = lvl >= 6;
    this.j.scalp.scale.setScalar(lvl >= 2 ? 0.85 : 1); this.j.ahoge.scale.setScalar(lvl >= 2 ? 0.01 : 1); // his own hair tucked in under the wig
    this.sizeTo = [1, 1, 1, 1, 1.08, 1.16, 1.28][lvl];
    if (instant) this.applySize(this.sizeTo);
    this.eyeBase = lvl >= 5 ? (lvl - 4) * 0.45 : 0;
  },
  // the face: the portrait (default) or the painted cartoon face, with glasses only on the cartoon one
  buildFace(hc, R, jaw) {
    const s = this.s;
    const eyeY = -0.012;
    this.faceTex = { normal: drawFace(s, 'normal'), hurt: drawFace(s, 'hurt'), shout: drawFace(s, 'shout'), ko: drawFace(s, 'ko') };
    for (const t of Object.values(this.faceTex)) t.anisotropy = 4;
    this.faceMat = toon(0xffffff, { gradientMap: GRAD_SOFT, map: this.faceTex.normal, transparent: true, depthWrite: false });
    const fg = shapeHead(new THREE.SphereGeometry(R * 1.008, 26, 20, Math.PI / 2 - FACE.phi / 2, FACE.phi, FACE.th0, FACE.th1 - FACE.th0), R * 1.008, jaw, this.skull.w);
    this.toonFace = new THREE.Mesh(fg, this.faceMat); this.toonFace.renderOrder = 2; hc.add(this.toonFace);
    const fid = this.faceId || this.id, meta = FACE_META && FACE_META[fid];
    if (meta && FACE_IMG[fid]) {
      this.photoMat = toon(0xffffff, { gradientMap: GRAD_SOFT, map: photoFaceTex(fid), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      this.photoFace = new THREE.Mesh(photoFaceGeo(R, jaw, eyeY, meta.w, meta.nose), this.photoMat); this.photoFace.renderOrder = 2; hc.add(this.photoFace);
      this.photoEyeX = meta.eyeSep * FACE_K.size / 2;
    }
    if (meta && meta.arm) for (const [i, sx] of [[0, -1], [1, 1]]) { // (V7.2) his glasses are in the photo; their arms run on from there back over the ears
      const [u, v] = meta.arm[i], x = (u - 0.5) * FACE_K.size, y = eyeY - (v - FACE_K.eyeIY) * FACE_K.size, a = this.headPt(x, y, 0.004), ex = this.skull.w * R, z = k => lerp(a.z, -0.012, k), o = { at: hc, bone: 'head', o: 0 };
      const over = k => { const zz = z(k), q = Math.sqrt(Math.max(0, 1 - zz * zz / (R * R))); return sx * Math.max(Math.abs(lerp(x, sx * (ex + 0.007), k)), ex * q + 0.0045); };
      this.skinPart(strand([0, 0.2, 0.45, 0.72, 1].map(k => [over(k), lerp(y, 0.012, k), z(k)]).concat([[sx * (ex + 0.006), 0.002, -0.03], [sx * (ex + 0.002), -0.024, -0.036]]), () => [0.0028, 0.0022], { up: [sx, 0, 0], rows: 11, seg: 5 }), s.frame || 0x9a9286, o);
    }
    if (s.glasses) {
      const gl = new THREE.Group(); gl.userData.sep = true; hc.add(gl); this.glasses = gl;
      const frame = this.mat(s.frame || 0x777777), box = s.glasses === 'rect';
      for (const sx of [1, -1]) {
        const p = this.headPt(sx * 0.058, 0.002, 0.012), rim = part(new THREE.TorusGeometry(0.043, box ? 0.0065 : 0.0032, 6, 26), frame, gl, p.x, p.y, p.z, 0); rim.rotation.y = sx * 0.3;
        if (box) rim.scale.set(1.14, 0.84, 1);
        const q = this.headPt(sx * 0.108, 0.006, 0.004); part(strand([q, [sx * (this.skull.w * R + 0.005), 0.01, 0.03], [sx * (this.skull.w * R + 0.007), 0.012, -0.02]], () => [0.0028, 0.0022], { up: [1, 0, 0], rows: 5, seg: 5 }), frame, gl, 0, 0, 0, 0);
      }
      const b = this.headPt(0, 0.01, 0.014); part(strand([[-0.017, 0.006, b.z - 0.003], [0, 0.011, b.z], [0.017, 0.006, b.z - 0.003]], () => [0.0028, 0.0028], { rows: 5, seg: 5 }), frame, gl, 0, 0, 0, 0);
    }
    this.eyeMat = new THREE.SpriteMaterial({ map: TEX.glow, color: s.eye, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    this.eyeGlows = [1, -1].map(sx => { const sp = new THREE.Sprite(this.eyeMat); sp.position.set(sx * 0.058, eyeY + 0.01, 0.17); sp.scale.set(0.09, 0.09, 1); sp.userData.sx = sx; hc.add(sp); return sp; });
    this.applyFace();
  },
  // 제웅: the cheekbones swell up for a blow and settle back (k: how big at the peak)
  cheekPop(ms, k) {
    if (!this.cheeks) return;
    const c = this.cheeks, top = k || 1.3;
    go(tween(ms || 420, (x, p) => { const s = 1 + Math.sin(Math.min(1, p * 1.5) * Math.PI) * top; for (const m of c) m.scale.setScalar(s); }, EASE.lin));
  },
  // the cheekbone nearer the target (or the head when there are none)
  cheekPos(D, out) {
    out = out || new V3();
    if (!this.cheeks) return this.headPos(out);
    let best = null, bd = Infinity; const t = D ? D.chestPos() : null, w = new V3();
    for (const m of this.cheeks) { m.getWorldPosition(w); const dd = t ? w.distanceToSquared(t) : 0; if (dd < bd) { bd = dd; best = w.clone(); } }
    return out.copy(best);
  },
  applyFace() {
    const photo = FACE_MODE.photo && !!this.photoFace;
    if (this.photoFace) this.photoFace.visible = photo;
    if (this.toonFace) this.toonFace.visible = !photo;
    if (this.glasses) this.glasses.visible = !photo;
    if (this.eyeGlows) for (const sp of this.eyeGlows) sp.position.x = sp.userData.sx * (photo ? this.photoEyeX : 0.058);
  },
  buildHair() {
    const s = this.s, hc = this.headC, H = this.skull, S = HAIR[this.id] || HAIR[this.faceId] || HAIR.yuta, on = { at: hc, bone: 'scalp' };
    // all of it hangs from a bone of its own, so it can go flat under a wig (setDress); its ends from a loose one, so they swing
    const own = this.G('scalp', this.j.head, 0, 0.15, 0); this.dynBone('hair', own, 0, -0.02, 0, { tip: new V3(0, 0.24, 0), k: 130, c: 9, bend: 0.4, lim: 0.11 });
    const tint = new THREE.Color(S.tint || s.hair), g0 = tint.r * 0.3 + tint.g * 0.59 + tint.b * 0.11; if (g0 < 0.11 && !S.tint) tint.lerp(new THREE.Color(g0, g0, g0 * 1.06), 0.65); // black hair stays black in the light
    const seed = [...this.faceId].reduce((a, c) => a + c.charCodeAt(0), 7);
    for (const g of hairGeos(H, S, seed)) this.skinPart(g.geo, tint, Object.assign({ o: g.o, fine: g.fine }, on));
    const sauce = s.noodle && new THREE.Color(s.noodle).lerp(new THREE.Color(0x35231a), 0.45); // (black bean sauce)
    if (s.noodle) for (const g of noodleGeos(H, seed)) this.skinPart(g.geo, sauce, Object.assign({ o: g.o, fine: g.fine }, on));
    if (S.ahoge) { // the strand that never lies down, on a loose bone of its own
      const p = skullPt(H, 150, 82, 0.02).p.toArray(); this.dynBone('ahoge', own, p[0], p[1], p[2], { tip: new V3(0, 0.12, 0), k: 60, c: 3.2, bend: 1.1, lim: 0.6 });
      for (const [dx, L, w] of [[1, 1, 0.0135]]) this.skinPart(strand([[p[0], p[1] - 0.02, p[2]], [p[0] - dx * 0.006, p[1] + 0.05 * L, p[2] - 0.004], [p[0] + dx * 0.018, p[1] + 0.105 * L, p[2] + 0.012], [p[0] + dx * 0.066 * L, p[1] + 0.118 * L, p[2] + 0.034], [p[0] + dx * 0.098 * L, p[1] + 0.082 * L, p[2] + 0.044]],
        t => [w * (0.6 + 0.6 * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.6)) * (1 - Math.pow(t, 3)) + 0.0008, w * 0.45 * (1 - t * 0.8)], { rows: 11, seg: 6, up: [0, 0.4, 1], w: t => mixW('scalp', 'ahoge', smooth(0.05, 0.5, t)), t: t => 1.3 + 1.2 * Math.exp(-Math.pow((t - 0.55) / 0.2, 2)) }), tint, Object.assign({ o: 0.005 }, on));
    }
    if (s.band && s.hairStyle === 'headband') this.buildBand();
    if (s.headset) this.buildHeadset();
    if (s.beret) this.buildBeret();
  },
  // 한길: a wide black stretch band, high over the forehead and down behind the ears, soft folds round it, his hair standing up behind it
  buildBand() {
    const H = this.skull, n = 48, rows = [[0, 0.004, 0.75], [0.05, 0.016, 0.95], [0.3, 0.021, 1.25], [0.55, 0.023, 1.6], [0.8, 0.022, 1.15], [0.95, 0.018, 0.9], [1, 0.008, 0.7]], pos = [], uv = [], idx = [], tone = [];
    for (const [t, o, q] of rows) for (let k = 0; k <= n; k++) {
      const a = -180 + 360 * k / n, f = (1 + Math.cos(a * DEG)) / 2, lo = lerp(-19, 34, Math.pow(f, 0.8)), hi = lerp(9, 88, Math.pow(f, 0.9)), fold = Math.sin(t * 15 + Math.sin(a * DEG * 2) * 1.6);
      const p = skullPt(H, a, lerp(lo, hi, t), o + 0.0022 * fold * (t > 0 && t < 1 ? 1 : 0) + 0.004 * Math.sin(a * DEG) * Math.sin(a * DEG)).p; pos.push(p.x, p.y, p.z); uv.push(k / n, t); tone.push(q * (1 + 0.2 * fold));
    }
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * (n + 1) + k, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.tone = tone; g.userData.keep = true;
    const c = new THREE.Color(this.s.band); this.skinPart(g, c.lerp(new THREE.Color(0x1a1a1e), 0.6), { at: this.headC, bone: 'head', o: 0.006 });
  },
  // 예성: a gaming headset: a padded band over the hair, a cushion and a shell on each ear, the mic on its arm
  buildHeadset() {
    const g = new THREE.Group(); this.headC.add(g); g.position.set(0, -0.018, -0.012);
    const o = { at: g, bone: 'head', o: 0.005 }, x0 = this.skull.w * this.R + 0.022, dark = 0x1b1b21, arc = (r, y1, a0, a1, n) => range(a0, a1, n).map(a => [Math.cos(a) * r, Math.sin(a) * y1, 0]);
    this.skinPart(strand(arc(x0 + 0.024, 0.274, -0.05, Math.PI + 0.05, 13), () => [0.021, 0.007], { up: (t, p) => p, rows: 25, seg: 8, n: 3, t: t => 1.1 + 0.8 * Math.exp(-Math.pow((t - 0.5) / 0.16, 2)) }), dark, o);
    this.skinPart(strand(arc(x0 + 0.015, 0.264, 0.9, Math.PI - 0.9, 9), () => [0.0135, 0.008], { up: (t, p) => p, rows: 13, seg: 8 }), 0x34343e, Object.assign({}, o, { o: 0 }));
    for (const sx of [1, -1]) {
      const cup = L => loft(L.map(([x, r, t]) => ({ p: [sx * (x0 + x), 0, 0], r: [r * 0.86, r], X: [0, 0, 1], Z: [0, 1, 0], n: 2.4, t })), { seg: 20, cap: true });
      this.skinPart(cup([[-0.02, 0.038, 0.8], [-0.018, 0.05, 1], [-0.006, 0.054, 1.2], [0.006, 0.05, 0.9]]), 0x2f2f38, o); // the cushion
      this.skinPart(cup([[0.004, 0.05, 0.9], [0.01, 0.054, 1.3], [0.024, 0.052, 1.5], [0.034, 0.042, 1.2], [0.036, 0.03, 0.8], [0.033, 0.026, 0.9], [0.037, 0.02, 1.6], [0.038, 0.004, 1.4]]), dark, o);
      this.skinPart(loft([0.0265, 0.031, 0.0265].map((r, i) => ({ p: [sx * (x0 + 0.0355 + (i === 1 ? 0.0015 : 0)), 0, 0], r: [(r + (i ? 0.004 * (i - 1) : 0)) * 0.86, r + (i ? 0.004 * (i - 1) : 0)], X: [0, 0, 1], Z: [0, 1, 0] })), { seg: 20 }), 0xd8453c, Object.assign({}, o, { o: 0, fine: true })); // a red ring
    }
    const m = [[x0 + 0.012, -0.03, 0.03], [x0 + 0.006, -0.075, 0.07], [x0 - 0.022, -0.105, 0.115], [x0 - 0.062, -0.112, 0.152]];
    this.skinPart(strand(m, () => [0.0042, 0.0042], { rows: 9, seg: 6 }), dark, Object.assign({}, o, { o: 0.0025 }));
    this.skinPart(dot(0.013, 0.011, 0.011, 10), 0x0e0e12, Object.assign({}, o, { pos: m[3], o: 0.003 }));
  },
  // 코윤: a full red beret, its crown pulled over to his left, the leather band round the head, the stalk on top
  buildBeret() {
    const h = this.skull, g = new THREE.Group(); this.headC.add(g); g.position.set(0.004, 0.09, -0.012); g.rotation.set(-0.2, 0, -0.17);
    const o = { at: g, bone: 'head', o: 0.007 }, W = h.R * h.w + 0.012, D = h.R + 0.012, red = new THREE.Color(this.s.beret).lerp(new THREE.Color(0xa80f1c), 0.75), fold = k => a => 1 + k * (0.5 + 0.5 * Math.sin(a * 9 + 1.5)) * (0.4 + 0.6 * Math.max(0, -Math.cos(a)));
    this.skinPart(loft([[-0.012, 0.97, 0.7], [-0.012, 1.02, 0.9], [0.012, 1.02, 1.05], [0.016, 0.99, 0.8]].map(([y, k, t]) => ({ p: [0, y, 0], r: [W * k * 0.97, D * k * 0.97], t })), { seg: 30 }), 0x3a0f1c, Object.assign({}, o, { o: 0.004 }));
    // [height, size, how far it hangs over to the side, shade]: out over the band, round the brim, up and in to the stalk
    const L = [[0.012, 0.98, 0, 0.62], [0.009, 1.1, 0.008, 0.7], [0.016, 1.22, 0.022, 0.82], [0.038, 1.28, 0.032, 0.95], [0.066, 1.24, 0.034, 1.1], [0.09, 1.08, 0.028, 1.25], [0.107, 0.82, 0.02, 1.35], [0.116, 0.52, 0.012, 1.25], [0.119, 0.25, 0.007, 1.1], [0.119, 0.05, 0.006, 1]];
    this.skinPart(loft(L.map(([y, k, x, t]) => ({ p: [x, y - x * 0.35, -x * 0.25], r: [W * k, D * k * 0.98], t, f: fold(y < 0.06 ? 0.035 : 0.02), X: [0.985, -0.17 * Math.min(1, x * 24), 0] })), { seg: 27, cap: true }), red, o);
    this.skinPart(strand([[0.006, 0.112, 0], [0.007, 0.128, -0.001], [0.013, 0.142, -0.003]], t => [0.0055 - t * 0.0015, 0.0055 - t * 0.0015], { rows: 4, seg: 6 }), red, Object.assign({}, o, { o: 0.003 }));
  },
  // 동연: a little gold crown (one step above 조바오), tipped to one side
  buildCrown() {
    const g = new THREE.Group(); this.headC.add(g); g.position.set(0.045, this.R * 1.13, -0.012); g.rotation.set(-0.1, 0.2, -0.27);
    const o = { at: g, bone: 'head', o: 0.0045 }, gold = 0xf0bd2c, peak = a => Math.pow(Math.abs(Math.cos(a * 2.5)), 1.5);
    const geo = loft([[-0.004, 0.066, 0.75], [-0.004, 0.0715, 0.9], [0.006, 0.0735, 1.12], [0.013, 0.07, 0.85], [0.03, 0.0715, 1], [0.07, 0.078, 1.12], [0.069, 0.0735, 0.8], [0.03, 0.066, 0.62], [0.012, 0.064, 0.5]].map(([y, r, t]) => ({ p: [0, y, 0], r: [r, r], t })), { seg: 40 }), P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) if (P.getY(i) > 0.025) P.setY(i, 0.028 + (P.getY(i) - 0.028) * (0.12 + 1.05 * peak(Math.atan2(P.getZ(i), P.getX(i))))); // five points
    geo.computeVertexNormals(); this.skinPart(geo, gold, o);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; this.skinPart(dot(0.0095, 0.0095, 0.0095, 10), gold, Object.assign({}, o, { o: 0.003, pos: [Math.cos(a) * 0.077, 0.08, Math.sin(a) * 0.077], tone: () => 1.1 })); }
    for (let i = 0; i < 5; i++) { const a = (i + 0.25) / 5 * TAU; this.skinPart(dot(0.0085, 0.011, 0.006), i % 2 ? 0x2f6fd8 : 0xd8323c, Object.assign({}, o, { o: 0, fine: i > 2, pos: [Math.cos(a) * 0.071, 0.021, Math.sin(a) * 0.071], rot: [0, Math.PI / 2 - a, 0] })); }
  }
});
