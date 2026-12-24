'use strict';
/* ---------- (V7.2) what each one wears, over the figure in flesh.js (the choices themselves are in looks.js) ----------
   A garment is cut from the body's own rings, let out a little (trunkRing / armRing / legRing with grow, folds and shades), so it bends
   with the body and nothing pokes through. this.T is the outermost layer on the trunk: pockets, zips, straps and tags lie on it. */
const lumOf = c => { const k = new THREE.Color(c); return k.r * 0.3 + k.g * 0.59 + k.b * 0.11; };
const mixC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
// a seam's colour: a little darker than the cloth, on black cloth a little lighter
const seamC = c => (lumOf(c) < 0.22 ? mixC(c, 0xffffff, 0.12) : new THREE.Color(c).multiplyScalar(0.72));
const darkC = (c, k) => new THREE.Color(c).multiplyScalar(k === undefined ? 0.6 : k);
const bump = (x, m, w) => Math.exp(-Math.pow((x - m) / w, 2));
// folds: [the stretch of the radius, the shade], by angle and height (or depth down a limb); k how deep, q whose
// (light cloth is lit to the full already, so its creases have to be drawn darker to show)
const foldG = (w, k, light) => (light ? (a, y) => 1 - 0.32 * smooth(0.1, -1, w(a, y)) : (a, y) => 1 + k * w(a, y));
const foldTrunk = (k, q, L) => { const w = (a, y) => Math.sin((y - 1) * 52 + 0.9 * Math.sin(a * 2 + q) + 0.8 * Math.cos(a)) * bump(y, 1.07, 0.08) * (1 - 0.45 * smooth(0.2, 1, Math.sin(a))) + 0.7 * Math.sin(a * 5 + q * 3) * (1 - smooth(0.88, 1.02, y)) + 0.6 * Math.sin(a * 4 - y * 30 + q) * bump(y, 1.36, 0.07) * (1 - Math.abs(Math.sin(a))); return { f: (a, y) => 1 + k * w(a, y), g: foldG(w, k * 4, L) }; };
const foldArm = (k, q, L) => { const w = (a, d) => Math.sin((d + 0.3) * 95 + 1.6 * Math.cos(a + q)) * bump(d, -0.3, 0.07) + 0.8 * Math.sin((d + 0.5) * 120 + 1.3 * Math.sin(a + q)) * bump(d, -0.5, 0.045) + 0.5 * Math.sin(d * 70 + a * 2 + q) * bump(d, -0.13, 0.05); return { f: (a, d) => 1 + k * w(a, d), g: foldG(w, k * 2, L) }; };
const foldLeg = (k, q, hem, L) => { const w = (a, d) => Math.sin((d + 0.45) * 78 + 1.5 * Math.cos(a + q)) * bump(d, -0.46, 0.075) * (0.6 - 0.4 * Math.sin(a)) + hem * Math.sin((d + 0.8) * 88 + 1.7 * Math.sin(a + q)) * bump(d, -0.785, 0.05) + 0.45 * Math.sin(a * 3 + d * 34 + q) * bump(d, -0.12, 0.09); return { f: (a, d) => 1 + k * w(a, d), g: foldG(w, k * 2.2, L) }; };
const RIB = n => a => (Math.round(a / TAU * n) % 2 ? 0.84 : 1.04); // knitted ribs (n: as many as the solid has sides)
// a football or basketball shirt's cloth: the number front and back, a stripe down each side (the picture goes round from the body's left)
function jerseyTex(col, col2, num) {
  const k = 'kit' + col + num;
  if (!CLOTH_TEX[k]) CLOTH_TEX[k] = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = hexCss(col); g.fillRect(0, 0, w, h); g.fillStyle = hexCss(col2);
    for (const u of [0, 0.5, 1]) g.fillRect(u * w - 13, h * 0.24, 26, h);
    g.fillRect(0, h * 0.955, w, 5);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#fbfaf5';
    for (const [u, y, s] of [[0.25, 0.42, 62], [0.75, 0.42, 88]]) { g.save(); g.translate(u * w, y * h); g.scale(-1, 1.1); g.font = '900 ' + s + 'px "Arial Black", Impact, sans-serif'; g.strokeText(num, 0, 0); g.fillText(num, 0, 0); g.restore(); }
  });
  return CLOTH_TEX[k];
}
// (V8) 관현's tee: a cube's face (a square, two square eyes, a mouth: this game's own)
function emblemTex(col) {
  const k = 'emblem' + col;
  if (!CLOTH_TEX[k]) CLOTH_TEX[k] = canvasTex(128, 128, (g, w) => { g.fillStyle = '#14161c'; g.fillRect(0, 0, w, w); g.fillStyle = '#20a8cc'; g.fillRect(12, 12, w - 24, w - 24); g.fillStyle = '#e8ff9a'; g.fillRect(24, 24, w - 48, w - 48); g.fillStyle = '#14161c'; for (const x of [36, 72]) g.fillRect(x, 40, 20, 20); g.fillRect(36, 76, 56, 13); });
  return CLOTH_TEX[k];
}
// 익배's medallion: a spiral, dark on cream
function spiralTex() {
  if (!CLOTH_TEX.spiral) CLOTH_TEX.spiral = canvasTex(128, 128, (g, w) => {
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, w); g.strokeStyle = '#3a1f5c'; g.lineWidth = 8; g.beginPath();
    for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU * 3.6, r = 2 + i / 160 * 58; g.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } g.stroke();
  });
  return CLOTH_TEX.spiral;
}
// 대도's patch: the coin's mark on a piece of lighter sacking, stitched on
function patchTex(col) {
  if (!CLOTH_TEX.patch) CLOTH_TEX.patch = canvasTex(128, 128, (g, w) => {
    g.fillStyle = hexCss(mixC(col, 0xf4e2b8, 0.5).getHex()); g.fillRect(0, 0, w, w); g.strokeStyle = '#6a4a26'; g.lineWidth = 5; g.setLineDash([11, 8]); g.strokeRect(9, 9, w - 18, w - 18);
    g.fillStyle = '#5c3c18'; g.font = '900 86px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, w / 2 + 6);
  });
  return CLOTH_TEX.patch;
}
Object.assign(Fighter.prototype, {
  // a solid whose ink line thins out: k(vertex) is how much of it is left there
  wear(geo, color, o, k) {
    if (!k) return this.skinPart(geo, color, o);
    const P = geo.attributes.position, N = geo.attributes.normal, th = o && o.o !== undefined ? o.o : 0.01, g = new THREE.BufferGeometry(), a = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { const q = th * k(i); a[i * 3] = P.getX(i) + N.getX(i) * q; a[i * 3 + 1] = P.getY(i) + N.getY(i) * q; a[i * 3 + 2] = P.getZ(i) + N.getZ(i) * q; }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const I = geo.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (k(I[i]) + k(I[i + 1]) + k(I[i + 2]) > 0.02) J.push(I[i], I[i + 1], I[i + 2]); // where the ink has run out there is no shell (it would show as a black patch)
    g.setIndex(J); g.userData.sk = geo.userData.sk;
    const m = new THREE.Mesh(g, this.outM); m.position.y = -0.97; this.j.hips.add(m); // rigBake finds it there with the other outlines
    return this.skinPart(geo, color, Object.assign({}, o, { o: 0 }));
  },
  // a tube of cloth: R(v) → ring, from v0 to v1; its edge at v0 turned in by th
  tube(R, v0, v1, n, o) {
    o = o || {}; const th = o.th === undefined ? 0.008 : o.th, L = range(v0, v1, n).map(R), inner = (r, y) => Object.assign({}, r, { p: [r.p[0], r.p[1] + y, r.p[2]], r: r.r.map(q => q - th), t: 0.62, g: null });
    if (th) L.unshift(inner(R(v0), 0.02), inner(R(v0), 0.0015));
    const seg = o.seg || 24, k = o.k || (() => 1);
    return { geo: loft(L, { seg }), k: i => { const r = Math.floor(i / (seg + 1)); return th && r < 2 ? r * 0.4 : k(L[r], (i % (seg + 1)) / seg * TAU); } }; // k: how much ink (none on what is turned in)
  },
  // something flat sewn on a surface R(v): v from y[0] to y[1] (or functions of h), across from x[0] to x[1] (or functions of v; or a: angles)
  sew(R, c) {
    const f = q => (typeof q === 'function' ? q : () => q), y0 = f(c.y[0]), y1 = f(c.y[1]), L = c.a || c.x, x0 = f(L[0]), x1 = f(L[1]);
    return clothPiece(c.nv || 6, c.nu || 4, (h, v) => { const y = lerp(y0(h), y1(h), v), r = R(y), x = lerp(x0(v), x1(v), h), q = ringPt(r, c.a ? x : ringAngle(r, x, c.back), typeof c.out === 'function' ? c.out(h, v) : c.out || 0.005); return { p: q.p, n: q.n, w: c.w || q.w, t: c.t ? c.t(h, v) : 1 }; }, c.th || 0.006, { uv: c.uv });
  },
  // a line lying on a surface R(v): L is [v, angle] …
  seam(R, L, w, o) {
    o = o || {}; const m = L.length - 1, at = t => { const q = t * m, i = Math.min(m - 1, Math.floor(q)), k = q - i; return ringPt(R(lerp(L[i][0], L[i + 1][0], k)), lerp(L[i][1], L[i + 1][1], k), o.out === undefined ? 0.0025 : o.out); };
    const n = o.rows || m * 3 + 1, P = range(0, 1, n).map(at);
    return strand(P.map(p => p.p), o.size || (() => [w, o.h || 0.003]), { rows: n, seg: o.seg || 4, n: o.n, up: t => at(t).n, w: t => o.w || at(t).w, t: o.t });
  },
  ax(y, x, back) { return ringAngle(this.T(y), x, back); }, // the angle of a point x off the middle on the outer layer

  dress() {
    const s = this.s;
    if (s.fat) this.dynBone('belly', this.j.spine, 0, 0.07, 0.1, { k: 34, c: 4.5, bend: 0.2, lim: 0.06, jig: 1.1, tip: new V3(0, -0.12, 0.1) }); // 동연: the belly has a life of its own
    this.buildNeck(s.skin);
    this.dressLegs(); this.dressTop(); this.dressExtras();
    for (const [sd] of SIDES) { this.dressArm(sd); this.buildHand(sd, s.leftGlove && sd === 'l' ? s.leftGlove : s.skin, s.leftGlove && sd === 'l' ? { soft: false } : null); this.buildShoe(sd, this.shoeOf()); }
  },
  /* ---------- legs ---------- */
  dressLegs() {
    const s = this.s, kind = s.shorts ? 'shorts' : s.legs || 'school', c = s.pants, sc = seamC(c), q = this.id.length + (this.id.charCodeAt(0) % 7), b = s.baggy ? 1.7 : 1;
    this.buildSeat(c);
    if (kind === 'shorts') { this.dressShorts(); return; }
    const jog = kind === 'jogger', jean = kind === 'jeans', cr = s.crop || 0, y0 = jog ? -0.815 : -0.86 + cr; // crop: cut short, so the high-tops show
    const F = foldLeg(jog ? 0.05 : jean ? 0.04 : 0.032, q, jog ? 1.3 : 0.8, lumOf(c) > 0.6);
    const cut = { f: F.f, g: F.g, grow: jog ? d => 0.004 + b * (0.007 * smooth(0.02, -0.25, d) + 0.012 * smooth(-0.35, -0.68, d)) - 0.013 * b * smooth(-0.755, -0.815, d) : d => 0.003 + 0.006 * smooth(0, -0.3, d) + 0.002 * smooth(-0.45, -0.6, d) + (jean ? 0.008 : 0.01) * smooth(-0.6, -0.86, d) };
    for (const [sd] of SIDES) {
      const R = d => this.legRing(sd, d, cut), t = this.tube(R, y0, 0.06, 18, { seg: 14, th: jog ? 0 : 0.008, k: r => 1 - smooth(-0.1, 0.02, r.d) }); this.wear(t.geo, c, null, t.k);
      const sm = o => Object.assign({ o: 0, fine: true }, o);
      if (!jog) this.skinPart(this.seam(R, [[-0.8 + cr, 0], [-0.45, 0], [-0.03, 0]], 0.0026, { rows: 10 }), sc, sm()); // the seam down the outside
      if (kind === 'school') this.skinPart(this.seam(R, [[-0.84, Math.PI / 2], [-0.45, Math.PI / 2], [-0.06, Math.PI / 2]], 0.002, { rows: 13 }), mixC(c, 0xffffff, 0.05), sm()); // the pressed crease
      if (jog) { const C = d => this.legRing(sd, d, { grow: 0.001 + 0.007 * smooth(-0.868, -0.815, d), g: RIB(18) }); this.wear(loft(range(-0.862, -0.8, 4).map((d, i) => Object.assign(C(d), i === 0 || i === 3 ? { t: 0.8 } : null)), { seg: 18 }), mixC(c, 0, 0.18), { o: 0.007 }); }
      if (jean) { // the turn-up, the paler inside showing; a back pocket with its stitching
        const U = d => this.legRing(sd, d, { grow: 0.026 - 0.04 * Math.abs(d - cr + 0.825) }), u = this.tube(U, -0.862 + cr, -0.798 + cr, 4, { seg: 18, th: 0.007 }); this.skinPart(u.geo, mixC(c, 0xffffff, 0.42), { o: 0.007 });
        this.skinPart(this.sew(R, { y: [h => -0.155 - 0.018 * (1 - Math.abs(h * 2 - 1)), -0.05], a: [-Math.PI / 2 - 0.52, -Math.PI / 2 + 0.52], out: 0.005 }), mixC(c, 0xffffff, 0.08), { o: 0.003 });
        this.skinPart(this.seam(R, [[-0.085, -Math.PI / 2 - 0.42], [-0.105, -Math.PI / 2], [-0.085, -Math.PI / 2 + 0.42]], 0.0022, { out: 0.006, rows: 7 }), 0xd9a860, sm());
      }
      this.skinPart(this.seam(R, [[-0.02, 0.75], [-0.13, 0.12]], 0.0035, { rows: 4 }), sc, sm()); // the pocket's mouth
    }
  },
  dressShorts() { // shorts to just over the knee (basketball) or half way up the thigh (football), long socks. The cloth hangs on the leg's own bones, so no knee comes through
    const s = this.s, ball = s.shorts !== 'football', c = s.pants, y0 = ball ? -0.375 : -0.27, F = { f: (a, d) => 1 + 0.045 * Math.sin(a * 5 + (d * 9)) * smooth(-0.05, y0, d) };
    const cut = { f: F.f, g: (a, d) => 1 + 0.13 * Math.sin(a * 5 + d * 9) * smooth(-0.05, y0, d), grow: d => 0.004 + (ball ? 0.036 : 0.024) * smooth(0.02, y0, d) };
    const sock = ball ? -0.66 : -0.52, sk = s.sock || 0xf2f2f2;
    for (const [sd] of SIDES) {
      this.skinPart(loft(this.legRings(sd, sock - 0.03, y0 + 0.1, 14), { seg: 14 }), s.skin, { soft: true, o: 0.008 });
      const R = d => this.legRing(sd, d, cut), t = this.tube(R, y0, 0.06, 12, { seg: 22, th: 0.012, k: r => 1 - smooth(-0.1, 0.02, r.d) }); this.wear(t.geo, c, null, t.k);
      this.skinPart(this.sew(R, { y: [y0 + 0.004, -0.03], a: [-0.2, 0.2], out: 0.003, th: 0.003, nv: 2, nu: 6 }), s.trim, { o: 0 }); // a stripe down the side, a band at the hem
      this.skinPart(loft([this.legRing(sd, y0 + 0.006, { grow: cut.grow(y0) + 0.002 }), this.legRing(sd, y0 + 0.02, { grow: cut.grow(y0) + 0.002 })].map(r => Object.assign(r, { f: a => cut.f(a, y0) })), { seg: 22 }), s.trim, { o: 0, fine: true });
      const S = d => this.legRing(sd, d, { grow: 0.0045 - 0.004 * smooth(-0.78, -0.83, d) + 0.004 * bump(d, sock, 0.02) + 0.003 * bump(d, -0.755, 0.025), f: (a, q) => 1 + 0.03 * Math.sin((q + 0.8) * 130) * bump(q, -0.76, 0.035) }), so = this.tube(S, sock, -0.87, 14, { seg: 16, th: 0 });
      this.skinPart(so.geo, sk, { o: 0.008 });
      this.skinPart(loft(range(sock, sock - 0.05, 3).map(d => this.legRing(sd, d, { grow: 0.0095, g: RIB(16) })), { seg: 16 }), sk, { o: 0.006 });
      for (const k of [0.02, 0.036]) this.skinPart(loft([sock - k, sock - k - 0.008].map(d => this.legRing(sd, d, { grow: 0.011 })), { seg: 16 }), s.sockTrim || s.trim, { o: 0, fine: true });
    }
  },
  /* ---------- the trunk ---------- */
  dressTop() {
    const s = this.s, top = s.top, q = (this.id.charCodeAt(1) % 9) * 0.7, tight = !!s.tight, buff = this.B.sh > 1.1 && !s.fat;
    const open = s.front || null, thick = top === 'hoodie' || top === 'jacket';
    const base = tight ? 0.004 : thick ? 0.013 : 0.007, F = foldTrunk(tight ? 0.006 : thick ? 0.017 : 0.014, q, lumOf(s.coat) > 0.6);
    const y0 = tight ? 1.0 : top === 'hoodie' ? 0.905 : top === 'jacket' ? 0.872 : 0.885;
    // loose cloth hangs from the chest past the waist; a hoodie gathers over its hem
    const grow = tight ? base : y => base + (thick ? 0.02 : 0.011) * bump(y, 1.09, 0.11) + (top === 'hoodie' ? 0.016 * bump(y, 0.985, 0.05) - 0.002 : (thick ? 0.02 : 0.015) * (1 - smooth(0.9, 1.06, y)));
    const fz = s.fleece ? (a, y) => 1 + 0.012 * Math.sin(a * 14 + Math.sin(y * 90) * 2) * Math.sin(y * 120 + a * 3) : null;
    const abs = buff && tight; // the muscle under a tight tee
    const cut = this.cut = { grow, f: fz ? (a, y) => F.f(a, y) * fz(a, y) : abs ? (a, y) => F.f(a, y) * (1 + 0.035 * Math.max(0, Math.sin(a)) * bump(Math.abs(Math.cos(a)), 0.24, 0.16) * Math.cos((y - 1.09) * 84) * bump(y, 1.15, 0.1)) : F.f,
      g: fz ? (a, y) => 0.98 + 7 * (fz(a, y) - 1) : (a, y) => F.g(a, y) * (abs ? 1 - 0.25 * Math.max(0, Math.sin(a)) * bump(y, 1.385, 0.03) * bump(Math.abs(Math.cos(a)), 0.45, 0.35) : 1) * (1 - 0.16 * bump(y, 1.42, 0.09) * smooth(0.75, 1, Math.abs(Math.cos(a)))) }; // the shade under the arms
    this.T = y => this.trunkRing(y, cut); this.gT = grow;
    const seg = s.fleece ? 32 : 28;
    if (s.number) { // a jersey: its picture is the cloth
      this.skinPart(this.tube(this.T, y0, 1.652, 30, { seg: 36 }).geo, 0xffffff, { map: jerseyTex(s.coat, s.trim, s.number) });
    } else if (!open) this.skinPart(this.tube(this.T, y0, 1.652, s.fleece ? 30 : 25, { seg, th: tight ? 0 : 0.008 }).geo, s.coat);
    else {
      // open at the front: what is under it, then the garment as one sheet from edge to edge
      const under = s.under || {}, U = y => this.trunkRing(y, { grow: 0.004 }), Ty = this.T, yu = tableAt(open, 1)[0] < 0.01 ? 1.08 : y0 - 0.012; // (closed below: nothing of it to be seen there)
      this.skinPart(this.tube(v => U(lerp(1.65, yu, Math.pow(1 - v, 1.6))), 0, 1, 11, { seg: 20 }).geo, under.color || s.coat2); // the rings closer together at the neck
      this.T = U; if (under.collar) this.collar(under.color || s.coat2, { map: under.plaid ? plaidTex(under.plaid) : null, dr: -0.004 }); else this.crew(under.trim || seamC(under.color || s.coat2));
      if (under.collar || under.placket) this.placket(under.color || s.coat2);
      this.T = Ty;
      const half = this.half0 = y => tableAt(open, y)[0], nu = s.fleece ? 25 : 18, nv = s.fleece ? 27 : 25; let R0 = null, y9 = null;
      this.skinPart(clothPiece(nv, nu, (h, v) => { const y = lerp(y0, 1.652, v); if (y !== y9) { R0 = Ty(y); y9 = y; } const a0 = ringAngle(R0, half(y)), a = a0 - h * (Math.PI + 2 * a0), p = ringPt(R0, a, 0); return { p: p.p, n: p.n, w: p.w, t: R0.g ? R0.g(a) : 1 }; }, 0.009, { back: top === 'jacket' ? h => h < 0.17 || h > 0.83 : false, in: 0.62 }), s.coat);
    }
    this.hem = y0;
    if (top === 'tshirt') this.crew(s.neck === undefined ? seamC(s.coat) : s.neck);
    if (top === 'polo') { this.collar(s.coat, { map: s.plainCollar ? null : plaidTex(s.coat2), color: s.coat2 }); this.placket(s.coat, s.plainCollar ? s.coat2 : null, plaidTex(s.coat2)); }
    if (!tight && !s.number && top !== 'hoodie') { const c = seamC(s.coat); this.skinPart(this.loop(y0 + 0.016, open ? this.half0(y0) + 0.004 : 0), c, { o: 0, fine: true }); } // the stitching above the hem
    if (top === 'hoodie') this.hoodie();
    if (top === 'jacket') this.jacket();
  },
  // a line right round the trunk at a height (from edge to edge of an open front)
  loop(y, x) { const a0 = x ? this.ax(y, x) : Math.PI / 2; return this.seam(this.T, range(0, 1, 13).map(k => [y, a0 - k * (x ? Math.PI + 2 * a0 : TAU)]), 0.0022, { rows: 25 }); },
  crew(rib) { // a round neck: the ribbed band
    const R = y => this.T(y), a = R(1.6465), b = R(1.652);
    this.skinPart(loft([Object.assign({}, a, { r: a.r.map(q => q + 0.002) }), Object.assign({}, b, { r: b.r.map(q => q + 0.004) }), Object.assign({}, b, { p: [0, 1.6595, 0], r: b.r.map(q => q - 0.003) }), Object.assign({}, b, { p: [0, 1.6565, 0], r: b.r.map(q => q - 0.01) }), Object.assign({}, b, { p: [0, 1.635, 0], r: b.r.map(q => q - 0.014) })].map(r => Object.assign(r, { f: null, g: null, w: 'chest' })), { seg: 24 }), rib, { o: 0.005 });
  },
  // the neck's opening: a point at an angle, dr out from it
  neckAt(a, dr) { const k = lerp(1, this.B.sh, 0.45); return [Math.cos(a) * (0.071 * k + dr), Math.sin(a) * ((Math.sin(a) > 0 ? 0.066 : 0.07) * k + dr) - 0.002]; },
  /* a collar folded down over the neckline: it stands up from the neck, turns over and falls on the shoulders, two points in front.
     c: map a picture, color (without one), over: what lies under it in front (lapels), long: how far it falls, spread: how far apart the points are, dr: tighter or wider */
  collar(col, c) {
    c = c || {}; const L = c.long || 1, dr = c.dr || 0, g = (typeof this.gT === 'function' ? this.gT(1.62) : 0.01) * (dr < 0 ? 0.4 : 1), y8 = c.up || 0, n = 24, sp = c.spread || 0.3;
    const K = [[0.002, 0], [0.003, 0.5], [0.007, 0.92], [0.014, 1], [0.021, 0.86]];
    this.skinPart(clothPiece(n, 8, (h, v) => {
      const a = Math.PI / 2 - lerp(0.13, sp, smooth(0.45, 1, v)) - h * (TAU - 2 * lerp(0.13, sp, smooth(0.45, 1, v))), fr = smooth(0.35, 0.95, Math.sin(a)), bk = smooth(0.2, -0.8, Math.sin(a));
      const y0 = 1.625 - 0.012 * fr, y1 = 1.668 - 0.018 * fr + 0.014 * bk + y8, i = v * 8;
      const pt = q => { if (q <= 4) { const j = Math.min(3, Math.floor(q)), t = q - j; const [x, z] = this.neckAt(a, dr + lerp(K[j][0], K[j + 1][0], t)); return [x, lerp(y0, y1, lerp(K[j][1], K[j + 1][1], t)), z]; }
        const t = (q - 4) / 4, e = dr + lerp(0.021, lerp(0.056, 0.042, bk) * L + 0.006 * fr, t), [x, z] = this.neckAt(a, e), yb = lerp(y0, y1, 0.86), on = this.trunkUnder(x / (1 + g * 4), z / (1 + g * 7)) + g + 0.011 + (c.over || 0) * fr, end = Math.max(on, yb - (0.05 + 0.022 * fr) * L); return [x, Math.max(lerp(yb, end, Math.pow(t, 0.85)), Math.min(on, yb)), z]; };
      const p = pt(i), u = pt(Math.min(8, i + 0.3)), w = pt(Math.max(0, i - 0.3)), out = [Math.cos(a), 0, Math.sin(a)], dy = u[1] - w[1], dro = Math.hypot(u[0] - w[0], u[2] - w[2]);
      const nm = new V3(out[0] * -dy, dro, out[2] * -dy); return { p, n: nm.normalize(), w: 'chest', t: v < 0.4 ? 0.72 : 1 };
    }, 0.0045, { back: true, uv: [5, 0.75], in: 0.85 }), c.map ? 0xffffff : c.color === undefined ? col : c.color, { map: c.map || undefined, o: 0.006 });
  },
  placket(col, trim, map) { // the buttoned opening under a collar, the throat showing above it
    const T = this.T;
    this.skinPart(this.sew(T, { y: [1.578, 1.654], x: [v => -0.003 - 0.026 * v, v => 0.003 + 0.026 * v], out: 0.0035, nv: 4 }), this.s.skin, { soft: true, o: 0 });
    this.skinPart(this.sew(T, { y: [1.47, 1.585], x: [-0.0155, 0.0155], out: 0.006, nv: 3, uv: [0.3, 1.1] }), map && trim === null ? 0xffffff : trim || col, { map: map && trim === null ? map : undefined, o: 0.0035 });
    for (const y of [1.565, 1.525, 1.487]) { const p = ringPt(T(y), Math.PI / 2, 0.0075); this.skinPart(dot(0.0065, 0.0065, 0.004), 0xe9e6dc, { bone: 'chest', pos: p.p, o: 0, fine: true }); }
  },
  zip(y0, y1, x) { // the zip: a dark tape, metal teeth, the puller
    const T = this.T, A = y => this.ax(y, x || 0), L = [y0, lerp(y0, y1, 0.33), lerp(y0, y1, 0.66), y1].map(y => [y, A(y)]);
    this.skinPart(this.seam(T, L, 0.0095, { rows: 13, h: 0.004 }), darkC(this.s.coat, lumOf(this.s.coat) < 0.2 ? 0.5 : 0.62), { o: 0 }); this.skinPart(this.seam(T, L, 0.0035, { rows: 13, h: 0.0075 }), 0xb4b7c0, { o: 0 });
    const p = ringPt(T(y1), A(y1), 0.011); this.skinPart(new THREE.BoxGeometry(0.009, 0.026, 0.005), 0xd0d3da, { bone: 'chest', pos: [p.p[0], p.p[1] - 0.012, p.p[2]], o: 0.0025, fine: true });
  },
  hoodie() {
    const s = this.s, T = this.T, y0 = this.hem, half = this.half0, sc = seamC(s.coat), rib = s.ribC === undefined ? s.coat2 : s.ribC;
    // the ribbed hem, tighter than the cloth above it
    const H = (y, i) => this.trunkRing(y, { grow: 0.021 + (i || 0), g: RIB(36) }), A = (y, h) => { const a = ringAngle(H(y), Math.max(0.004, half(y0))); return a - h * (Math.PI + 2 * a); };
    if (!half) this.skinPart(loft([[-0.03, -0.01, 0.6], [-0.052, -0.004, 0.75], [-0.05, 0], [-0.022, 0.004], [0.006, 0], [0.009, -0.007, 0.8]].map(([y, i, t]) => Object.assign(H(y0 + y, i), { t: t || 1 })), { seg: 36 }), rib, { o: 0.008 }); // a pullover's or a closed zip's: all the way round
    else this.skinPart(clothPiece(36, 2, (h, v) => { const y = lerp(y0 - 0.052, y0 + 0.008, v), p = ringPt(H(y), A(y, h), 0.004 * Math.sin(v * Math.PI)); return { p: p.p, n: p.n, w: p.w, t: Math.round(h * 36) % 2 ? 0.86 : 1.03 }; }, 0.01, { back: true, in: 0.6 }), rib, { o: 0.008 });
    if (s.hood !== false) this.hood(s.coat);
    if (s.zip || half) {
      const yt = s.zipTo || 1.6; if (!half) this.zip(y0 - 0.045, yt); // closed; or an open front, a line of teeth down each edge
      else for (const k of [1, -1]) this.skinPart(this.seam(T, range(y0, 1.62, 6).map(y => [y, this.ax(y, k * (half(y) + 0.002))]), 0.0045, { rows: 14, h: 0.006, out: 0.001 }), 0xa9acb6, { o: 0.003 });
      for (const k of [1, -1]) { // slanting pockets
        const P = [[1.1, this.ax(1.1, k * 0.085)], [0.965, this.ax(0.965, k * 0.135)]];
        this.skinPart(this.seam(T, P, 0.007, { rows: 6, h: 0.005 }), sc, { o: 0.003 });
      }
    } else { // the pouch in front, open at its two slanting sides
      this.skinPart(this.sew(T, { y: [0.935, 1.085], x: [v => -0.118 + 0.05 * smooth(0.35, 1, v), v => 0.118 - 0.05 * smooth(0.35, 1, v)], out: (h, v) => 0.008 + 0.009 * Math.sin(h * Math.PI) * (1 - v * 0.6), th: 0.012, nv: 12, nu: 6, t: (h, v) => (h < 0.09 || h > 0.91) && v > 0.3 ? 0.78 : 1.02 }), s.coat, { o: 0.006 });
      this.skinPart(this.seam(T, [[1.072, this.ax(1.072, -0.06)], [1.072, this.ax(1.072, 0.06)]], 0.002, { rows: 8, out: 0.014 }), sc, { o: 0, fine: true });
    }
    if (s.cords !== false) for (const k of [1, -1]) { // the drawstrings
      const x = half ? half(1.56) + 0.022 : 0.036, L = [[1.612, k * (x - 0.006)], [1.55, k * x], [1.49, k * (x + 0.003)], [k > 0 ? 1.43 : 1.45, k * (x - 0.002)]].map(([y, q]) => [y, this.ax(y, q)]);
      this.skinPart(this.seam(T, L, 0.0052, { rows: 9, h: 0.0052, out: 0.006, seg: 6 }), s.cordC || s.trim, { o: 0.0035 });
      const p = ringPt(T(L[3][0]), L[3][1], 0.006); this.skinPart(new THREE.CylinderGeometry(0.0062, 0.0062, 0.02, 6), 0xc9ccd4, { bone: 'chest', pos: p.p, o: 0.002, fine: true });
    }
  },
  /* the hood lying on the shoulders: from the neckline down into its hollow, up to the rim, over it and down the back
     [out from the neck, height] for the back, the side and the front of it */
  hood(col) {
    const B = [[0, 1.642], [0.02, 1.626], [0.048, 1.632], [0.08, 1.668], [0.1, 1.679], [0.122, 1.655], [0.136, 1.585], [0.122, 1.5], [0.07, 1.44]], S = [[0, 1.648], [0.008, 1.644], [0.018, 1.655], [0.034, 1.676], [0.046, 1.681], [0.062, 1.666], [0.078, 1.642], [0.088, 1.618], [0.08, 1.59]], Fr = [[0, 1.616], [0.003, 1.62], [0.008, 1.63], [0.018, 1.638], [0.027, 1.636], [0.036, 1.622], [0.041, 1.604], [0.04, 1.586], [0.03, 1.57]];
    const half = this.half0, gap = half ? 0.36 : this.s.zip ? 0.07 : -0.12, m = B.length - 1, bw = lerp(1, this.B.sh, 0.6), z0 = (this.trunkAt(1.5)[2] - 0.125) + (typeof this.gT === 'function' ? this.gT(1.5) : 0.01) - 0.01;
    this.dynBone('hood', this.j.chest, 0, 0.35, -0.12, { k: 60, c: 6, bend: 0.4, lim: 0.1, tip: new V3(0, -0.14, -0.06) });
    const pt = (a, i) => {
      const sn = Math.sin(a), b = smooth(0.05, -0.8, sn), f = smooth(0.25, 0.95, sn), e = 1 - b - f, j = Math.min(m - 1, Math.floor(i)), t = i - j, q = c => lerp(B[j][c], B[j + 1][c], t) * b + lerp(S[j][c], S[j + 1][c], t) * e + lerp(Fr[j][c], Fr[j + 1][c], t) * f;
      const dr = q(0), [x, z] = this.neckAt(a, dr); return [x * lerp(1, bw, clamp(dr * 9, 0, 1)), q(1), z - b * z0 * clamp(dr * 12, 0, 1)];
    };
    const geo = clothPiece(32, 16, (h, v) => {
      const a = Math.PI / 2 - gap - h * (TAU - 2 * gap), i = v * m, p = pt(a, i), u = pt(a, Math.min(m, i + 0.35)), w = pt(a, Math.max(0, i - 0.35)), du = new V3(u[0] - w[0], u[1] - w[1], u[2] - w[2]), ta = new V3(-Math.sin(a), 0, Math.cos(a)), n = du.cross(ta).normalize(), b = smooth(0, -0.8, Math.sin(a)) * smooth(0.1, 0.6, v) * 0.75;
      return { p, n, w: b < 0.02 ? 'chest' : [['chest', 1 - b], ['hood', b]], t: v < 0.3 ? 0.5 : v < 0.45 ? 0.75 : 1 + 0.05 * Math.sin(a * 6 + v * 9) };
    }, 0.004, {});
    this.wear(geo, col, { o: 0.009 }, i => 1 - smooth(9, 12, Math.floor((i % 561) / 33)));
    this.skinPart(strand(range(0.04, 0.96, 15).map(h => pt(Math.PI / 2 - gap - h * (TAU - 2 * gap), 4.9)).map(p => [p[0], p[1] + 0.002, p[2]]), () => [0.0024, 0.0024], { rows: 24, seg: 4, w: 'chest' }), seamC(col), { o: 0, fine: true });
  },
  jacket() {
    const s = this.s, T = this.T, half = this.half0, sc = seamC(s.coat), field = s.jacket === 'field';
    this.collar(s.coat, { color: s.collarC === undefined ? s.trim : s.collarC, long: 1.35, spread: 0.52, dr: 0.012, up: 0.004, over: field ? 0 : 0.012 });
    for (const k of [1, -1]) {
      const E = (y, x) => this.ax(y, k * (half(y) + x));
      if (!field) this.skinPart(this.sew(T, { y: [h => 1.395 + 0.075 * h, h => 1.618 - 0.012 * h], x: [v => k * (half(lerp(1.4, 1.61, v)) - 0.004), v => k * (half(lerp(1.4, 1.61, v)) + 0.012 + 0.052 * smooth(0, 0.72, v) * (1 - 0.35 * smooth(0.8, 1, v)))], out: 0.012, th: 0.01, nu: 8 }), s.lapelC || s.coat, { o: 0.005 }); // the turned-back front
      this.skinPart(this.seam(T, range(this.hem + 0.01, 1.4, 5).map(y => [y, E(y, 0.016)]), 0.002, { rows: 12 }), sc, { o: 0, fine: true });
      for (const y of field ? [1.5, 1.36, 1.22, 1.08, 0.94] : [1.36, 1.24, 1.12, 1.0]) { const p = ringPt(T(y), E(y, 0.0085), 0.002); this.skinPart(dot(0.007, 0.007, 0.007), k > 0 && !field ? 0x3a3a40 : s.buttonC || 0xb9bcc4, { bone: y > 1.27 ? 'chest' : y > 1.03 ? 'spine' : 'hips', pos: p.p, o: 0, fine: true }); if (k < 0 && !field) break; }
      const pk = (y0, y1, x0, x1, fl) => { // a patch pocket, with a flap and its button
        const X = [k > 0 ? k * x0 : k * x1, k > 0 ? k * x1 : k * x0];
        this.skinPart(this.sew(T, { y: [y0, y1], x: X, out: fl ? 0.011 : 0.006, th: 0.012 }), s.coat, { o: 0.0045 });
        if (fl) { this.skinPart(this.sew(T, { y: [h => y1 - 0.034 - 0.012 * (1 - Math.abs(h * 2 - 1)), y1 + 0.012], x: [X[0] - 0.005, X[1] + 0.005], out: 0.018, th: 0.01 }), s.trim, { o: 0.0045 }); const p = ringPt(T(y1 - 0.026), this.ax(y1 - 0.026, k * (x0 + x1) / 2), 0.019); this.skinPart(dot(0.0065, 0.0065, 0.004), 0xb8a468, { bone: y0 > 1.2 ? 'chest' : 'hips', pos: p.p, o: 0, fine: true }); }
        else this.skinPart(this.seam(T, [[y1 - 0.014, this.ax(y1 - 0.014, X[0])], [y1 - 0.014, this.ax(y1 - 0.014, X[1])]], 0.002, { out: 0.008, rows: 6 }), sc, { o: 0, fine: true });
      };
      if (field) { pk(1.335, 1.43, 0.066, 0.15, true); pk(0.92, 1.035, 0.07, 0.168, true); }
      else if (k > 0) pk(1.345, 1.425, 0.075, 0.142, false);
    }
    this.skinPart(this.seam(T, range(0, 1, 7).map(t => [1.53 - 0.012 * Math.sin(t * Math.PI), -0.35 - t * (Math.PI - 0.7)]), 0.0026, { rows: 15 }), sc, { o: 0, fine: true }); // the yoke across the back
    if (field) this.skinPart(this.loop(1.075, half(1.075) + 0.004), sc, { o: 0.002 }); // the drawn waist
  },
  /* ---------- sleeves ---------- */
  dressArm(sd) {
    const s = this.s, bare = s.sleeveless, long = s.top === 'hoodie' || s.sleeves === 'long', thick = s.top === 'hoodie' || s.top === 'jacket', tight = !!s.tight, sx = sd === 'l' ? 1 : -1, root = (d, a) => (1 - smooth(-0.09, -0.01, d)) * (1 - smooth(0.1, 0.8, -Math.cos(a)) * smooth(-0.13, -0.07, d));
    const gt = tight ? 0.004 : thick ? 0.013 : 0.007, d0 = long ? -0.552 : s.top === 'jacket' ? -0.205 : tight ? -0.15 : -0.175, q = sx * 1.3 + 2, sm = { o: 0, fine: true }, glove = sd === 'l' && s.leftGlove;
    if (bare) { // a jersey: the shoulder itself, and the band round the armhole
      const t = this.tube(d => this.armRing(sd, d), -0.6, 0.16, 26, { seg: 16, th: 0, k: (r, a) => root(r.d, a) }); this.wear(t.geo, s.skin, { soft: true, o: 0.009 }, t.k);
      const b = loft([0.034, 0.037, 0.066, 0.07].map((d, i) => this.armRing(sd, d, { grow: i % 3 ? 0.0085 : -0.004 })), { seg: 22 }); this.skinPart(b, s.trim, { o: 0 });
      if (s.wristbands) this.wristband(sd); return;
    }
    { const L = this.armRings(sd, -0.6, long ? -0.5 : d0 + 0.05, long ? 5 : 14); this.wear(loft(L, { seg: 14 }), glove || s.skin, { soft: !glove, o: 0.009 }, i => (long ? 1 : 1 - smooth(d0 - 0.02, d0 + 0.012, L[Math.floor(i / 15)].d))); } // (no ink inside the sleeve)
    const F = foldArm(long ? (thick ? 0.055 : 0.04) : 0.02, q, lumOf(s.coat) > 0.6), fz = s.fleece ? (a, d) => 1 + 0.03 * Math.sin(a * 7 + Math.sin(d * 80) * 2) * Math.sin(d * 110 + a * 3) : null;
    const cut = { f: fz ? (a, d) => F.f(a, d) * fz(a, d) : F.f, g: fz ? (a, d) => 0.98 + 3 * (fz(a, d) - 1) : F.g, grow: long ? d => gt + 0.004 * smooth(0, -0.2, d) + 0.006 * smooth(-0.35, -0.5, d) - 0.009 * smooth(-0.52, -0.552, d) : d => gt + (tight ? 0.003 : 0.012) * smooth(-0.02, d0, d) };
    const R = d => this.armRing(sd, d, cut), t = this.tube(R, d0, 0.16, long ? 20 : 13, { seg: s.fleece ? 16 : 14, th: long ? 0 : 0.009, k: (r, a) => root(r.d, a) }); this.wear(t.geo, s.coat, null, t.k);
    const sc = seamC(s.coat);
    if (long && !glove) { // the cuff (a glove goes over it)
      const rib = s.top === 'hoodie', C = d => this.armRing(sd, d, { grow: rib ? 0.0085 : 0.014, g: rib ? RIB(18) : null }), c = this.tube(C, -0.592, -0.54, 4, { seg: 18, th: 0.006 }); this.skinPart(c.geo, rib ? (s.ribC === undefined ? s.coat2 : s.ribC) : s.coat, { o: 0.007 });
      if (!rib) this.skinPart(dot(0.0065, 0.0065, 0.0065), 0xb8a468, Object.assign({ bone: sd + 'El', pos: ringPt(C(-0.566), 0.3, 0.001).p }, sm));
    } else if (s.sleeveTrim && !long) this.skinPart(loft([d0 + 0.0, d0 + 0.001, d0 + 0.02, d0 + 0.021].map((d, i) => this.armRing(sd, d, { grow: cut.grow(d) + (i % 3 ? 0.0025 : -0.003) })), { seg: 18 }), s.sleeveTrim, { o: 0.004 });
    else if (!long) this.skinPart(this.seam(R, range(0, 1, 9).map(k => [d0 + 0.014, k * TAU]), 0.002, { rows: 17 }), sc, sm);
    if (s.stripes) for (const k of [-1, 1]) this.skinPart(this.seam(R, [[-0.535, k * 0.24], [-0.4, k * 0.2], [-0.28, k * 0.18], [-0.15, k * 0.17], [-0.03, k * 0.16], [0.03, k * 0.15]], 0.0068, { rows: 22, h: 0.003, out: 0.0015 }), s.stripes, { o: 0 }); // two white stripes down it
    if (s.armband && sd === 'l') { const L = [-0.185, -0.183, -0.145, -0.107, -0.105]; this.skinPart(loft(L.map((d, i) => this.armRing(sd, d, { grow: cut.grow(d) + (i % 4 ? 0.0085 : 0) })), { seg: 20 }), s.armband, { o: 0.006 }); for (const d of [-0.175, -0.115]) this.skinPart(this.seam(e => this.armRing(sd, e, { grow: cut.grow(e) + 0.0085 }), range(0, 1, 9).map(k => [d, k * TAU]), 0.0018, { rows: 17 }), seamC(s.armband), sm); }
    if (s.jacket === 'field') { // a strap on the shoulder
      this.skinPart(strand([0.0, 0.05, 0.1, 0.14].map(d => ringPt(R(d), 0.0, 0.006).p), () => [0.019, 0.004], { rows: 7, seg: 6, n: 3, up: [0, 1, 0], w: v => (v < 0.4 ? sd + 'ShH' : 'chest') }), s.trim, { o: 0.004 });
    }
    if (s.wristbands) this.wristband(sd);
    if (glove) { const G = d => this.armRing(sd, d, { grow: 0.012 + 0.02 * smooth(-0.585, -0.525, d) }), c = this.tube(G, -0.49, -0.6, 6, { seg: 16, th: 0.005 }); this.skinPart(c.geo, s.leftGlove, { o: 0.007 }); this.skinPart(this.seam(G, range(0, 1, 9).map(k => [-0.502, k * TAU]), 0.003, { rows: 17 }), mixC(s.leftGlove, 0xffffff, 0.35), sm); }
  },
  wristband(sd) { this.skinPart(loft([[-0.575, 0], [-0.573, 0.011], [-0.55, 0.0135], [-0.522, 0.011], [-0.52, 0]].map(([d, g]) => this.armRing(sd, d, { grow: g, g: RIB(18) })), { seg: 18 }), this.s.wristbands, { o: 0.006 }); },
  /* ---------- what they carry ---------- */
  dressExtras() {
    const s = this.s, T = this.T;
    if (s.liftBelt) this.liftingBelt();
    if (s.nameTag) { // the name tag sewn on the chest, the school's crest under it
      this.skinPart(this.sew(T, { y: [1.452, 1.489], x: [0.052, 0.148], out: 0.005 }), 0xffffff, { map: nameTagTex(s.nameTag, s.coat), o: 0.003 });
      const c = mixC(s.coat, 0xffffff, 0.75); this.skinPart(this.sew(T, { y: [h => 1.385 + 0.02 * Math.pow(Math.abs(h * 2 - 1), 1.5), 1.437], x: [0.078, 0.124], out: 0.004 }), c, { o: 0.002, fine: true }); this.skinPart(this.sew(T, { y: [h => 1.392 + 0.02 * Math.pow(Math.abs(h * 2 - 1), 1.5), 1.431], x: [0.084, 0.118], out: 0.0055 }), s.coat, { o: 0, fine: true }); this.skinPart(dot(0.008, 0.008, 0.003), c, { bone: 'chest', pos: ringPt(T(1.415), this.ax(1.415, 0.101), 0.006).p, o: 0, fine: true });
    }
    if (s.emblem) this.skinPart(this.sew(T, { y: [1.205, 1.355], x: [-0.075, 0.075], out: 0.004 }), 0xffffff, { map: emblemTex(s.coat), o: 0 }); // (V8) 관현
    if (s.pendant) { // the spiral medallion (for hypnotising people), swinging on its cord
      this.dynBone('medal', this.j.chest, 0, 0.28, 0.09, { k: 40, c: 3, bend: 0.6, lim: 0.14, tip: new V3(0, -0.17, 0.05) });
      const m = ringPt(T(1.365), Math.PI / 2, 0.02).p, y1 = m[1] + 0.05;
      for (const k of [1, -1]) this.skinPart(strand([[...this.neckAt(-0.4, 0.006)].flatMap((v, i) => (i ? [1.655, v] : [k * v])), [k * 0.074, 1.63, 0.066], ...[[1.56, 0.05], [1.48, 0.026]].map(([y, x]) => ringPt(T(y), this.ax(y, k * x), 0.006).p), [k * 0.004, y1, m[2]]], () => [0.0042, 0.0042], { rows: 12, seg: 5, w: t => mixW('chest', 'medal', smooth(0.45, 0.9, t)) }), 0xb89a5a, { o: 0.0025 });
      this.skinPart(new THREE.CylinderGeometry(0.043, 0.043, 0.008, 24), 0xffffff, { map: spiralTex(), bone: 'medal', pos: m, rot: [Math.PI / 2 - 0.08, 0, 0], o: 0 });
      this.skinPart(new THREE.TorusGeometry(0.045, 0.0065, 6, 24), 0xd8b04a, { bone: 'medal', pos: m, rot: [-0.08, 0, 0], o: 0.004 });
      this.skinPart(new THREE.TorusGeometry(0.008, 0.003, 5, 10), 0xd8b04a, { bone: 'medal', pos: [0, y1 + 0.002, m[2]], o: 0, fine: true });
    }
    if (s.pack || s.blockPack) this.backpack();
    if (s.sack) this.lootSack();
  },
  liftingBelt() { // wide behind, narrow in front, two rows of stitching, a roller buckle
    const c = this.s.liftBelt, R = y => this.trunkRing(y, { grow: 0.013 }), h2 = a => lerp(0.032, 0.058, smooth(0.25, -0.75, Math.sin(a))), A = h => Math.PI / 2 + 0.1 - h * (TAU + 0.2);
    this.skinPart(clothPiece(40, 4, (h, v) => { const a = A(h), p = ringPt(R(1.052 + h2(a) * (v * 2 - 1)), a, 0.004 * Math.sin(v * Math.PI) + (h > 0.93 ? 0.007 : 0)); return { p: p.p, n: p.n, w: 'spineH', t: v === 0 || v === 1 ? 0.8 : 1 }; }, 0.012, { back: true }), c, { o: 0.007 });
    for (const k of [0.78, -0.78]) this.skinPart(strand(range(0.01, 0.99, 25).map(h => { const a = A(h); return ringPt(R(1.052 + h2(a) * k), a, 0.006).p; }), () => [0.0022, 0.0022], { rows: 34, seg: 4, w: 'spineH' }), 0xe0b070, { o: 0, fine: true });
    const p = ringPt(R(1.052), Math.PI / 2, 0.02).p; for (const [x, y, w, h] of [[-0.024, 0, 0.007, 0.062], [0.024, 0, 0.007, 0.062], [0, 0.0275, 0.054, 0.007], [0, -0.0275, 0.054, 0.007], [0.004, 0, 0.044, 0.005]]) this.skinPart(new THREE.BoxGeometry(w, h, 0.01), 0xe2bb52, { bone: 'spineH', pos: [p[0] + x, p[1] + y, p[2]], o: 0.003 });
  },
  // a strap over a shoulder: from the bag's top over it, down the chest, then a thin web round under the arm to the bag's foot
  strap(k, x, col, o) {
    o = o || {}; const T = this.T, w = o.w || 0.02, g = 0.015, ty = this.trunkTop(x) + (typeof this.gT === 'function' ? this.gT(1.6) : 0.008) + g + (o.lift || 0), b = ringPt(T(1.5), this.ax(1.5, k * x, true), g + 0.004).p;
    const P = [b, [k * x, ty - 0.03, -0.075], [k * x, ty, -0.02], [k * x, ty - 0.012, 0.04], ...[[1.53, x + 0.004], [1.43, x + 0.01], [1.33, x + 0.014], [1.26, x + 0.016]].map(([y, q]) => ringPt(T(y), this.ax(y, k * q), g).p)];
    const nm = [[0, 0.3, -1], [0, 1, -0.7], [0, 1, 0], [0, 1, 0.7], ...[1.53, 1.43, 1.33, 1.26].map(y => { const n = ringPt(T(y), this.ax(y, k * x), 0).n; return [n.x, n.y, n.z]; })], up = t => { const q = t * 7, i = Math.min(6, Math.floor(q)), z = q - i; return nm[i].map((v, c) => lerp(v, nm[i + 1][c], z)); };
    this.skinPart(strand(P, t => [w * (t > 0.96 ? 0.8 : 1), 0.0075], { rows: 18, seg: 8, n: 3.4, up, w: t => (t < 0.8 ? 'chest' : trunkW(lerp(1.35, 1.25, (t - 0.8) / 0.2))) }), col, { o: 0.006 });
    const a0 = this.ax(1.275, k * (x + 0.015)), a1 = k > 0 ? -0.95 : Math.PI + 0.95;
    this.skinPart(this.seam(T, [[1.275, a0], [1.235, lerp(a0, a1, 0.33)], [1.21, lerp(a0, a1, 0.7)], [1.2, a1]], 0.009, { rows: 12, h: 0.004, out: 0.004, seg: 6, n: 3 }), darkC(col, 0.75), { o: 0.004 });
    const bk = ringPt(T(1.3), this.ax(1.3, k * (x + 0.015)), 0.018).p; this.skinPart(new THREE.BoxGeometry(w * 2.3, 0.02, 0.009), 0x8d929c, { bone: 'chest', pos: bk, rot: [0, this.ax(1.3, 0) - this.ax(1.3, k * x), 0], o: 0.003, fine: true }); // the buckle
  },
  backpack() {
    const s = this.s, c = s.pack || 0x3b5fd6, z0 = -(this.trunkAt(1.4)[2] + this.gT(1.4)) - 0.004, W = lerp(1, this.B.sh, 0.4), q = 'packB';
    this.dynBone(q, this.j.chest, 0, 0.3, z0 + 1e-3, { k: 85, c: 7, bend: 0.28, lim: 0.09, tip: new V3(0, -0.28, -0.12) });
    if (s.blockPack) { // 한길: a block of pixels, a few of them standing out
      const map = pixelTex(), S = 0.3, cz = z0 - S / 2 + 0.012, cy = 1.41, o = { map, bone: q };
      this.skinPart(new THREE.BoxGeometry(S, S, S), 0xffffff, Object.assign({ pos: [0, cy, cz], o: 0.011 }, o));
      const px = S / 8, C = [0x4d7bff, 0x6f95ff, 0x2a44a8, 0x3b5fd6]; let i = 0;
      for (const [u, v, f] of [[-2.5, 1.5, 'b'], [1.5, 2.5, 'b'], [0.5, -0.5, 'b'], [-1.5, -2.5, 'b'], [2.5, -1.5, 'b'], [-0.5, 1.5, 'l'], [1.5, -1.5, 'l'], [0.5, 0.5, 'r'], [-1.5, -1.5, 'r'], [1.5, 0.5, 't'], [-1.5, -1.5, 't']]) {
        const e = S / 2, p = f === 'b' ? [u * px, cy + v * px, cz - e] : f === 't' ? [u * px, cy + e, cz + v * px] : [(f === 'l' ? e : -e), cy + v * px, cz + u * px];
        this.skinPart(new THREE.BoxGeometry(px, px, px), C[i++ % 4], { bone: q, pos: p, o: 0.006, fine: true });
      }
      for (const k of [1, -1]) this.strap(k, 0.105, 0x24366e, { w: 0.02 });
      return;
    }
    const d2 = darkC(c, 0.72), hi = lumOf(c) < 0.2 ? mixC(c, 0xffffff, 0.1) : mixC(c, 0xffffff, 0.16), box = L => L.map(([y, x, d, z, t]) => ({ p: [0, y, z0 - d + (z || 0)], r: [x * W, d], n: 3.6, w: q, t: t || 1 }));
    this.skinPart(loft(box([[1.155, 0.1, 0.05, 0, 0.8], [1.165, 0.125, 0.062], [1.2, 0.14, 0.069], [1.3, 0.145, 0.07], [1.42, 0.142, 0.067], [1.52, 0.132, 0.06], [1.575, 0.112, 0.05], [1.6, 0.075, 0.034]]), { seg: 22, cap: true }), c, { o: 0.01 });
    const back = y => { const T = [[1.165, 0.125, 0.062], [1.2, 0.14, 0.069], [1.3, 0.145, 0.07], [1.42, 0.142, 0.067], [1.52, 0.132, 0.06], [1.575, 0.112, 0.05]], [x, d] = tableAt(T, y); return { p: [0, y, z0 - d], r: [x * W, d], n: 3.6, w: q }; };
    // the lid's zip arching over the top, the front pocket with a zip of its own, a bright tab, side pockets, the handle
    this.skinPart(this.seam(back, [[1.37, 0.05], [1.45, -0.18], [1.54, -0.55], [1.575, -1.2], [1.575, -1.94], [1.54, -2.59], [1.45, -2.96], [1.37, -3.19]], 0.0045, { rows: 26, h: 0.005 }), 0x9aa0ac, { o: 0.002 });
    const pz = z0 - 0.128; this.skinPart(loft([[1.178, 0.088, 0.02, 0.8], [1.19, 0.106, 0.031], [1.24, 0.112, 0.036], [1.32, 0.108, 0.034], [1.36, 0.098, 0.026], [1.374, 0.075, 0.014]].map(([y, x, d, t]) => ({ p: [0, y, pz], r: [x * W, d], n: 3.4, w: q, t: t || 1 })), { seg: 20, cap: true }), hi, { o: 0.006 });
    this.skinPart(strand([[-0.093 * W, 1.325, pz - 0.022], [-0.05 * W, 1.341, pz - 0.034], [0, 1.343, pz - 0.036], [0.05 * W, 1.341, pz - 0.034], [0.093 * W, 1.325, pz - 0.022]], () => [0.0035, 0.0035], { rows: 9, seg: 5, w: q }), 0x9aa0ac, { o: 0.002 });
    this.skinPart(new THREE.BoxGeometry(0.052, 0.03, 0.008), s.packTag || 0xe8e8ec, { bone: q, pos: [0.04, 1.25, pz - 0.036], o: 0.003 });
    this.skinPart(strand([[-0.032, 1.592, z0 - 0.02], [-0.03, 1.632, z0 - 0.026], [0.03, 1.632, z0 - 0.026], [0.032, 1.592, z0 - 0.02]], () => [0.009, 0.005], { rows: 9, seg: 6, up: [0, 0, 1], w: q }), d2, { o: 0.004 });
    for (const k of [1, -1]) {
      this.skinPart(loft([[1.175, 0.022, 0.042, 0.8], [1.19, 0.029, 0.05], [1.26, 0.031, 0.05], [1.33, 0.034, 0.053], [1.335, 0.026, 0.045]].map(([y, x, d, t]) => ({ p: [k * (0.138 * W + 0.005), y, z0 - 0.07], r: [x, d], n: 2.8, w: q, t: t || 1 })), { seg: 12, cap: true }), d2, { o: 0.006 });
      this.strap(k, 0.108, s.strapC || (lumOf(c) < 0.06 ? mixC(c, 0xffffff, 0.09) : c), { w: 0.021 });
    }
    if (s.milk) { // the milk in the side pocket: a gable-topped carton, a blue band round it
      const x = 0.138 * W + 0.012, z = z0 - 0.07, B = 0.027, sq = (y, r, r2, t) => ({ p: [x, y, z], r: [r, r2 === undefined ? r : r2], n: 12, w: q, t: t || 1 });
      this.skinPart(loft([sq(1.27, B), sq(1.395, B), sq(1.396, B), sq(1.43, B, 0.005), sq(1.431, B, 0.004), sq(1.45, B, 0.004)], { seg: 16, cap: true }), 0xf8f8f4, { o: 0.006 });
      this.skinPart(loft([sq(1.345, B + 0.0012), sq(1.378, B + 0.0012)], { seg: 16 }), 0x3f7fd8, { o: 0 }); this.skinPart(loft([sq(1.397, B + 0.001), sq(1.43, B + 0.001, 0.0065)], { seg: 16 }), 0x3f7fd8, { o: 0 });
    }
  },
  lootSack() { // 대도: a lumpy sack slung on a rope, tied at its neck, patched
    const s = this.s, c = s.sack, z0 = -(this.trunkAt(1.4)[2] + this.gT(1.4)), q = 'sackB', rope = 0x8a6234, cx = -0.05;
    this.dynBone(q, this.j.chest, cx, 0.36, z0, { k: 45, c: 5, bend: 0.4, lim: 0.14, tip: new V3(0, -0.34, -0.16) });
    const T = [[1.06, 0.07, 0.07, 0.8], [1.075, 0.13, 0.115, 0.86], [1.12, 0.18, 0.15, 0.95], [1.2, 0.205, 0.168, 1], [1.3, 0.205, 0.165, 1], [1.4, 0.182, 0.148, 1], [1.49, 0.135, 0.112, 0.97], [1.55, 0.082, 0.075, 0.9], [1.585, 0.045, 0.045, 0.75], [1.605, 0.04, 0.04, 0.8], [1.63, 0.056, 0.055, 1], [1.665, 0.075, 0.07, 1.05]];
    const R = y => { const [x, d, t] = tableAt(T, y), up = smooth(1.45, 1.58, y); return { p: [cx - 0.03 * up, y, z0 - 0.155 + 0.06 * up], r: [x, d, d], n: 2.1, w: q, t, f: a => 1 + 0.045 * Math.sin(a * 3 + y * 17) * bump(y, 1.25, 0.16) + 0.09 * Math.sin(a * 9) * smooth(1.42, 1.56, y), g: a => 1 + 0.2 * Math.sin(a * 9) * smooth(1.4, 1.54, y) + 0.05 * Math.sin(a * 3 + y * 17) }; };
    this.skinPart(loft(range(1.06, 1.665, 21).map(R), { seg: 27 }), c, { o: 0.012 });
    for (const y of [1.588, 1.6]) this.skinPart(this.seam(R, range(0, 1, 9).map(k => [y, k * TAU]), 0.0075, { rows: 13, h: 0.0075, seg: 5 }), rope, { o: 0.004 });
    // a coin mark on a paler patch, its stitches; a second small patch
    this.skinPart(this.sew(R, { y: [1.17, 1.37], a: [-Math.PI / 2 + 0.52, -Math.PI / 2 - 0.52], out: 0.006, th: 0.012, nv: 8, nu: 6 }), 0xffffff, { map: patchTex(c), o: 0.004 });
    this.skinPart(this.sew(R, { y: [1.34, 1.42], a: [0.55, 0.05], out: 0.005, th: 0.012 }), darkC(c, 0.72), { o: 0.003, fine: true });
    // the rope: over the right shoulder, across the chest and round under the left arm to the sack's foot
    const g = 0.01, ty = this.trunkTop(0.1) + this.gT(1.6) + g, F = [[1.55, -0.085], [1.45, -0.02], [1.35, 0.05], [1.25, 0.12]].map(([y, x]) => ringPt(this.T(y), this.ax(y, x), g).p), side = [[1.19, -0.1], [1.16, -0.7]].map(([y, a]) => ringPt(this.T(y), a, g).p);
    const P = [[cx - 0.03, 1.6, z0 - 0.06], [-0.1, ty + 0.006, -0.05], [-0.1, ty, 0.01], ...F, ...side, [0.08, 1.14, z0 - 0.05]];
    this.skinPart(strand(P, () => [0.013, 0.013], { rows: 34, seg: 5, w: t => (t < 0.05 ? q : t > 0.62 ? 'spine' : 'chest'), t: t => (Math.round(t * 33) % 2 ? 0.72 : 1.1) }), rope, { o: 0.006 });
  },
  /* ---------- shoes ---------- */
  shoeOf() {
    const s = this.s, d = lumOf(s.shoe) < 0.3, k = (s.shoes && s.shoes.kind) || 'runner', dark = k === 'school' || k === 'boot';
    return Object.assign({ kind: k, under: s.legs === 'jogger', main: s.shoe, sole: dark ? 0x2b2b30 : d || k !== 'cleat' ? 0xe8e8ea : 0x2457d6, trim: d ? mixC(s.shoe, 0xffffff, 0.16) : 0xb9bec8, lace: dark ? 0x3a3a40 : d ? 0xf4f4f4 : 0xd3d6dd }, s.shoes);
  },
  // 야동's 풀메이크업 변신 (Fighter.setDress shows it a stage at a time); headPt: a point on the front of the head
  buildMakeover(headPt) {
    const s = this.s, M = s.makeover, hc = this.headC, R = this.R; if (!M) return;
    // a long wig and a ribbon, blush, horns — built now, kept apart from the body (sep), shown by setDress (the pinafore: buildFrock)
    const sep = parent => { const g = new THREE.Group(); g.userData.sep = true; g.visible = false; parent.add(g); return g; }, two = { side: THREE.DoubleSide };
    const wigM = this.mat(M.wig, two), wigD = this.mat(darkC(M.wig, 0.78), two), rib = this.mat(M.ribbon, two);
    const wig = sep(hc), W = 1.25; // big enough to go over his own hair
    part(new THREE.SphereGeometry(R * W, 28, 16, 0, TAU, 0, Math.PI * 0.47), wigM, wig, 0, 0.014, -0.006, 0.009, [1.0, 1.05, 1.03]);
    part(fringeGeo(R, { phi: 1.2, top: 0.15, bot: 0.05, teeth: 9, notch: 0.5, sweep: 0.04, lens: [0.9, 1, 0.95, 1, 0.9, 1, 0.95, 1, 0.9], r: W - 0.01 }), wigD, wig, 0, 0, 0, 0.008);
    // the long hair behind: one fall from ear to ear, waved, its ends in points
    part(clothPiece(32, 11, (h, v) => {
      const a = -Math.PI / 2 + (0.5 - h) * 3.7, y = lerp(-0.52 + 0.05 * (1 - Math.abs(((h * 8) % 1) * 2 - 1)) + 0.09 * Math.pow(Math.abs(h * 2 - 1), 2), 0.05, v), d = 0.05 - y, q = R * (W + 0.02) + 0.075 * smooth(0.12, 0.3, d) - 0.03 * smooth(0.36, 0.55, d) + 0.007 * Math.sin(h * 50) * smooth(0, 0.12, d);
      const wv = 0.012 * Math.sin(d * 16 + h * 3); return { p: [Math.cos(a) * q * 0.98 + wv, y, Math.sin(a) * q * 1.02 - 0.006], n: [Math.cos(a), 0.05, Math.sin(a)] };
    }, 0.016, { back: true }), wigM, wig, 0, 0, 0, 0.009);
    for (const sx of [1, -1]) for (const [x, z, l, w] of [[0.196, 0.05, 0.42, 0.03], [0.186, 0.086, 0.36, 0.024]]) part(strand([[sx * x * 0.92, 0.07, z * 0.8], [sx * x * 1.06, -0.06, z], [sx * x * 1.0, -0.2, z + 0.035], [sx * x * 0.93, 0.05 - l, z + 0.055]], t => [w * (0.6 + 0.8 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.86)) * (t > 0.95 ? 0.3 : 1), 0.013], { rows: 12, seg: 8, up: [sx, 0, 0.5] }), wigD, wig, 0, 0, 0, 0.007); // two locks in front of each ear
    const bow = sep(hc); bow.position.set(0.12, R * 1.16, 0.04); bow.rotation.set(-0.2, 0.2, -0.5); for (const [geo, o, z] of this.bowGeos(1.05)) part(geo, rib, bow, 0, 0, z, o);
    const blush = sep(hc);
    for (const sx of [1, -1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.026, 14), new THREE.MeshBasicMaterial({ color: M.blush, transparent: true, opacity: 0.55, depthWrite: false })); b.position.copy(headPt(sx * 0.09, -0.05, 0.006)); b.rotation.y = sx * 0.55; b.renderOrder = 4; blush.add(b); }
    const lips = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), new THREE.MeshBasicMaterial({ color: 0xd81e4a, transparent: true, opacity: 0.85, depthWrite: false })); lips.scale.set(1.5, 0.6, 1); lips.position.copy(headPt(0, -0.105, 0.007)); lips.renderOrder = 4; blush.add(lips);
    // (V66) the 여장괴물's horns (stage 6)
    const horns = sep(hc), hm = this.mat(0x5a1030);
    for (const sx of [1, -1]) part(strand([[sx * 0.085, R * 1.05, 0.03], [sx * 0.125, R * 1.42, 0.045], [sx * 0.135, R * 1.78, 0.0]], t => [0.038 * (1 - t) + 0.002, 0.038 * (1 - t) + 0.002], { rows: 9, seg: 10 }), hm, horns, 0, 0, 0, 0.008);
    this.makeover = [wig, bow, blush, horns]; this.dressLvl = 0;
    for (const g of this.makeover) bakeUnit(g, new Set()); // one mesh for each colour
  },
  // a ribbon tied in a bow: two loops, two tails and the knot → [solid, ink, how far forward]
  bowGeos(k) {
    const L = [[dot(0.016 * k, 0.016 * k, 0.014 * k, 10), 0.004, 0.006]];
    for (const sx of [1, -1]) {
      L.push([strand([[0, 0, 0], [sx * 0.045 * k, 0.028 * k, 0.004], [sx * 0.085 * k, 0.012 * k, 0]], t => [k * (0.012 + 0.03 * Math.sin(t * Math.PI * 0.72)), k * (0.008 + 0.012 * Math.sin(t * Math.PI * 0.8))], { rows: 9, seg: 10, up: [0, 0, 1] }), 0.005, 0]);
      L.push([strand([[0, 0, 0], [sx * 0.024 * k, -0.05 * k, -0.004], [sx * 0.045 * k, -0.105 * k, 0]], t => [k * (0.01 + 0.014 * t), 0.004], { rows: 6, seg: 6, up: [0, 0, 1] }), 0.004, 0]);
    }
    return L;
  },
  // the pinafore, on the body's own bones, so it bends at the waist and the skirt goes up over a raised knee. Made the first time he wears it
  buildFrock() {
    const M = this.s.makeover, B = y => this.trunkRing(y, { grow: q => this.gT(q) + 0.021 }), names = {}, L = [], C = {}; for (const k in this.j) names[k] = this.skel.bones.indexOf(this.j[k]);
    const put = (geo, c, o, bone, m) => L.push({ geo, m: m || new THREE.Matrix4(), bone: names[bone || 'chest'], color: C[c] || (C[c] = new THREE.Color(c)), grow: o }), tie = (k, bone, p, r) => { const m = new THREE.Matrix4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(1, 1, 1)); for (const [g, o, z] of this.bowGeos(k)) put(g, M.ribbon, o, bone, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, z))); };
    // the bib over the shirt (it closes behind), its straps up over the shoulders, a ribbon at the throat
    put(clothPiece(34, 11, (h, v) => { const a = -Math.PI / 2 - h * TAU, y = lerp(1.03, 1.375 + 0.035 * smooth(0.2, 0.9, Math.sin(a)) - 0.02 * bump(Math.cos(a), 0, 0.12) * (Math.sin(a) > 0 ? 1 : 0), v); return ringPt(B(y), a, 0); }, 0.008), M.dress2, 0.008);
    for (const k of [1, -1]) {
      const ty = this.trunkTop(0.115) + 0.036, f = [1.4, 1.5, 1.57].map(y => ringPt(B(y), ringAngle(B(y), k * 0.108), 0.003).p), b = [1.57, 1.5, 1.38].map(y => ringPt(B(y), ringAngle(B(y), k * 0.1, true), 0.003).p);
      put(strand([...f, [k * 0.115, ty, 0.03], [k * 0.115, ty, -0.03], ...b], () => [0.021, 0.0055], { rows: 20, seg: 6, n: 3, up: (t, p) => [0, p.y - 1.45, p.z * 2.2] }), M.dress2, 0.006);
    }
    tie(0.8, 'chest', ringPt(B(1.565), Math.PI / 2, 0.012).p, [-0.25, 0, 0]);
    // the skirt: pleated, wide enough for a fighting stance, a sash with a bow behind, a white band at the hem. Its front hangs on the
    // hips' half-turned bones: a knee coming up takes it along
    const S0 = B(1.05).r.map(q => q + 0.005), S = (y, o, up) => {
      const t = clamp((1.085 - y) / 0.6, 0, 1), k = smooth(0, 0.3, t) * 0.48 + t * 0.52, go = smooth(0, 0.3, t);
      return { p: [0, up || y, -0.005 * t], r: [lerp(S0[0], 0.42, k) + (o || 0), lerp(S0[1], 0.44, k) + (o || 0), lerp(S0[2], 0.42, k) + (o || 0)], n: 2, f: a => 1 + 0.045 * smooth(0.05, 0.5, t) * Math.cos(a * 16),
        w: a => { const q = go * smooth(-0.35, 0.45, Math.sin(a)), l = smooth(-0.45, 0.45, Math.cos(a)); return q < 0.01 ? 'hips' : [['hips', 1 - q], ['lHipH', q * l * (l > 0.5 ? 0.7 : 1)], ['rHipH', q * (1 - l) * (l > 0.5 ? 1 : 0.7)], [l > 0.5 ? 'lHip' : 'rHip', q * 0.3 * Math.abs(l > 0.5 ? l : 1 - l) * Math.min(1, Math.abs(2 * l - 1) * 3)]]; } };
    };
    put(loft(range(0.5, 1.085, 10).map(y => S(y)), { seg: 64 }), M.dress, 0.009);
    put(loft([0.492, 0.5, 0.53, 0.535].map((y, i) => S(y, i % 3 ? 0.006 : 0)), { seg: 64 }), M.ribbon, 0.004);
    put(loft([1.03, 1.04, 1.085, 1.095].map((y, i) => S(1.08, i % 3 ? 0.009 : 0, y)), { seg: 28 }), M.ribbon, 0.006);
    tie(1.7, 'hips', [0, 1.065, -S0[2] - 0.03], [0, Math.PI, 0]);
    const make = (mat, line) => { const g = skinMerge(L, names, line), m = new THREE.SkinnedMesh(g, mat); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2.4); m.bind(this.skel, new THREE.Matrix4()); this.body.add(m); return m; };
    const m = make(this.mat(0xffffff, { skinning: true, vertexColors: true, side: THREE.DoubleSide })), col = m.geometry.attributes.color.array, tone = m.geometry.userData.tone; let v = 0;
    for (const x of L) for (let i = x.geo.attributes.position.count; i > 0; i--, v++) for (let c = 0; c < 3; c++) col[v * 3 + c] = Math.min(1, x.color.toArray()[c] * tone[v]);
    this.frock = [m, make(this.skinInk, true)];
  }
});
