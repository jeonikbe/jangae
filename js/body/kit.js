'use strict';
/* ---------- bodies: jointed figures built from simple solids, cel-shaded with an ink outline ---------- */
const OUT = new THREE.MeshBasicMaterial({ color: 0x05060a, side: THREE.BackSide });
OUT.userData.keep = true; OUT.userData.outline = true;
// (V63) every ink outline on the bodies is listed here: 최적화 모드 switches them all off (setInk; bodies made later start that way)
const INK = [OUT];
OUT.visible = !LITE;
function setInk(on) { for (const m of INK) m.visible = on; }
// each body gets its own outline material (so a body can fade out whole); part() and lock() use the current one
let OUTM = OUT;
const outlineMat = () => { const m = new THREE.MeshBasicMaterial({ color: 0x05060a, side: THREE.BackSide }); m.userData.keep = true; m.userData.outline = true; m.visible = !LITE; INK.push(m); return m; };
const shellCache = new Map();
function shellGeo(geo, t) {
  const k = geo.uuid + ':' + t;
  let g = shellCache.get(k);
  if (!g) {
    const p = new Float32Array(geo.attributes.position.array), n = geo.attributes.normal.array; for (let i = 0; i < p.length; i++) p[i] += n[i] * t;
    if (geo.userData.keep) { g = new THREE.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(geo.index); } else g = geo.clone(); // (one that stays lends its shell all but the places)
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.userData.keep = true;
    shellCache.set(k, g);
  }
  return g;
}
function part(geo, mat, parent, x, y, z, o, s) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  if (s) m.scale.set(s[0], s[1], s[2]);
  parent.add(m);
  geo.userData.keep = true;
  if (o !== 0) m.add(new THREE.Mesh(shellGeo(geo, o === undefined ? 0.011 : o), OUTM));
  return m;
}
/* Baking: every static mesh under a moving part is merged into one mesh per material. Since V7.2 the bodies themselves are
   merged whole (rig.js rigBake); this is for what stays apart from them (userData.sep: 야동's dress and wig …) and for 리카. */
const _inv = new THREE.Matrix4(), _nm = new THREE.Matrix3();
function mergeParts(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65000 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const p of parts) {
    const g = p.geo, n = g.attributes.position.count, P = g.attributes.position.array, N = g.attributes.normal && g.attributes.normal.array, U = g.attributes.uv && g.attributes.uv.array, I = g.index && g.index.array, M = p.m.elements, W = _nm.getNormalMatrix(p.m).elements;
    for (let i = 0; i < n; i++) {
      const j = i * 3, o = (vo + i) * 3, x = P[j], y = P[j + 1], z = P[j + 2];
      pos[o] = M[0] * x + M[4] * y + M[8] * z + M[12]; pos[o + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; pos[o + 2] = M[2] * x + M[6] * y + M[10] * z + M[14];
      if (N) { const a = N[j], b = N[j + 1], c = N[j + 2], X = W[0] * a + W[3] * b + W[6] * c, Y = W[1] * a + W[4] * b + W[7] * c, Z = W[2] * a + W[5] * b + W[8] * c, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); nor[o] = X * l; nor[o + 1] = Y * l; nor[o + 2] = Z * l; }
      if (U) { const q = p.uv; uv[(vo + i) * 2] = q ? q[0] + U[i * 2] * q[2] : U[i * 2]; uv[(vo + i) * 2 + 1] = q ? q[1] + U[i * 2 + 1] * q[3] : U[i * 2 + 1]; } // (V8.3) uv: the tile of the picture it wears (arenas.js)
    }
    const c = I ? I.length : n; for (let i = 0; i < c; i++) idx[io + i] = (I ? I[i] : i) + vo;
    vo += n; io += c;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere(); g.userData.keep = true;
  return g;
}
function bakeUnit(unit, stops) {
  unit.updateMatrixWorld(true);
  _inv.copy(unit.matrixWorld).invert();
  const groups = new Map(), gone = [];
  const walk = o => {
    for (const c of o.children) {
      if (stops.has(c) || c.userData.sep) continue;
      if (c.isMesh && c.material && !c.material.transparent && !Array.isArray(c.material)) {
        let gr = groups.get(c.material);
        if (!gr) { gr = []; groups.set(c.material, gr); }
        gr.push({ geo: c.geometry, m: new THREE.Matrix4().multiplyMatrices(_inv, c.matrixWorld) });
        gone.push(c);
      }
      walk(c);
    }
  };
  walk(unit);
  for (const c of gone) if (c.parent) c.parent.remove(c);
  for (const [mat, parts] of groups) {
    const m = new THREE.Mesh(mergeParts(parts), mat);
    m.userData.baked = true; unit.add(m);
  }
}
const limb = (r0, r1, len, seg) => { const g = new THREE.CylinderGeometry(r0, r1, len, seg || 9); g.translate(0, -len / 2, 0); return g; };

const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'lSh', 'lEl', 'lHa', 'rSh', 'rEl', 'rHa', 'lHip', 'lKn', 'lAn', 'rHip', 'rKn', 'rAn', 'lF', 'rF', 'lW', 'rW']; // (V7.2) the last four: the fingers' curl and the palms' turn (rig.js HANDS)
function fullPose(p) { const o = {}; for (const j of JOINTS) o[j] = p && p[j] ? p[j].slice() : [0, 0, 0]; handPose(o, p); return o; }
function mirror(p) {
  const o = {};
  for (const j of Object.keys(p)) {
    const v = p[j];
    if (j === 'hl' || j === 'hr') { o[j === 'hl' ? 'hr' : 'hl'] = v; continue; }
    if (HAND_CH.includes(j)) { o[(j[0] === 'l' ? 'r' : 'l') + j.slice(1)] = v.slice(); continue; }
    const m = j === 'lHip' ? 'rHip' : j === 'rHip' ? 'lHip' : j[0] === 'l' ? 'r' + j.slice(1) : j[0] === 'r' ? 'l' + j.slice(1) : j;
    o[m] = [v[0], -v[1], -v[2]];
  }
  return o;
}

/* Poses. Model faces +Z. Arms and legs: x < 0 swings forward. Elbows bend with x < 0, knees with x > 0.
   Spine, chest, head: x > 0 leans forward; y turns. Shoulders: z > 0 lifts the left arm out, z < 0 the right. */
/* ---------- smooth solids (lathed, so the cel shading stays clean) ---------- */
// a rounded, tapered limb hanging from its joint: radius r0 at the joint, r1 at the far end, len between the two
const CAPS = new Map();
function capsule(r0, r1, len, seg) {
  const key = r0.toFixed(4) + ',' + r1.toFixed(4) + ',' + len.toFixed(4) + ',' + (seg || 16);
  let g = CAPS.get(key);
  if (g) return g;
  const pts = [], n = 5;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, r1 * Math.cos(a)), -len + r1 * Math.sin(a))); }
  for (let i = 1; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, r0 * Math.cos(a)), r0 * Math.sin(a))); }
  g = new THREE.LatheGeometry(pts, seg || 16);
  g.userData.keep = true; CAPS.set(key, g);
  return g;
}
// a solid of revolution from [radius, y] pairs, bottom to top (open ends unless the radius goes to 0)
function lathe(profile, seg, phiStart, phiLength) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg || 20, phiStart || 0, phiLength || TAU);
  g.userData.keep = true;
  return g;
}
// an ellipsoid at its real size (so the ink outline keeps the same thickness everywhere)
const ELL = new Map();
function ell(rx, ry, rz, hi) {
  const key = rx.toFixed(4) + ',' + ry.toFixed(4) + ',' + rz.toFixed(4) + (hi ? 'h' : '');
  let g = ELL.get(key);
  if (!g) {
    g = new THREE.SphereGeometry(1, hi ? 28 : 18, hi ? 20 : 12);
    const P = g.attributes.position, N = g.attributes.normal, n = new V3();
    for (let i = 0; i < P.count; i++) {
      P.setXYZ(i, P.getX(i) * rx, P.getY(i) * ry, P.getZ(i) * rz);
      n.set(N.getX(i) / rx, N.getY(i) / ry, N.getZ(i) / rz).normalize(); N.setXYZ(i, n.x, n.y, n.z);
    }
    g.computeBoundingSphere(); g.userData.keep = true; ELL.set(key, g);
  }
  return g;
}
