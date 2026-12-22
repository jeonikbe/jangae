'use strict';
/* ---------- 조바오: the panda suit and the gorilla form ----------
   (V7.2) one round, smooth suit over the bones (rig.js loft), like everybody else's body */
// height, half width, depth in front, depth behind
const PANDA_TRUNK = [[0.78, 0.09, 0.08, 0.09], [0.815, 0.19, 0.155, 0.165], [0.87, 0.262, 0.222, 0.212], [0.95, 0.314, 0.292, 0.242], [1.05, 0.352, 0.352, 0.26], [1.15, 0.37, 0.378, 0.266], [1.25, 0.365, 0.362, 0.265], [1.35, 0.345, 0.312, 0.255], [1.44, 0.318, 0.25, 0.236],
  [1.52, 0.274, 0.19, 0.205], [1.58, 0.205, 0.138, 0.16], [1.63, 0.128, 0.098, 0.112], [1.66, 0.09, 0.076, 0.084]];
// down from the shoulder / the hip: how far, radius
const PANDA_ARM = [[-0.56, 0.076], [-0.5, 0.086], [-0.4, 0.099], [-0.29, 0.103], [-0.2, 0.113], [-0.1, 0.126], [-0.01, 0.128], [0.05, 0.112], [0.085, 0.078], [0.1, 0.03]];
const PANDA_LEG = [[-0.87, 0.098], [-0.78, 0.106], [-0.66, 0.117], [-0.5, 0.124], [-0.38, 0.133], [-0.2, 0.152], [-0.06, 0.162], [0.04, 0.148], [0.09, 0.105]];
const pandaW = y => chainW([[0.93, 'hips'], [1.01, 'spineH'], [1.09, 'spineB'], [1.2, 'spineB'], [1.29, 'chestH'], [1.38, 'chestB']], y);
Object.assign(Fighter.prototype, {
  // 조바오: a round panda suit (black limbs, a white belly, sky-blue cuffs with a badge, a yellow armband, the hood with its ears down his back) and his own head
  buildPanda() {
    const s = this.s, G = this.G.bind(this);
    // colours the gorilla form changes: every piece holds on to these very objects (setForm, paintSkin)
    const C = c => new THREE.Color(c), P = this.panda = { fur: C(s.fur), belly: C(s.belly), cuff: C(s.cuff) }, pad = 0x4b4a57;
    const hips = G('hips', this.body, 0, 0.97, 0), spine = G('spine', hips, 0, 0.06, 0), chest = G('chest', spine, 0, 0.24, 0), neck = G('neck', chest, 0, 0.37, 0);
    G('head', neck, 0, 0.085, 0); G('spineB', spine, 0, 0, 0); G('chestB', chest, 0, 0, 0); // the trunk hangs from these two, so the gorilla's can swell without his head and arms
    this.dynBone('belly', spine, 0, 0.1, 0.08, { tip: new V3(0, -0.2, 0.2), k: 48, c: 4, bend: 0.12, lim: 0.05, jig: 1.1 });
    this.dynBone('tail', hips, 0, -0.03, -0.235, { k: 70, c: 4, bend: 0.7, lim: 0.4 });
    // the trunk; soft in front, where the belly shakes
    const soft = (y, a) => 0.62 * Math.max(0, Math.sin(a)) * Math.exp(-Math.pow((y - 1.13) / 0.17, 2)), W = (y, a) => { const w = pandaW(y), k = soft(y, a); return k < 0.02 ? w : [['belly', k]].concat((typeof w === 'string' ? [[w, 1]] : w).map(([n, q]) => [n, q * (1 - k)])); };
    this.skinPart(loft(range(0.78, 1.66, 22).map(y => { const r = tableAt(PANDA_TRUNK, y); return { p: [0, y, 0], r, n: 2.05, w: a => W(y, a), t: y < 0.85 ? 0.85 : 1 + 0.12 * smooth(1.35, 1.6, y) }; }), { seg: 32, cap: true }), P.fur, { o: 0.011 });
    // the white belly: a round patch laid over the front, its edge sinking into the fur
    const at = (y, a, out) => { const r = tableAt(PANDA_TRUNK, y), c = Math.cos(a), q = Math.sin(a), d = q > 0 ? r[1] : r[2]; return new V3(c * r[0], y, q * d).addScaledVector(new V3(c / r[0], 0, q / d).normalize(), out); };
    const patch = (y0, up, down, wide, n, m) => { // rings from the middle out
      const pos = [], idx = [], uv = [], sk = skinArrays((n + 1) * (m + 1)), tone = [];
      for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const t = i / n, q = k / m * TAU, sy = Math.sin(q), y = y0 + sy * t * (sy > 0 ? up : down), a = Math.PI / 2 - Math.cos(q) * t * wide, p = at(y, a, lerp(0.012, 0.006, Math.pow(t, 6))); setSkin(sk, pos.length / 3, W(y, a)); pos.push(p.x, p.y, p.z); uv.push(0, 0); tone.push(1.02 - 0.08 * t * Math.max(0, -sy)); }
      for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * (m + 1) + k, b = a + 1, c = a + m + 1, d = c + 1; if (i) idx.push(a, b, c); idx.push(b, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData = { keep: true, sk, tone }; return g;
    };
    this.skinPart(patch(1.16, 0.33, 0.29, 1.22, 9, 40), P.belly, { o: 0.005 });
    this.skinPart(strand([[0, 1.093, 0.372], [0, 1.085, 0.374]], () => [0.0105, 0.004], { rows: 2, seg: 8, w: () => W(1.09, Math.PI / 2) }), 0xb9b2a6, { o: 0, fine: true }); // his navel
    // the hood, down behind his neck, with a pair of round ears
    const hood = { bone: 'chestB', o: 0.008 };
    this.skinPart(strand([[0.0, 1.548, 0.158], [0.095, 1.585, 0.112], [0.142, 1.625, 0.0], [0.1, 1.652, -0.1], [0, 1.66, -0.135], [-0.1, 1.652, -0.1], [-0.142, 1.625, 0.0], [-0.095, 1.585, 0.112], [0.0, 1.548, 0.158]], t => { const k = 0.35 + 0.65 * smooth(0, 1, Math.sin(t * Math.PI)); return [0.042 * k, 0.032 * k]; }, { rows: 17, seg: 10, up: (t, p) => [p.x, 0.05, p.z] }), P.belly, hood);
    this.skinPart(loft([[1.665, 0.07, 0.035, -0.125], [1.645, 0.118, 0.058, -0.15], [1.59, 0.142, 0.068, -0.172], [1.52, 0.134, 0.058, -0.196], [1.455, 0.1, 0.042, -0.21], [1.42, 0.045, 0.02, -0.215]].map(([y, x, z, dz]) => ({ p: [0, y, dz], r: [x, z] })), { seg: 20, cap: true }), P.belly, hood);
    for (const sx of [1, -1]) this.skinPart(loft([[0, 0.034, 0.9], [0.014, 0.046, 1], [0.03, 0.047, 1.1], [0.042, 0.036, 1.1], [0.041, 0.028, 0.7], [0.034, 0.016, 0.6]].map(([z, r, t]) => ({ p: [sx * 0.088, 1.535, -0.214 - z], r: [r, r], X: [1, 0, 0], Z: [0, 1, 0], t })), { seg: 16, cap: true }), P.fur, Object.assign({}, hood, { o: 0.006 }));
    this.skinPart(ell(0.068, 0.062, 0.058, true), P.fur, { at: 'tail', o: 0.009, pos: [0, 0, -0.03], tone: p => 1 + p.y * 3 });
    this.buildNeck(s.skin);
    this.buildHead(0.18, 0.2, [1.05, 1, 1]); // a round, full face
    for (const [sd, sx] of SIDES) this.buildPandaArm(sd, sx, P, pad), this.buildPandaLeg(sd, sx, P, pad);
    this.props = buildProps(this);
  },
  buildPandaArm(sd, sx, P, pad) {
    const G = this.G.bind(this), X = 0.27 * sx, Y = 1.55, sh = G(sd + 'Sh', this.j.chest, X, 0.28, 0), el = G(sd + 'El', sh, 0, -0.29, 0), ha = G(sd + 'Ha', el, 0, -0.27, 0), Pm = sd + 'Pm';
    const hd = this.hand[sd] = new THREE.Object3D(); hd.position.set(0, -0.08, 0.04); ha.add(hd);
    const W = d => chainW([[-0.36, sd + 'El'], [-0.29, sd + 'ElH'], [-0.22, sd + 'Sh'], [-0.05, sd + 'Sh'], [0.03, sd + 'ShH'], [0.09, 'chestB']], d);
    this.skinPart(loft(range(-0.56, 0.1, 17).map(d => { const [r] = tableAt(PANDA_ARM, d), k = smooth(0, 0.1, d); return { p: [X - sx * 0.05 * k, Y + d, 0], r: [r, r * 1.02], w: W(d), t: 1 + 0.1 * k }; }), { seg: 18, cap: true }), P.fur, { o: 0.011 });
    // the sky-blue cuff, rolled at both ends, with its badge; the yellow band on the left arm
    const ring = (L, c, o) => this.skinPart(loft(L.map(([d, r, t]) => ({ p: [X, Y + d, 0], r: [r, r * 1.02], w: W(d), t })), { seg: 22 }), c, o);
    ring([[-0.532, 0.081, 0.7], [-0.536, 0.097, 0.9], [-0.522, 0.103, 1.06], [-0.508, 0.101, 0.86], [-0.5, 0.1, 1], [-0.42, 0.109, 1], [-0.405, 0.11, 0.86], [-0.394, 0.114, 1.06], [-0.38, 0.11, 0.9], [-0.384, 0.096, 0.7]], P.cuff, { o: 0.006 });
    if (sd === 'l') ring([[-0.212, 0.108, 0.7], [-0.215, 0.121, 0.9], [-0.203, 0.1255, 1.05], [-0.193, 0.1245, 0.85], [-0.158, 0.128, 1.03], [-0.148, 0.1305, 0.85], [-0.138, 0.1325, 1.05], [-0.126, 0.132, 0.9], [-0.129, 0.116, 0.7]], this.s.band, { o: 0.005 });
    const bg = new THREE.CylinderGeometry(0.1095, 0.1025, 0.088, 8, 1, true, -0.42, 0.84), badge = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: PANDA_BADGE, transparent: true, depthWrite: false })); badge.scale.set(1, 1, 1.02);
    badge.position.set(0, -0.171, 0.0025); badge.renderOrder = 2; el.add(badge);
    // a paw: a thick palm, four stubby fingers and a thumb with a claw each, soft pads inside
    const o = { at: Pm, o: 0.007 };
    this.skinPart(loft([[0.03, 0.062, 0.06], [-0.005, 0.068, 0.056], [-0.045, 0.073, 0.05], [-0.08, 0.071, 0.043], [-0.1, 0.055, 0.032]].map(([y, x, z]) => ({ p: [0, y, 0], r: [x, z], n: 2.3 })), { seg: 16, cap: true }), P.fur, o);
    for (let k = 0; k < 4; k++) {
      const b = sd + (k ? 'F' : 'I'), x = sx * (0.051 - k * 0.034), r = [0.021, 0.0225, 0.022, 0.0195][k], L = [1, 1.1, 1.05, 0.9][k];
      this.skinPart(loft([[0.02, 0.9, Pm], [-0.012, 1, [[Pm, 0.4], [b + '1', 0.6]]], [-0.032, 1.04, [[b + '1', 0.6], [b + '2', 0.4]]], [-0.05, 0.98, b + '2'], [-0.066, 0.72, b + '2'], [-0.073, 0.3, b + '2']].map(([y, q, w]) => ({ p: [x, -0.078 + y * L, 0], r: [r * q, r * q * 1.08], w })), { seg: 9, cap: true }), P.fur, Object.assign({}, o, { o: 0.0055 }));
      this.skinPart(loft([[-0.062, 0.0085], [-0.078, 0.0065], [-0.094, 0.001]].map(([y, q], i) => ({ p: [x, -0.078 + y * L, 0.004 + i * i * 0.004], r: [q, q], w: b + '2' })), { seg: 6 }), this.s.claw, Object.assign({}, o, { o: 0 }));
    }
    const t1 = sd + 'T1', t2 = sd + 'T2';
    this.skinPart(loft([[0.02, 0.016, 0.02, Pm], [0.055, -0.012, 0.0245, t1], [0.074, -0.036, 0.023, t1], [0.085, -0.056, 0.018, t2], [0.09, -0.068, 0.007, t2]].map(([x, y, r, w]) => ({ p: [sx * x, y - 0.012, 0.012], r: [r, r], w })), { seg: 9, cap: true }), P.fur, Object.assign({}, o, { o: 0.0055 }));
    this.skinPart(ell(0.042, 0.031, 0.012, true), pad, Object.assign({}, o, { pos: [0, -0.05, 0.043], o: 0, fine: true }));
  },
  buildPandaLeg(sd, sx, P, pad) {
    const G = this.G.bind(this), hp = G(sd + 'Hip', this.j.hips, 0.13 * sx, -0.08, 0), kn = G(sd + 'Kn', hp, 0, -0.45, 0), an = G(sd + 'An', kn, 0, -0.43, 0), To = sd + 'To', An = sd + 'An';
    this.skinPart(loft(range(-0.87, 0.09, 18).map(d => {
      const [r] = tableAt(PANDA_LEG, d); return { p: [0.13 * sx - sx * 0.02 * smooth(-0.05, 0.09, d), 0.89 + d, 0], r: [r, r * 1.02, r * 1.04], w: chainW([[-0.52, sd + 'Kn'], [-0.45, sd + 'KnH'], [-0.38, sd + 'Hip'], [-0.1, sd + 'Hip'], [0.0, sd + 'HipH'], [0.09, 'hips']], d), t: d < -0.8 ? 0.9 : 1 };
    }), { seg: 18, cap: true }), P.fur, { o: 0.011 });
    const w = z => mixW(An, To, smooth(0.09, 0.14, z)), o = { at: An, o: 0.009 };
    this.skinPart(loft([[-0.115, 0.03, 0.0, -0.055], [-0.1, 0.07, 0.04, -0.078], [-0.05, 0.097, 0.062, -0.082], [0.02, 0.105, 0.052, -0.082], [0.08, 0.109, 0.02, -0.082], [0.13, 0.106, 0.0, -0.082], [0.17, 0.088, -0.014, -0.08], [0.192, 0.05, -0.028, -0.072]].map(([z, x, top, bot]) => ({ p: [0, (top + bot) / 2, z], r: [x, (top - bot) / 2], X: [1, 0, 0], Z: [0, 1, 0], n: 2.4, w: w(z) })), { seg: 18, cap: true }), P.fur, o);
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 0.047, z = 0.172 - Math.abs(k - 1.5) * 0.017;
      this.skinPart(dot(0.0265, 0.027, 0.03, 12), P.fur, { at: An, bone: To, pos: [x, -0.046, z], o: 0.0065 });
      this.skinPart(loft([[0.018, 0.009], [0.036, 0.0065], [0.052, 0.001]].map(([d, q], i) => ({ p: [x, -0.05 - i * i * 0.0035, z + d], r: [q, q], X: [1, 0, 0], Z: [0, 1, 0] })), { seg: 6 }), this.s.claw, { at: An, bone: To, o: 0 });
    }
    this.skinPart(ell(0.066, 0.008, 0.055), pad, { at: An, pos: [0, -0.081, 0.055], o: 0, fine: true });
    for (const [y, z] of [[-0.085, -0.06], [-0.085, 0.17]]) { const m = new THREE.Object3D(); m.position.set(0, y, z); an.add(m); this.marks.push(m); }
    const km = new THREE.Object3D(); km.position.set(0, 0, 0.1); kn.add(km); this.marks.push(km);
  },
  // 조바오's cores: 'gorilla' bulks him up and darkens the fur; 'panda' puts him back
  setForm(form) {
    if (!this.panda) return;
    const P = this.panda, g = form === 'gorilla', J = this.j;
    this.form = form;
    P.fur.set(g ? 0x0e0d12 : this.s.fur); P.belly.set(g ? 0x6c6a74 : this.s.belly); P.cuff.set(g ? 0xff5fa2 : this.s.cuff);
    this.paintSkin();
    for (const n of ['spineB', 'spineH']) J[n].scale.set(g ? 1.1 : 1, 1, g ? 1.04 : 1);
    for (const n of ['chestB', 'chestH']) J[n].scale.set(g ? 1.2 : 1, g ? 1.06 : 1, g ? 1.2 : 1);
    for (const n of ['lSh', 'rSh', 'lShH', 'rShH']) J[n].scale.setScalar(g ? 1.2 : 1);
    this.eyeMat.color.set(g ? 0xff3048 : this.s.eye);
    this.glowEyes = g ? 0.6 : 0;
  }
});
