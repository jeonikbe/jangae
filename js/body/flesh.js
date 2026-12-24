'use strict';
/* ---------- (V7.2) the figure itself: trunk, limbs, hands, shoes, each a smooth solid over the bones (rig.js loft) ----------
   Everything here is made in the body's own space, standing straight with the arms down: floor 0, hips 0.97, waist 1.03,
   chest 1.27, shoulders 1.58, neck 1.64, head 1.725 (its middle 1.875). What is worn over it is in clothes.js. */
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// a table of [y, …values] read at any height, eased between its lines (T from low to high)
function tableAt(T, y) {
  if (y <= T[0][0]) return T[0].slice(1); const m = T.length - 1; if (y >= T[m][0]) return T[m].slice(1);
  let i = 1; while (y > T[i][0]) i++;
  const A = T[i - 1], B = T[i], Z = T[i - 2] || A, C = T[i + 1] || B, h = B[0] - A[0], t = (y - A[0]) / h, out = [];
  for (let k = 1; k < A.length; k++) { // a cubic through the lines, so no height shows a crease
    const m0 = Z === A ? (B[k] - A[k]) : (B[k] - Z[k]) / (B[0] - Z[0]) * h, m1 = C === B ? (B[k] - A[k]) : (C[k] - A[k]) / (C[0] - A[0]) * h, t2 = t * t, t3 = t2 * t;
    out.push((2 * t3 - 3 * t2 + 1) * A[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * B[k] + (t3 - t2) * m1);
  }
  return out;
}
// height, half width, depth in front, depth behind, squareness
const TRUNK = [[0.84, 0.178, 0.118, 0.13, 2.3], [0.97, 0.173, 0.113, 0.124, 2.3], [1.05, 0.164, 0.108, 0.108, 2.2], [1.13, 0.158, 0.108, 0.1, 2.2], [1.22, 0.164, 0.116, 0.104, 2.3], [1.32, 0.18, 0.126, 0.115, 2.4],
  [1.42, 0.197, 0.132, 0.123, 2.5], [1.5, 0.203, 0.127, 0.125, 2.5], [1.56, 0.203, 0.112, 0.118, 2.3], [1.59, 0.19, 0.096, 0.108, 2.2], [1.615, 0.16, 0.082, 0.096, 2.1], [1.636, 0.122, 0.071, 0.084, 2], [1.655, 0.084, 0.064, 0.073, 2]];
// down from the shoulder: how far, radius, forward shift
const ARM = [[-0.6, 0.0335, 0.004], [-0.555, 0.035, 0.004], [-0.48, 0.0415, 0.002], [-0.41, 0.0495, 0], [-0.355, 0.053, -0.001], [-0.3, 0.0515, -0.002], [-0.25, 0.0535, 0], [-0.19, 0.0595, 0.003], [-0.12, 0.0655, 0.002], [-0.1, 0.067, 0.001]];
// and from there up over the shoulder and into the trunk, the rings tipping over as they go: how far, the outer edge (x, y from
// the joint), the inner edge, half the depth
const HEAD = [[-0.1, 0.0637, -0.1, -0.0637, -0.1, 0.0684], [-0.06, 0.0605, -0.067, -0.066, -0.084, 0.07], [-0.025, 0.05, -0.0395, -0.068, -0.076, 0.07], [0.005, 0.032, -0.019, -0.072, -0.071, 0.068], [0.04, 0.006, -0.0025, -0.077, -0.067, 0.065], [0.08, -0.03, 0.014, -0.085, -0.064, 0.06], [0.12, -0.066, 0.033, -0.095, -0.06, 0.054], [0.16, -0.105, 0.03, -0.108, -0.056, 0.045]];
const LEG = [[-0.88, 0.05, -0.004], [-0.8, 0.0505, -0.008], [-0.7, 0.059, -0.014], [-0.6, 0.0675, -0.014], [-0.52, 0.066, -0.006], [-0.45, 0.0665, 0.003], [-0.38, 0.0715, 0.004], [-0.27, 0.082, 0.006], [-0.15, 0.0915, 0.005], [-0.05, 0.0965, 0.002], [0.03, 0.09, 0], [0.07, 0.076, 0]];
const SIDES = [['l', 1], ['r', -1]];
// a run of bones down a limb: [[y, bone], …] from low to high, shared out in between
function chainW(L, y) {
  if (y <= L[0][0]) return L[0][1]; const m = L.length - 1; if (y >= L[m][0]) return L[m][1];
  let i = 1; while (y > L[i][0]) i++;
  return mixW(L[i - 1][1], L[i][1], smooth(L[i - 1][0], L[i][0], y));
}
const TRUNK_W = [[0.96, 'hips'], [1.03, 'spineH'], [1.1, 'spine'], [1.19, 'spine'], [1.27, 'chestH'], [1.35, 'chest']];
const trunkW = y => chainW(TRUNK_W, y);
const armW = (s, d) => chainW([[-0.36, s + 'El'], [-0.3, s + 'ElH'], [-0.24, s + 'Sh'], [-0.105, s + 'Sh'], [0, s + 'ShH'], [0.09, 'chest']], d);
const legW = (s, d) => chainW([[-0.51, s + 'Kn'], [-0.45, s + 'KnH'], [-0.39, s + 'Hip'], [-0.1, s + 'Hip'], [-0.01, s + 'HipH'], [0.1, 'hips']], d);
// the point on a ring at an angle, `out` off it; n: which way it faces, w: its bones
function ringPt(R, a, out) {
  const e = 2 / (R.n || 2), c = Math.cos(a), s = Math.sin(a), X = R.X || AX, Z = R.Z || AZ, q = R.f ? R.f(a) : 1, rx = R.r[0] * q, rz = (s > 0 || R.r[2] === undefined ? R.r[1] : R.r[2]) * q;
  const x = Math.sign(c) * Math.pow(Math.abs(c), e) * rx, z = Math.sign(s) * Math.pow(Math.abs(s), e) * rz, nx = Math.sign(c) * Math.pow(Math.abs(c), 2 - e) / rx, nz = Math.sign(s) * Math.pow(Math.abs(s), 2 - e) / rz;
  const N = new V3(X[0] * nx + Z[0] * nz, X[1] * nx + Z[1] * nz, X[2] * nx + Z[2] * nz).normalize(), o = out || 0;
  return { p: [R.p[0] + X[0] * x + Z[0] * z + N.x * o, R.p[1] + X[1] * x + Z[1] * z + N.y * o, R.p[2] + X[2] * x + Z[2] * z + N.z * o], n: N, w: typeof R.w === 'function' ? R.w(a) : R.w };
}
// the angle on a level ring of a point x off its middle, in front (or behind)
function ringAngle(R, x, back) { const a = Math.acos(clamp(Math.sign(x) * Math.pow(Math.min(1, Math.abs(x) / R.r[0]), (R.n || 2) / 2), -1, 1)); return back ? -a : a; }
/* a piece of cloth with a thickness: fn(h, v) → { p, n: the way it faces, w, t } for h and v from 0 to 1, nu rows by nv columns.
   o.back: its back is seen too (a collar, a hood; or a function: whether it is at h); uv: how often a picture on it repeats, across and up */
function clothPiece(nv, nu, fn, th, o) {
  o = o || {}; const row = nv + 1, one = (nu + 1) * row, n = one * 2, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), tone = new Float32Array(n), sk = skinArrays(n), U = o.uv || [1, 1], idx = [], N0 = new V3();
  for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) {
    const h = k / nv, v = i / nu, q = fn(h, v), a = i * row + k, N = q.n.isVector3 ? q.n : new V3(...q.n), tk = q.th === undefined ? th : q.th; if (!i && !k) N0.copy(N);
    for (const [at, d, s] of [[a, 0, 1], [a + one, tk, o.in || 0.8]]) { pos[at * 3] = q.p[0] - N.x * d; pos[at * 3 + 1] = q.p[1] - N.y * d; pos[at * 3 + 2] = q.p[2] - N.z * d; uv[at * 2] = h * U[0]; uv[at * 2 + 1] = v * U[1]; tone[at] = (q.t === undefined ? 1 : q.t) * s; setSkin(sk, at, q.w); }
  }
  const quad = (a, b, c, d) => idx.push(a, b, c, b, d, c);
  for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const a = i * row + k; quad(a, a + 1, a + row, a + row + 1); if (o.back && (o.back === true || o.back(k / (nv - 1)))) quad(one + a + 1, one + a, one + a + row + 1, one + a + row); }
  for (let k = 0; k < nv; k++) { quad(one + k, one + k + 1, k, k + 1); const a = nu * row + k; quad(a, a + 1, one + a, one + a + 1); }
  for (let i = 0; i < nu; i++) { const a = i * row, b = a + nv; quad(one + a, a, one + a + row, a + row); quad(b, one + b, b + row, one + b + row); }
  // facing the way it says it does
  _la.fromArray(pos, 0); _lb.fromArray(pos, 3).sub(_la); _lc.fromArray(pos, row * 3).sub(_la); if (_lb.lengthSq() < 1e-9 || _lc.lengthSq() < 1e-9) { const m = (nu >> 1) * row + (nv >> 1); _la.fromArray(pos, m * 3); _lb.fromArray(pos, m * 3 + 3).sub(_la); _lc.fromArray(pos, (m + row) * 3).sub(_la); const q = fn((nv >> 1) / nv, (nu >> 1) / nu).n; if (q.isVector3) N0.copy(q); else N0.fromArray(q); }
  if (_lb.cross(_lc).dot(N0) < 0) for (let i = 0; i < idx.length; i += 3) { const x = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = x; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  g.userData.keep = true; g.userData.tone = tone; g.userData.sk = sk; return g;
}
// a small round thing (a button, a gem, a toe): an ellipsoid with few sides
const dot = (rx, ry, rz, seg) => { const g = new THREE.SphereGeometry(1, seg || 8, Math.ceil((seg || 8) * 0.6)); g.scale(rx, ry, rz); g.userData.keep = true; return g; };
const range = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

Object.assign(Fighter.prototype, {
  buildJoints() {
    const B = this.B, G = this.G.bind(this), hips = G('hips', this.body, 0, 0.97, 0), spine = G('spine', hips, 0, 0.06, 0), chest = G('chest', spine, 0, 0.24, 0), neck = G('neck', chest, 0, 0.37, 0);
    G('head', neck, 0, 0.085, 0);
    for (const [s, sx] of SIDES) {
      const sh = G(s + 'Sh', chest, 0.222 * B.sh * sx, 0.31, 0), el = G(s + 'El', sh, 0, -0.3, 0), ha = G(s + 'Ha', el, 0, -0.27, 0); ha.scale.setScalar(B.arm > 1.1 ? 1.12 : 1);
      const hd = new THREE.Object3D(); hd.position.set(0, -0.07, 0.03); ha.add(hd); this.hand[s] = hd;
      const hp = G(s + 'Hip', hips, 0.098 * sx, -0.06, 0), kn = G(s + 'Kn', hp, 0, -0.45, 0), an = G(s + 'An', kn, 0, -0.43, 0);
      for (const [y, z] of [[-0.08, -0.06], [-0.08, 0.16]]) { const m = new THREE.Object3D(); m.position.set(0, y, z); an.add(m); this.marks.push(m); }
      const km = new THREE.Object3D(); km.position.set(0, 0, 0.075); kn.add(km); this.marks.push(km);
    }
  },
  // the trunk's section at a height: [half width, front, back, squareness], broad shoulders, muscle and belly counted in
  trunkAt(y) {
    const s = this.s, B = this.B, r = tableAt(TRUNK, y), buff = B.sh > 1.1 && !s.fat, up = smooth(1.12, 1.4, y);
    r[0] *= lerp(1, 1 + (B.sh - 1) * (s.fat ? 0.72 : 0.9), up); if (buff) { r[1] *= lerp(1, 1.12, up); r[2] *= lerp(1, 1.1, up); r[0] *= lerp(1.05, 1, up); }
    { const k = 1 - smooth(0.9, 1.02, y), q = lerp(1, B.leg, 0.9); r[0] = lerp(r[0], Math.max(r[0], 0.104 + 0.094 * q), k); r[1] = lerp(r[1], Math.max(r[1], 0.112 * q), k); r[2] = lerp(r[2], Math.max(r[2], 0.114 * q), k); } // the hips, as wide as the thighs under them
    // 동연: a big belly; (V8) 용민: plump, a share of it
    { const F = s.fat ? 1 : s.plump || 0; if (F) { const g = Math.exp(-Math.pow((y - 1.1) / 0.17, 2)), g2 = smooth(0.8, 1.0, y) * (1 - smooth(1.35, 1.6, y)); r[1] += 0.125 * g * F; r[0] += 0.062 * g2 * F; r[2] += 0.03 * g2 * F; } }
    return r;
  },
  /* the trunk's ring at a height. o: grow (how far off the body, a number or by height), f(a, y) a stretch of the radius by angle
     (folds), g(a, y) and t(y) the shade, w to hang it from other bones. The neckline tips forward; the hem over the thighs gives
     a little when a leg comes up; 동연's belly has a bone of its own */
  trunkRing(y, o) {
    o = o || {}; const r = this.trunkAt(y), fat = !!this.s.fat, g = typeof o.grow === 'function' ? o.grow(y) : o.grow || 0, pec = this.B.sh > 1.1 && !fat ? Math.exp(-Math.pow((y - 1.455) / 0.07, 2)) * 0.11 : 0;
    const low = 1 - smooth(0.86, 0.98, y), belly = fat ? Math.exp(-Math.pow((y - 1.1) / 0.13, 2)) * 0.8 : 0, tip = 0.3 * smooth(1.58, 1.655, y), W = trunkW(y), f0 = o.f;
    let w = o.w || W;
    if (!o.w && low > 0.01) w = a => { const c = Math.cos(a), k = low * lerp(0.2, 0.68, smooth(-0.7, 0.3, Math.sin(a))) * Math.min(1, Math.abs(c) * 1.8); return [['hips', 1 - k], [c > 0 ? 'lHipH' : 'rHipH', k * 0.5], [c > 0 ? 'lHip' : 'rHip', k * 0.5]]; };
    if (!o.w && belly > 0.02) { const w0 = w; w = a => { const k = belly * smooth(0, 0.8, Math.sin(a)), b = typeof w0 === 'function' ? w0(a) : w0, L = typeof b === 'string' ? [[b, 1]] : b; return k < 0.01 ? b : L.map(([n, q]) => [n, q * (1 - k)]).concat([['belly', k]]); }; }
    return { p: [0, y, 0], r: [r[0] + g, r[1] + g, r[2] + g], n: r[3], Z: tip ? [0, -Math.sin(tip), Math.cos(tip)] : null, t: o.t ? o.t(y) : 1, g: o.g ? a => o.g(a, y) : null, w,
      f: pec || f0 ? a => (1 + pec * Math.exp(-Math.pow((Math.abs(a - Math.PI / 2) - 0.52) / 0.32, 2))) * (f0 ? f0(a, y) : 1) : null };
  },
  trunkRings(y0, y1, n, o) { return range(y0, y1, n).map(y => this.trunkRing(y, o)); },
  // how high the shoulder is, x off the middle; and the trunk's top under a point (what a collar, a hood or a strap lies on)
  trunkTop(x) { let a = 1.5, b = 1.655; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (this.trunkAt(m)[0] > Math.abs(x)) a = m; else b = m; } return a; },
  trunkUnder(x, z) {
    let a = 1.25, b = 1.665; for (let i = 0; i < 12; i++) { const m = (a + b) / 2, r = this.trunkAt(m); if (Math.pow(Math.abs(x) / r[0], r[3]) + Math.pow(Math.abs(z) / (z > 0 ? r[1] : r[2]), r[3]) < 1) a = m; else b = m; }
    return a;
  },
  // an arm's ring at a depth below the shoulder (over it above 0: HEAD). Angle 0 is away from the body on both sides. o as for the trunk, by (a, d)
  armRing(s, d, o) {
    o = o || {}; const sx = s === 'l' ? 1 : -1, K = this.B.arm, X = 0.222 * this.B.sh, g = typeof o.grow === 'function' ? o.grow(d) : o.grow || 0, top = d > -0.1;
    const R = { w: armW(s, d), t: o.t ? o.t(d) : 1, g: o.g ? a => o.g(a, d) : null, f: o.f ? a => o.f(a, d) : null, d };
    if (!top) {
      const [r, z] = tableAt(ARM, d), q = r * lerp(1, K, d < -0.5 ? 0.45 : 1) + g, bi = this.B.sh > 1.1 && !this.s.fat ? Math.exp(-Math.pow((d + 0.14) / 0.06, 2)) * 0.12 : 0;
      return Object.assign(R, { p: [X * sx, 1.58 + d, z], r: [q * 0.95, q * (1.02 + bi), q * (1.02 + bi * 0.6)], X: [sx, 0, 0] });
    }
    const [ox, oy, ix, iy, z] = tableAt(HEAD, d), x0 = ox * K, x1 = ix * K, q = smooth(0.05, 0.11, d), y0 = lerp(oy + (K - 1) * 0.022 * smooth(-0.09, 0.03, d), this.trunkTop(X + x0) - 1.58 - 0.003 - 0.016 * smooth(0.11, 0.16, d), q), y1 = iy - (K - 1) * 0.05 * smooth(-0.1, -0.02, d);
    const hx = (x0 - x1) / 2, hy = (y0 - y1) / 2, L = Math.hypot(hx, hy), zk = lerp(K, 1, smooth(0.02, 0.16, d) * 0.6);
    return Object.assign(R, { p: [sx * (X + (x0 + x1) / 2), 1.58 + (y0 + y1) / 2, 0], r: [L + g, z * zk + g], X: [sx * hx / L, hy / L, 0] });
  },
  armRings(s, d0, d1, n, o) { return range(d0, d1, n).map(d => this.armRing(s, d, o)); },
  legRing(s, d, o) {
    o = o || {}; const sx = s === 'l' ? 1 : -1, [r, z] = tableAt(LEG, d), g = typeof o.grow === 'function' ? o.grow(d) : o.grow || 0, q = r * lerp(1, this.B.leg, d < -0.7 ? 0.5 : 0.9) + g;
    return { p: [sx * (0.098 + 0.004 * smooth(-0.2, -0.8, d)), 0.91 + d, z], r: [q * 0.97, q * 1.02, q * 1.04], X: [sx, 0, 0], w: legW(s, d), t: o.t ? o.t(d) : 1, g: o.g ? a => o.g(a, d) : null, f: o.f ? a => o.f(a, d) : null, d };
  },
  legRings(s, d0, d1, n, o) { return range(d0, d1, n).map(d => this.legRing(s, d, o)); },
  // the seat of the trousers, between the legs and the waist
  buildSeat(color, o) {
    const K = lerp(1, this.B.leg, 0.35), fat = 0.045 * (this.s.fat ? 1 : this.s.plump || 0), R = [[0.808, 0.05, 0.045, 0.055], [0.832, 0.115, 0.078, 0.1], [0.862, 0.158, 0.1, 0.122], [0.9, 0.177, 0.11, 0.131], [0.95, 0.177, 0.113, 0.128], [1.0, 0.17, 0.111, 0.117], [1.045, 0.164, 0.107, 0.108]];
    this.skinPart(loft(R.map(([y, x, f, b]) => {
      const low = 1 - smooth(0.84, 0.97, y);
      return { p: [0, y, 0], r: [x * K + fat, f * K + fat * 0.8, b * K + fat * 0.5], n: 2.2, t: y < 0.85 ? 0.86 : 1, w: a => { const c = Math.cos(a), k = low * 0.62 * Math.min(1, Math.abs(c) * 1.5); return k < 0.01 ? (y > 1.0 ? mixW('hips', 'spineH', smooth(1.0, 1.05, y)) : 'hips') : [['hips', 1 - k], [c > 0 ? 'lHipH' : 'rHipH', k]]; } };
    }), { seg: 26, cap: true }), color, o);
  },
  // a hand: the palm, four fingers in two joints, a thumb (bones: rig.js; shapes: poses.js HANDS). It lives in the palm's own space
  buildHand(s, color, o) {
    const sx = s === 'l' ? 1 : -1, O = Object.assign({ at: s + 'Pm', soft: true, o: 0.0065 }, o), Pm = s + 'Pm';
    this.skinPart(loft([[0.02, 0.031, 0.026], [-0.005, 0.03, 0.022], [-0.03, 0.0365, 0.02], [-0.06, 0.0415, 0.019], [-0.08, 0.041, 0.0165], [-0.09, 0.034, 0.011]].map(([y, x, z]) => ({ p: [sx * (y < -0.02 ? 0.001 : 0), y, 0], r: [x, z, z * 0.9], n: 2.5, w: Pm })), { seg: 12, cap: true }), color, O);
    for (const [x, r, k, b] of [[0.0285, 0.0112, 0.96, 'I'], [0.0095, 0.0116, 1.06, 'F'], [-0.0095, 0.0112, 1, 'F'], [-0.0275, 0.01, 0.84, 'F']]) {
      const b1 = s + b + '1', b2 = s + b + '2', y0 = -0.078;
      this.skinPart(loft([[0.012, 0.95, Pm], [-0.004, 1, [[Pm, 0.5], [b1, 0.5]]], [-0.022, 1, b1], [-0.031, 1.02, [[b1, 0.6], [b2, 0.4]]], [-0.04, 1, [[b1, 0.25], [b2, 0.75]]], [-0.058, 0.95, b2], [-0.069, 0.8, b2], [-0.0745, 0.42, b2]]
        .map(([y, q, w]) => ({ p: [sx * x, y0 + y * k, 0], r: [r * q, r * q], w })), { seg: 7, cap: true }), color, Object.assign({}, O, { o: 0.005 }));
    }
    const a = new V3(sx * 0.032, -0.024, 0.006), d = new V3(sx * 0.016, -0.028, 0.006), t1 = s + 'T1', t2 = s + 'T2', at = k => a.clone().addScaledVector(d, k).toArray();
    this.skinPart(loft([[-0.45, 0.0135, Pm], [0, 0.0155, [[Pm, 0.4], [t1, 0.6]]], [0.5, 0.0145, t1], [0.95, 0.0128, [[t1, 0.5], [t2, 0.5]]], [1.4, 0.0125, t2], [1.75, 0.0105, t2], [1.95, 0.005, t2]].map(([k, r, w]) => ({ p: at(k), r: [r, r], w })), { seg: 8, cap: true }), color, Object.assign({}, O, { o: 0.005 }));
  },
  /* a shoe. c: { kind, main, sole, trim, lace, stripe, toe }. canvas: a flat sole and a white toe cap; high: the same up over the ankle;
     runner: a thick two-part sole, a heel patch, stripes; school: plain leather; boot: a laced boot with a deep tread; cleat: low, with studs; under: its opening sits below a tight cuff */
  buildShoe(s, c, o) {
    const sx = s === 'l' ? 1 : -1, An = s + 'An', To = s + 'To', k = c.kind || 'runner', K = this.B.leg > 1.15 ? 1.12 : 1.02, O = Object.assign({ at: An, scale: K }, o), F = Object.assign({}, O, { o: 0, fine: true }), w = z => mixW(An, To, smooth(0.095, 0.14, z)), inn = z => sx * -0.004 * smooth(0.02, 0.12, z);
    const sec = (L, n, t) => L.map(([z, x, top, bot]) => ({ p: [inn(z), (top + bot) / 2, z], r: [x, (top - bot) / 2], X: [1, 0, 0], Z: [0, 1, 0], n, w: w(z), t }));
    const run = k === 'runner', low = k === 'cleat' || k === 'school', tall = k === 'high' || k === 'boot', cap = k === 'canvas' || k === 'high', wide = k === 'boot' ? 1.07 : k === 'cleat' ? 0.95 : 1;
    const UP = [[-0.081, 0.022, 0.002, -0.05], [-0.072, 0.04, 0.03, -0.058], [-0.045, 0.049, 0.038, -0.06], [-0.005, 0.05, 0.034, -0.06], [0.03, 0.0495, 0.016, -0.06], [0.065, 0.05, -0.003, -0.06], [0.1, 0.0535, -0.017, -0.06], [0.135, 0.0525, -0.025, -0.06], [0.165, 0.044, -0.034, -0.06], [0.184, 0.026, -0.044, -0.059], [0.19, 0.01, -0.05, -0.057]].map(([z, x, a, b]) => [z, x * wide, k === 'boot' ? a + 0.007 * smooth(0.06, 0.13, z) : a, b]);
    const top = z => tableAt(UP, z), side = (z, h, q) => { const [x, a, b] = top(z), m = (a + b) / 2, d = (a - b) / 2, v = clamp((h - m) / d, -0.97, 0.97); return [inn(z) + q * x * Math.pow(1 - Math.pow(Math.abs(v), 2.3), 1 / 2.3), h, z]; }; // a point on the upper's side
    this.skinPart(loft(sec(UP, 2.3), { seg: 16, cap: true }), c.main, O);
    // the sole: its upper edge, its width
    const up = run ? 0.007 : low ? -0.008 : k === 'boot' ? 0.004 : 0, ws = low ? 0.96 : k === 'boot' ? 1.08 : 1;
    const SOLE = [[-0.09, 0.024, -0.052, -0.078], [-0.077, 0.045, -0.047, -0.081], [-0.02, 0.0535, -0.05, -0.08], [0.05, 0.0515, -0.052, -0.08], [0.11, 0.059, -0.051, -0.081], [0.15, 0.056, -0.047, -0.08], [0.18, 0.043, -0.044, -0.077], [0.2, 0.02, -0.046, -0.071]];
    this.skinPart(loft(sec(SOLE.map(([z, x, a, b]) => [z, x * ws, a + up + (run ? 0.009 * smooth(0, -0.07, z) : 0), k === 'cleat' ? b + 0.009 : b]), 4), { seg: 16, cap: true }), c.sole, O);
    if (run || cap) this.skinPart(loft(sec(SOLE.map(([z, x, , b]) => [z * 1.004, x * ws + 0.0012, run ? b + 0.012 : -0.062, run ? b - 0.0005 : -0.067]), 4), { seg: 16 }), run ? c.trim : c.line || c.trim, F); // the tread, or a line round the sole
    if (k === 'boot') for (const z of [-0.06, -0.035, 0.03, 0.06, 0.09, 0.12, 0.15]) this.skinPart(new THREE.BoxGeometry(0.108 - (z > 0.14 ? 0.02 : 0), 0.012, 0.012), darkC(c.sole, 0.6), Object.assign({}, F, { pos: [inn(z), -0.076, z], bone: z > 0.11 ? To : An }));
    if (k === 'cleat') for (const [x, z] of [[-0.03, -0.05], [0.03, -0.05], [-0.038, 0.08], [0.038, 0.08], [-0.036, 0.13], [0.036, 0.13], [0, 0.165]]) this.skinPart(new THREE.CylinderGeometry(0.0085, 0.006, 0.014, 7), 0xd8dae0, { at: An, scale: K, pos: [inn(z) * K + x * K, -0.0755 * K, z * K], bone: z > 0.11 ? To : An, o: 0 });
    if (cap || c.toe) this.skinPart(loft(sec([[0.128, 0.053, -0.0225, -0.055], [0.15, 0.0505, -0.0265, -0.055], [0.17, 0.042, -0.0335, -0.055], [0.188, 0.022, -0.0435, -0.055], [0.194, 0.008, -0.049, -0.055]], 2.2), { seg: 14, cap: true }), c.toe || c.sole, Object.assign({}, F, { fine: false }));
    else this.skinPart(strand(range(-1, 1, 7).map(v => { const z = 0.142 - Math.abs(v) * 0.03, [x, a] = top(z); return [inn(z) + v * x * 0.99, a + 0.0012 - Math.pow(Math.abs(v), 2.6) * 0.03, z]; }), () => [0.0018, 0.0018], { rows: 13, seg: 4, w: To }), seamC(c.main), F); // the seam over the toes
    if (tall) { // up over the ankle
      const L = (k === 'boot' ? [[-0.02, 0.048, 0.054], [0.03, 0.05, 0.055], [0.055, 0.05, 0.055], [0.06, 0.044, 0.05]] : [[-0.02, 0.052, 0.061], [0.03, 0.0575, 0.066], [0.078, 0.063, 0.072], [0.087, 0.0605, 0.069], [0.08, 0.055, 0.063]]);
      this.skinPart(loft(L.map(([y, x, z]) => ({ p: [0, y, -0.004], r: [x, z, z], w: y > 0.02 ? [[An, 0.55], [s + 'Kn', 0.45]] : An })), { seg: 16 }), c.main, O);
      if (k === 'high') for (const q of [1, -1]) this.skinPart(new THREE.CylinderGeometry(0.0165, 0.0165, 0.004, 14), c.trim, Object.assign({}, F, { pos: [q * 0.0585 * K, 0.035 * K, -0.004 * K], rot: [0, 0, Math.PI / 2] }));
    } else this.skinPart(loft([[0.012, 0.046, 0.05], [0.036, 0.0545, 0.061], [0.045, 0.053, 0.0595], [0.038, 0.048, 0.054]].map(([y, x, z]) => ({ p: [0, c.under ? y * 0.6 : y, -0.011], r: [x, z, z], X: [1, 0, 0], Z: [0, -0.1, 0.995], w: y > 0.03 ? [[An, 0.5], [s + 'Kn', 0.5]] : An })), { seg: 16 }), run ? c.trim : c.collar || c.main, Object.assign({}, O, { o: 0.005 })); // the padded opening
    // the tongue and the laces
    const ty = k === 'high' ? 0.092 : 0.05, lace = c.lace;
    const on = (x, z, h) => [inn(z) + x, top(z)[1] + h, z];
    this.skinPart(strand([on(0, 0.1, 0.0015), on(0, 0.072, 0.003), on(0, 0.046, 0.005), ...(k === 'high' ? [[0, 0.05, 0.066], [0, ty, 0.074]] : [[0, 0.036, 0.036], [0, ty, 0.037]])], t => [0.02 + t * 0.004, 0.004], { up: [0, 1, 0.6], rows: 9, n: 3 }), k === 'cleat' ? c.main : c.trim, F);
    for (const z of [0.044, 0.062, 0.08]) this.skinPart(strand([on(-0.03, z, -0.004), on(0, z - 0.004, 0.0095), on(0.03, z, -0.004)], () => [0.0042, 0.0042], { seg: 5, rows: 5 }), lace, F);
    if (k === 'high') for (const y of [0.045, 0.068]) this.skinPart(strand([[-0.036, y, 0.059], [0, y + 0.002, 0.0785], [0.036, y, 0.059]], () => [0.0042, 0.0042], { seg: 5, rows: 5, w: An }), lace, F);
    // the stripes on the sides, the patch at the heel
    if (c.stripe || run || k === 'cleat') for (const q of [1, -1]) for (const d of run && !c.stripe ? [0, 0.02] : k === 'cleat' ? [0, 0.016, 0.032] : [0]) {
      const P = k === 'high' ? [side(0.085, -0.045, q), side(0.03, -0.035, q), side(-0.03, 0.005, q)] : [side(0.052 - d, -0.046, q), side(0.036 - d, -0.02, q), side(0.02 - d, 0.004, q)];
      this.skinPart(strand(P, t => [0.0058, 0.0026], { up: [q, 0.15, 0], rows: 6, n: 3, w: An }), c.stripe || c.trim, Object.assign({}, F, { fine: false }));
    }
    if (run || cap || k === 'cleat') this.skinPart(strand([[0, -0.045, -0.0835], [0, -0.012, -0.0825], [0, 0.03, -0.0705]], () => [0.0125, 0.0035], { up: [0, 0.1, -1], rows: 5, n: 3, w: An }), c.trim, F);
  },
  buildNeck(color, o) {
    const k = lerp(1, this.B.sh, 0.45), W = [[1.61, 'chest'], [1.65, 'neck'], [1.7, 'neck'], [1.75, 'head']];
    this.skinPart(loft([[1.575, 0.074, 0.064, 0.012], [1.615, 0.063, 0.058, 0.008], [1.65, 0.0545, 0.0545, 0.004], [1.69, 0.051, 0.052, 0.006], [1.73, 0.051, 0.053, 0.01], [1.775, 0.056, 0.058, 0.006]].map(([y, x, z, dz]) => ({ p: [0, y, dz - 0.006], r: [x * k, z * k], w: chainW(W, y), t: y > 1.7 ? 0.9 : 1 })), { seg: 16 }), color, Object.assign({ soft: true, o: 0.007 }, o));
  }
});
