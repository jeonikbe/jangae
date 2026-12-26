'use strict';
/* ---------- (V7.2) one skin over the bones ----------
   Up to V7.1 a body was a pile of stiff pieces, one or more per joint. Now everything that does not hide or move by itself is
   merged into one skinned mesh per kind of surface (cloth, skin, one per picture) plus one for the ink outline: elbows, knees
   and waists bend smoothly, and a body costs about a third of the draw calls it did.
   · bones: every joint group (f.j), the helpers rigBones() adds (half-turned joints, fingers, toes) and the loose things (f.dyn)
   · loft(rings, o): a smooth solid through rings, each ring with its own bones and its own shade
   · f.skinPart(geo, colour, o): puts a solid on the body; f.rigBake() merges it all, pieces made with part() included */

/* a ring: p [x, y, z] its middle; r [half width, half depth front, half depth back]; n squareness (2 an ellipse, 3 boxy);
   w its bones: 'chest' or [['spine', 0.4], ['chest', 0.6]]; t its shade (1 plain, 0.85 a little darker, 1.1 lighter);
   X, Z the ring's own axes (a level ring facing +Z by default); f(angle) stretches the radius there (folds, lapels): angle 0 is
   the body's left (+X), π/2 the front. w may be such a function too, and g(angle) one for the shade. o: seg round, a0 / a1 for an open arc, cap: close the ends */
function loft(rings, o) {
  o = o || {};
  const seg = o.seg || 18, a0 = o.a0 === undefined ? 0 : o.a0, a1 = o.a1 === undefined ? TAU : o.a1, open = a1 - a0 < TAU - 1e-4;
  const nr = rings.length, row = seg + 1, cap = !!o.cap && !open, nv = nr * row + (cap ? 2 : 0);
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), tone = new Float32Array(nv).fill(1), sk = skinArrays(nv);
  const A = [], C = [], S = []; for (let k = 0; k <= seg; k++) { const a = a0 + (a1 - a0) * (k / seg); A.push(a); C.push(Math.cos(a)); S.push(Math.sin(a)); }
  let v = 0;
  for (let i = 0; i < nr; i++) {
    const R = rings[i], p = R.p, rx = R.r[0], rf = R.r[1], rb = R.r[2] === undefined ? rf : R.r[2], e = 2 / (R.n || 2), X = R.X || AX, Z = R.Z || AZ, fw = typeof R.w === 'function', t = R.t === undefined ? 1 : R.t, vv = R.v === undefined ? i / Math.max(1, nr - 1) : R.v;
    for (let k = 0; k <= seg; k++, v++) {
      const a = A[k], c = C[k], s = S[k], q = R.f ? R.f(a) : 1;
      const x = (e === 1 ? c : Math.sign(c) * Math.pow(Math.abs(c), e)) * rx * q, z = (e === 1 ? s : Math.sign(s) * Math.pow(Math.abs(s), e)) * (s > 0 ? rf : rb) * q;
      pos[v * 3] = p[0] + X[0] * x + Z[0] * z; pos[v * 3 + 1] = p[1] + X[1] * x + Z[1] * z; pos[v * 3 + 2] = p[2] + X[2] * x + Z[2] * z;
      uv[v * 2] = k / seg; uv[v * 2 + 1] = vv;
      tone[v] = R.g ? t * R.g(a) : t; setSkin(sk, v, fw ? R.w(a) : R.w);
    }
  }
  const idx = new (nv > 65000 ? Uint32Array : Uint16Array)((nr - 1) * seg * 6 + (cap ? seg * 6 : 0)); let n = 0;
  for (let i = 0; i < nr - 1; i++) for (let k = 0; k < seg; k++) { const a = i * row + k, b = a + 1, c = a + row; idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = c + 1; }
  if (cap) for (const [i, at] of [[0, v], [nr - 1, v + 1]]) {
    const R = rings[i]; pos.set(R.p, at * 3); setSkin(sk, at, typeof R.w === 'function' ? R.w(Math.PI / 2) : R.w); tone[at] = R.t === undefined ? 1 : R.t; uv[at * 2] = uv[at * 2 + 1] = 0.5;
    for (let k = 0; k < seg; k++) { const a = i * row + k; idx[n++] = a; idx[n++] = i ? at : a + 1; idx[n++] = i ? a + 1 : at; }
  }
  // facing out: whichever way the rings run (the signed volume, near enough)
  let m = 0; for (let i = 0; i < nr - 1; i++) {
    const c = rings[i].p; for (let k = 0; k < seg; k++) {
      const a = (i * row + k) * 3, d = a + row * 3, x = pos[a], y = pos[a + 1], z = pos[a + 2], bx = pos[a + 3] - x, by = pos[a + 4] - y, bz = pos[a + 5] - z, dx = pos[d] - x, dy = pos[d + 1] - y, dz = pos[d + 2] - z;
      m += (dy * bz - dz * by) * (x - c[0]) + (dz * bx - dx * bz) * (y - c[1]) + (dx * by - dy * bx) * (z - c[2]);
    }
  }
  if (m < 0) for (let i = 0; i < n; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  const N = vertexNormals(pos, idx);
  if (!open) for (let i = 0; i < nr; i++) { // no seam
    const a = i * row * 3, b = a + seg * 3, x = N[a] + N[b], y = N[a + 1] + N[b + 1], z = N[a + 2] + N[b + 2], l = 1 / (Math.hypot(x, y, z) || 1); N[a] = N[b] = x * l; N[a + 1] = N[b + 1] = y * l; N[a + 2] = N[b + 2] = z * l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.userData.keep = true; g.userData.tone = tone; g.userData.sk = sk;
  return g;
}
// (three.js's own computeVertexNormals, straight on the numbers: a body is some hundred solids)
function vertexNormals(P, I) {
  const N = new Float32Array(P.length);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, x = P[b], y = P[b + 1], z = P[b + 2], cx = P[c] - x, cy = P[c + 1] - y, cz = P[c + 2] - z, ax = P[a] - x, ay = P[a + 1] - y, az = P[a + 2] - z;
    const nx = cy * az - cz * ay, ny = cz * ax - cx * az, nz = cx * ay - cy * ax;
    N[a] += nx; N[a + 1] += ny; N[a + 2] += nz; N[b] += nx; N[b + 1] += ny; N[b + 2] += nz; N[c] += nx; N[c + 1] += ny; N[c + 2] += nz;
  }
  for (let i = 0; i < N.length; i += 3) { const l = 1 / (Math.hypot(N[i], N[i + 1], N[i + 2]) || 1); N[i] *= l; N[i + 1] *= l; N[i + 2] *= l; }
  return N;
}
const AX = [1, 0, 0], AZ = [0, 0, 1], _la = new V3(), _lb = new V3(), _lc = new V3();
function skinArrays(n) { return { names: [], i: new Uint8Array(n * 4), w: new Float32Array(n * 4) }; }
function setSkin(sk, v, w) { // w: nothing (the part's own bone), a name, or up to four [name, share]
  if (!w) { sk.w[v * 4] = -1; return; }
  if (typeof w === 'string') { sk.i[v * 4] = skinName(sk, w); sk.w[v * 4] = 1; return; }
  let s = 0; for (const x of w) s += x[1];
  for (let k = 0; k < w.length && k < 4; k++) { sk.i[v * 4 + k] = skinName(sk, w[k][0]); sk.w[v * 4 + k] = w[k][1] / s; }
}
function skinName(sk, n) { let i = sk.names.indexOf(n); if (i < 0) i = sk.names.push(n) - 1; return i; }
// two bones shared out by k (0: all a, 1: all b)
const mixW = (a, b, k) => (k <= 0.001 ? a : k >= 0.999 ? b : [[a, 1 - k], [b, k]]);
// rings along a bent path (hair, straps, cords, fingers): pts V3s or [x, y, z]; size(t) → [half width, half thickness];
// up: which way the flat side faces (or a function of t); w and t: one for all, or functions of t (0 at the root)
function strand(pts, size, o) {
  o = o || {};
  const P = pts.map(p => (p.isVector3 ? p : new V3(p[0], p[1], p[2]))), cur = P.length > 2 ? new THREE.CatmullRomCurve3(P) : new THREE.LineCurve3(P[0], P[1]);
  const n = o.rows || Math.max(2, P.length * 2 - 1), rings = [], T = new V3(), Xv = new V3(), Zv = new V3(), up = new V3();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), p = cur.getPoint(t); cur.getTangent(t, T);
    const u = typeof o.up === 'function' ? o.up(t, p) : o.up || AZ; if (u.isVector3) up.copy(u); else up.fromArray(u);
    Xv.crossVectors(up, T); if (Xv.lengthSq() < 1e-6) Xv.set(1, 0, 0); Xv.normalize(); Zv.crossVectors(T, Xv).normalize();
    const s = size(t);
    rings.push({ p: [p.x, p.y, p.z], r: [s[0], s[1], s[2] === undefined ? s[1] : s[2]], X: Xv.toArray(), Z: Zv.toArray(), n: o.n, w: typeof o.w === 'function' ? o.w(t) : o.w, t: typeof o.t === 'function' ? o.t(t) : o.t });
  }
  return loft(rings, { seg: o.seg || 6, cap: o.cap !== false });
}

Object.assign(Fighter.prototype, {
  // a solid on the body. o: bone (its own bone, for vertices the loft left without one, and for any three.js geometry),
  // at: a joint or group whose own space the solid is made in (else the body's), pos / rot / scale in that space;
  // o.o the outline's thickness (0 none), soft: skin shading, map: a picture, fine: small detail (not drawn in 최적화 모드),
  // tone(p): shade by place, in the space the solid was made in
  skinPart(geo, color, o) {
    const p = Object.assign({ geo, color: color && color.isColor ? color : new THREE.Color(color) }, o || {});
    (this.skinList || (this.skinList = [])).push(p);
    return p;
  },
  // a bone of its own under a joint, for things that swing (see DYN in motion.js)
  dynBone(name, parent, x, y, z, how) {
    const g = this.G(name, parent, x, y, z);
    (this.dyn || (this.dyn = [])).push(Object.assign({ g, p: new V3(), v: new V3(), snap: true, k: 90, c: 9, bend: 1, lim: 0.5 }, how));
    return g;
  },
  // the helpers: a bone turned half as far as its joint between the two sides of it (the fold keeps its girth), fingers, toes
  rigBones() {
    const J = this.j; this.half = [];
    for (const n of ['spine', 'chest', 'lSh', 'rSh', 'lEl', 'rEl', 'lHip', 'rHip', 'lKn', 'rKn']) {
      const j = J[n]; if (!j || !j.parent) continue;
      const h = this.G(n + 'H', j.parent, j.position.x, j.position.y, j.position.z); this.half.push([h, j]);
    }
    this.fin = {};
    for (const s of ['l', 'r']) {
      if (!J[s + 'Ha'] || J[s + 'Pm']) continue;
      const sx = s === 'l' ? 1 : -1, pm = this.G(s + 'Pm', J[s + 'Ha'], 0, 0, 0); // the palm turns inside the hand's joint, so what the hand holds stays put
      const kn = -0.078, ix = this.G(s + 'I1', pm, sx * 0.026, kn, 0), i2 = this.G(s + 'I2', ix, 0, -0.034, 0), f1 = this.G(s + 'F1', pm, -sx * 0.01, kn, 0), f2 = this.G(s + 'F2', f1, 0, -0.035, 0);
      const t1 = this.G(s + 'T1', pm, sx * 0.032, -0.024, 0.006), t2 = this.G(s + 'T2', t1, sx * 0.016, -0.028, 0.006);
      this.fin[s] = { pm, ix, i2, f1, f2, t1, t2, sx };
    }
    for (const s of ['l', 'r']) if (J[s + 'An'] && !J[s + 'To']) this.G(s + 'To', J[s + 'An'], 0, -0.06, 0.115);
  },
  rigBake() {
    const units = [...new Set(Object.values(this.j).concat(this.skirt ? [this.skirt] : [], this.tails || []))], stops = new Set(units);
    const at = new Map(), names = {}; units.forEach((u, i) => at.set(u, i)); for (const k in this.j) names[k] = at.get(this.j[k]);
    this.units = units;
    this.body.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.body.matrixWorld).invert(), rel = o => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const boneInv = units.map(u => rel(u).invert());
    // everything there is to merge: { geo, m, bone, color, key, mat, fine, tone } and the outlines' shells
    const fills = [], lines = [], gone = [];
    for (const u of units) {
      const walk = o => {
        for (const c of o.children) {
          if (stops.has(c) || c.userData.sep) continue;
          if (c.isMesh && c.material && !c.material.transparent) {
            const x = { geo: c.geometry, m: rel(c), bone: at.get(u), color: c.material.color, mat: c.material };
            (c.material.userData.outline ? lines : fills).push(x); gone.push(c);
          }
          walk(c);
        }
      };
      walk(u);
    }
    for (const c of gone) if (c.parent) c.parent.remove(c);
    for (const p of this.skinList || []) {
      const m = p.at ? rel(typeof p.at === 'string' ? this.j[p.at] : p.at) : new THREE.Matrix4();
      if (p.pos || p.rot || p.scale) m.multiply(new THREE.Matrix4().compose(new V3(...(p.pos || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.rot || [0, 0, 0]))), new V3(...(Array.isArray(p.scale) ? p.scale : [p.scale || 1, p.scale || 1, p.scale || 1]))));
      const bone = names[p.bone || (typeof p.at === 'string' ? p.at : 'hips')], x = { geo: p.geo, m, bone, color: p.color, map: p.map, soft: p.soft, fine: p.fine, tone: p.tone };
      fills.push(x);
      const o = p.o === undefined ? 0.01 : p.o; if (o) lines.push(Object.assign({}, x, { grow: o }));
    }
    this.skinList = null;
    const skel = new THREE.Skeleton(units, boneInv), groups = new Map(), upd = skel.update; skel.update = () => { if (!this.sway.frozen) upd.call(skel); }; // (V8.1) not while it stands still in 최적화 모드
    this.skel = skel; this.skins = [];
    for (const x of fills) {
      const map = x.map || (x.mat && x.mat.map) || null, soft = x.soft || (x.mat && x.mat.gradientMap === GRAD_SOFT), k = map ? 'm' + map.uuid : soft ? 's' : 'c';
      if (!groups.has(k)) groups.set(k, { L: [], map, soft }); groups.get(k).L.push(x);
    }
    const make = (L, mat, line) => {
      L.sort((a, b) => (a.fine ? 1 : 0) - (b.fine ? 1 : 0)); // the small detail last, so 최적화 모드 can stop before it
      const g = skinMerge(L, names, line), mesh = new THREE.SkinnedMesh(g, mat);
      g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2.4); g.boundingBox = null;
      mesh.bind(skel, new THREE.Matrix4()); mesh.userData.baked = true; this.body.add(mesh); this.skins.push(mesh);
      return mesh;
    };
    for (const { L, map, soft } of groups.values()) {
      const mesh = make(L, this.mat(0xffffff, Object.assign({ skinning: true, vertexColors: true, side: THREE.DoubleSide }, map ? { map } : {}, soft ? { gradientMap: GRAD_SOFT } : {})));
      mesh.userData.L = L.map(x => ({ n: x.geo.attributes.position.count, color: x.color })); // (the pieces themselves can go)
    }
    // (an ink of its own: three.js r128 keeps one program per material, and what the hand holds is not skinned)
    if (lines.length) { this.skinInk = outlineMat(); this.skinInk.skinning = true; make(lines, this.skinInk, true).userData.line = true; }
    this.paintSkin();
    const used = new Set(); this.root.traverse(o => { if (o.isMesh) used.add(o.material); });
    this.mats = this.mats.filter(m => used.has(m)); // the ones the pieces were made with are gone with them
  },
  // the colours of the merged skin, from the pieces' own (again after changing one: 조바오's 폭식 모드)
  paintSkin() {
    for (const mesh of this.skins) {
      if (!mesh.userData.L) continue;
      const at = mesh.geometry.attributes.color, col = at.array, tone = mesh.geometry.userData.tone; let v = 0;
      for (const x of mesh.userData.L) for (let i = x.n; i > 0; i--, v++) { const t = tone[v]; col[v * 3] = Math.min(1, x.color.r * t); col[v * 3 + 1] = Math.min(1, x.color.g * t); col[v * 3 + 2] = Math.min(1, x.color.b * t); }
      at.needsUpdate = true;
    }
  },
  // 최적화 모드: without the small detail
  setLiteBody(on) {
    this.liteOn = on;
    for (const m of this.skins || []) m.geometry.setDrawRange(0, on ? m.geometry.userData.coarse : Infinity);
  },
  // the body as it stands this instant, one colour all over (fx.js ghost)
  ghostBody(mat) {
    if (!this.skel) return null;
    this.body.updateMatrixWorld(true);
    const sk = new THREE.Skeleton(this.skel.bones, this.skel.boneInverses); sk.update(); sk.update = () => {}; // held at this pose
    const g = new THREE.Group(); mat.skinning = true; mat.side = THREE.BackSide; // (the back faces: the ink's own shader, so no new one is compiled in the middle of a fight)
    for (const m of this.skins) { if (m.userData.line) continue; const c = new THREE.SkinnedMesh(m.geometry, mat); c.bind(sk, new THREE.Matrix4()); g.add(c); }
    g.matrixAutoUpdate = false; g.matrix.copy(this.body.matrixWorld); g.userData.skel = sk;
    return g;
  }
});
// every piece into one geometry in the body's own space. line: the outline (each corner pushed out along the average of all
// the faces that meet there, so the ink never cracks open at an edge)
function skinMerge(L, names, line) {
  let nv = 0, ni = 0;
  for (const p of L) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = line ? null : new Float32Array(nv * 3), uv = line ? null : new Float32Array(nv * 2), tone = line ? null : new Float32Array(nv);
  const si = new Uint8Array(nv * 4), sw = new Float32Array(nv * 4), idx = nv > 65000 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new THREE.Matrix3(), a = new V3();
  let vo = 0, io = 0, coarse = 0;
  for (const p of L) {
    const g = p.geo, n = g.attributes.position.count, P = g.attributes.position.array, N = g.attributes.normal && g.attributes.normal.array, U = g.attributes.uv && g.attributes.uv.array, I = g.index && g.index.array, sk = g.userData.sk, T = g.userData.tone, flip = p.m.determinant() < 0;
    const M = p.m.elements, W = nm.getNormalMatrix(p.m).elements, Q = line ? (p.grow ? weldNormals(P, N, n) : null) : N, bones = sk && sk.names.map(k => names[k]);
    for (let i = 0; i < n; i++) {
      const v = vo + i, j = i * 3, o = v * 3, x = P[j], y = P[j + 1], z = P[j + 2];
      if (tone) tone[v] = (T ? T[i] : 1) * (p.tone ? p.tone(a.set(x, y, z)) : 1);
      pos[o] = M[0] * x + M[4] * y + M[8] * z + M[12]; pos[o + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; pos[o + 2] = M[2] * x + M[6] * y + M[10] * z + M[14];
      if (Q) {
        const nx = Q[j], ny = Q[j + 1], nz = Q[j + 2], X = W[0] * nx + W[3] * ny + W[6] * nz, Y = W[1] * nx + W[4] * ny + W[7] * nz, Z = W[2] * nx + W[5] * ny + W[8] * nz, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1);
        if (line) { pos[o] += X * l * p.grow; pos[o + 1] += Y * l * p.grow; pos[o + 2] += Z * l * p.grow; } else { nor[o] = X * l; nor[o + 1] = Y * l; nor[o + 2] = Z * l; }
      }
      if (uv && U) { uv[v * 2] = U[i * 2]; uv[v * 2 + 1] = U[i * 2 + 1]; }
      if (sk && sk.w[i * 4] >= 0) for (let k = i * 4, q = v * 4; k < i * 4 + 4; k++, q++) { const w = sk.w[k]; if (w > 0) { const b = bones[sk.i[k]]; if (b === undefined) throw new Error('no bone ' + sk.names[sk.i[k]]); si[q] = b; sw[q] = w; } }
      else { si[v * 4] = p.bone; sw[v * 4] = 1; }
    }
    const c = I ? I.length : n, f1 = flip ? 2 : 1, f2 = flip ? 1 : 2;
    for (let i = 0; i < c; i += 3) { idx[io + i] = (I ? I[i] : i) + vo; idx[io + i + 1] = (I ? I[i + f1] : i + f1) + vo; idx[io + i + 2] = (I ? I[i + f2] : i + f2) + vo; }
    vo += n; io += c; if (!p.fine) coarse = io;
  }
  const g = new THREE.BufferGeometry(), A = (n, arr, k) => g.setAttribute(n, new THREE.BufferAttribute(arr, k));
  A('position', pos, 3); if (!line) { A('normal', nor, 3); A('uv', uv, 2); A('color', new Float32Array(nv * 3), 3); }
  A('skinIndex', si, 4); A('skinWeight', sw, 4); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.userData.keep = true; g.userData.coarse = coarse; g.userData.tone = tone;
  return g;
}
// for each corner, the sum of the normals of every corner at the same place (a quarter of a millimetre), three numbers each
let _wt = new Int32Array(1 << 12), _wk = new Int32Array(0);
function weldNormals(P, N, n) {
  while (_wt.length < n * 2) _wt = new Int32Array(_wt.length * 2);
  if (_wk.length < n * 3) _wk = new Int32Array(n * 3);
  const T = _wt.fill(-1), K = _wk, mask = T.length - 1, at = new Int32Array(n), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const j = i * 3, x = K[j] = Math.round(P[j] * 4e3), y = K[j + 1] = Math.round(P[j + 1] * 4e3), z = K[j + 2] = Math.round(P[j + 2] * 4e3);
    let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = (h ^ h >>> 13) & mask;
    let q = T[h]; while (q >= 0 && (K[q] !== x || K[q + 1] !== y || K[q + 2] !== z)) { h = (h + 1) & mask; q = T[h]; }
    if (q < 0) T[h] = q = j;
    at[i] = q; out[q] += N[j]; out[q + 1] += N[j + 1]; out[q + 2] += N[j + 2];
  }
  for (let i = 0; i < n; i++) { const j = i * 3, q = at[i]; if (q !== j) { out[j] = out[q]; out[j + 1] = out[q + 1]; out[j + 2] = out[q + 2]; } }
  return out;
}

/* ---------- hands and feet ---------- (the hands' shapes are in poses.js) */
Object.assign(Fighter.prototype, {
  poseHands(gp, gw, run) { // gp, gw: a little thing of their own, and how much of it shows; run: hands close in a run
    if (!this.fin) return;
    for (const s of ['l', 'r']) {
      const h = this.fin[s]; if (!h) continue;
      const F = this.pose[s + 'F'], W = this.pose[s + 'W'], q = _hq; q[0] = F[0]; q[1] = F[1]; q[2] = F[2]; q[3] = W[0];
      const mix = (n, k) => { const t = HANDS[n]; if (t) for (let i = 0; i < 4; i++) q[i] = lerp(q[i], t[i], k); };
      if (gp && gw > 0.001 && gp['h' + s]) { const w0 = q[3]; mix(gp['h' + s], gw); if (gp[s + 'W']) q[3] = lerp(w0, gp[s + 'W'][0], gw); }
      if (run > 0.01) mix('fistSide', run * 0.8);
      if (s === 'r' && this.prop) mix(PROP_HAND[this.prop] || 'grip', 1);
      h.pm.rotation.y = -h.sx * q[3] * Math.PI / 2;
      h.ix.rotation.x = -(0.08 + q[0] * 1.45); h.i2.rotation.x = -(0.1 + q[0] * 1.75);
      h.f1.rotation.x = -(0.08 + q[1] * 1.5); h.f2.rotation.x = -(0.12 + q[1] * 1.75);
      h.t1.rotation.set(-0.35 - q[2] * 0.75, 0, h.sx * (0.5 - q[2] * 0.75)); h.t2.rotation.set(-q[2] * 0.6, 0, -h.sx * (0.25 + q[2] * 0.5));
    }
  },
  /* The legs. Up to here they hang as the pose has them; now the hips take their height and each foot its place, and the leg
     between the two is bent afresh (legTo).
     · standing: the lowest foot sets the hips, then both soles lie on the floor. A foot stays where it was put down in the world
       (foot.x, .z, .yaw) while the body turns, sways or is knocked about over it, and takes a real step once it is left too far
       behind. A foot the pose holds well off the floor (a kick, a knee up) is left alone, so is a leg whose knee is on the floor
     · walking and running (w): the feet follow gaitFoot, which keeps pace with the ground
     pk: how much the floor holds the body (0 in the air), sway: the weight shifting over the feet ([x, y, z], body units) */
  stand(dt, pk, w, sway, GT) {
    const J = this.j, H = J.hips, B = this.B.h, fl = this.root.position.y, M = this.marks, ankle = -M[0].position.y;
    this.legPlaces();
    let min = Infinity; for (const m of M) min = Math.min(min, m.matrixWorld.elements[13]);
    this.plantOff = (fl - min) / B * pk;
    const up = this.plantOff * (1 - w), legs = _legs, locked = !REDUCE && !!this.face && pk > 0.6 && w < 0.5 && this.vel.length() < 6 * B; // (not in a lunge: there the pose has them)
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), px = this.root.position.x, pz = this.root.position.z;
    for (let i = 0; i < 2; i++) { // where the pose has the feet
      const g = legs[i], s = g.s, an = J[s + 'An'], kn = J[s + 'Kn'], E = an.matrixWorld.elements;
      g.p.setFromMatrixPosition(an.matrixWorld); g.p.y += up * B; g.q.setFromRotationMatrix(_m4.extractRotation(an.matrixWorld)); g.yaw = Math.atan2(E[8], E[10]);
      { const M4 = J[s + 'Hip'].matrixWorld, b = kn.rotation.x / 2; g.pole.setFromMatrixColumn(M4, 2).multiplyScalar(Math.cos(b)).addScaledVector(_fA.setFromMatrixColumn(M4, 1), -Math.sin(b)).normalize(); } // where the pose has the knee pointing, square to the line from hip to ankle
      const low = (Math.min(M[i * 3].matrixWorld.elements[13], M[i * 3 + 1].matrixWorld.elements[13]) - fl) / B + up;
      g.w = E[5] < 0 || (kn.matrixWorld.elements[13] - fl) / B + up < 0.13 ? 0 : clamp((0.3 - low) / 0.12, 0, 1) * pk; // off the floor, or kneeling on it
      // a heel the pose holds up stays up
      g.heel = clamp(-Math.asin(clamp(E[9] / B, -1, 1)) - 0.06, 0, 0.7);
      if ((g.p.x - px) * sy + (g.p.z - pz) * cy > 0.02 * B && an.rotation.x < 0.2) g.heel = 0; // (the front foot's only when the pose says so)
      const L = this.foot[s]; this.step(L, g, dt, locked && g.w > 0.6, legs[1 - i], this.foot[s === 'l' ? 'r' : 'l']);
    }
    // the hips: over the planted feet, or carried by the stride
    const gy = w > 0.001 ? this.gaitHips(GT) : null;
    H.position.x += sway[0] * (1 - w) + (gy ? gy[0] * w : 0); H.position.y += up + sway[1] * (1 - w) + (gy ? gy[1] * w : 0); H.position.z += sway[2] * (1 - w);
    placeOf(H);
    let need = 0;
    for (let i = 0; i < 2; i++) {
      const g = legs[i], L = this.foot[g.s]; g.on = Math.max(g.w, w); if (g.on < 0.01) continue;
      const lift = L.t >= 0 ? Math.sin(L.t * Math.PI) : 0, pit = Math.max(g.heel, lift * 0.35);
      _fT.set(L.x, fl + (ankle + Math.sin(pit) * 0.115 + lift * 0.075) * B, L.z); g.to.copy(g.p).lerp(_fT, g.w);
      _wq.setFromEuler(_e.set(pit, L.yaw, 0, 'YXZ')); g.tq.copy(g.q).slerp(_wq, g.w); g.pit = pit * g.w;
      if (L.dy) g.pole.applyAxisAngle(UPV, L.dy * 0.6 * g.w); // the knee turns with the foot, part of the way
      if (w > 0.001) {
        const f = this.gaitFoot(i, GT), x = f[0] * B, z = f[2] * B; _fT.set(px + cy * x + sy * z, fl + f[1] * B, pz - sy * x + cy * z); g.to.lerp(_fT, w);
        _wq.setFromEuler(_e.set(f[3], this.yaw + f[4], 0, 'YXZ')); g.tq.slerp(_wq, w); g.pit = lerp(g.pit, f[3], w); g.pole.lerp(_fT.set(Math.sin(this.yaw + f[4]), 0, Math.cos(this.yaw + f[4])), w);
      }
      // too far apart for the legs: the hips come down until both reach
      _fA.copy(g.to); H.worldToLocal(_fA).sub(J[g.s + 'Hip'].position); const d = _fA.length(); if (d > 0.872) need = Math.max(need, (d - 0.872) * g.on * 1.15 * (1 - w * 0.6));
    }
    if (need > 0) { H.position.y -= Math.min(need, 0.2); placeOf(H); }
    for (let i = 0; i < 2; i++) { const g = legs[i]; if (g.on >= 0.01) this.legTo(g); else { const t = J[g.s + 'To']; if (t) t.rotation.x = 0; } }
  },
  // (V8.1) where the pelvis, the legs and the soles are in the world, and nothing else of the body (every joint, finger and prop used to be worked out
  // for the feet's sake, up to three times a frame; the drawing works them all out once anyway)
  legPlaces() {
    if (!this.legChain) { const L = new Set(), up = o => { if (o === this.root.parent || L.has(o)) return; up(o.parent); L.add(o); }; for (const m of this.marks) up(m); this.legChain = [...L]; }
    for (const o of this.legChain) placeOf(o);
  },
  // one foot's place on the floor (L): it holds, or it is on its way (L.t: 0 to 1) to where the pose wants it (g)
  step(L, g, dt, hold, other, OL) {
    const B = this.B.h, wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
    if (!hold || !L.set) { L.x = g.p.x; L.z = g.p.z; L.yaw = g.yaw; L.dy = 0; L.t = -1; L.late = 0; L.set = hold; return; }
    let dx = g.p.x - L.x, dz = g.p.z - L.z, d = Math.hypot(dx, dz) / B, dy = wrap(g.yaw - L.yaw);
    if (L.t >= 0) { // under way: it follows the place as that moves
      L.t += dt / L.dur; const k = clamp(L.t, 0, 1), e = k * k * (3 - 2 * k), vx = clamp(this.vel.x * 0.06, -0.2 * B, 0.2 * B), vz = clamp(this.vel.z * 0.06, -0.2 * B, 0.2 * B); // a little ahead of a body on the move
      L.x = lerp(L.fx, g.p.x + vx, e); L.z = lerp(L.fz, g.p.z + vz, e); L.yaw = L.fy + wrap(g.yaw - L.fy) * e;
      if (L.t >= 1) { L.t = -1; L.late = 0; }
    } else if (dt > 0) {
      if (d > 0.62) { const k = 0.62 / d; L.x = g.p.x - dx * k; L.z = g.p.z - dz * k; d = 0.62; } // dragged along
      L.late = d > 0.035 + idleOf(this.id).hip * 0.5 || Math.abs(dy) > 0.12 ? L.late + dt : 0;
      const far = d > 0.17 || Math.abs(dy) > 0.5, free = OL.t < 0 || OL.t > 0.55 || d > 0.5;
      if (free && (far || (L.late > 0.45 && !this.anim))) { L.t = 0; L.fx = L.x; L.fz = L.z; L.fy = L.yaw; L.dur = this.anim && this.anim.d < 0.16 ? clamp(this.anim.d, 0.05, 0.12) : far ? clamp(0.21 - d * 0.2, 0.1, 0.19) : 0.2; }
    }
    L.dy = wrap(L.yaw - g.yaw); if (Math.abs(L.dy) > 1.2) { L.dy = Math.sign(L.dy) * 1.2; L.yaw = g.yaw + L.dy; } // no further round than a hip goes
  },
  // the leg bent (two bones) so its ankle is at g.to, the sole turned as g.tq, the knee toward g.pole (all in the world)
  legTo(g) {
    const J = this.j, H = J.hips, hp = J[g.s + 'Hip'], kn = J[g.s + 'Kn'], an = J[g.s + 'An'], L1 = 0.45, L2 = 0.43;
    H.getWorldQuaternion(_hw); _wq.copy(_hw).invert();
    const v = H.worldToLocal(_fA.copy(g.to)).sub(hp.position), d = clamp(v.length(), 0.2, 0.8785); v.normalize();
    const pr = _fK.copy(g.pole).applyQuaternion(_wq); pr.addScaledVector(v, -pr.dot(v)); if (pr.lengthSq() < 1e-4) pr.set(0, 0, 1).addScaledVector(v, -v.z); pr.normalize();
    const c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), Y = _fH.copy(v).multiplyScalar(-c).addScaledVector(pr, -Math.sqrt(1 - c * c));
    const Z = pr.addScaledVector(Y, -pr.dot(Y)).normalize(), X = _fT.crossVectors(Y, Z);
    hp.quaternion.setFromRotationMatrix(_m4.makeBasis(X, Y, Z));
    const bend = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)); kn.rotation.set(bend, 0, 0);
    an.quaternion.copy(_hw).multiply(hp.quaternion).multiply(kn.quaternion).invert().multiply(g.tq);
    const to = J[g.s + 'To']; if (to) to.rotation.x = -Math.max(0, g.pit) * 0.9; // the toes stay down as the heel comes up
  },
  /* The stride (motion.js GAIT). this.phase runs a full turn per two steps, the left heel landing at π/2, the right at −π/2.
     A foot on the floor travels back exactly as fast as the body goes on, so it never slides; then it swings through. */
  gaitPace(spd, GT) { // the pace a speed (body units a second) asks for: run (0 walk, 1 run), the share of a turn a foot is down, how far it travels
    const R = this.gait, run = clamp((spd - 3) / 2.6, 0, 1); R.run = lerp(R.run === undefined ? run : R.run, run, 0.25);
    R.duty = lerp(0.6, 0.36, R.run); R.span = clamp(0.3 + 0.2 * spd, 0.28, lerp(0.7, 0.78, R.run)) / GT.step;
    const f = Math.min(5.5, spd * R.duty / R.span); R.span = Math.min(R.span, spd * R.duty / Math.max(f, 0.2)); return f;
  },
  gaitHips(GT) {
    const R = this.gait, c = Math.cos(2 * (this.phase - Math.PI / 2 - Math.PI * R.duty)), side = Math.cos(this.phase - Math.PI / 2 - Math.PI * R.duty), o = _go;
    o[0] = 0.022 * side * GT.sway * (1 - R.run * 0.6); const tall = 0.866 - (0.97 + this.j.lHip.position.y + this.marks[0].position.y), dip = 0.85 * (0.875 - Math.sqrt(0.766 - R.span * R.span / 4)); // over the straight leg, and down as the feet part
    o[1] = tall + lerp(-dip * (0.5 - 0.5 * c) + 0.012 * (GT.bob - 1) * c, -0.06 - 0.05 * c * GT.bob, R.run) - GT.low; return o;
  },
  gaitFoot(i, GT) { // → [x, height of the ankle, z, pitch, yaw], from the point under the body, facing as it does
    const R = this.gait, o = _gf[i], sx = i ? -1 : 1, D = R.duty, S = R.span, run = R.run, q0 = (this.phase / TAU - 0.25 + i * 0.5) % 1, q = q0 < 0 ? q0 + 1 : q0;
    let s, y = 0, p = 0;
    if (q < D) {
      const u = q / D; s = S * (0.5 - u); // down: back with the ground, the heel first, the toes last
      p = u < 0.16 ? -0.28 * (1 - run) * (1 - u / 0.16) : u > 0.62 ? lerp(0.62, 0.5, run) * Math.pow((u - 0.62) / 0.38, 1.6) : 0;
    } else {
      const v = (q - D) / (1 - D), m = -S * (1 - D) / D * 0.55, v2 = v * v, v3 = v2 * v;
      s = -S / 2 * (2 * v3 - 3 * v2 + 1) + m * (v3 - 2 * v2 + v) + S / 2 * (3 * v2 - 2 * v3) + m * (v3 - v2); // off with the speed it had
      y = lerp(0.075, 0.3, run) * lerp(GT.lift, 0.7 + 0.3 * GT.lift, run) * Math.pow(Math.sin(Math.PI * Math.pow(v, lerp(0.8, 0.7, run))), 1.2);
      p = v < 0.45 ? lerp(lerp(0.62, 0.5, run), lerp(0.1, 0.55, run), v / 0.45) : lerp(lerp(0.1, 0.55, run), lerp(-0.28, 0, run), (v - 0.45) / 0.55);
    }
    const fw = R.dz, sd = R.dx; p *= Math.max(fw, 0) + 0.25 * Math.abs(sd); // back and sideways: flat-footed
    const a = -this.marks[0].position.y;
    o[0] = sx * lerp(0.085, 0.055, run) * GT.wide + sd * s; o[2] = fw * s + sx * 0.07 * Math.abs(sd) + 0.02;
    if (p >= 0) { o[1] = y + a * Math.cos(p) + 0.115 * Math.sin(p); o[2] += 0.115 * (1 - Math.cos(p)); } else o[1] = y + a * Math.cos(p) - 0.05 * Math.sin(p);
    o[3] = p; o[4] = sx * GT.toe; return o;
  },
  // the helpers follow the joints; the loose things trail behind on springs
  poseHelpers(dt) {
    if (this.half) for (const [h, j] of this.half) { h.position.copy(j.position); h.quaternion.copy(j.quaternion).slerp(_iq, 0.5); }
    if (!this.dyn) return;
    const still = REDUCE || this.down;
    for (const d of this.dyn) {
      const g = d.g, par = g.parent; par.updateWorldMatrix(true, false);
      _fA.copy(g.position).add(d.tip || _tip).applyMatrix4(par.matrixWorld); // where its end would be, held stiffly
      if (d.snap || still || dt <= 0 || d.p.distanceToSquared(_fA) > 1.2) { if (dt > 0 || d.snap) { d.p.copy(_fA); d.v.set(0, 0, 0); d.snap = false; } if (still) { g.rotation.set(0, 0, 0); if (d.jig) { g.scale.set(1, 1, 1); if (d.z0 !== undefined) g.position.z = d.z0; } } continue; }
      const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
      for (let i = 0; i < n; i++) { _fK.subVectors(_fA, d.p).multiplyScalar(d.k * 4).addScaledVector(d.v, -d.c * 2); d.v.addScaledVector(_fK, h); d.p.addScaledVector(d.v, h); }
      _fK.subVectors(d.p, _fA).applyQuaternion(par.getWorldQuaternion(_wq).invert()).multiplyScalar(1 / this.B.h); // how far it trails, seen from what it hangs on
      const L = Math.max(0.05, Math.abs((d.tip || _tip).y)), up = (d.tip || _tip).y > 0 ? 1 : -1;
      if (d.jig) { const q = clamp(_fK.y * d.jig, -0.16, 0.16); g.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); g.position.z = d.z0 === undefined ? (d.z0 = g.position.z) : d.z0 + clamp(_fK.z * 0.5, -0.04, 0.04); }
      g.rotation.x = clamp(up * _fK.z / L * d.bend, -d.lim, d.lim); g.rotation.z = clamp(-up * _fK.x / L * d.bend, -d.lim, d.lim);
    }
  }
});
const placeOf = o => { o.updateMatrix(); o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); };
const _hq = [0, 0, 0, 0], _iq = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _hw = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _e = new THREE.Euler(), _tip = new V3(0, -0.2, 0), _fA = new V3(), _fK = new V3(), _fH = new V3(), _fT = new V3();
const _go = [0, 0], _gf = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], _legs = ['l', 'r'].map(s => ({ s, p: new V3(), q: new THREE.Quaternion(), pole: new V3(), to: new V3(), tq: new THREE.Quaternion(), yaw: 0, w: 0, on: 0, heel: 0, pit: 0 }));
