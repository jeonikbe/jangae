'use strict';
/* ---------- what they hold: each thing hangs from the right hand, its long side along +z, out of the fist ----------
   (V7.2) turned and moulded shapes instead of bare boxes and rods, each merged into one mesh a colour (kit.js bakeUnit) */
// a turned piece along z, from [radius, z] pairs
const turned = (prof, seg) => { const g = lathe(prof, seg || 12); g.rotateX(Math.PI / 2); return g; };
// a slab with rounded edges: half width, half height, half depth (n: how square)
const slab = (x, y, z, n) => loft([[-1, 0.86], [-0.7, 0.97], [0, 1], [0.7, 0.97], [1, 0.86]].map(([k, q]) => ({ p: [0, 0, k * z], r: [x - z * (1 - q) * 2, y - z * (1 - q) * 2], X: [1, 0, 0], Z: [0, 1, 0], n: n || 7 })), { seg: 28, cap: true });
// a blade along z: [z, half height, half thickness, how far it has bent up]
const blade = L => loft(L.map(([z, h, w, y]) => ({ p: [0, y || 0, z], r: [w, h], X: [1, 0, 0], Z: [0, 1, 0], n: 1.25 })), { seg: 8, cap: true });
// a ball's skin, drawn point by point so its seams run true round the whole of it (made once)
const BALL_SKIN = {};
function ballSkin(kind) {
  if (BALL_SKIN[kind]) return BALL_SKIN[kind];
  const W = 256, H = 128, C = [], q = (1 + Math.sqrt(5)) / 2, d = new V3();
  if (kind === 'soccer') { // 12 black patches at the corners of an icosahedron, 20 white ones at its faces
    const V12 = []; for (const a of [-1, 1]) for (const b of [-q, q]) V12.push(new V3(0, a, b).normalize(), new V3(a, b, 0).normalize(), new V3(b, 0, a).normalize());
    for (const v of V12) C.push({ v, k: 1 });
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (V12[i].dot(V12[j]) > 0.4 && V12[j].dot(V12[k]) > 0.4 && V12[i].dot(V12[k]) > 0.4) C.push({ v: V12[i].clone().add(V12[j]).add(V12[k]).normalize(), k: 0 });
  }
  const tex = canvasTex(W, H, g => {
    const im = g.createImageData(W, H), D = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ph = (x + 0.5) / W * TAU, th = (y + 0.5) / H * Math.PI, o = (y * W + x) * 4; d.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)); let c;
      if (kind === 'soccer') {
        // (V8.2) the two nearest patches of each colour by the dot product, then the angle of those four only (it was worked out for all 32 at every point: the same picture in a third of the time)
        let b1 = -9, b2 = -9, w1 = -9, w2 = -9; for (const p of C) { const s = d.x * p.v.x + d.y * p.v.y + d.z * p.v.z; if (p.k) { if (s > b1) { b2 = b1; b1 = s; } else if (s > b2) b2 = s; } else if (s > w1) { w2 = w1; w1 = s; } else if (s > w2) w2 = s; }
        const far = s => -Math.acos(clamp(s, -1, 1)), B1 = far(b1) - 0.055, W1 = far(w1), black = B1 > W1;
        const e = smooth(0.012, 0.034, black ? B1 - Math.max(W1, far(b2) - 0.055) : W1 - Math.max(B1, far(w2))); c = black ? [24, 24, 29] : [lerp(168, 246, e), lerp(168, 246, e), lerp(178, 244, e)];
      } else {
        const s = Math.min(Math.abs(d.y), Math.abs(d.x), Math.abs(Math.abs(d.x) - 0.7) * 1.35), e = smooth(0.016, 0.03, s), n = 1 + 0.05 * Math.sin(x * 2.1 + y * 1.3) * Math.sin(y * 2.3 - x); c = [lerp(28, 232 * n, e), lerp(18, 112 * n, e), lerp(16, 42 * n, e)];
      }
      D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
  tex.anisotropy = 4; return (BALL_SKIN[kind] = tex);
}
function buildProps(f) {
  const P2 = {};
  const steel = f.mat(0xd9dee8), dark = f.mat(0x1a1a20), gold = f.mat(0xc9a24a), wood = f.mat(0xb98a54), wrap = f.mat(0xefe8d8), red = f.mat(0xa8202a), brown = f.mat(0x6a3e1e), iron = f.mat(0x5a5e68), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const mk = (name, build) => { const g = new THREE.Group(); g.visible = false; g.userData.sep = true; f.j.rHa.add(g); g.position.set(0, -0.06, 0.01); g.userData.make = () => { build(g); if (!g.userData.links) bakeUnit(g, new Set()); }; P2[name] = g; }; // (made the first time it is held: Fighter.setProp)
  mk('katana', g => {
    part(turned([[0, -0.125], [0.018, -0.122], [0.0165, -0.09], [0.0175, 0], [0.0165, 0.1], [0, 0.102]]), dark, g, 0, 0, 0, 0.005);
    for (let i = 0; i < 5; i++) part(turned([[0.0185, -0.004], [0.0195, 0], [0.0185, 0.004]], 10), wrap, g, 0, 0, -0.09 + i * 0.04, 0);
    part(turned([[0, 0.104], [0.047, 0.105], [0.05, 0.11], [0.047, 0.115], [0, 0.116]], 18), gold, g, 0, 0, 0, 0.004);
    part(blade([[0.115, 0.017, 0.0055], [0.35, 0.0165, 0.005, 0.006], [0.6, 0.016, 0.0048, 0.021], [0.8, 0.0145, 0.0042, 0.04], [0.87, 0.009, 0.003, 0.053], [0.9, 0.001, 0.001, 0.063]]), steel, g, 0, 0, 0, 0.0045);
    g.rotation.x = -0.15;
  });
  mk('blunt', g => {
    // 야동's stick: whatever he picked up on the way, knots and a twig still on it
    const bark = f.mat(0x8a5f36), s = (pts, a, b) => strand(pts, t => [lerp(a, b, t), lerp(a, b, t)], { seg: 8, rows: 13, up: [1, 0, 0] });
    part(s([[0, 0, -0.14], [0.004, 0.006, 0.1], [-0.006, -0.004, 0.34], [0.006, 0.01, 0.56], [0, 0.004, 0.78]], 0.021, 0.029), bark, g, 0, 0, 0, 0.0065);
    part(ell(0.035, 0.034, 0.04), bark, g, 0.004, 0.012, 0.5, 0.005); part(ell(0.028, 0.028, 0.03), bark, g, -0.008, -0.01, 0.27, 0.005);
    part(s([[0, 0.02, 0.58], [0.006, 0.07, 0.63], [0.002, 0.12, 0.7]], 0.011, 0.006), bark, g, 0, 0, 0, 0.004); part(ell(0.007, 0.022, 0.016), f.mat(0x5f9a3c), g, 0.004, 0.13, 0.715, 0.003);
    g.rotation.x = -0.1;
  });
  // 한길's tools: a pickaxe, a lava bucket, a diamond sword (all boxy, like the blocks: one step a cube)
  mk('pickaxe', g => {
    for (let i = 0; i < 7; i++) part(box(0.04, 0.04, 0.0935), i % 2 ? wood : brown, g, 0, 0, -0.06 + i * 0.093, 0.0055);
    const hd = f.mat(0xa6aab4), hd2 = f.mat(0x7f838e);
    for (const [y, z, h, d, m] of [[0, 0.56, 0.13, 0.075, hd], [0.1, 0.553, 0.08, 0.066, hd2], [-0.1, 0.553, 0.08, 0.066, hd2], [0.172, 0.525, 0.075, 0.058, hd], [-0.172, 0.525, 0.075, 0.058, hd], [0.23, 0.48, 0.055, 0.05, hd2], [-0.23, 0.48, 0.055, 0.05, hd2]]) part(box(0.052, h, d), m, g, 0, y, z, 0.0055);
  });
  mk('bucket', g => {
    const tin = f.mat(0xb8bcc6), tin2 = f.mat(0xb8bcc6, { side: THREE.DoubleSide }), lava = new THREE.MeshBasicMaterial({ color: 0xff7a1a }), hot = new THREE.MeshBasicMaterial({ color: 0xffc04a });
    part(lathe([[0, -0.272], [0.094, -0.275], [0.1, -0.268], [0.124, -0.07], [0.131, -0.064], [0.136, -0.056], [0.13, -0.05], [0.122, -0.056], [0.119, -0.08]], 20), tin2, g, 0, 0, 0.04, 0.005);
    for (const y of [-0.13, -0.215]) part(new THREE.TorusGeometry(0.097 + (y + 0.268) * 0.127, 0.0045, 5, 22), tin, g, 0, y, 0.04, 0).rotation.x = Math.PI / 2;
    for (const [m, r, y] of [[lava, 0.121, -0.078], [hot, 0.05, -0.076]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(r, 16), m); l.rotation.x = -Math.PI / 2; l.position.set(m === hot ? 0.02 : 0, y, 0.04); g.add(l); }
    for (const [x, y, z] of [[-0.05, -0.074, 0.07], [0.045, -0.073, 0.0]]) { const b = new THREE.Mesh(ell(0.022, 0.014, 0.022), hot); b.position.set(x, y, z); g.add(b); } // it bubbles
    part(new THREE.TorusGeometry(0.129, 0.0055, 5, 20, Math.PI), iron, g, 0, -0.056, 0.04, 0.003); part(new THREE.CylinderGeometry(0.0125, 0.0125, 0.075, 8), brown, g, 0, 0.073, 0.04, 0.004).rotation.z = Math.PI / 2;
  });
  mk('dsword', g => {
    const dia = f.mat(0x5ff0e6), dia2 = f.mat(0x2fb9b4), pale = f.mat(0xc8fff8);
    for (let i = 0; i < 3; i++) part(box(0.038, 0.038, 0.062), i % 2 ? wood : brown, g, 0, 0, -0.06 + i * 0.062, 0.005);
    part(box(0.05, 0.05, 0.034), dia2, g, 0, 0, -0.105, 0.005);
    for (const [y, z] of [[0, 0.112], [0.055, 0.112], [-0.055, 0.112], [0.1, 0.14], [-0.1, 0.14]]) part(box(0.05, 0.056, 0.05), dia2, g, 0, y, z, 0.005);
    for (let i = 0; i < 9; i++) { const w = i < 7 ? 0.036 : i < 8 ? 0.026 : 0.013; part(box(0.028, w * 2, 0.088), dia, g, 0, 0, 0.18 + i * 0.087, 0.005); part(box(0.031, w * 0.55, 0.0885), i % 3 === 1 ? pale : dia2, g, 0, i % 2 ? 0.006 : -0.004, 0.18 + i * 0.087, 0); }
    g.rotation.x = -0.15;
  });
  // 대도's thief tools: a crowbar and a grappling hook
  mk('crowbar', g => {
    const paint = f.mat(0xc8322a), hex = t => [0.0165 * (t > 0.93 ? 1 - (t - 0.93) * 4 : 1), 0.0165 * (t > 0.93 ? 0.5 : 1)];
    part(strand([[0, 0, -0.13], [0, 0, 0.2], [0, 0, 0.55], [0, 0.006, 0.7], [0, 0.05, 0.78], [0, 0.105, 0.77], [0, 0.135, 0.72]], hex, { rows: 22, seg: 6, up: [1, 0, 0] }), paint, g, 0, 0, 0, 0.0055);
    part(strand([[0, 0, -0.12], [0, -0.004, -0.16], [0, -0.022, -0.2]], t => [lerp(0.017, 0.024, t), lerp(0.014, 0.003, t)], { rows: 6, seg: 6, up: [0, 1, 0] }), steel, g, 0, 0, 0, 0.005);
  });
  mk('hook', g => {
    const rope = f.mat(0xc9b07a);
    part(strand(range(-0.12, 0.2, 9).map((z, i) => [Math.sin(i * 1.1) * 0.004, Math.cos(i * 1.1) * 0.004, z]), () => [0.0115, 0.0115], { rows: 17, seg: 7, up: [1, 0, 0] }), rope, g, 0, 0, 0, 0.004);
    for (let i = 0; i < 9; i++) part(new THREE.TorusGeometry(0.0118, 0.0032, 4, 9), rope, g, 0, 0, -0.1 + i * 0.034, 0).rotation.set(0.4, 0, 0);
    part(new THREE.TorusGeometry(0.02, 0.006, 6, 12), iron, g, 0, 0, 0.215, 0.004).rotation.y = Math.PI / 2;
    part(turned([[0, 0.226], [0.014, 0.23], [0.0165, 0.25], [0.015, 0.34], [0.022, 0.36], [0.012, 0.385], [0, 0.388]]), iron, g, 0, 0, 0, 0.005);
    for (const a of [0, 1, 2, 3].map(k => k * Math.PI / 2 + 0.4)) { const c = Math.cos(a), s = Math.sin(a); part(strand([[0.01, 0.362], [0.05, 0.372], [0.092, 0.34], [0.104, 0.282]].map(([r, z]) => [c * r, s * r, z]), t => [0.0085 * (1 - t * t * 0.92), 0.0085 * (1 - t * t * 0.92)], { rows: 9, seg: 6, up: [-s, c, 0] }), iron, g, 0, 0, 0, 0.004); }
  });
  mk('hammer', g => {
    part(turned([[0, -0.09], [0.02, -0.086], [0.0215, -0.04], [0.017, 0.03], [0.016, 0.2], [0.0165, 0.29], [0, 0.291]]), brown, g, 0, 0, 0, 0.005);
    part(loft([[-0.035, 0.024, 0.026], [0.015, 0.024, 0.026], [0.05, 0.018, 0.02], [0.075, 0.018, 0.02], [0.082, 0.029, 0.031], [0.108, 0.03, 0.032], [0.113, 0.026, 0.028]].map(([y, x, z]) => ({ p: [0, y, 0.262], r: [x, z], n: 3 })), { seg: 16, cap: true }), dark, g, 0, 0, 0, 0.0055);
    for (const x of [0.011, -0.011]) part(strand([[x, -0.03, 0.262], [x * 1.2, -0.08, 0.258], [x * 1.4, -0.125, 0.232]], t => [0.0095 * (1 - t * 0.6), 0.02 * (1 - t * 0.85)], { rows: 7, seg: 6 }), dark, g, 0, 0, 0, 0.0045);
  });
  mk('sword', g => {
    part(turned([[0, -0.165], [0.026, -0.155], [0.024, -0.13], [0.0165, -0.12], [0.0195, 0], [0.017, 0.115], [0, 0.117]]), dark, g, 0, 0, 0, 0.005);
    part(strand([[0, -0.085, 0.15], [0, -0.04, 0.128], [0, 0.04, 0.128], [0, 0.085, 0.15]], t => [0.012, 0.012 + 0.006 * Math.sin(t * Math.PI)], { rows: 9, seg: 8 }), gold, g, 0, 0, 0, 0.004);
    part(blade([[0.13, 0.031, 0.008], [0.6, 0.029, 0.007], [1.0, 0.025, 0.006], [1.12, 0.015, 0.004], [1.17, 0.001, 0.001]]), steel, g, 0, 0, 0, 0.0055);
    part(turned([[0.004, -0.3], [0.024, -0.29], [0.013, -0.19], [0, -0.17]], 9), wrap, g, 0, 0, 0, 0.004);
  });
  mk('staff', g => {
    // three linked rods; the outer two swing like a flail while it is used
    const seg = (parent, z) => { const s = new THREE.Group(); s.position.z = z; parent.add(s); part(turned([[0, 0.005], [0.0195, 0.008], [0.0195, 0.332], [0, 0.335]]), red, s, 0, 0, 0, 0.005); for (const zz of [0.02, 0.32]) part(turned([[0.021, -0.016], [0.0255, -0.012], [0.0255, 0.012], [0.021, 0.016]], 12), gold, s, 0, 0, zz, 0); return s; };
    const a = seg(g, -0.08), b = seg(a, 0.36), c = seg(b, 0.36), S3 = new Set([a, b, c]);
    for (const s of [a, b]) part(new THREE.TorusGeometry(0.011, 0.0035, 5, 10), iron, s, 0, 0, 0.346, 0).rotation.y = Math.PI / 2;
    for (const s of S3) bakeUnit(s, S3);
    g.userData.links = [b, c];
  });
  mk('dagger', g => {
    part(turned([[0, -0.09], [0.021, -0.085], [0.0145, -0.066], [0.0175, 0], [0.0145, 0.07], [0.024, 0.076], [0.024, 0.086], [0, 0.088]]), dark, g, 0, 0, 0, 0.005);
    part(blade([[0.085, 0.021, 0.006], [0.25, 0.021, 0.0055], [0.37, 0.013, 0.004], [0.42, 0.001, 0.001]]), steel, g, 0, 0, 0, 0.0045);
    for (const sy of [1, -1]) part(strand([[0, sy * 0.012, 0.25], [0, sy * 0.042, 0.29], [0, sy * 0.05, 0.37]], t => [0.0045 * (1 - t * 0.8), 0.009 * (1 - t * 0.9)], { rows: 6, seg: 6 }), steel, g, 0, 0, 0, 0.0035);
  });
  mk('pole', g => {
    // a long rod held near its middle, gold caps and grip bands at both ends
    part(turned([[0, -0.65], [0.021, -0.648], [0.0225, 0.2], [0.021, 1.048], [0, 1.05]]), f.mat(0x5a2a1c), g, 0, 0, 0, 0.005);
    for (const s of [1, -1]) { const at = z => 0.2 + s * z, cap = [[0.022, 0.8], [0.03, 0.805], [0.03, 0.865], [0.026, 0.875], [0.031, 0.89], [0.024, 0.912], [0, 0.918]].map(([r, z]) => [r, at(z)]); part(turned(s > 0 ? cap : cap.reverse()), gold, g, 0, 0, 0, 0.0045); part(turned([[0.0225, at(0.76) - 0.05], [0.026, at(0.76) - 0.046], [0.026, at(0.76) + 0.046], [0.0225, at(0.76) + 0.05]]), dark, g, 0, 0, 0, 0.0035); }
    g.rotation.x = -0.1;
  });
  // a phone: a rounded slab, the screen in front, the camera's bump behind
  const phone = (g, color) => {
    part(slab(0.036, 0.0735, 0.0052), f.mat(color), g, 0, 0, 0, 0.0035);
    part(slab(0.0325, 0.07, 0.0008), dark, g, 0, 0, 0.0052, 0);
    part(slab(0.0145, 0.0145, 0.002, 4), f.mat(color), g, 0.0175, 0.053, -0.0065, 0.002);
    for (const [x, y] of [[0.012, 0.0585], [0.023, 0.0475]]) part(turned([[0, -0.0045], [0.0054, -0.004], [0.0054, 0.001]], 12), dark, g, x, y, -0.0065, 0);
    const s = new THREE.Mesh(PLANE, PC_SCREEN_MAT); s.scale.set(0.059, 0.132, 1); s.position.z = 0.0064; g.add(s);
  };
  // 익배's phone (he looks at it while 최홍림 fights)
  mk('phone', g => { const ph = new THREE.Group(); ph.rotation.x = -0.5; ph.position.set(0, -0.02, 0.06); g.add(ph); phone(ph, 0x24242c); });
  // 야동's lipstick: a gold tube, the red stick cut at a slant
  mk('lipstick', g => {
    part(turned([[0, -0.045], [0.0225, -0.043], [0.0225, 0.022], [0.0205, 0.024], [0.0205, 0.028], [0, 0.029]], 18), dark, g, 0, 0, 0, 0.004);
    part(turned([[0.0195, 0.026], [0.0195, 0.066], [0.0175, 0.069], [0, 0.069]], 18), gold, g, 0, 0, 0, 0.003); part(turned([[0.0212, 0.03], [0.022, 0.033], [0.0212, 0.036]], 18), gold, g, 0, 0, 0, 0);
    const tip = turned([[0.0145, 0.06], [0.0148, 0.105], [0.0135, 0.112], [0.008, 0.117], [0, 0.118]], 16), P = tip.attributes.position;
    for (let i = 0; i < P.count; i++) if (P.getZ(i) > 0.08) P.setZ(i, P.getZ(i) + P.getY(i) * 1.05 - 0.004); // the slant
    tip.computeVertexNormals(); part(tip, f.mat(0xd81e4a), g, 0, 0, 0, 0.003);
  });
  // 홍찬's selfie stick: a padded grip with its button, a rod in three sections, his phone held in the clamp
  mk('selfie', g => {
    part(turned([[0, -0.1], [0.018, -0.097], [0.0195, -0.06], [0.0175, 0], [0.0195, 0.06], [0.017, 0.085], [0, 0.087]], 14), dark, g, 0, 0, 0, 0.004);
    part(ell(0.007, 0.004, 0.009), red, g, 0, 0.0185, 0.045, 0); part(new THREE.TorusGeometry(0.017, 0.0025, 5, 12), wrap, g, 0, -0.006, -0.112, 0).rotation.y = Math.PI / 2;
    for (const [r, a, b] of [[0.0125, 0.08, 0.35], [0.0095, 0.35, 0.6], [0.007, 0.6, 0.845]]) { part(turned([[r, a], [r, b]], 10), steel, g, 0, 0, 0, 0.0035); part(turned([[r, b - 0.02], [r + 0.0028, b - 0.018], [r + 0.0028, b], [r * 0.8, b + 0.003]], 10), dark, g, 0, 0, 0, 0); }
    part(ell(0.0125, 0.0125, 0.0125), dark, g, 0, 0, 0.85, 0.003);
    const ph = new THREE.Group(); ph.position.set(0, 0.028, 0.875); ph.rotation.set(-0.2, Math.PI, 0); g.add(ph);
    phone(ph, 0xe8e2d4); for (const sy of [1, -1]) part(slab(0.017, 0.005, 0.01, 4), dark, ph, 0, sy * 0.0755, 0, 0.003); part(slab(0.009, 0.072, 0.003, 4), dark, ph, -0.012, 0, -0.0095, 0);
  });
  // 호창's basketball, 재규's football: resting on the open hand
  for (const [name, r] of [['ball', 0.15], ['soccer', 0.14]]) mk(name, g => { const b = part(new THREE.SphereGeometry(r, 30, 20), f.mat(0xffffff, { map: ballSkin(name) }), g, 0, -0.03, r + 0.012, 0.008); b.rotation.set(0.5, 0.6, 0.3); });
  // (V7.3) 중민's magic spray: a white can with a purple band, a red cross, the nozzle on top
  mk('spray', g => {
    part(turned([[0, -0.075], [0.03, -0.074], [0.0335, -0.068], [0.0335, 0.085], [0.029, 0.1], [0.017, 0.108], [0, 0.109]], 20), f.mat(0xf6f6f8), g, 0, 0, 0, 0.005);
    part(turned([[0.0342, -0.045], [0.0346, -0.043], [0.0346, 0.0], [0.0342, 0.002]], 20), f.mat(0x6f45b8), g, 0, 0, 0, 0);
    for (const sy of [1, -1]) { part(slab(0.004, 0.0015, 0.015, 4), red, g, 0, sy * 0.034, 0.045, 0); part(slab(0.013, 0.0015, 0.0045, 4), red, g, 0, sy * 0.034, 0.045, 0); }
    part(turned([[0, 0.106], [0.0125, 0.107], [0.0125, 0.128], [0.009, 0.133], [0, 0.134]], 14), dark, g, 0, 0, 0, 0.004);
  });
  // (V8) 용민's bat: a taped grip, a knob at the end, a silver barrel with a band round it
  mk('bat', g => {
    part(turned([[0, -0.115], [0.026, -0.112], [0.028, -0.1], [0.024, -0.088], [0.0155, -0.08], [0.0155, 0.2], [0, 0.201]], 14), dark, g, 0, 0, 0, 0.005);
    const tape = f.mat(0x2c2f3a); // (V8.1) one for all six turns of it: they are drawn as one
    for (let i = 0; i < 6; i++) part(turned([[0.0157, -0.006], [0.0172, 0], [0.0157, 0.006]], 12), tape, g, 0, 0, -0.05 + i * 0.045, 0);
    part(turned([[0.0145, 0.198], [0.0155, 0.26], [0.0205, 0.37], [0.0305, 0.49], [0.0365, 0.58], [0.038, 0.68], [0.0375, 0.79], [0.033, 0.815], [0.02, 0.828], [0, 0.83]], 18), steel, g, 0, 0, 0, 0.0055);
    for (const [a, b, c] of [[0.56, 0.585, 0xff8fcf], [0.6, 0.7, 0x2f4a7c]]) part(turned([[0.0372, a], [0.0388, a + 0.003], [0.0388, b - 0.003], [0.0372, b]], 18), f.mat(c), g, 0, 0, 0, 0);
  });
  // (V8) 원자이's set square: 30°, 60° and a right angle, the middle cut out, marks along the long side
  mk('setsq', g => {
    const y = f.mat(0xf0a63a), ink = f.mat(0x5a3410), a = 0.3, b = 0.52, w = 0.05, S = new THREE.Shape(), H = new THREE.Path();
    S.moveTo(0, 0); S.lineTo(b, 0); S.lineTo(0, a); S.closePath();
    H.moveTo(w, w); H.lineTo(w, a - w * 1.75); H.lineTo(b - w * 2.9, w); H.closePath(); S.holes.push(H);
    const geo = new THREE.ExtrudeGeometry(S, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1, steps: 1 }); geo.translate(-0.05, -0.026, -0.006); geo.rotateY(-Math.PI / 2);
    part(geo, y, g, 0, 0, 0, 0.0045);
    for (let i = 0; i < 9; i++) part(box(0.0205, i % 2 ? 0.011 : 0.018, 0.0028), ink, g, 0, -0.026 + (i % 2 ? 0.0065 : 0.01), 0.04 + i * 0.045, 0);
  });
  // 앤드류's mechanical pencil
  mk('pencil', g => {
    const blue = f.mat(0x3a7ad8);
    part(turned([[0.0098, -0.05], [0.0105, -0.045], [0.0105, 0.085], [0, 0.086]], 10), blue, g, 0, 0, 0, 0.0035); part(turned([[0.0105, 0.084], [0.0118, 0.088], [0.0118, 0.128], [0.0105, 0.132]], 10), dark, g, 0, 0, 0, 0.0035); // the rubber grip
    part(turned([[0.0105, 0.131], [0.0095, 0.138], [0.0035, 0.163], [0.0022, 0.166], [0.0018, 0.176], [0, 0.177]], 10), steel, g, 0, 0, 0, 0.003); part(turned([[0.0009, 0.175], [0.0009, 0.186], [0, 0.187]], 6), dark, g, 0, 0, 0, 0);
    part(turned([[0, -0.077], [0.006, -0.075], [0.006, -0.06], [0.009, -0.058], [0.0095, -0.049]], 10), steel, g, 0, 0, 0, 0.003); // the button
    part(strand([[0, 0.009, -0.047], [0, 0.0165, -0.04], [0, 0.0155, -0.005], [0, 0.012, 0.004]], () => [0.0035, 0.0016], { rows: 7, seg: 6 }), steel, g, 0, 0, 0, 0); // the clip
    g.rotation.x = -0.12;
  });
  return P2;
}
