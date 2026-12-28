'use strict';
/* ---------- hair ----------
   lock() and fringeGeo(): the stiff cones and the cut curtain of 야동's wig and 리카. Everybody's own hair (V7.2) is further down:
   a scalp that follows the skull, with layers of clumps combed over it. */
const LOCK = (() => { const g = new THREE.ConeGeometry(1, 1, 8, 1); g.translate(0, 0.5, 0); g.userData.keep = true; return g; })();
const UPV = new V3(0, 1, 0);
const FRINGE_MIN = 0.05; // fringe tips stop at the brow line so the portrait's eyes stay clear
function lock(parent, mat, base, dir, len, w, roll, fringe) {
  const d = dir.clone().normalize();
  if (fringe && base.y + d.y * len < FRINGE_MIN && d.y < 0) len = Math.max(0.035, (base.y - FRINGE_MIN) / -d.y);
  const m = new THREE.Mesh(LOCK, mat);
  m.position.copy(base);
  m.quaternion.setFromUnitVectors(UPV, d);
  if (roll) m.rotateY(roll);
  m.scale.set(w, len, w * 0.45);
  parent.add(m);
  m.add(new THREE.Mesh(shellGeo(LOCK, 0.11), OUTM));
  return m;
}
const V = (x, y, z) => new V3(x, y, z);
// [x, y, z, dx, dy, dz, length, width] for each lock
// bangs: a curved curtain over the forehead whose lower edge is cut into points
// o: { phi (half width, rad), top, bot (y of the longest tips), teeth, notch (0..1: how high the gaps between tips sit),
//      sweep (tips lean sideways), lens (per-tip length), r (distance off the skull) }
function fringeGeo(R, o) {
  const n = o.teeth * 2, rows = [[0, 1.1], [0.55, (o.r || 1.075) + 0.01], [1, o.r || 1.075]], pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, tip = i % 2 === 1, k = Math.floor(i / 2);
    const len = tip ? (o.lens ? o.lens[k % o.lens.length] : 1) : (o.notch === undefined ? 0.45 : o.notch);
    const ph = -o.phi + 2 * o.phi * u + (tip ? (o.sweep || 0) : 0);
    for (const [f, rr] of rows) {
      const yb = o.top - (o.top - o.bot) * len;
      const y = lerp(o.top, yb, f);
      const rad = Math.sqrt(Math.max(1e-4, (R * rr) * (R * rr) - y * y * 0.6));
      pos.push(Math.sin(ph) * rad * 0.95, y, Math.cos(ph) * rad);
    }
  }
  for (let i = 0; i < n; i++) for (let r = 0; r < 2; r++) {
    const a = i * 3 + r, b = (i + 1) * 3 + r;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.userData.keep = true;
  return g;
}
/* ---------- (V7.2) a head of hair ----------
   H: the head it grows on, { R, jaw, w } (face.js headShape). A place on it: a, how far round (degrees: 0 the face, 90 his left,
   180 the back), and e, how high (90 the crown, 0 level with the eyes); out: how far off the bone. Heights y are from the head's middle. */
const DEG = Math.PI / 180;
function skullPt(H, a, e, out) {
  const c = Math.cos(e * DEG), p = new V3(c * Math.sin(a * DEG), Math.sin(e * DEG), c * Math.cos(a * DEG)), n = new V3(p.x / H.w, p.y, p.z).normalize();
  return { p: headShape(p.multiplyScalar(H.R), H.R, H.jaw, H.w).addScaledVector(n, out || 0), n };
}
const eAt = (H, y) => Math.asin(clamp(y / H.R / (y < 0 ? 1.16 : 1), -1, 1)) / DEG; // the height y as an angle
const wrapA = a => { a %= 360; return a > 180 ? a - 360 : a <= -180 ? a + 360 : a; };
// a table of [angle, value], eased between its lines, the same on both sides
function roundAt(T, a) { a = Math.abs(wrapA(a)); let i = 1; while (i < T.length - 1 && a > T[i][0]) i++; const A = T[i - 1], B = T[i], t = clamp((a - A[0]) / (B[0] - A[0]), 0, 1); return lerp(A[1], B[1], t * t * (3 - 2 * t)); }
// the light on hair: a soft band round the head, broken up from clump to clump (a shade of its own colour, it does not glow)
function hairShade(H, S, p) { const q = (p.y / H.R - (S.band || 0.52) - 0.1 * p.z / H.R) / 0.2; return (S.base || 1) * (1.25 + (S.shine === undefined ? 1.5 : S.shine) * Math.exp(-q * q) + 0.25 * clamp(p.y / H.R, -1, 1)); }
// the scalp: from the crown down to the hairline (over the forehead, down in front of the ears, over them, round behind them to the nape).
// S.vol: [over the crown, sides, back, front] how thick; S.line: the hairline's height by angle; S.rip: grooves, as if combed;
// S.veil: how far it comes down behind the fringe, so the photo's own hair does not show between the tips; S.from: where it starts, under a hat
function scalpGeo(H, S) {
  const na = 54, ne = S.from ? 7 : 11, pos = [], tone = [], uv = [], idx = [], [vt, vs, vb, vf] = S.vol, y = S.line;
  for (let i = 0; i <= ne; i++) for (let k = 0; k <= na; k++) {
    const a = -180 + 360 * k / na, veil = S.veil === undefined ? 0 : 1 - smooth(40, 62, Math.abs(a)), hl = roundAt(y, a), lo = eAt(H, veil ? lerp(hl, Math.min(hl, S.veil + (k % 2 ? 0.005 : -0.004)), veil) : hl), t = i / ne, e = lerp(S.from || 90, lo, t), s = Math.sin(a * DEG), c = Math.cos(a * DEG), up = smooth(5, 75, e);
    const side = lerp(c > 0 ? vf : vb, vs, s * s), edge = lerp(S.ledge ? 1 - 0.85 * smooth(0.96, 1, t) : 1 - 0.8 * smooth(0.72, 1, t), 1 - 0.85 * smooth(0.5, 0.85, t), veil);
    const rip = 1 + (S.rip === undefined ? 0.16 : S.rip) * Math.sin(a * DEG * (S.teeth || 15) + e * 0.06) * smooth(0.12, 0.5, t), q = skullPt(H, a, e, lerp(side, vt, up) * edge * rip + 0.0015);
    pos.push(q.p.x, q.p.y, q.p.z); uv.push(k / na, t); tone.push(hairShade(H, S, q.p) * (1 + (rip - 1) * 1.2));
  }
  for (let i = 0; i < ne; i++) for (let k = 0; k < na; k++) { const a = i * (na + 1) + k, b = a + 1, c = a + na + 1, d = c + 1; if (i) idx.push(a, c, b); idx.push(b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= ne; i++) { const a = i * (na + 1), b = a + na, u = i ? new V3().fromBufferAttribute(N, a).add(new V3().fromBufferAttribute(N, b)).normalize() : new V3(0, 1, 0); for (let k = 0; k <= (i ? 0 : na); k++) N.setXYZ(a + k, u.x, u.y, u.z); N.setXYZ(b, u.x, u.y, u.z); }
  g.userData.keep = true; g.userData.tone = tone;
  return g;
}
// one clump, combed over the skull from [a, e] to [a, e]. o: out at its root, middle and tip; w: half its width; bend: degrees it bows
// sideways; curl: [how far, how many waves]; blunt: how wide its end is cut; swing: how much of it hangs on the loose bone; t: its shade
function clumpGeo(H, S, from, to, w, o, k) {
  k = k || {}; const n = k.rows || 6, pts = [], ys = [], ph = k.ph || 0;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), cu = k.curl ? Math.sin(t * k.curl[1] * TAU + ph) * k.curl[0] * smooth(0.05, 0.4, t) : 0, out = t < 0.5 ? lerp(o[0], o[1], smooth(0, 0.5, t)) : lerp(o[1], o[2], smooth(0.5, 1, t));
    const ea = lerp(from[1], to[1], t), q = skullPt(H, lerp(from[0], to[0], k.late ? Math.pow(t, k.late) : t) + (k.bend || 0) * Math.sin(t * Math.PI) + cu / Math.max(0.35, Math.cos(ea * DEG)), ea, out + (k.curl ? Math.cos(t * k.curl[1] * TAU + ph) * k.curl[0] * 0.0009 : 0)); pts.push(q.p); ys.push(q.p);
  }
  const at = t => { const x = t * (n - 1), i = Math.min(n - 2, Math.floor(x)); return new V3().lerpVectors(ys[i], ys[i + 1], x - i); }, tipW = k.blunt || 0.07, sw = k.swing === undefined ? 0.5 : k.swing;
  return strand(pts, t => { const q = t < 0.4 ? lerp(0.5, 1, smooth(0, 0.4, t)) : lerp(1, tipW, Math.pow((t - 0.4) / 0.6, k.blunt ? 2.4 : 1.7)); return [w * q, w * (k.thick || 0.42) * Math.max(q, 0.1), w * 0.2 * q]; },
    { rows: n, seg: 5, up: (t, p) => new V3(p.x / H.w / H.w, p.y, p.z), t: t => (k.t || 1) * hairShade(H, S, at(t)) * (t > 0.9 ? 0.85 : 1), w: t => mixW('scalp', 'hair', sw * smooth(0.1, 1, t)) });
}
// the usual hairline: forehead, temple, sideburn, over the ear, behind it, nape
const hairLine = (front, burn, nape) => [[0, front], [38, front - 0.004], [60, front * 0.45], [71, burn * 0.35], [80, burn], [86, burn * 0.6], [93, 0.016], [106, 0.0], [119, -0.07], [140, nape + 0.02], [180, nape]];
/* each one's cut, from his photo.
   vol, line: the scalp (above); crown, mid, low: [how many clumps, half width, where the tips end (e, or heights y at the side and the back)];
   tint: the hair's colour when the photo has its own; lift: how far the tips stand off; mess: how untidy; cut: how blunt the ends at the sides are; span: only this far round (behind 한길's band); whirl: degrees the crown turns
   fringe: { n, y: tips' height (or by u, −1 his right … 1 his left), to: how far round, from: where the roots are gathered (0–1 of the way),
     part: a parting's angle, open: how far from the middle the forehead shows, w, o, bend, sweep, blunt, curl, late } */
const HAIR = {
  // 한길: short all over, the black stretch band over the front (built apart)
  gojo: { vol: [0.012, 0.007, 0.011, 0.008], line: hairLine(0.108, -0.035, -0.144), rip: 0.1, span: [100, 260], crown: [8, 0.027, 28], mid: [9, 0.024, 0.0, -0.055], low: [9, 0.02, -0.153], lift: 0.007, mess: 0.25, whirl: 25 },
  // 홍림: tousled, the ends going every way, the forehead half open
  yuta: { vol: [0.03, 0.02, 0.024, 0.022], line: hairLine(0.09, -0.045, -0.144), crown: [16, 0.032, 26], mid: [15, 0.029, -0.012, -0.05], low: [10, 0.025, -0.163], lift: 0.05, mess: 1.25, whirl: 40,
    fringe: { n: 11, to: 66, from: 0.35, part: -14, y: u => 0.062 - 0.026 * Math.abs(u) + 0.012 * Math.sin(u * 9), w: 0.027, o: [0.014, 0.036, 0.026], sweep: 10, curl: [4, 0.8] } },
  // 야동: a thick, nearly straight fringe down to the brows, and one strand that never lies down
  nanami: { vol: [0.028, 0.02, 0.022, 0.024], line: hairLine(0.09, -0.04, -0.142), veil: 0.046, crown: [14, 0.031, 26], mid: [14, 0.028, 0.0, -0.052], low: [9, 0.023, -0.158], lift: 0.011, mess: 0.4, whirl: 22,
    fringe: { n: 13, to: 64, from: 0.6, y: u => 0.037 + 0.006 * Math.sin(u * 11) - 0.012 * u * u, w: 0.024, o: [0.016, 0.034, 0.021], sweep: 3 }, ahoge: true },
  // 제웅: thin straight bangs, the forehead showing between them
  nobara: { vol: [0.021, 0.015, 0.018, 0.016], line: hairLine(0.1, -0.03, -0.142), crown: [14, 0.028, 26], mid: [14, 0.024, 0.008, -0.05], low: [9, 0.021, -0.156], lift: 0.009, mess: 0.35, whirl: 18,
    fringe: { n: 15, to: 60, from: 0.62, y: u => 0.058 + 0.012 * Math.sin(u * 17), w: 0.0135, o: [0.013, 0.023, 0.014], sweep: 2 } },
  // 대도: cut short and straight, a blunt line high on the forehead, the sides clipped close
  toji: { vol: [0.026, 0.009, 0.013, 0.021], line: hairLine(0.092, -0.03, -0.134), rip: 0.1, teeth: 21, crown: [15, 0.028, 32], mid: [13, 0.021, 0.03, -0.03], low: [8, 0.016, -0.142], cut: 0.5, lift: 0.007, mess: 0.25, whirl: 14,
    fringe: { n: 15, to: 58, from: 0.72, y: u => 0.05 + 0.003 * Math.sin(u * 13), w: 0.018, o: [0.018, 0.029, 0.019], blunt: 0.72 } },
  // 익배: a bowl over the ears, the fringe combed to one side
  megumi: { vol: [0.027, 0.028, 0.029, 0.026], line: hairLine(0.09, -0.06, -0.144), veil: 0.037, ledge: true, crown: [15, 0.033, 24], mid: [16, 0.03, -0.045, -0.075], low: [9, 0.024, -0.160], cut: 0.4, lift: 0.012, mess: 0.3, whirl: 16,
    fringe: { n: 14, to: 68, from: 0.6, y: u => 0.03 - 0.012 * u * u + 0.005 * Math.sin(u * 12), w: 0.024, o: [0.016, 0.035, 0.024], sweep: -9 } },
  // 조바오: a short crew cut standing on end
  panda: { vol: [0.013, 0.007, 0.009, 0.012], line: hairLine(0.112, -0.03, -0.138), rip: 0.05, shine: 1.1, spikes: 380 },
  // 예성: big, wavy, auburn; everything rolls outwards
  kashimo: { vol: [0.046, 0.034, 0.038, 0.034], line: hairLine(0.095, -0.055, -0.146), shine: 0.8, base: 0.86, crown: [17, 0.036, 22], mid: [17, 0.033, -0.05, -0.075], low: [11, 0.028, -0.178], lift: 0.034, mess: 0.9, whirl: 30, curl: [7, 1.1],
    fringe: { n: 12, to: 70, from: 0.15, part: 12, y: u => 0.058 - 0.05 * Math.abs(u) + 0.007 * Math.sin(u * 9), w: 0.031, o: [0.026, 0.056, 0.032], curl: [6, 1], late: 0.8 } },
  // 동연: thick, coarse bangs cut across the forehead, short sides
  geto: { vol: [0.034, 0.015, 0.02, 0.03], line: hairLine(0.092, -0.035, -0.138), veil: 0.038, crown: [16, 0.032, 28], mid: [14, 0.026, 0.022, -0.042], low: [9, 0.021, -0.152], lift: 0.016, mess: 0.6, whirl: 20,
    fringe: { n: 15, to: 62, from: 0.62, y: u => 0.03 + 0.004 * Math.sin(u * 19) - 0.008 * u * u, w: 0.022, o: [0.022, 0.042, 0.026], blunt: 0.4, sweep: 2 } },
  // 주환: messy bangs, pushed about
  jogo: { vol: [0.028, 0.019, 0.022, 0.024], line: hairLine(0.09, -0.04, -0.144), crown: [16, 0.032, 24], mid: [15, 0.028, 0.0, -0.05], low: [10, 0.024, -0.160], lift: 0.024, mess: 0.95, whirl: -30,
    fringe: { n: 13, to: 64, from: 0.5, y: u => 0.046 + 0.015 * Math.sin(u * 8 + 1), w: 0.026, o: [0.018, 0.038, 0.029], sweep: 12, curl: [3, 0.7] } },
  // 앤드류: a smooth bowl, every hair in its place
  hyungjin: { vol: [0.025, 0.028, 0.029, 0.026], line: hairLine(0.09, -0.05, -0.142), veil: 0.032, ledge: true, rip: 0.07, teeth: 24, shine: 1.8, crown: [18, 0.03, 22], mid: [18, 0.028, -0.03, -0.062], low: [9, 0.022, -0.154], cut: 0.55, lift: 0.004, mess: 0.08, whirl: 6,
    fringe: { n: 15, to: 68, from: 0.62, y: u => 0.022 + 0.01 * (1 - Math.min(1, Math.abs(u + 0.12) * 5)) - 0.012 * u * u, w: 0.023, o: [0.016, 0.034, 0.024], blunt: 0.45 } },
  // 호창: a textured fringe, short choppy ends
  hochang: { vol: [0.029, 0.014, 0.019, 0.025], line: hairLine(0.092, -0.035, -0.140), crown: [18, 0.028, 32], mid: [14, 0.024, 0.02, -0.042], low: [9, 0.02, -0.154], lift: 0.022, mess: 0.8, whirl: 24,
    fringe: { n: 14, to: 60, from: 0.55, y: u => 0.045 + 0.009 * Math.sin(u * 14) + 0.008 * u, w: 0.0225, o: [0.02, 0.039, 0.033], sweep: -7 } },
  // 홍찬: a fluffy mushroom right down over the eyebrows
  hongchan: { tint: 0x111218, vol: [0.034, 0.037, 0.036, 0.034], line: hairLine(0.09, -0.065, -0.146), veil: 0.012, ledge: true, crown: [17, 0.035, 20], mid: [17, 0.033, -0.055, -0.08], low: [10, 0.026, -0.166], cut: 0.3, lift: 0.02, mess: 0.6, whirl: 18, curl: [3, 0.7],
    fringe: { n: 15, to: 72, from: 0.5, y: u => 0.006 - 0.022 * u * u + 0.003 * Math.sin(u * 12) - 0.015 * Math.exp(-Math.pow((u + 0.55) / 0.2, 2)), w: 0.027, o: [0.02, 0.046, 0.032], sweep: 6, curl: [2.5, 0.6] } },
  // 채호: the biggest and fluffiest of the mushrooms
  chaeho: { vol: [0.05, 0.05, 0.047, 0.045], line: hairLine(0.09, -0.045, -0.142), veil: 0.033, ledge: true, crown: [18, 0.039, 20], mid: [18, 0.036, -0.03, -0.055], low: [9, 0.025, -0.158], lift: 0.022, mess: 0.7, whirl: 22, curl: [3, 0.8],
    fringe: { n: 15, to: 72, from: 0.5, y: u => 0.026 - 0.012 * u * u + 0.005 * Math.sin(u * 12), w: 0.029, o: [0.028, 0.06, 0.042], sweep: -5, curl: [2.5, 0.7] } },
  // 코윤: wavy, parted over his left eye, falling to the cheeks (the beret sits on it)
  koyun: { from: 58, vol: [0.008, 0.024, 0.024, 0.012], line: hairLine(0.122, -0.07, -0.148), mid: [16, 0.031, -0.075, -0.09], low: [11, 0.027, -0.180], lift: 0.02, mess: 0.55, whirl: 10, curl: [6, 0.9],
    fringe: { n: 12, to: 78, from: 0.12, part: 10, open: 34, y: u => 0.052 - 0.1 * Math.abs(u), w: 0.027, o: [0.014, 0.036, 0.02], curl: [4, 0.9], bend: -9 } },
  // 규언: a thick, straight fringe
  jaegyu: { vol: [0.03, 0.025, 0.027, 0.029], line: hairLine(0.09, -0.045, -0.142), veil: 0.03, ledge: true, crown: [16, 0.033, 24], mid: [16, 0.029, -0.02, -0.055], low: [9, 0.023, -0.156], cut: 0.4, lift: 0.01, mess: 0.35, whirl: 14,
    fringe: { n: 14, to: 66, from: 0.6, y: u => 0.022 - 0.01 * u * u + 0.005 * Math.sin(u * 7 + 0.5), w: 0.026, o: [0.019, 0.041, 0.026], sweep: 8 } },
  // 재원: parted, swept off to both sides
  jaegyuJ: { vol: [0.034, 0.027, 0.028, 0.028], line: hairLine(0.108, -0.05, -0.144), veil: 0.044, crown: [15, 0.034, 24], mid: [16, 0.03, -0.03, -0.06], low: [10, 0.025, -0.163], lift: 0.019, mess: 0.55, whirl: -20,
    fringe: { n: 13, to: 74, from: 0.12, part: 7, open: 9, y: u => 0.04 - 0.036 * Math.abs(u), w: 0.028, o: [0.02, 0.05, 0.026], bend: -7 } },
  // 자홈: a heap of noodles (built apart), dark at the roots
  jahom: { veil: 0.03, vol: [0.012, 0.01, 0.012, 0.011], line: hairLine(0.09, -0.04, -0.144), rip: 0, shine: 0.3, base: 0.6 },
  // 은우: a heavy fringe over the brows, thick sides
  eunwoo: { vol: [0.034, 0.024, 0.026, 0.034], line: hairLine(0.088, -0.055, -0.142), ledge: true, crown: [16, 0.034, 24], mid: [15, 0.03, -0.03, -0.058], low: [9, 0.024, -0.158], cut: 0.4, lift: 0.013, mess: 0.45, whirl: -16,
    fringe: { n: 16, to: 68, from: 0.62, y: u => 0.036 - 0.01 * u * u + 0.007 * Math.sin(u * 15), w: 0.026, o: [0.024, 0.046, 0.029], sweep: -3 } },
  // 관현 (V8, his photo): thick and straight, a heavy fringe down to the glasses with one thin gap in it, over the tops of the ears, a few hairs up at the crown
  gwanhyun: { vol: [0.036, 0.027, 0.03, 0.033], line: hairLine(0.09, -0.05, -0.144), ledge: true, crown: [17, 0.034, 24], mid: [16, 0.03, -0.028, -0.06], low: [10, 0.025, -0.16], cut: 0.35, lift: 0.018, mess: 0.5, whirl: 18,
    fringe: { n: 16, to: 68, from: 0.55, y: u => 0.02 - 0.012 * u * u + 0.004 * Math.sin(u * 13) + 0.03 * Math.exp(-Math.pow((u - 0.06) / 0.09, 2)), w: 0.026, o: [0.022, 0.046, 0.028], sweep: 3 } },
  // 중민: soft, layered, a light fringe to one side and longer behind
  jungmin: { vol: [0.029, 0.021, 0.025, 0.025], line: hairLine(0.095, -0.05, -0.148), crown: [15, 0.031, 24], mid: [15, 0.028, -0.02, -0.07], low: [11, 0.025, -0.183], lift: 0.018, mess: 0.5, whirl: 26,
    fringe: { n: 12, to: 66, from: 0.4, part: -22, y: u => 0.047 - 0.014 * u - 0.012 * u * u, w: 0.026, o: [0.02, 0.043, 0.027], sweep: 10 } },
  // 용민: thick and straight, parted over his left eye, most of it falling to the other side
  yongmin: { vol: [0.034, 0.029, 0.03, 0.03], line: hairLine(0.1, -0.05, -0.144), crown: [16, 0.034, 24], mid: [16, 0.03, -0.03, -0.06], low: [10, 0.025, -0.16], cut: 0.3, lift: 0.012, mess: 0.35, whirl: 16,
    fringe: { n: 14, to: 66, from: 0.12, part: 16, open: 12, y: u => (u < 0 ? 0.03 - 0.012 * u * u : 0.036 - 0.055 * u), w: 0.028, o: [0.02, 0.048, 0.026], sweep: 11, bend: -7 } },
  // 원자이 (V8.3, his photo): thick and soft, a full fringe swept over from his right down to the brows, a glimpse of forehead where it parts, over the tops of the ears
  wonjai: { vol: [0.036, 0.029, 0.031, 0.034], line: hairLine(0.096, -0.055, -0.146), crown: [16, 0.034, 24], mid: [16, 0.03, -0.034, -0.062], low: [10, 0.026, -0.164], cut: 0.25, lift: 0.014, mess: 0.4, whirl: 16,
    fringe: { n: 15, to: 68, from: 0.3, part: -26, open: 5, y: u => (u < -0.36 ? 0.03 : 0.047 - 0.03 * smooth(-0.36, 0.25, u)) - 0.012 * u * u, w: 0.028, o: [0.022, 0.05, 0.028], sweep: 12, bend: -7 } }
};
// the solids of a head of hair: [{ geo, o: its ink, fine }]
function hairGeos(H, S, seed) {
  let sd = (seed * 7919 + 17) % 2147483647; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), rj = k => (rr() - 0.5) * 2 * k, out = [], M = S.mess || 0, L = S.lift || 0;
  const add = (geo, o, fine) => out.push({ geo, o: o === undefined ? 0.0045 : o, fine }), shade = () => 0.86 + rr() * 0.36;
  add(scalpGeo(H, S), 0.007);
  const cu = () => (S.curl ? { curl: [S.curl[0] * (0.7 + rr() * 0.6), S.curl[1]], ph: rr() * TAU } : {}), volAt = (a, e) => { const s = Math.sin(a * DEG), up = smooth(5, 75, e); return lerp(lerp(Math.cos(a * DEG) > 0 ? S.vol[3] : S.vol[2], S.vol[1], s * s), S.vol[0], up); };
  if (S.low) for (let i = 0, n = S.low[0]; i < n; i++) {
    const a = lerp(120, 240, (i + 0.5) / n) + rj(4), side = Math.abs(a - 180) / 60, y = S.low[2] + side * 0.03 + rj(0.006 + 0.01 * M), v = volAt(a, 0);
    add(clumpGeo(H, S, [a, 14], [a + rj(6 + 8 * M), eAt(H, y)], S.low[1], [v * 0.4, v * 0.8, 0.003 + L * 0.5 * rr()], Object.assign({ t: shade() * 0.92, swing: 0.3 }, cu())));
  }
  if (S.mid) for (let i = 0, n = S.mid[0]; i < n; i++) {
    const a = lerp(S.span ? S.span[0] : 64, S.span ? S.span[1] : 296, (i + 0.5) / n) + rj(4), k = Math.abs(wrapA(a)), y = lerp(S.mid[2], S.mid[3], smooth(98, 130, k)) + rj(0.006 + 0.012 * M), v = volAt(a, 20);
    add(clumpGeo(H, S, [a - (S.whirl || 0) * 0.3, 56], [a + rj(5 + 9 * M), eAt(H, y)], S.mid[1], [v * 0.5, v * 1.0 + 0.004, v * 0.35 + L * (0.35 + 0.65 * rr())], Object.assign({ t: shade(), blunt: S.cut, bend: rj(6 * M), swing: 0.45 }, cu())));
  }
  if (S.line && S.mid) for (const sx of [1, -1]) for (const [a, y, w] of [[73, 0, 0.6], [82, 0.012, 0.55]]) // the sideburns
    add(clumpGeo(H, S, [sx * (a + 2), 40], [sx * a, eAt(H, S.line[4][1] + y)], S.mid[1] * w, [0.008, S.vol[1] * 0.8 + 0.003, 0.003], { t: shade() * 0.95, swing: 0.2 }));
  if (S.crown) for (let i = 0, n = S.crown[0]; i < n; i++) {
    const a = lerp(S.span ? S.span[0] : 38, S.span ? S.span[1] : 322, (i + 0.5) / n) + rj(5), e = S.crown[2] + rj(5 + 5 * M), v = volAt(a, 45);
    add(clumpGeo(H, S, [a - (S.whirl || 0), 84], [a + rj(5 + 10 * M), e], S.crown[1], [S.vol[0] * 0.75, v + 0.006 + L * 0.25, v * 0.65 + L * (0.4 + 0.6 * rr())], Object.assign({ t: shade(), bend: rj(8 * M), swing: 0.6 }, cu())));
  }
  const F = S.fringe;
  if (F) for (let i = 0; i < F.n; i++) {
    const u = (i + 0.5) / F.n * 2 - 1, to = (F.open ? Math.sign(u) * lerp(F.open, F.to, Math.abs(u)) : u * F.to) + rj(1.5 + 3 * M), pa = F.part || 0, root = pa + (to - pa) * (F.from + 0.1), o = F.o.slice(), v = i % 2 ? 0.003 : 0; o[1] += v; o[2] += v;
    add(clumpGeo(H, S, [root, F.part === undefined ? 66 : 60 + 8 * Math.abs(u)], [to + (F.sweep || 0), eAt(H, F.y(u) + rj(0.002 + 0.005 * M))], F.w * (0.9 + rr() * 0.25), o,
      { rows: 7, t: shade(), blunt: F.blunt, bend: (F.bend || 0) * Math.sign(to - pa) + rj(3 * M), late: F.late, swing: 0.55, curl: F.curl && [F.curl[0], F.curl[1]], ph: rr() * 3 }));
  }
  // a crew cut: short thick bristles all over, on end at the top, lying down towards the edge
  if (S.spikes) for (let i = 0; i < S.spikes; i++) {
    const h = 1 - (i + 0.5) / S.spikes * 1.55, a = wrapA(i * 137.508), e = Math.asin(clamp(h, -1, 1)) / DEG, lo = eAt(H, roundAt(S.line, a)); if (e < lo + 5) continue;
    const top = smooth(10, 60, e), v = lerp(0.006, 0.012, top), len = lerp(0.01, 0.024, top) * (0.8 + rr() * 0.4), A = skullPt(H, a, e, v * 0.4), B = skullPt(H, a + rj(3), e - lerp(15, 5, top), v + len);
    if (Math.abs(a) < 62) B.p.z += 0.006 * top;
    out.push({ geo: strand([A.p, B.p], t => [0.011 * (1 - t * 0.85), 0.011 * (1 - t * 0.85)], { rows: 3, seg: 3, up: [0.3, 0.2, 1], t: t => shade() * hairShade(H, S, B.p) * (0.65 + 0.85 * t), w: 'scalp' }), o: 0, fine: i % 2 === 1 });
  }
  return out;
}
// 자홈's noodles: long wavy strands laid over the whole scalp in two coats, a few hanging over the brow, some looping off the top
function noodleGeos(H, seed) {
  let sd = seed * 131 + 7; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), out = [], line = hairLine(0.075, -0.05, -0.135), S = { shine: 0.55, band: 0.5 };
  const noodle = (pts, r, t, fine, o) => out.push({ geo: strand(pts, () => [r, r], { rows: pts.length, seg: 4, up: (q, p) => p, t: q => t * (0.5 + 0.42 * hairShade(H, S, pts[Math.round(q * (pts.length - 1))])), w: q => mixW('scalp', 'hair', 0.5 * q) }), o: o === undefined ? 0.0032 : o, fine });
  for (let c = 0; c < 2; c++) for (let i = 0, n = c ? 15 : 26; i < n; i++) {
    const a0 = i / n * 360 + rr() * (c ? 8 : 3) + c * 7, lo = eAt(H, roundAt(line, a0)) + (c ? rr() * 22 : rr() * 5), e0 = c ? 86 - rr() * 22 : 74 - rr() * 10, long = (e0 - lo) / 110, waves = (2.5 + rr() * (c ? 1.1 : 0.2)) * long, m = 7 + Math.round(11 * long), ph = c ? rr() * TAU : i * 0.8, pts = [], turn = (rr() - 0.5) * (c ? 50 : 10); // the under coat lies in step, so no scalp shows
    for (let k = 0; k < m; k++) { const t = k / (m - 1), e = lerp(e0, lo, t), q = Math.sin(t * waves * TAU + ph); pts.push(skullPt(H, a0 + turn * t + q * 7.5 / Math.max(0.3, Math.cos(e * DEG)), e, (c ? 0.029 : 0.015) + 0.007 * Math.cos(t * waves * TAU * 1.0 + ph * 1.7)).p); }
    noodle(pts, c ? 0.0112 : 0.0128, 0.82 + rr() * 0.42, false, c ? 0 : 0.0032); // the upper coat has no ink of its own: half the triangles
  }
  for (let i = 0; i < 9; i++) { // over the brow, each ending in a hook
    const x = (i - 4) * 13 + rr() * 5, y = 0.02 + (i % 3) * 0.009 + Math.abs(i - 4) * -0.003, pts = [], ph = rr() * TAU;
    for (let k = 0; k < 14; k++) { const t = k / 13, e = lerp(64, eAt(H, y), t); pts.push(skullPt(H, x + Math.sin(t * 14 + ph) * 4.5, e, 0.024 + 0.008 * Math.sin(t * 11 + ph)).p); }
    noodle(pts, 0.0088, 0.9 + rr() * 0.4);
  }
  for (let i = 0; i < 6; i++) { // loops standing off the heap
    const at = skullPt(H, i * 137.5, 38 + (i * 37) % 48, 0.02), X = new V3().crossVectors(at.n, UPV).normalize().applyAxisAngle(at.n, rr() * 3), r = 0.02 + rr() * 0.012, pts = [];
    for (let k = 0; k < 11; k++) { const q = -0.6 + k / 10 * (Math.PI + 1.2); pts.push(at.p.clone().addScaledVector(X, Math.cos(q) * r).addScaledVector(at.n, Math.sin(q) * r * 1.2)); }
    noodle(pts, 0.0088, 0.95 + rr() * 0.35, i > 3);
  }
  return out;
}
// a little panda face for 조바오's sleeves (drawn here, not a logo)
const PANDA_BADGE = canvasTex(128, 128, (g, w) => {
  g.clearRect(0, 0, w, w);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 68, 40, 0, TAU); g.fill();
  g.fillStyle = '#16161a'; for (const x of [34, 94]) { g.beginPath(); g.arc(x, 34, 16, 0, TAU); g.fill(); }
  for (const x of [48, 80]) { g.save(); g.translate(x, 64); g.rotate(x < 64 ? -0.5 : 0.5); g.beginPath(); g.ellipse(0, 0, 10, 14, 0, 0, TAU); g.fill(); g.restore(); }
  g.fillStyle = '#ffffff'; for (const x of [50, 78]) { g.beginPath(); g.arc(x, 62, 3.5, 0, TAU); g.fill(); }
  g.fillStyle = '#16161a'; g.beginPath(); g.ellipse(64, 80, 6, 4.5, 0, 0, TAU); g.fill();
  g.strokeStyle = '#16161a'; g.lineWidth = 3; g.beginPath(); g.arc(58, 86, 6, 0.2, 2.6); g.stroke(); g.beginPath(); g.arc(70, 86, 6, 0.5, 2.9); g.stroke();
});
