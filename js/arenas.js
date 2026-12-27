'use strict';
/* ---------- the arenas: the eight places of 수성고 a fight can happen in (V8.3) ----------
   To add or change an arena, edit only this file:
     ENVS        the menu card (name, line, brush glyph, card colours)
     OLD_ENV     which place an arena from before V8.3 has become (saves and records name it)
     ARENA_ENV   the palette: sky, fog, floor tint, lights, moon (noStep: no stone rim round the floor; noOuter: nothing beyond it either)
     ARENA_MOTE  how the floating motes move (dust, leaves)
     FLOOR       the painted floor
     THEMES      the 3D dressing around the floor, built the first time the arena is used
   One arena is one picture and two or three meshes, whatever stands in it: see schoolSet. Keep it so (tools/ui_arenas.js counts). */
// arenas: the colours paint the menu card, k is the brush glyph on it
const ENVS = [
  { id: 'class', name: '교실', sub: '방과 후 3학년 교실', k: '교', e1: '#3f6a4c', e2: '#121d17' },
  { id: 'lunch', name: '급식실', sub: '오늘 메뉴는 돈가스', k: '급', e1: '#a8683a', e2: '#25150d' },
  { id: 'gym', name: '체육관', sub: '마룻바닥 농구 코트', k: '체', e1: '#2f5a94', e2: '#0e1626' },
  { id: 'rooftop', name: '옥상', sub: '별이 뜬 야자 시간', k: '옥', e1: '#1f5a48', e2: '#0a1220' },
  { id: 'yard', name: '뒷마당', sub: '가로등 켜진 분리수거장', k: '뒷', e1: '#4a3f6a', e2: '#120e1e' },
  { id: 'hall', name: '복도', sub: '뛰면 안 되는 곳', k: '복', e1: '#4a6078', e2: '#121924' },
  { id: 'office', name: '교무실', sub: '시험 기간엔 출입 금지', k: '무', e1: '#6a5236', e2: '#1a130c' },
  { id: 'school', name: '운동장', sub: '노을 진 수성고', k: '운', e1: '#a8502c', e2: '#2a1630' }
];
const RANDOM_ENV = { id: 'random', name: '무작위', sub: '싸울 때마다 골라요', k: '?' };
// (V62) 최적화 모드's own stage: a floor, its edge and a plain sky, nothing else (not offered in the pickers: 최적화 모드 always uses it)
const LITE_ENV = { id: 'lite', name: '최적화 무대', sub: '장식 없는 가벼운 무대', k: '최' };
const OLD_ENV = { cycle: 'random', shibuya: 'lunch', colony: 'office', shinjuku: 'gym', torii: 'class', bamboo: 'yard', snow: 'hall' }; // ('school' and 'rooftop' kept their ids)
const fixEnv = id => OLD_ENV[id] || id;
const envOf = id => { id = fixEnv(id); return id === 'random' ? RANDOM_ENV : id === 'lite' ? LITE_ENV : ENVS.find(x => x.id === id) || ENVS.find(x => x.id === 'school'); };

// a room is a box cut open: its walls and ceiling show from inside only, so a camera that stands outside looks straight in, and sees it against this dark
const ROOM_ENV = { top: 0x10131f, mid: 0x1a1e2e, bot: 0x262a3a, fog: 0x2a2c36, outer: 0x1a1d29, stars: 0, near: 45, far: 260, moon: 0, noStep: true };
const ARENA_ENV = {
  school: { top: 0x1c2558, mid: 0x8a4a78, bot: 0xe08a5c, fog: 0x7a5270, ground: 0x7e7890, outer: 0x534848, hs: 0xf4dce4, hg: 0x4c4054, hi: 0.72, key: 0.76, kc: 0xffd4b0, stars: 0.15, near: 40, far: 230, moon: 0.9, mc: 0xffa860, mpos: [-150, 34, -170], ms: 84, mote: 0xffd8a8, noStep: true },
  class: Object.assign({}, ROOM_ENV, { ground: 0xa89c90, hs: 0xfff2dc, hg: 0x7a6650, hi: 0.78, key: 0.74, kc: 0xffe0b0, mote: 0xfff0c8 }),
  lunch: Object.assign({}, ROOM_ENV, { ground: 0x9a9c98, hs: 0xfffaf0, hg: 0x7a7468, hi: 0.8, key: 0.72, kc: 0xfff0d8, mote: 0xfff6e0 }),
  gym: Object.assign({}, ROOM_ENV, { ground: 0xaca094, hs: 0xfff4e4, hg: 0x80603c, hi: 0.78, key: 0.74, kc: 0xfff0d8, mote: 0xffeccc }),
  hall: Object.assign({}, ROOM_ENV, { ground: 0x989ca6, hs: 0xe8f0ff, hg: 0x5c6470, hi: 0.76, key: 0.7, kc: 0xfff4e0, mote: 0xf0f4ff }),
  office: Object.assign({}, ROOM_ENV, { ground: 0xb0b4c2, hs: 0xf4f6ff, hg: 0x64605c, hi: 0.78, key: 0.68, kc: 0xfff2dc, mote: 0xf4f6ff }),
  rooftop: { top: 0x04060f, mid: 0x14183a, bot: 0x4a2c58, fog: 0x161a36, ground: 0xc4ccd8, outer: 0x0a0c16, hs: 0xa8b8ff, hg: 0x1c1826, hi: 0.76, key: 0.64, kc: 0xc8d8ff, stars: 0.6, near: 45, far: 210, moon: 1, mc: 0xeaf0ff, mpos: [110, 90, -160], ms: 42, mote: 0x9fb4ff, noOuter: true },
  yard: { top: 0x0a1030, mid: 0x262c54, bot: 0x54486c, fog: 0x20264a, ground: 0xaeb2c8, outer: 0x2c2c3a, hs: 0xb4c2f0, hg: 0x302a3c, hi: 0.78, key: 0.66, kc: 0xd2deff, stars: 0.6, near: 30, far: 140, moon: 1, mc: 0xf0f2ff, mpos: [-70, 84, -160], ms: 50, mote: 0xd89a48, noStep: true },
  lite: { top: 0x0c0f1c, mid: 0x1b1f30, bot: 0x2a2f42, fog: 0x161a28, ground: 0xa4aabb, outer: 0x171b28, hs: 0xb0bce0, hg: 0x2a2c38, hi: 0.82, key: 0.9, stars: 0, near: 40, far: 140, moon: 0, mote: 0xffffff }
};
const DUST_MOTE = { up: 0.05, size: 0.05, op: 0.4, add: true, sway: 0.06 };
const ARENA_MOTE = {
  lite: { up: 0, size: 0.05, op: 0, add: true, sway: 0 }, // (none drawn: updateWorld)
  class: DUST_MOTE, lunch: DUST_MOTE, gym: DUST_MOTE, hall: DUST_MOTE, office: DUST_MOTE, rooftop: DUST_MOTE,
  school: { up: 0.12, size: 0.07, op: 0.5, add: true, sway: 0.14, wind: 0.25 },
  yard: { up: -0.5, size: 0.13, op: 0.95, add: false, sway: 0.6 }
};

/* ---------- the floors: 36 m across, drawn again beside itself where a room is wider (FLOOR paints one period) ---------- */
const speckle = (g, w, n, cols, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = rnd(a, b); g.fillRect(Math.random() * w, Math.random() * w, s, s); } };
const stains = (g, w, n, col, a, b) => { for (let i = 0; i < n; i++) { const r = rnd(a, b), x = rnd(r, w - r), y = rnd(r, w - r), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ')'); gr.addColorStop(1, 'rgba(' + col.replace(/[^,]*$/, '0') + ')'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } };
// boards running across, ends staggered
function planks(g, w, rows, long, hue, sat, l0, l1) {
  const rh = w / rows; g.lineWidth = 1;
  for (let r = 0; r < rows; r++) { const off = (r * 0.37 % 1) * long; for (let x = -long; x < w; x += long) { g.fillStyle = `hsl(${hue + rnd(-3, 3)},${sat}%,${rnd(l0, l1)}%)`; g.fillRect(x + off, r * rh, long, rh); g.fillStyle = 'rgba(50,30,14,.4)'; g.fillRect(x + off, r * rh, 1.5, rh); } g.fillStyle = 'rgba(50,30,14,.35)'; g.fillRect(0, r * rh, w, 1.5); }
}
// n by n of one small picture (thousands of blocks or specks, painted once)
const tiled = (g, w, n, draw) => { const c = document.createElement('canvas'), a = w / n; c.width = c.height = a; draw(c.getContext('2d'), a); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) g.drawImage(c, x * a, y * a); };
const FLOOR = {
  // sand under the evening, a chalk circle and the lanes of a track (the sand fades into the ground beyond)
  school: (g, w, c, u) => {
    tiled(g, w, 4, (q, a) => { q.fillStyle = '#a89880'; q.fillRect(0, 0, a, a); speckle(q, a, 340, ['rgba(255,236,204,.3)', 'rgba(96,70,44,.26)', 'rgba(232,206,166,.35)'], 1, 3); }); stains(g, w, 16, '96,72,50,.26', 40, 130);
    g.strokeStyle = 'rgba(250,244,232,.8)'; g.lineWidth = u * 0.12; g.beginPath(); g.arc(c, c, u * 6, 0, TAU); g.moveTo(c - u * 6, c); g.lineTo(c + u * 6, c); g.stroke(); g.beginPath(); g.arc(c, c, u * 0.22, 0, TAU); g.fillStyle = 'rgba(250,244,232,.8)'; g.fill();
    for (const r of [12.2, 13.5, 14.8, 16.1]) { g.strokeStyle = 'rgba(250,244,232,' + rnd(0.45, 0.7) + ')'; g.beginPath(); g.arc(c, c, u * r, 0, TAU); g.stroke(); }
    const e = g.createRadialGradient(c, c, u * 16.2, c, c, u * 18); e.addColorStop(0, 'rgba(168,152,128,0)'); e.addColorStop(1, 'rgba(168,152,128,1)'); g.fillStyle = e; g.fillRect(0, 0, w, w);
  },
  class: (g, w) => { planks(g, w, 64, w / 4, 31, 27, 54, 63); stains(g, w, 12, '70,44,20,.16', 40, 120); speckle(g, w, 260, ['rgba(255,255,255,.35)', 'rgba(60,40,20,.3)'], 1, 4); },
  // polished terrazzo in brass-edged squares, a green band along either wall and the line that keeps everyone to the right
  hall: (g, w, c, u) => {
    tiled(g, w, 4, (q, a) => { q.fillStyle = '#b0b2ac'; q.fillRect(0, 0, a, a); speckle(q, a, 900, ['rgba(70,74,78,.4)', 'rgba(236,234,226,.5)', 'rgba(128,92,70,.3)', 'rgba(90,110,100,.32)'], 1, 2.4); }); stains(g, w, 10, '255,255,255,.14', 60, 150);
    for (const z of [-14.6, 14.6]) { g.fillStyle = 'rgba(52,96,78,.85)'; g.fillRect(0, c + z * u - u * 0.5, w, u); }
    g.fillStyle = 'rgba(96,84,60,.5)'; for (let i = 0; i < 12; i++) { g.fillRect(i * w / 12, 0, 2, w); g.fillRect(0, i * w / 12, w, 2); }
    g.fillStyle = 'rgba(214,168,50,.8)'; for (let i = 0; i < 12; i++) g.fillRect(i * w / 12 + 8, c - u * 0.09, w / 24, u * 0.18);
    for (const [x, z, s] of [[-9, 4, 1], [9, 4, 1], [-9, -4, -1], [9, -4, -1]]) { g.save(); g.translate(c + x * u, c + z * u); g.scale(s, 1); g.beginPath(); g.moveTo(u * 1.4, 0); g.lineTo(u * 0.4, -u * 0.7); g.lineTo(u * 0.4, -u * 0.25); g.lineTo(-u * 1.4, -u * 0.25); g.lineTo(-u * 1.4, u * 0.25); g.lineTo(u * 0.4, u * 0.25); g.lineTo(u * 0.4, u * 0.7); g.fill(); g.restore(); }
  },
  lunch: (g, w) => {
    const n = 32, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = (x + y) % 2; g.fillStyle = `hsl(${d ? 150 : 48},${d ? 14 : 18}%,${(d ? 62 : 76) + rnd(-2, 2)}%)`; g.fillRect(x * s, y * s, s, s); }
    g.fillStyle = 'rgba(70,74,70,.45)'; for (let i = 0; i < n; i++) { g.fillRect(i * s, 0, 1.5, w); g.fillRect(0, i * s, w, 1.5); } stains(g, w, 14, '255,255,255,.2', 40, 130); stains(g, w, 7, '120,70,30,.2', 12, 34);
  },
  // a whole basketball court: 28 by 15 m
  gym: (g, w, c, u) => {
    planks(g, w, 72, w / 6, 32, 38, 54, 61); const X = m => c + m * u, L = (col, k) => { g.strokeStyle = col; g.lineWidth = u * k; };
    g.fillStyle = 'rgba(38,82,148,.82)'; g.fillRect(X(-14), X(-2.45), u * 5.8, u * 4.9); g.fillRect(X(8.2), X(-2.45), u * 5.8, u * 4.9); g.beginPath(); g.arc(c, c, u * 1.8, 0, TAU); g.fill();
    L('rgba(214,66,52,.75)', 0.07); g.strokeRect(X(-9), X(-4.5), u * 18, u * 9); g.beginPath(); g.moveTo(X(-3), X(-4.5)); g.lineTo(X(-3), X(4.5)); g.moveTo(X(3), X(-4.5)); g.lineTo(X(3), X(4.5)); g.stroke(); // (the volleyball court)
    L('rgba(250,250,246,.92)', 0.09); g.strokeRect(X(-14), X(-7.5), u * 28, u * 15); g.beginPath(); g.moveTo(c, X(-7.5)); g.lineTo(c, X(7.5)); g.stroke(); g.beginPath(); g.arc(c, c, u * 1.8, 0, TAU); g.stroke();
    for (const s of [-1, 1]) { g.save(); g.translate(c, c); g.scale(s, 1); g.strokeRect(u * 8.2, -u * 2.45, u * 5.8, u * 4.9); g.beginPath(); g.arc(u * 8.2, 0, u * 1.8, Math.PI / 2, Math.PI * 1.5); g.stroke(); g.beginPath(); g.moveTo(u * 14, -u * 6.6); g.lineTo(u * 11, -u * 6.6); g.arc(u * 12.4, 0, u * 6.75, -Math.PI / 2 - 0.21, Math.PI / 2 + 0.21, true); g.lineTo(u * 14, u * 6.6); g.stroke(); g.restore(); }
    stains(g, w, 12, '255,250,230,.16', 60, 160);
  },
  office: (g, w) => { const n = 36, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = `hsl(216,${(x + y) % 2 ? 13 : 9}%,${((x + y) % 2 ? 46 : 51) + rnd(-1.5, 1.5)}%)`; g.fillRect(x * s, y * s, s, s); } g.fillStyle = 'rgba(24,28,40,.35)'; for (let i = 0; i < n; i++) { g.fillRect(i * s, 0, 1, w); g.fillRect(0, i * s, w, 1); } speckle(g, w, 500, ['rgba(20,24,34,.2)', 'rgba(230,236,255,.12)'], 1, 3); },
  // the green waterproof paint of every school roof, worn and patched
  rooftop: (g, w, c, u) => {
    g.fillStyle = '#3f7d5e'; g.fillRect(0, 0, w, w); stains(g, w, 16, '26,62,46,.6', 50, 150); stains(g, w, 12, '120,170,140,.35', 30, 110);
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(74,140,104,.6)'; g.fillRect(rnd(0, w - 120), rnd(0, w - 60), rnd(40, 120), rnd(14, 60)); }
    g.fillStyle = 'rgba(22,50,38,.75)'; for (let i = 0; i < 8; i++) { g.fillRect(i * w / 8, 0, 3, w); g.fillRect(0, i * w / 8, w, 3); }
    g.strokeStyle = 'rgba(16,34,28,.6)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { let x = Math.random() * w, y = Math.random() * w, a = Math.random() * TAU; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 7; s++) { a += rnd(-0.6, 0.6); x += Math.cos(a) * 18; y += Math.sin(a) * 18; g.lineTo(x, y); } g.stroke(); }
    speckle(g, w, 1600, ['rgba(200,220,204,.25)', 'rgba(10,24,18,.35)'], 1, 4); g.strokeStyle = 'rgba(236,236,226,.5)'; g.lineWidth = u * 0.12; g.beginPath(); g.arc(c, c, u * 5, 0, TAU); g.stroke();
  },
  // paving blocks, moss in the joints, leaves blown about
  yard: (g, w) => {
    tiled(g, w, 4, (q, a) => { q.fillStyle = '#5c5a58'; q.fillRect(0, 0, a, a); const bw = a / 12, bh = a / 24; for (let y = 0; y < 24; y++) for (let x = 0; x < 13; x++) { q.fillStyle = (x + (y >> 1)) % 12 % 6 === 0 ? `hsl(12,24%,${rnd(40, 47)}%)` : `hsl(30,5%,${rnd(46, 56)}%)`; q.fillRect(x * bw - (y % 2) * bw / 2 + 1, y * bh + 1, bw - 2, bh - 2); } });
    stains(g, w, 18, '64,84,44,.45', 20, 80); stains(g, w, 8, '20,20,28,.35', 40, 110);
    for (let i = 0; i < 150; i++) { g.fillStyle = pick(['#a8642a', '#c08a3a', '#8a4a24', '#7a7a34']); g.save(); g.translate(Math.random() * w, Math.random() * w); g.rotate(Math.random() * TAU); g.beginPath(); g.ellipse(0, 0, rnd(4, 8), rnd(2, 3.5), 0, 0, TAU); g.fill(); g.restore(); }
  }
};
const GROUND = {};
function groundTexFor(id) {
  if (GROUND[id]) return GROUND[id];
  if (id === 'lite') { // a small plain floor with three faint rings
    GROUND.lite = canvasTex(256, 256, (g, w) => { g.fillStyle = '#2a2e3a'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 2; for (const r of [0.2, 0.36, 0.48]) { g.beginPath(); g.arc(w / 2, w / 2, w * r, 0, TAU); g.stroke(); } });
    return GROUND.lite;
  }
  const t = canvasTex(1024, 1024, (g, w) => FLOOR[id](g, w, w / 2, w / 36));
  t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  GROUND[id] = t;
  return t;
}

/* ---------- arena dressing, built the first time an arena is used ----------
   (V8.3) Everything that stands in an arena is made of boxes, drums, balls and flat panes, and all of it goes into two or three meshes: one lit by the arena's light,
   one that keeps its own colours (windows, lamps, the sky outside), one of ink outlines. They share one picture (tone: how bright the lit one is, a grey): the walls, signs and posters are painted into its
   tiles, and a plain colour is a dot at its foot. So a classroom with fifty desks costs three draw calls; eight pillars and a wood used to cost eleven.
   A colour is a number, a painted thing the name of its tile. y is where a piece stands (its foot), o: { rx, ry, rz, ink: how thick, own: keeps its own colours }.
     box(c, x, y, z, w, h, d, o)   drum(c, x, y, z, r, h, o: n sides, k top against foot)   ball(c, x, y, z, w, h, d, o)
     pane(c, x, y, z, w, h, ry, o)  faces +z when ry is 0; not there from behind
     wall(side, X, Z, H, [[tile, width], …])  one wall of a room X by Z either way, H high, from its left end seen from inside; a tile with `glass` gets that pane in it
     lid(tile, X, Z, H, nx, nz)  the ceiling    floor(X, Z)  the painted floor out to the walls    at(x, z, ry, f, y, s)  f() builds round that spot */
const SCH_GEO = {};
const schGeo = (k, make) => { if (!SCH_GEO[k]) { SCH_GEO[k] = make(); SCH_GEO[k].userData.keep = true; } return SCH_GEO[k]; };
function schoolSet(w, h, tone) {
  const pic = canvasTex(w, h, g => { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); }), g = pic.image.getContext('2d'), tiles = {}, dots = new Map(), lit = [], own = [], ink = [], again = [], G = new THREE.Group();
  const q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), s = new V3(); let base = new THREE.Matrix4(), words = '';
  pic.anisotropy = 4;
  const dot = c => { let d = dots.get(c); if (!d) { const x = dots.size * 8; g.fillStyle = '#' + c.toString(16).padStart(6, '0'); g.fillRect(x, h - 8, 8, 8); d = [(x + 4) / w, 4 / h, 0, 0]; dots.set(c, d); } return d; };
  const put = (geo, c, x, y, z, sx, sy, sz, o) => {
    e.set(o.rx || 0, o.ry || 0, o.rz || 0); q.setFromEuler(e); p.set(x, o.mid ? y : y + sy / 2, z);
    (o.own ? own : lit).push({ geo, m: new THREE.Matrix4().compose(p, q, s.set(sx, sy, sz)).premultiply(base), uv: typeof c === 'string' ? tiles[c].uv : dot(c) });
    if (o.ink) ink.push({ geo, m: new THREE.Matrix4().compose(p, q, s.set(sx + 2 * o.ink, sy + 2 * o.ink, sz + 2 * o.ink)).premultiply(base) });
  };
  const K = {
    // a tile of the picture: draw paints it, say (if there are letters on it) writes on it, once more when the display font has come
    tile(name, x, y, tw, th, draw, say, glass) {
      const run = f => { g.save(); g.beginPath(); g.rect(x, y, tw, th); g.clip(); g.translate(x, y); f(g, tw, th); g.restore(); }, all = () => { run(draw); if (say) run(say); };
      all(); if (say) again.push(all);
      tiles[name] = { uv: [(x + 1) / w, 1 - (y + th - 1) / h, (tw - 2) / w, (th - 2) / h], glass };
    },
    say(t, x, y, px, col, o) { o = o || {}; words += t; g.save(); g.font = '400 ' + px + 'px "Black Han Sans", sans-serif'; g.textAlign = o.left ? 'left' : 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.translate(x, y); if (o.rot) g.rotate(o.rot); g.fillText(t, 0, 0, o.max); g.restore(); },
    box: (c, x, y, z, sx, sy, sz, o) => put(schGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), c, x, y, z, sx, sy, sz, o || {}),
    drum: (c, x, y, z, r, sy, o) => { o = o || {}; const n = o.n || 8, k = o.k === undefined ? 1 : o.k; put(schGeo('drum' + n + '_' + k, () => new THREE.CylinderGeometry(0.5 * k, 0.5, 1, n)), c, x, y, z, r * 2, sy, r * 2, o); },
    ball: (c, x, y, z, sx, sy, sz, o) => put(schGeo('ball', () => new THREE.IcosahedronGeometry(0.5, 0)), c, x, y, z, sx, sy || sx, sz || sx, o || {}),
    orb: (c, x, y, z, r, o) => put(schGeo('orb', () => new THREE.SphereGeometry(0.5, 10, 7)), c, x, y, z, r * 2, r * 2, r * 2, o || {}),
    pane: (c, x, y, z, sx, sy, ry, o) => put(schGeo('pane', () => new THREE.PlaneGeometry(1, 1)), c, x, y, z, sx, sy, 1, Object.assign({ ry }, o)),
    at(x, z, ry, f, y, k) { const was = base; base = was.clone().multiply(new THREE.Matrix4().compose(p.set(x, y || 0, z), q.setFromEuler(e.set(0, ry || 0, 0)), s.setScalar(k || 1))); f(); base = was; },
    wall(side, X, Z, H, list, o) {
      const long = side === 'n' || side === 's' ? X : Z, ry = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[side], full = list.reduce((a, b) => a + b[1], 0), k = long * 2 / full; let u = -long;
      K.at(side === 'w' ? -X : side === 'e' ? X : 0, side === 'n' ? -Z : side === 's' ? Z : 0, ry, () => { for (const [t, wd] of list) { const W = wd * k, x = u + W / 2, gl = tiles[t].glass; K.pane(t, x, 0, 0, W, H, 0, o); if (gl) K.pane(gl[0], x + ((gl[1] + gl[3]) / 2 - 0.5) * W, (1 - gl[4]) * H, 0.03, (gl[3] - gl[1]) * W, (gl[4] - gl[2]) * H, 0, { own: true }); u += W; } });
    },
    lid(t, X, Z, H, nx, nz) { const a = X * 2 / nx, b = Z * 2 / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) K.pane(t, -X + (i + 0.5) * a, H, -Z + (j + 0.5) * b, a, b, 0, { rx: Math.PI / 2, mid: true, own: true }); },
    // (just under the disc the fight stands on, the same picture in the same place: it goes on to the walls)
    floor(X, Z) { const f = new THREE.PlaneGeometry(X * 2, Z * 2), P = f.attributes.position, U = f.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + 18) / 36, (P.getY(i) + 18) / 36); const m = new THREE.Mesh(f, groundMat); m.rotation.x = -Math.PI / 2; m.position.y = -0.012; G.add(m); },
    lamp(x, y, z, size, col) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(x, y, z); f.scale.set(size, size, 1); G.add(f); },
    done() {
      const add = (L, mat) => { if (!L.length) return; const m = new THREE.Mesh(mergeParts(L), mat); m.geometry.userData.keep = false; m.matrixAutoUpdate = false; G.add(m); }; // (keep false: it goes with the arena, world.js dropArena)
      add(lit, toon(tone || 0xffffff, { map: pic })); add(own, new THREE.MeshBasicMaterial({ map: pic })); add(ink, OUTL);
      const F = document.fonts; if (words && F && F.load && !F.check('40px "Black Han Sans"', words)) F.load('40px "Black Han Sans"', words).then(() => { for (const f of again) f(); pic.needsUpdate = true; }).catch(() => {});
      return G;
    }
  };
  return K;
}
/* ---------- what is painted ---------- */
const flatPaint = c => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
const rectOf = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// a painted wall: light above, a darker band below, a rail between them and a skirting board
const plaster = (up, low, k) => (g, w, h) => { const y = h * (1 - (k || 0.34)); rectOf(g, up, 0, 0, w, y); rectOf(g, low, 0, y, w, h - y); rectOf(g, 'rgba(0,0,0,.22)', 0, y, w, 3); rectOf(g, 'rgba(255,255,255,.25)', 0, y - 3, w, 3); rectOf(g, 'rgba(30,26,24,.75)', 0, h - h * 0.035, w, h * 0.035); const gr = g.createLinearGradient(0, 0, 0, h * 0.2); gr.addColorStop(0, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h * 0.2); };
// what a window shows: a sky, roofs and trees far off, and the frame with its two sashes
const windowView = (top, bot, far, near, o) => (g, w, h) => {
  o = o || {}; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = far; for (let x = 0; x < w; x += w / 9) { const t = h * rnd(0.42, 0.66); g.fillRect(x, t, w / 9 - 2, h); if (o.lit) { g.fillStyle = o.lit; for (let y = t + 5; y < h * 0.9; y += 8) for (let k = 0; k < 3; k++) if (Math.random() < 0.5) g.fillRect(x + 3 + k * 7, y, 3, 4); g.fillStyle = far; } }
  g.fillStyle = near; for (let x = 0; x < w; x += 22) { g.beginPath(); g.arc(x + rnd(-4, 4), h * 0.95, rnd(14, 26), 0, TAU); g.fill(); }
  g.strokeStyle = '#aeb3bb'; g.lineWidth = 9; g.strokeRect(4, 4, w - 8, h - 8); g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * 0.26); g.lineTo(w, h * 0.26); g.stroke();
  if (o.curtain) for (const x of [0, w * 0.86]) { rectOf(g, o.curtain, x, 0, w * 0.14, h); for (let k = 0; k < 4; k++) rectOf(g, 'rgba(0,0,0,.12)', x + k * w * 0.036, 0, 3, h); }
};
const lampLid = (c, l) => (g, w, h) => { rectOf(g, c, 0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.strokeRect(i * w / 2, 0, w / 2, h / 2); g.strokeRect(i * w / 2, h / 2, w / 2, h / 2); } rectOf(g, 'rgba(0,0,0,.25)', w * 0.18, h * 0.4, w * 0.64, h * 0.2); rectOf(g, l, w * 0.2, h * 0.42, w * 0.6, h * 0.16); };
const clockFace = (g, w, h) => { rectOf(g, '#2a2c34', 0, 0, w, h); g.fillStyle = '#e4e2da'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.44, 0, TAU); g.fill(); g.strokeStyle = '#1c1e26'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * w * 0.36); g.lineTo(w / 2 + Math.cos(a) * w * 0.41, h / 2 + Math.sin(a) * w * 0.41); g.stroke(); } g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.36, h * 0.3); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.8, h * 0.5); g.stroke(); };
// (건 top left, 감 top right, 리 bottom left, 곤 bottom right)
const taegeuk = (g, w, h) => { rectOf(g, '#e6e6e2', 0, 0, w, h); const r = h * 0.25; g.save(); g.translate(w / 2, h / 2); g.rotate(0.59); g.fillStyle = '#c23a42'; g.beginPath(); g.arc(0, 0, r, Math.PI, TAU); g.fill(); g.fillStyle = '#2a4a8a'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.fill(); g.beginPath(); g.arc(r / 2, 0, r / 2, 0, TAU); g.fill(); g.fillStyle = '#c23a42'; g.beginPath(); g.arc(-r / 2, 0, r / 2, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#22242c'; for (const [sx, sy, bars] of [[-1, -1, '111'], [1, -1, '010'], [-1, 1, '101'], [1, 1, '000']]) { g.save(); g.translate(w / 2 + sx * w * 0.32, h / 2 + sy * h * 0.29); g.rotate(sx * sy * 0.59); for (let k = 0; k < 3; k++) for (const [y, l] of bars[k] === '1' ? [[-0.12, 0.24]] : [[-0.12, 0.105], [0.015, 0.105]]) g.fillRect((k - 1) * w * 0.034 - w * 0.012, y * h, w * 0.024, l * h); g.restore(); } };
const sheets = (g, x, y, w, h, n) => { for (let i = 0; i < n; i++) { const a = rnd(16, 28), b = a * 1.3; g.save(); g.translate(x + rnd(a / 2, w - a / 2), y + rnd(b / 2, h - b / 2)); g.rotate(rnd(-0.12, 0.12)); rectOf(g, pick(['#e0ddd0', '#d8c874', '#a8c8d8', '#d8a8a8', '#b4d0a4']), -a / 2, -b / 2, a, b); g.fillStyle = 'rgba(40,40,60,.55)'; for (let k = 0; k < 4; k++) g.fillRect(-a * 0.36, -b * 0.3 + k * b * 0.16, a * rnd(0.4, 0.72), 1.5); g.restore(); } };
/* ---------- what stands about ---------- */
const STEEL = 0x8a909c, WOOD = 0xc89a62;
const deskSet = (K, bag) => {
  K.box(WOOD, 0, 0.74, 0, 0.72, 0.05, 0.5, { ink: 0.018 }); K.box(STEEL, 0, 0.58, 0.02, 0.6, 0.03, 0.4); for (const x of [-0.3, 0.3]) for (const z of [-0.2, 0.2]) K.box(STEEL, x, 0, z, 0.04, 0.74, 0.04);
  K.at(0, 0.52, 0, () => { K.box(WOOD, 0, 0.44, 0, 0.42, 0.04, 0.4, { ink: 0.016 }); K.box(WOOD, 0, 0.72, 0.2, 0.42, 0.24, 0.04, { ink: 0.016 }); for (const x of [-0.18, 0.18]) { K.box(STEEL, x, 0, -0.17, 0.035, 0.44, 0.035); K.box(STEEL, x, 0, 0.19, 0.035, 0.94, 0.035); } });
  if (bag) K.box(bag, 0.34, 0.3, 0.1, 0.16, 0.4, 0.3, { ink: 0.016 });
};
const plant = (K, k) => { K.drum(0x9a5a3a, 0, 0, 0, 0.26, 0.42, { k: 1.25, ink: 0.02 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; K.ball(i % 2 ? 0x3f7a42 : 0x55944a, Math.cos(a) * 0.24, 0.5 + (i % 3) * 0.24 * (k || 1), Math.sin(a) * 0.24, 0.42, 0.5 * (k || 1), 0.42); } };
const tree = (K, x, z, h, leaf, ry) => K.at(x, z, ry || rnd(0, TAU), () => { K.drum(0x5a4232, 0, 0, 0, h * 0.045, h * 0.55, { k: 0.7, n: 6 }); const s = h * 0.42; K.ball(leaf[0], 0, h * 0.42, 0, s * 1.3, s * 1.1, s * 1.3); K.ball(leaf[1], s * 0.42, h * 0.36, s * 0.2, s, s * 0.85, s); K.ball(leaf[2 % leaf.length], -s * 0.44, h * 0.38, -s * 0.16, s * 0.95, s * 0.9, s); K.ball(leaf[1], 0, h * 0.66, 0, s * 0.85, s * 0.75, s * 0.85); });
const cooler = K => { K.box(0xd8dce2, 0, 0, 0, 0.42, 1.25, 0.42, { ink: 0.02 }); K.box(0x3a6ea8, 0, 0.92, 0.215, 0.3, 0.2, 0.01); K.box(0x2a2e38, 0, 0.72, 0.215, 0.3, 0.16, 0.01); K.drum(0x7ab4d8, 0, 1.25, 0, 0.16, 0.42, { n: 10 }); };
const extinguisher = K => { K.box(0xb83028, 0, 0.1, 0, 0.5, 0.9, 0.24, { ink: 0.02 }); K.drum(0xd84038, 0.5, 0, 0.02, 0.1, 0.5, { n: 8 }); K.box(0x22242a, 0.5, 0.5, 0.02, 0.06, 0.12, 0.16); };
const bin = (K, c, t) => { K.box(c, 0, 0, 0, 0.8, 1.05, 0.7, { ink: 0.022 }); K.box(0x2a2c34, 0, 1.05, 0, 0.84, 0.08, 0.74); if (t) K.pane(t, 0, 0.4, 0.356, 0.66, 0.4, 0); };
const locker = (K, n, c) => { for (let i = 0; i < n; i++) { K.box(i % 2 ? c : c + 0x0a0a0a, (i - (n - 1) / 2) * 0.5, 0, 0, 0.48, 1.7, 0.5); K.box(0x2c323c, (i - (n - 1) / 2) * 0.5 + 0.15, 0.95, 0.252, 0.04, 0.14, 0.01); for (let k = 0; k < 3; k++) K.box(0x2c323c, (i - (n - 1) / 2) * 0.5, 1.4 + k * 0.07, 0.252, 0.24, 0.02, 0.01); } K.box(c, 0, 1.7, 0, n * 0.5, 0.04, 0.52, { ink: 0.02 }); };
const BAGS = [0x2a3a6a, 0x7a2a34, 0x24242c, 0x3a6a5a, 0xb08a3a, 0x5a4a8a];

const THEMES = {
  lite: () => new THREE.Group(), // nothing around the floor
  // 교실: the front with its blackboard, the windows on the left, desks pushed back to make room
  class: () => {
    const K = schoolSet(1024, 512, 0xb4b4b4), X = 19, Z = 17, H = 5.2, cream = plaster('#d8cfb4', '#7fa08a');
    K.tile('plain', 0, 0, 110, 248, cream);
    K.tile('board', 112, 0, 600, 248, (g, w, h) => { cream(g, w, h); rectOf(g, '#8a6238', 20, 52, w - 40, 128); rectOf(g, '#2c5a44', 28, 60, w - 56, 112); rectOf(g, 'rgba(255,255,255,.05)', 60, 74, 300, 70); rectOf(g, '#b08a58', 28, 176, w - 56, 8); for (let i = 0; i < 6; i++) rectOf(g, pick(['#e0e0d8', '#d8c860', '#d88a8a']), 80 + i * 74, 172, 16, 4); rectOf(g, 'rgba(230,236,226,.4)', w * 0.8, 66, 2, 100); },
      (g, w) => { K.say('장애대전', w * 0.42, 108, 54, '#d8dcd0'); K.say('진 사람이 청소하기', w * 0.42, 150, 20, '#d8c870'); K.say('12월 27일', w * 0.87, 82, 17, '#d8dcd0'); K.say('떠든 사람', w * 0.87, 110, 16, '#d89a9a'); K.say('전부', w * 0.87, 138, 20, '#d8dcd0'); });
    K.tile('front', 714, 0, 308, 248, (g, w, h) => { cream(g, w, h); rectOf(g, '#14161c', 26, 54, 128, 78); rectOf(g, '#26303e', 31, 59, 118, 68); rectOf(g, '#b08a58', 182, 50, 104, 96); rectOf(g, '#5a7a5c', 187, 55, 94, 86); sheets(g, 190, 58, 88, 80, 9); });
    K.tile('view', 0, 250, 250, 160, windowView('#8db8d8', '#d8d4b4', '#8a98a4', '#5a7a4c', { curtain: '#c8b078' }));
    K.tile('win', 252, 250, 190, 248, cream, null, ['view', 0.06, 0.13, 0.94, 0.64]);
    K.tile('door', 444, 250, 190, 248, (g, w, h) => { cream(g, w, h); rectOf(g, '#6a4a2e', 26, 62, w - 52, h - 62); rectOf(g, '#a87a4c', 32, 68, (w - 70) / 2, h - 72); rectOf(g, '#a87a4c', w / 2 + 3, 68, (w - 70) / 2, h - 72); for (const x of [42, w / 2 + 13]) rectOf(g, '#9ab0b8', x, 84, (w - 110) / 2, 58); rectOf(g, '#d8d8d0', 60, 34, w - 120, 22); }, (g, w) => K.say('3학년 1반', w / 2, 46, 17, '#2a2c34'));
    K.tile('back', 636, 250, 260, 248, (g, w, h) => { cream(g, w, h); rectOf(g, '#a87a4c', 14, 44, w - 28, 92); rectOf(g, '#4c7a6a', 20, 50, w - 40, 80); sheets(g, 24, 66, w - 48, 62, 16); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { rectOf(g, '#5c6a78', 8 + i * 41, 158 + r * 41, 39, 39); rectOf(g, i % 2 ? '#8fa4b4' : '#9ab0be', 10 + i * 41, 160 + r * 41, 35, 35); rectOf(g, '#3a444e', 36 + i * 41, 174 + r * 41, 4, 9); } }, (g, w) => K.say('우리 반 게시판', w / 2, 60, 15, '#d8d4c4'));
    K.tile('lid', 898, 250, 124, 124, lampLid('#7e7a70', '#d2d0c6')); K.tile('flag', 898, 376, 72, 48, taegeuk); K.tile('clock', 972, 376, 48, 48, clockFace); K.tile('motto', 898, 426, 124, 48, (g, w, h) => { rectOf(g, '#7a5630', 0, 0, w, h); rectOf(g, '#d8d2bc', 4, 4, w - 8, h - 8); }, (g, w, h) => { K.say('급훈', w / 2, 15, 13, '#8a2a24'); K.say('일단 하자', w / 2, 33, 18, '#22242c'); });
    K.floor(X, Z); K.lid('lid', X, Z, H, 7, 6);
    K.wall('n', X, Z, H, [['plain', 3.4], ['front', 6.8], ['board', 14], ['front', 6.8], ['plain', 3.4]]); K.wall('s', X, Z, H, [['back', 5.6], ['back', 5.6], ['back', 5.6], ['back', 5.6], ['back', 5.6]]);
    K.wall('w', X, Z, H, Array(8).fill(['win', 4])); K.wall('e', X, Z, H, [['door', 4], ['plain', 2.4], ['win', 4], ['plain', 2.4], ['win', 4], ['plain', 2.4], ['win', 4], ['plain', 2.4], ['door', 4]]);
    K.pane('flag', 0, 4.32, -Z + 0.05, 1.05, 0.7, 0); K.pane('motto', -2.6, 4.22, -Z + 0.05, 2.2, 0.85, 0, { own: true }); K.pane('clock', 2.2, 4.3, -Z + 0.05, 0.72, 0.72, 0);
    K.box(0x9a7a50, 0, 0, -16, 13, 0.18, 1.9, { ink: 0.02 }); K.at(0, -15.7, 0, () => { K.box(0xa87848, 0, 0.18, 0, 1.3, 1.05, 0.6, { ink: 0.025 }); K.box(0x7a5630, 0, 1.23, 0, 1.4, 0.06, 0.7); K.box(0xd8d4c8, 0.2, 1.29, 0, 0.3, 0.06, 0.4); });
    for (const sd of [-1, 1]) for (const x of [15.6, 17.4]) for (let z = -13; z <= 12.5; z += 1.75) K.at(sd * x + rnd(-0.12, 0.12), z + rnd(-0.12, 0.12), rnd(-0.14, 0.14), () => deskSet(K, Math.random() < 0.45 ? pick(BAGS) : 0), 0, 1.15);
    for (const [x, z, r] of [[-12.6, -13.2, 0.9], [12.2, -13.6, -0.7], [-13.4, 11.2, 2.4]]) K.at(x, z, r, () => deskSet(K, pick(BAGS)), 0, 1.15);
    K.at(8.6, -16.2, 0, () => { K.box(0xc8ccd0, 0, 0, 0, 0.7, 2.1, 0.5, { ink: 0.025 }); for (let k = 0; k < 5; k++) K.box(0x6a7078, 0, 1.6 + k * 0.08, 0.255, 0.5, 0.03, 0.01); }); K.at(-8.8, -16.3, 0, () => { K.box(0x8a9a8c, 0, 0, 0, 0.9, 1.9, 0.6, { ink: 0.025 }); K.box(0x4a544c, 0, 0.1, 0.302, 0.02, 1.7, 0.01); });
    K.at(10.2, -16.2, 0.2, () => bin(K, 0x3a7a5a)); K.at(-10.6, -16.1, 0, () => plant(K, 1.3));
    return K.done();
  },
  // 급식실: the counter with its trays at the far side, long tables down both others
  lunch: () => {
    const K = schoolSet(1024, 512, 0xb4b4b4), X = 21, Z = 18, H = 5.2, wall = plaster('#dcd6c6', '#c88a4a', 0.3);
    K.tile('plain', 0, 0, 110, 248, wall);
    K.tile('hatch', 112, 0, 620, 248, (g, w, h) => {
      wall(g, w, h); rectOf(g, '#8a9098', 20, 78, w - 40, 104); rectOf(g, '#3a3e48', 28, 86, w - 56, 88); rectOf(g, '#565c68', 28, 86, w - 56, 14); // (the kitchen behind it: hoods, shelves, pots)
      for (let i = 0; i < 9; i++) { rectOf(g, '#a8aeb8', 44 + i * 62, 132 + (i % 3) * 6, 36, 40); rectOf(g, '#6a707c', 40 + i * 62, 128 + (i % 3) * 6, 44, 6); } for (let i = 0; i < 12; i++) rectOf(g, i % 2 ? '#c8a468' : '#b0b6c0', 40 + i * 46, 108, 20, 12);
    }, (g, w) => { rectOf(g, '#2a5a48', w * 0.28, 14, w * 0.44, 48); K.say('맛있게 드세요', w / 2, 39, 32, '#dcd8c4'); });
    K.tile('menu', 734, 0, 288, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#7a5630', 22, 30, w - 44, 140); rectOf(g, '#24302c', 30, 38, w - 60, 124); }, (g, w) => { K.say('오늘의 급식', w / 2, 58, 25, '#d8c860'); ['돈가스', '카레라이스', '배추김치', '요구르트'].forEach((t, i) => K.say(t, w / 2, 86 + i * 20, 18, '#d8dcd4')); });
    K.tile('view', 0, 250, 250, 160, windowView('#86b8e0', '#cfe0dc', '#94a4b0', '#5c8a50')); K.tile('win', 252, 250, 190, 248, wall, null, ['view', 0.05, 0.13, 0.95, 0.68]);
    K.tile('back', 444, 250, 260, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#3f7a9a', 24, 36, 96, 120); rectOf(g, '#c84a3a', 140, 36, 96, 120); }, () => { K.say('남기지', 72, 72, 26, '#dce0dc'); K.say('않기', 72, 104, 26, '#dce0dc'); K.say('새치기', 188, 72, 26, '#dce0dc'); K.say('금지', 188, 104, 26, '#dce0dc'); });
    K.tile('door', 706, 250, 190, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#565c66', 22, 58, w - 44, h - 58); for (const x of [28, w / 2 + 2]) { rectOf(g, '#a8b0ba', x, 64, w / 2 - 32, h - 68); rectOf(g, '#6a8a9a', x + 10, 76, w / 2 - 52, 76); rectOf(g, '#4a505a', x + (x < 40 ? w / 2 - 46 : 6), 166, 6, 26); } rectOf(g, '#d8d8d0', 58, 30, w - 116, 22); }, (g, w) => K.say('급식실', w / 2, 42, 18, '#2a2c34'));
    K.tile('lid', 898, 250, 124, 124, lampLid('#82807a', '#d2d2cc')); K.tile('clock', 898, 376, 48, 48, clockFace); K.tile('tray', 948, 376, 74, 48, (g, w, h) => { rectOf(g, '#a4aab4', 0, 0, w, h); for (const [x, y, a, b, c] of [[4, 4, 20, 16, '#b85a34'], [27, 4, 20, 16, '#c8b04a'], [50, 4, 20, 16, '#6a9a4c'], [4, 23, 30, 21, '#dcdad0'], [37, 23, 33, 21, '#b0763a']]) { rectOf(g, '#868c98', x, y, a, b); rectOf(g, c, x + 2, y + 2, a - 4, b - 4); } });
    K.tile('return', 898, 426, 124, 48, flatPaint('#2c5a8a'), (g, w, h) => K.say('퇴식구', w / 2, h / 2 + 1, 28, '#dce0e4'));
    K.floor(X, Z); K.lid('lid', X, Z, H, 8, 7);
    K.wall('n', X, Z, H, [['plain', 3], ['menu', 6.2], ['hatch', 14], ['hatch', 14], ['plain', 3.1], ['plain', 3.1], ['plain', 3]]); K.wall('s', X, Z, H, [['door', 4], ['back', 5.6], ['back', 5.6], ['door', 4], ['back', 5.6], ['back', 5.6], ['door', 4]]);
    K.wall('w', X, Z, H, Array(8).fill(['win', 4])); K.wall('e', X, Z, H, Array(8).fill(['win', 4]));
    // the counter: a steel front, the rail the trays slide along, pans of food and a sneeze guard on posts
    K.box(0x9aa0aa, 0, 0, -16.4, 22, 0.95, 1.1, { ink: 0.03 }); K.box(0xc0c6d0, 0, 0.95, -16.4, 22.2, 0.06, 1.3); for (const y of [0.78, 0.84]) K.box(0xc8ced8, 0, y, -15.55 - (y - 0.78), 22, 0.03, 0.08);
    for (let i = 0; i < 14; i++) { K.box(0x7a808c, -9.7 + i * 1.5, 1.0, -16.5, 1.2, 0.1, 0.7); K.box([0xb85a34, 0xc8b04a, 0x7aa04c, 0xdcd8c8, 0xb8803c][i % 5], -9.7 + i * 1.5, 1.08, -16.5, 1.05, 0.05, 0.56); } for (let i = 0; i < 8; i++) K.box(0xb8bec8, -10.5 + i * 3, 1, -16, 0.05, 0.75, 0.05); K.box(0xc0c6d0, 0, 1.75, -16.05, 21.4, 0.05, 0.5);
    for (const x of [-12.6, 12.6]) K.at(x, -16.3, 0, () => { K.box(0x8a909a, 0, 0, 0, 1.4, 0.85, 0.9, { ink: 0.025 }); for (let k = 0; k < 6; k++) K.box(k % 2 ? 0xa4aab4 : 0xb8bec8, 0, 0.85 + k * 0.07, 0, 1.1, 0.06, 0.7); });
    // the tables: six along each side, stools on a bar under them
    const table = laid => { K.box(0xd4d8d8, 0, 0.74, 0, 4.4, 0.06, 0.95, { ink: 0.022 }); K.box(0x3f7ab0, 0, 0.725, 0, 4.46, 0.03, 1.01); for (const x of [-1.7, 1.7]) { K.box(STEEL, x, 0, 0, 0.08, 0.74, 0.08); K.box(STEEL, x, 0.12, 0, 0.08, 0.06, 1.7); } for (const z of [-0.85, 0.85]) for (let i = 0; i < 4; i++) { K.drum(i % 2 ? 0xd88a3a : 0x3f7ab0, -1.65 + i * 1.1, 0.44, z, 0.19, 0.05, { n: 10, ink: 0.015 }); K.box(STEEL, -1.65 + i * 1.1, 0.12, z, 0.05, 0.32, 0.05); } for (let i = 0; i < 4; i++) if (laid && Math.random() < 0.6) K.pane('tray', -1.6 + i * 1.08, 0.806, rnd(-0.22, 0.22), 0.62, 0.4, 0, { rx: -Math.PI / 2, mid: true }); };
    for (const sd of [-1, 1]) for (const x of [15.6, 18.8]) for (const z of [-11.4, -5.7, 0, 5.7, 11.4]) K.at(sd * x, z + (x > 16 ? 0.6 : 0), Math.PI / 2, () => table(x < 16 || z < 6), 0, 1.05);
    for (const x of [-19.8, 19.8]) K.at(x, -16.8, 0, () => cooler(K), 0, 1.2); K.pane('return', 16.6, 2.5, -Z + 0.06, 2.2, 0.85, 0); K.pane('clock', 0, 3.95, -Z + 0.05, 0.8, 0.8, 0);
    K.at(16.6, -16.8, 0, () => { K.box(0x8a909a, 0, 0, 0, 2, 0.9, 0.9, { ink: 0.025 }); K.box(0x2c323c, 0, 0.9, 0, 1.5, 0.02, 0.5); }); K.at(-16.6, -16.9, 0, () => bin(K, 0x4a8a5a)); K.at(-17.6, -16.9, 0, () => bin(K, 0xc8862c));
    return K.done();
  },
  // 체육관: the court itself, a stage with its red curtain, hoops at both ends
  gym: () => {
    const K = schoolSet(1024, 512, 0xb4b4b4), X = 18, Z = 18, H = 9;
    const wall = (g, w, h) => { rectOf(g, '#c8c0ac', 0, 0, w, h); for (let x = 0; x < w; x += 16) { rectOf(g, `hsl(30,42%,${rnd(42, 50)}%)`, x, h * 0.5, 15, h * 0.5); } rectOf(g, '#6a4628', 0, h * 0.49, w, 5); rectOf(g, '#3a2a1c', 0, h - 7, w, 7); };
    K.tile('wall', 0, 0, 256, 248, wall);
    K.tile('win', 258, 0, 256, 248, wall, null, ['view', 0.08, 0.08, 0.92, 0.38]);
    K.tile('banner', 516, 0, 506, 72, (g, w, h) => { rectOf(g, '#24447e', 0, 0, w, h); rectOf(g, '#d8b04a', 0, 0, w, 5); rectOf(g, '#d8b04a', 0, h - 5, w, 5); }, (g, w, h) => K.say('수성고등학교 체육관', w / 2, h / 2 + 2, 48, '#dce0e4'));
    K.tile('curtain', 516, 74, 340, 174, (g, w, h) => { for (let x = 0; x < w; x += 20) { const gr = g.createLinearGradient(x, 0, x + 20, 0); gr.addColorStop(0, '#5a1018'); gr.addColorStop(0.5, '#b02c34'); gr.addColorStop(1, '#5a1018'); g.fillStyle = gr; g.fillRect(x, 0, 20, h); } rectOf(g, '#c89a3a', 0, h - 9, w, 5); });
    K.tile('score', 858, 74, 164, 100, (g, w, h) => { rectOf(g, '#14161c', 0, 0, w, h); rectOf(g, '#3a3e48', 5, 5, w - 10, h - 10); rectOf(g, '#101216', 14, 40, 56, 44); rectOf(g, '#101216', w - 70, 40, 56, 44); }, (g, w) => { K.say('우리', 42, 24, 18, '#dcdcd4'); K.say('상대', w - 42, 24, 18, '#dcdcd4'); K.say('163', 42, 63, 32, '#d8a030'); K.say('0', w - 42, 63, 32, '#d85a3a'); });
    K.tile('hoop', 858, 176, 100, 72, (g, w, h) => { rectOf(g, '#dcdcd8', 0, 0, w, h); g.strokeStyle = '#c23a2c'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6); g.strokeRect(w * 0.33, h * 0.42, w * 0.34, h * 0.4); });
    K.tile('view', 0, 250, 250, 100, windowView('#8abce4', '#cfe0e4', '#a8b8c4', '#6a9458')); K.tile('lid', 252, 250, 160, 160, (g, w, h) => { rectOf(g, '#434a56', 0, 0, w, h); g.strokeStyle = '#6a727e'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 4; i++) { g.moveTo(i * w / 4, 0); g.lineTo((i + (i % 2 ? -1 : 1)) * w / 4, h * 0.3); } g.moveTo(0, 0); g.lineTo(w, 0); g.moveTo(0, h * 0.3); g.lineTo(w, h * 0.3); g.stroke(); g.fillStyle = '#3a404a'; g.beginPath(); g.arc(w / 2, h * 0.66, 27, 0, TAU); g.fill(); g.fillStyle = '#dedcd0'; g.beginPath(); g.arc(w / 2, h * 0.66, 21, 0, TAU); g.fill(); });
    K.tile('door', 414, 250, 180, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#3a4a5a', 20, h * 0.58, w - 40, h * 0.42); rectOf(g, '#5a7a94', 26, h * 0.6, w / 2 - 30, h * 0.4); rectOf(g, '#5a7a94', w / 2 + 4, h * 0.6, w / 2 - 30, h * 0.4); rectOf(g, '#2c6a44', w / 2 - 34, h * 0.51, 68, 15); }, (g, w, h) => K.say('비상구', w / 2, h * 0.542, 12, '#dce8dc'));
    K.floor(X, Z);
    K.wall('n', X, Z, H, [['wall', 9], ['wall', 9], ['wall', 9], ['wall', 9]]); K.wall('s', X, Z, H, [['door', 6], ['win', 8], ['win', 8], ['win', 8], ['door', 6]]); K.wall('w', X, Z, H, Array(4).fill(['win', 9])); K.wall('e', X, Z, H, Array(4).fill(['win', 9])); K.lid('lid', X, Z, H, 6, 6);
    // the stage: its floor, steps, the curtain drawn to the sides and the banner over it
    K.box(0x9a6a3c, 0, 0, -16.6, 20, 1.05, 2.8, { ink: 0.03 }); K.box(0xb88450, 0, 1.05, -16.6, 20.2, 0.06, 2.95); for (const x of [-8, 8]) for (let i = 0; i < 3; i++) K.box(0x8a5e34, x, 0, -14.95 + i * -0.28 + 0.28, 1.6, 0.34 * (i + 1), 0.3);
    K.pane('curtain', 0, 1.1, -17.9, 19, 5, 0); K.pane('curtain', -7.8, 1.1, -16.2, 4.6, 5.2, 0.18); K.pane('curtain', 7.8, 1.1, -16.2, 4.6, 5.2, -0.18); K.pane('curtain', 0, 5.7, -16.1, 20, 1.1, 0); K.pane('banner', 0, 6.95, -17.9, 14, 1.75, 0);
    K.at(0, -16.2, 0, () => { K.box(0x7a5030, 0, 1.1, 0, 0.9, 1.05, 0.5, { ink: 0.025 }); K.drum(0x22242a, 0.1, 2.15, 0.1, 0.02, 0.3, { n: 5 }); K.orb(0x3a3e48, 0.1, 2.42, 0.1, 0.06); });
    // the hoops
    for (const sd of [-1, 1]) K.at(sd * 16.1, 0, -sd * Math.PI / 2, () => { K.pane('hoop', 0, 3.1, 0.3, 2, 1.25, 0); K.box(0xb8bcc4, 0, 3.05, 0.22, 2.08, 1.35, 0.1, { ink: 0.025 }); for (const x of [-0.5, 0.5]) { K.box(0x3a5a94, x, 3.5, -0.9, 0.09, 0.09, 2.1); K.box(0x3a5a94, x, 2.9, -0.95, 0.08, 0.08, 2.1, { rx: -0.3 }); } K.box(0xd85a2a, 0, 3.32, 0.4, 0.2, 0.06, 0.2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 0.5) / 10 * TAU; K.box(0xe0662a, Math.cos(b) * 0.26, 3.33, 0.74 + Math.sin(b) * 0.26, 0.17, 0.035, 0.035, { ry: -b + Math.PI / 2 }); K.box(0xdcdcd4, Math.cos(a) * 0.21, 2.92, 0.74 + Math.sin(a) * 0.21, 0.014, 0.42, 0.014, { rz: Math.cos(a) * -0.16, rx: Math.sin(a) * 0.16 }); } });
    // round the walls: benches, a vaulting box, mats, a cart of balls, the score
    for (const sd of [-1, 1]) for (const z of [-9.4, 9.4]) K.at(sd * 16.9, z, sd * -Math.PI / 2, () => { for (let r = 0; r < 3; r++) { K.box(r % 2 ? 0x3a6aa8 : 0x2f5a94, 0, 0.36 + r * 0.38, -r * 0.42, 6.4, 0.08, 0.4, { ink: 0.02 }); K.box(0x4a5260, -2.8, 0, -r * 0.42, 0.08, 0.36 + r * 0.38, 0.34); K.box(0x4a5260, 2.8, 0, -r * 0.42, 0.08, 0.36 + r * 0.38, 0.34); } });
    K.at(-13.4, -14.6, 0.35, () => { for (let k = 0; k < 4; k++) K.box(k === 3 ? 0xd8d0c0 : k % 2 ? 0xb8803c : 0xc89048, 0, k * 0.28, 0, 1.5 - k * 0.1, 0.27, 0.8 - k * 0.09, { ink: 0.02 }); }); K.at(13.6, -14.8, -0.3, () => { for (let k = 0; k < 6; k++) K.box(k % 2 ? 0x2f6a5a : 0x3a7a94, rnd(-0.06, 0.06), k * 0.16, rnd(-0.05, 0.05), 2.4, 0.15, 1.3); K.box(0x3a7a94, 0, 0.96, 0, 2.4, 0.02, 1.3, { ink: 0.02 }); });
    K.at(12.4, 14.6, 0.4, () => { K.box(STEEL, 0, 0.2, 0, 1.3, 0.05, 0.7); K.box(STEEL, 0, 0.75, 0, 1.3, 0.05, 0.7); for (const x of [-0.62, 0.62]) for (const z of [-0.32, 0.32]) K.box(STEEL, x, 0, z, 0.05, 1.05, 0.05); for (let i = 0; i < 8; i++) K.orb(i % 3 ? 0xd8742c : 0xdcdcd8, -0.42 + (i % 4) * 0.28, i < 4 ? 0.25 : 0.8, rnd(-0.12, 0.12), 0.13); });
    K.pane('score', 0, 2.1, Z - 0.06, 3.7, 2.25, Math.PI, { own: true });
    return K.done();
  },
  // 옥상: over the town at night, the school's name on its frame, a water tank, the door that should be locked
  rooftop: () => {
    const K = schoolSet(1024, 512), X = 19, Z = 18.2;
    K.tile('wall', 0, 0, 250, 120, (g, w, h) => { rectOf(g, '#8f949e', 0, 0, w, h); rectOf(g, '#6a6e78', 0, h * 0.86, w, h * 0.14); for (let i = 0; i < 14; i++) rectOf(g, 'rgba(40,44,54,.22)', rnd(0, w), rnd(0, h * 0.4), rnd(2, 6), rnd(20, 70)); rectOf(g, '#a8adb6', 0, 0, w, 8); });
    K.tile('sign', 252, 0, 770, 120, (g, w, h) => { rectOf(g, '#141826', 0, 0, w, h); g.strokeStyle = '#3a4258'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); }, (g, w, h) => K.say('수성고등학교', w / 2, h / 2 + 3, 100, '#cfe0dc'));
    const city = (a, b, on) => (g, w, h) => { rectOf(g, a, 0, 0, w, h); for (let y = 5; y < h - 4; y += 9) for (let x = 5; x < w - 5; x += 11) rectOf(g, Math.random() < on ? pick(b) : 'rgba(10,12,26,.5)', x, y, 6, 5); };
    K.tile('apt0', 0, 122, 120, 246, city('#23283e', ['#d8b878', '#cfc8a8', '#a8c0d8'], 0.42)); K.tile('apt1', 122, 122, 120, 246, city('#1c2036', ['#d8a868', '#d8c890'], 0.3)); K.tile('apt2', 244, 122, 120, 246, city('#2c2a44', ['#c8b4d8', '#d8c088', '#8ab4d0'], 0.36)); K.tile('own', 366, 122, 250, 246, (g, w, h) => { rectOf(g, '#4a4652', 0, 0, w, h); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { rectOf(g, '#23283a', 8 + i * 61, 10 + r * 61, 50, 36); rectOf(g, (i + r) % 3 ? '#38405a' : '#d0b478', 11 + i * 61, 13 + r * 61, 21, 30); rectOf(g, (i + r) % 3 ? '#38405a' : '#c8a868', 34 + i * 61, 13 + r * 61, 21, 30); } });
    K.tile('door', 618, 122, 120, 170, (g, w, h) => { rectOf(g, '#5a7a6c', 0, 0, w, h); g.strokeStyle = '#2c3a34'; g.lineWidth = 8; g.strokeRect(0, 0, w, h); rectOf(g, '#d8d4c0', 18, 40, w - 36, 48); rectOf(g, '#c8ccd0', w - 24, 98, 9, 18); }, (g, w) => { K.say('출입 금지', w / 2, 57, 17, '#b02a24'); K.say('진짜로', w / 2, 76, 13, '#2a2c34'); });
    K.tile('tank', 740, 122, 160, 110, (g, w, h) => { rectOf(g, '#c0a040', 0, 0, w, h); for (let i = 0; i < 4; i++) { rectOf(g, '#8a7028', 0, i * h / 4, w, 4); rectOf(g, '#d8bc60', 0, i * h / 4 + 4, w, 3); } });
    K.floor(X, Z);
    // the parapet, its rail, and the storeys under it
    for (const [x, z, w, ry] of [[0, -Z, X, 0], [0, Z, X, Math.PI], [-X, 0, Z, Math.PI / 2], [X, 0, Z, -Math.PI / 2]]) K.at(x, z, ry, () => { for (let i = 0; i < 6; i++) K.pane('wall', -w + (i + 0.5) * w / 3, 0, 0, w / 3, 1.15, 0); const near = z > 0, bar = near ? (c, x, y, w2, h2) => K.pane(c, x, y, 0, w2, h2, 0) : (c, x, y, w2, h2) => K.box(c, x, y, -0.14, w2, h2, 0.05); if (near) K.pane(0xa0a6b0, 0, 1.15, 0, w * 2, 0.1, 0); else K.box(0xa0a6b0, 0, 1.15, -0.14, w * 2 + 0.5, 0.1, 0.4, { ink: 0.025 }); for (let i = 0; i <= 16; i++) bar(STEEL, -w + i * w / 8, 1.25, 0.05, 0.85); for (const y of [1.65, 2.06]) bar(0xb0b6c0, 0, y, w * 2, 0.05); }); // (the near side is there from inside only)
    for (const [x, z, w, ry] of [[0, -Z - 0.34, X, Math.PI], [0, Z + 0.34, X, 0], [-X - 0.34, 0, Z, -Math.PI / 2], [X + 0.34, 0, Z, Math.PI / 2]]) K.at(x, z, ry, () => { for (let i = 0; i < 3; i++) K.pane('own', -w + (i + 0.5) * w / 1.5, -18.1, 0, w / 1.5 + 0.2, z > 0 ? 18 : 19.25, 0, { own: true }); });
    // the name of the school on its frame
    K.at(0, -16.6, 0, () => { for (const x of [-5.4, -1.8, 1.8, 5.4]) { K.box(0x4a5060, x, 0, -0.3, 0.16, 5.4, 0.16); K.box(0x4a5060, x, 0, -1, 0.12, 4.2, 0.12, { rx: 0.18 }); } K.box(0x3a4050, 0, 2.95, -0.12, 12.6, 2.15, 0.12, { ink: 0.03 }); K.pane('sign', 0, 3.02, -0.05, 12.4, 2.01, 0, { own: true }); });
    // the stair house
    K.at(-14.6, -15, 0, () => { K.box(0x8a8f9a, 0, 0, 0, 5, 3.4, 4, { ink: 0.035 }); K.box(0x6a6f7a, 0, 3.4, 0, 5.5, 0.24, 4.5, { ink: 0.03 }); K.pane('door', 0.6, 0, 2.02, 1.5, 2.5, 0); K.box(0xd8c890, 0.6, 2.75, 2.08, 0.5, 0.16, 0.16, { own: true }); }); K.lamp(-14, 2.8, -12.7, 2.4, 0xe0b880);
    // the water tank, the outdoor units of the air conditioners, chairs somebody carried up
    K.at(15.4, -9.4, -0.5, () => { K.drum('tank', 0, 1.1, 0, 1.45, 2.3, { n: 16, ink: 0.03 }); K.drum(0xa88c34, 0, 3.4, 0, 1.5, 0.45, { n: 16, k: 0.3 }); for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) K.box(0x5a606c, x, 0, z, 0.14, 1.1, 0.14); K.box(STEEL, 1.5, 0, 0, 0.05, 3.2, 0.05); K.box(STEEL, 1.5, 0, 0.4, 0.05, 3.2, 0.05); for (let k = 0; k < 8; k++) K.box(STEEL, 1.5, 0.3 + k * 0.36, 0.2, 0.04, 0.04, 0.4); });
    for (let i = 0; i < 5; i++) K.at(-17.4, -7 + i * 2.2, Math.PI / 2, () => { K.box(0xb8bec8, 0, 0.12, 0, 1.3, 1, 0.55, { ink: 0.025 }); K.drum(0x3a404c, -0.2, 0.24, 0.285, 0.38, 0.02, { n: 12, rx: Math.PI / 2, mid: true }); K.drum(0x3a404c, -0.2, 0.62, 0.28, 0.38, 0.02, { n: 12, rx: Math.PI / 2, mid: true }); K.drum(0x6a7280, -0.2, 0.62, 0.3, 0.1, 0.02, { n: 8, rx: Math.PI / 2, mid: true }); });
    K.at(16.6, 6.4, -1.3, () => deskSet(K, 0x24242c), 0, 1.15); K.at(16.2, 8.6, -2, () => deskSet(K), 0, 1.15); K.at(-16.4, 9.8, 1.2, () => { K.box(0x9a6a3c, 0, 0.42, 0, 2.2, 0.08, 0.5, { ink: 0.02 }); K.box(0x4a5060, -0.9, 0, 0, 0.08, 0.42, 0.44); K.box(0x4a5060, 0.9, 0, 0, 0.08, 0.42, 0.44); });
    // the town: flats all round, their tops above and below the roof
    for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + rnd(-0.05, 0.05), r = i % 2 ? rnd(46, 70) : rnd(80, 125), top = i % 2 ? rnd(-14, 1) : rnd(-4, 16), w = rnd(9, 16); K.at(Math.cos(a) * r, Math.sin(a) * r, -a - Math.PI / 2, () => { K.pane('apt' + i % 3, 0, top - 32, 0, w, 32, 0, { own: true }); }); }
    return K.done();
  },
  // 뒷마당: behind the building after dark, the recycling, the bicycles, one street lamp
  yard: () => {
    const K = schoolSet(1024, 512), X = 26, Z = 17.4, leaf = [0x4c6a34, 0x6a7a38, 0x8a7a34];
    const brick = (g, w, h) => { rectOf(g, '#6a4038', 0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = -(y / 8 % 2) * 10; x < w; x += 20) rectOf(g, `hsl(${rnd(8, 16)},30%,${rnd(36, 45)}%)`, x + 1, y + 1, 18, 6); rectOf(g, '#8a8680', 0, h - 16, w, 16); };
    K.tile('brick', 0, 0, 256, 248, brick);
    K.tile('win', 258, 0, 256, 248, (g, w, h) => { brick(g, w, h); for (const y of [22, 128]) { rectOf(g, '#a8a49c', 42, y - 6, w - 84, 90); rectOf(g, '#aeb3bb', 48, y, w - 96, 78); const on = y < 50; for (const x of [54, w / 2 + 3]) rectOf(g, on ? '#d8bc7c' : '#2c3854', x, y + 6, w / 2 - 57, 66); } });
    K.tile('back', 516, 0, 256, 248, (g, w, h) => { brick(g, w, h); rectOf(g, '#4a5a54', w / 2 - 46, h * 0.42, 92, h * 0.58); rectOf(g, '#6a8478', w / 2 - 40, h * 0.45, 80, h * 0.55); rectOf(g, '#c8ccd0', w / 2 + 24, h * 0.72, 6, 16); rectOf(g, '#d8d4c0', w / 2 - 30, h * 0.5, 60, 26); }, (g, w, h) => K.say('창고', w / 2, h * 0.553, 18, '#2a2c34'));
    K.tile('mural', 774, 0, 248, 124, (g, w, h) => { rectOf(g, '#7a7e88', 0, 0, w, h); for (let y = 0; y < h; y += 20) for (let x = -(y / 20 % 2) * 20; x < w; x += 40) { g.strokeStyle = 'rgba(40,44,52,.4)'; g.lineWidth = 2; g.strokeRect(x, y, 40, 20); } }, (g, w, h) => { K.say('수성고 짱', w * 0.48, h * 0.4, 48, '#f0b8a8', { rot: -0.06 }); K.say('여기서 싸우지 마세요', w / 2, h * 0.82, 20, '#dfe3ea'); });
    K.tile('block', 774, 126, 248, 122, (g, w, h) => { rectOf(g, '#7a7e88', 0, 0, w, h); for (let y = 0; y < h; y += 20) for (let x = -(y / 20 % 2) * 20; x < w; x += 40) { g.strokeStyle = 'rgba(40,44,52,.4)'; g.lineWidth = 2; g.strokeRect(x, y, 40, 20); } for (let i = 0; i < 26; i++) { g.fillStyle = pick(['#4a6a38', '#5a7a40', '#3f5a30']); g.beginPath(); g.arc(rnd(0, w), rnd(0, h * 0.5), rnd(6, 16), 0, TAU); g.fill(); } });
    const tag = (n, x, t, c) => K.tile(n, x, 250, 100, 60, flatPaint('#d8d8d0'), (g, w, h) => K.say(t, w / 2, h / 2 + 1, 30, c)); tag('paper', 0, '종이', '#2c5a94'); tag('can', 102, '캔', '#a8622a'); tag('plas', 204, '페트', '#2c7a4c'); tag('trash', 306, '일반', '#3a3c46');
    K.tile('vend', 408, 250, 130, 220, (g, w, h) => { rectOf(g, '#8a2430', 0, 0, w, h); rectOf(g, '#8fa2ac', 12, 34, w - 24, 104); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) rectOf(g, pick(['#c23a3a', '#3a6ab0', '#4a9a5a', '#d8a83a', '#7a4a94']), 18 + i * 16, 42 + r * 33, 11, 22); rectOf(g, '#22242a', 20, 176, w - 40, 26); rectOf(g, '#d8d8d0', w - 34, 146, 18, 20); }, (g, w) => K.say('음료수', w / 2, 18, 20, '#dcdcd4'));
    K.tile('apt', 540, 250, 120, 246, (g, w, h) => { rectOf(g, '#262c48', 0, 0, w, h); for (let y = 5; y < h - 4; y += 9) for (let x = 5; x < w - 5; x += 11) rectOf(g, Math.random() < 0.34 ? pick(['#d0b078', '#c8c0a0']) : 'rgba(12,14,30,.5)', x, y, 6, 5); });
    K.floor(40, 40);
    // the school's back wall, two storeys, with its pipes and gutter
    K.at(0, 0, 0, () => { const L = ['brick', 'win', 'win', 'back', 'win', 'win', 'brick']; L.forEach((t, i) => K.pane(t, (i - 3) * 8, 0, -Z, 8, 7.8, 0)); K.box(0x8a8680, 0, 7.8, -Z - 0.5, 57, 0.4, 1.4, { ink: 0.03 }); for (const x of [-20, -4.4, 12, 20]) K.drum(0x9aa0a8, x, 0, -Z + 0.16, 0.1, 7.8, { n: 6 }); for (const x of [-12, 9.6]) { K.box(0xb8bec8, x, 3.4, -Z + 0.35, 1.2, 0.9, 0.5, { ink: 0.022 }); K.drum(0x3a404c, x - 0.15, 3.85, -Z + 0.61, 0.32, 0.02, { n: 12, rx: Math.PI / 2, mid: true }); } });
    // the block wall round the other sides
    const side = (x, z, ry, n, w) => K.at(x, z, ry, () => { for (let i = 0; i < n; i++) { K.pane(i === (n >> 1) ? 'mural' : 'block', (i - (n - 1) / 2) * w, 0, 0, w, 2.6, 0); } if (z > 9) K.pane(0x8a8e98, 0, 2.6, 0, n * w, 0.14, 0); else K.box(0x8a8e98, 0, 2.6, -0.1, n * w, 0.14, 0.4, { ink: 0.025 }); }); side(-X, 2, Math.PI / 2, 5, 7.6); side(X, 2, -Math.PI / 2, 5, 7.6); side(0, 21, Math.PI, 7, 7.6);
    // the recycling under its roof
    K.at(-10.4, -15.9, 0, () => { ['paper', 'can', 'plas', 'trash'].forEach((t, i) => K.at((i - 1.5) * 1.35, 0, 0, () => bin(K, [0x3a6aa8, 0xb8743a, 0x3f8a5a, 0x5a5e6a][i], t), 0, 1.15)); for (const x of [-3, 3]) for (const z of [-0.7, 1]) K.box(0x5a606c, x, 0, z, 0.1, 2.7, 0.1); K.box(0x4a7a8a, 0, 2.7, 0.15, 6.8, 0.1, 2.5, { rx: 0.1, ink: 0.025 }); }); K.at(-5.6, -16.2, 0.2, () => { K.box(0xb08a58, 0, 0, 0, 0.9, 0.5, 0.7, { ink: 0.02 }); K.box(0xa07a48, 0.1, 0.5, 0, 0.7, 0.36, 0.55, { ry: 0.3, ink: 0.02 }); });
    K.at(5.6, -16.5, 0, () => { K.box(0xa82c34, 0, 0, 0, 1.4, 2.4, 0.9, { ink: 0.03 }); K.pane('vend', 0, 0.02, 0.46, 1.34, 2.3, 0, { own: true }); }); K.lamp(5.6, 1.6, -15.5, 2, 0x54688a);
    // the bicycles
    const bike = c => { for (const x of [-0.52, 0.52]) for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; K.box(0x22242a, x + Math.cos(a) * 0.32, 0.34 + Math.sin(a) * 0.32, 0, 0.27, 0.045, 0.045, { rz: a + Math.PI / 2, mid: true }); } for (const [x, y, l, r] of [[-0.26, 0.5, 0.6, 0.6], [0.1, 0.52, 0.62, 1.15], [0, 0.76, 0.62, 0.06], [0.42, 0.6, 0.58, 1.85], [-0.28, 0.35, 0.5, 0]]) K.box(c, x, y, 0, l, 0.05, 0.05, { rz: r, mid: true }); K.box(0x22242a, -0.2, 0.86, 0, 0.26, 0.06, 0.14); K.box(0x3a3e48, 0.36, 0.95, 0, 0.05, 0.05, 0.5); };
    K.at(15, -15.6, 0, () => { K.box(STEEL, 0, 0.5, -0.4, 7, 0.06, 0.06); for (let i = 0; i < 6; i++) { K.box(STEEL, -3 + i * 1.2, 0, -0.4, 0.05, 0.5, 0.05); if (i !== 4) K.at(-3 + i * 1.2, 0.2, Math.PI / 2 + rnd(-0.1, 0.1), () => bike(pick([0x3a6ab0, 0xc23a3a, 0x2c7a5a, 0xc8ccd4, 0xd8a83a])), 0, 1.15); } });
    // the lamp, a bench under it, trees over the wall, flats beyond
    K.at(-16.4, 3.4, 0, () => { K.drum(0x3a404c, 0, 0, 0, 0.09, 5, { n: 6, ink: 0.02 }); K.box(0x3a404c, 0.45, 4.9, 0, 1, 0.09, 0.09); K.box(0xe0d0a0, 0.9, 4.78, 0, 0.5, 0.12, 0.3, { own: true }); }); K.lamp(-15.5, 4.75, 3.4, 4.2, 0xffd9a0);
    for (const [x, z, ry] of [[-16.6, 6.6, Math.PI / 2], [16.8, 1.6, -Math.PI / 2]]) K.at(x, z, ry, () => { for (let k = 0; k < 3; k++) { K.box(0x9a6a3c, 0, 0.44, -0.16 + k * 0.17, 2.2, 0.05, 0.13, { ink: 0.014 }); if (k < 2) K.box(0x9a6a3c, 0, 0.68 + k * 0.2, -0.3, 2.2, 0.13, 0.05, { ink: 0.014 }); } for (const u of [-0.9, 0.9]) { K.box(0x3a404c, u, 0, 0, 0.07, 0.44, 0.46); K.box(0x3a404c, u, 0.44, -0.27, 0.07, 0.5, 0.05); } });
    for (const [x, z, h] of [[-21, -8, 7.5], [-22.5, 1, 8.5], [-20.5, 10.5, 7], [21, -7, 8], [22.5, 3, 7.4], [20.5, 11.5, 8.6], [-29, -3, 10], [-30, 9, 9], [29.5, -1, 10], [30, 9, 9.4], [-19, 26, 9], [19, 26, 9.6], [-28, 24, 10], [28, 24, 9]]) tree(K, x, z, h, leaf);
    for (let i = 0; i < 26; i++) { const a = (i + 0.5) / 26 * TAU, r = rnd(62, 88); if (Math.sin(a) < -0.5) continue; K.at(Math.cos(a) * r, Math.sin(a) * r, -a - Math.PI / 2, () => K.pane('apt', 0, -1, 0, rnd(11, 17), rnd(20, 38), 0, { own: true })); }
    return K.done();
  },
  // 복도: long, polished, classrooms down one side and windows down the other
  hall: () => {
    const K = schoolSet(1024, 512, 0xb4b4b4), X = 36, Z = 15.8, H = 4.8, wall = plaster('#d2d6d8', '#6f93a8', 0.36);
    K.tile('plain', 0, 0, 110, 248, wall);
    const room = (n, x) => K.tile('room' + n, x, 0, 400, 248, (g, w, h) => { wall(g, w, h); for (const dx of [18, w - 108]) { rectOf(g, '#5c4028', dx, 60, 90, h - 60); rectOf(g, '#b0845a', dx + 6, 66, 78, h - 70); rectOf(g, '#8aa4ac', dx + 18, 80, 54, 60); } rectOf(g, '#7a5a3a', 126, 62, w - 252, 84); for (let i = 0; i < 2; i++) { rectOf(g, '#93aab0', 132 + i * 70, 68, 66, 72); rectOf(g, 'rgba(230,226,200,.35)', 137 + i * 70, 72, 22, 64); } }); room(1, 112); // (every room the same door; the plates over them are pieces of their own)
    [1, 2, 3, 4, 5, 6].forEach((n, i) => K.tile('n' + n, 514 + (i % 3) * 102, (i > 2 ? 44 : 0), 100, 42, (g, w, h) => { rectOf(g, '#d4d6d0', 0, 0, w, h); rectOf(g, '#2c5a8a', 0, 0, w, 7); }, (g, w, h) => K.say('3-' + n, w / 2, h / 2 + 5, 32, '#22242c')));
    K.tile('view', 0, 250, 250, 160, windowView('#8cb4dc', '#d4dcd4', '#98a6b0', '#5f8a52')); K.tile('win', 252, 250, 190, 248, wall, null, ['view', 0.04, 0.12, 0.96, 0.62]);
    K.tile('end', 444, 250, 340, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#565c66', w / 2 - 66, 56, 132, h - 56); for (const x of [w / 2 - 60, w / 2 + 3]) { rectOf(g, '#7a94a0', x, 62, 57, h - 64); rectOf(g, '#4a5a64', x + (x < w / 2 ? 47 : 4), 140, 6, 30); } rectOf(g, '#2c7a4c', w / 2 - 38, 28, 76, 22); rectOf(g, '#c84a3a', 16, 60, 72, 92); }, (g, w) => { K.say('비상구', w / 2, 40, 17, '#dce8dc'); K.say('뛰지', 52, 88, 24, '#dce0dc'); K.say('마세요', 52, 118, 22, '#dce0dc'); });
    K.tile('lid', 786, 250, 124, 124, lampLid('#7a7e84', '#cfd3d6')); K.tile('news', 786, 376, 236, 110, (g, w, h) => { rectOf(g, '#a87a4c', 0, 0, w, h); rectOf(g, '#3f6a5a', 6, 6, w - 12, h - 12); sheets(g, 8, 28, w - 16, h - 34, 13); }, (g, w) => K.say('수성고 소식', w / 2, 19, 18, '#d8d4c4')); K.tile('clock', 912, 250, 60, 60, clockFace);
    K.floor(X, Z); K.lid('lid', X, Z, H, 14, 6);
    K.wall('n', X, Z, H, [['plain', 4], ['room1', 7.6], ['plain', 4], ['room1', 7.6], ['plain', 4], ['room1', 7.6], ['plain', 4], ['room1', 7.6], ['plain', 4], ['room1', 7.6], ['plain', 4], ['room1', 7.6], ['plain', 4]]);
    K.wall('s', X, Z, H, Array(18).fill(['win', 4])); K.wall('w', X, Z, H, [['plain', 4], ['win', 4], ['end', 7], ['win', 4], ['plain', 4]]); K.wall('e', X, Z, H, [['plain', 4], ['win', 4], ['end', 7], ['win', 4], ['plain', 4]]);
    // beams across the ceiling, posts between the windows: the length of it shows (flat, and there from inside only)
    for (let i = -3; i <= 3; i++) { const x = i * 11.35; K.pane(0x8a8e94, x, H - 0.4, 0, 0.7, Z * 2, 0, { rx: Math.PI / 2, mid: true, own: true }); for (const u of [-1, 1]) K.pane(0x6e7278, x + u * 0.35, H - 0.4, 0, Z * 2, 0.4, u * Math.PI / 2, { own: true }); K.pane(0xb4b8bc, x, 0, Z - 0.1, 0.8, H, Math.PI); }
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 11.35; K.box(0x2c323c, x - 2.7, 3.86, -Z + 0.14, 1.1, 0.5, 0.2); K.pane('n' + (i + 1), x - 2.7, 3.88, -Z + 0.25, 1.06, 0.45, 0, { own: true }); }
    for (let i = 0; i < 6; i++) K.at((i - 2.5) * 11.35, -Z + 0.28, 0, () => locker(K, 6, 0x7a9ab0)); for (const x of [-22.7, 0, 22.7]) K.pane('news', x, 1.75, -Z + 0.05, 3.5, 1.65, 0);
    for (const x of [-11.35, 11.35, 34]) { K.at(x + 0.9, -Z + 0.3, 0, () => extinguisher(K)); K.at(x - 0.8, -Z + 0.35, 0, () => cooler(K), 0, 1.1); }
    for (const x of [-32, -25, -18.2, 18.2, 25, 32]) K.at(x, Z - 0.5, Math.PI, () => { K.box(0xd8dce0, 0, 0.12, 0, 3.2, 0.62, 0.22, { ink: 0.02 }); for (let k = 0; k < 14; k++) K.box(0xa8aeb8, -1.45 + k * 0.223, 0.16, 0.115, 0.05, 0.54, 0.01); });
    for (const sd of [-1, 1]) { for (const z of [-14.6, 14.6]) K.at(sd * 34.6, z, 0, () => plant(K, 1.5), 0, 1.2); K.at(sd * 22.7, -15.3, 0, () => { K.box(0x9a6a3c, 0, 0.42, 0, 2.6, 0.08, 0.5, { ink: 0.02 }); for (const u of [-1.1, 1.1]) K.box(0x4a5060, u, 0, 0, 0.08, 0.42, 0.44); }); }
    for (const x of [-11.35, 11.35]) K.pane('clock', x, 2.9, -Z + 0.05, 0.85, 0.85, 0);
    return K.done();
  },
  // 교무실: desks back to back under paper, the month's plan on the wall, a sofa nobody wants to be called to
  office: () => {
    const K = schoolSet(1024, 512, 0xb4b4b4), X = 19, Z = 17, H = 4.8, wall = plaster('#d8d2c4', '#a88a64', 0.3);
    K.tile('plain', 0, 0, 110, 248, wall);
    K.tile('plan', 112, 0, 560, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#8a9098', 22, 34, w - 44, 138); rectOf(g, '#d8dcd8', 28, 40, w - 56, 126); g.strokeStyle = '#7a8898'; g.lineWidth = 1.5; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(40 + i * (w - 80) / 7, 74); g.lineTo(40 + i * (w - 80) / 7, 160); g.stroke(); } for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(40, 74 + i * 21.5); g.lineTo(w - 40, 74 + i * 21.5); g.stroke(); } for (let i = 0; i < 13; i++) rectOf(g, pick(['#2c4a8a', '#8a5a34', '#2c6a44']), 48 + [0, 1, 3, 4, 5, 0, 2, 4, 6, 1, 3, 5, 2][i] * (w - 80) / 7, 84 + (i % 3) * 21.5 * (i % 3 === 1 ? 0 : 1), rnd(26, 50), 4); }, (g, w) => { K.say('12월 행사 계획', w / 2, 57, 24, '#22242c'); K.say('기말고사', w * 0.33, 107, 19, '#b03a34'); K.say('방학식', w * 0.8, 150, 19, '#2c4a8a'); });
    K.tile('case', 674, 0, 348, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#5c4630', 14, 40, w - 28, h - 44); for (let r = 0; r < 4; r++) { rectOf(g, '#33271c', 20, 46 + r * 48, w - 40, 42); let x = 22; while (x < w - 32) { const a = rnd(5, 12); rectOf(g, pick(['#8a3a34', '#2c4a7a', '#c8b890', '#3f6a4c', '#6a5a7a', '#b0803c', '#c8ccd0']), x, 50 + r * 48 + rnd(0, 8), a, 40); x += a + 1; } rectOf(g, '#5c4630', 14, 86 + r * 48, w - 28, 6); } });
    K.tile('view', 0, 250, 250, 160, (g, w, h) => { windowView('#141a38', '#3a3258', '#1c2140', '#141c22', { lit: '#c8a868' })(g, w, h); for (let y = 8; y < h * 0.4; y += 7) rectOf(g, '#c8c4b4', 6, y, w - 12, 4); }); K.tile('win', 252, 250, 190, 248, wall, null, ['view', 0.05, 0.13, 0.95, 0.62]);
    K.tile('door', 444, 250, 190, 248, (g, w, h) => { wall(g, w, h); rectOf(g, '#4a3626', 28, 56, w - 56, h - 56); rectOf(g, '#8a6240', 34, 62, w - 68, h - 66); rectOf(g, '#7a949c', 52, 78, w - 104, 60); rectOf(g, '#d8d4c4', 42, 146, w - 84, 46); rectOf(g, '#d8d8d0', 60, 28, w - 120, 22); }, (g, w) => { K.say('교무실', w / 2, 40, 18, '#22242c'); K.say('시험 기간', w / 2, 160, 16, '#b03a34'); K.say('학생 출입 금지', w / 2, 180, 14, '#22242c', { max: 96 }); });
    K.tile('lid', 636, 250, 124, 124, lampLid('#7a7974', '#d2d2ce')); K.tile('clock', 636, 376, 60, 60, clockFace); K.tile('screen', 698, 376, 90, 60, (g, w, h) => { rectOf(g, '#b8c4d0', 0, 0, w, h); rectOf(g, '#2c4a7a', 0, 0, w, 8); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) rectOf(g, k === 0 ? '#7a94b4' : '#d4dce2', 4 + k * 21, 13 + i * 7.5, 19, 5.5); }); K.tile('paper', 790, 376, 60, 80, (g, w, h) => { rectOf(g, '#d8d6cc', 0, 0, w, h); for (let i = 0; i < 9; i++) rectOf(g, 'rgba(50,54,70,.6)', 7, 10 + i * 7, rnd(26, 46), 2); rectOf(g, '#b8342c', 36, 58, 16, 14); }); K.tile('flag', 762, 250, 90, 60, taegeuk);
    K.floor(X, Z); K.lid('lid', X, Z, H, 7, 6);
    K.wall('n', X, Z, H, [['case', 6.8], ['plain', 2], ['plan', 11], ['plain', 2], ['case', 6.8], ['door', 4.4]]); K.wall('s', X, Z, H, [['plain', 2.4], ['case', 6.8], ['door', 4.2], ['case', 6.8], ['case', 6.8], ['plain', 2.4]]); K.wall('w', X, Z, H, Array(8).fill(['win', 4])); K.wall('e', X, Z, H, [['plain', 2.4], ['win', 4], ['win', 4], ['case', 6.8], ['win', 4], ['win', 4], ['plain', 2.4]]);
    // a teacher's desk: drawers, a screen, papers in heaps, a chair on its star
    const post = () => { K.box(0xb8946a, 0, 0.72, 0, 1.6, 0.05, 0.8, { ink: 0.022 }); K.box(0x8a909a, -0.56, 0, 0, 0.42, 0.72, 0.7); for (let k = 0; k < 3; k++) K.box(0x4a505a, -0.56, 0.16 + k * 0.22, 0.355, 0.14, 0.03, 0.01); K.box(0x8a909a, 0.75, 0, 0, 0.05, 0.72, 0.7); K.box(0x7a94a4, 0, 0.77, -0.4, 1.6, 0.42, 0.04, { ink: 0.016 }); K.box(0x22242a, 0.12, 0.9, -0.2, 0.62, 0.4, 0.05, { ink: 0.016 }); K.pane('screen', 0.12, 0.92, -0.172, 0.56, 0.35, 0, { own: true }); K.box(0x22242a, 0.12, 0.77, -0.2, 0.08, 0.14, 0.06); K.box(0x2c303a, 0.12, 0.77, 0.12, 0.46, 0.02, 0.15); for (let k = 0, n = 2 + Math.floor(Math.random() * 5); k < n; k++) K.box(k % 3 ? 0xd8d6cc : pick([0x3a6ab0, 0xb8443c, 0x3f8a5a]), -0.56 + rnd(-0.03, 0.03), 0.77 + k * 0.06, 0.05, 0.3, 0.055, 0.4, { ry: rnd(-0.15, 0.15) }); K.pane('paper', 0.56, 0.776, 0.12, 0.22, 0.3, rnd(-0.3, 0.3), { rx: -Math.PI / 2, ry: 0, mid: true });
      K.at(rnd(-0.1, 0.2), 0.75, rnd(-0.5, 0.5), () => { K.box(0x2c3a54, 0, 0.46, 0, 0.5, 0.1, 0.48, { ink: 0.018 }); K.box(0x2c3a54, 0, 0.62, 0.26, 0.48, 0.6, 0.08, { ink: 0.018 }); K.drum(0x3a3e48, 0, 0.08, 0, 0.04, 0.4, { n: 6 }); K.box(0x3a3e48, 0, 0.04, 0, 0.5, 0.05, 0.07); K.box(0x3a3e48, 0, 0.04, 0, 0.07, 0.05, 0.5); }); };
    for (const sd of [-1, 1]) for (let z = -11.4; z <= 11.6; z += 2.1) { K.at(sd * 15.5, z, sd * Math.PI / 2, () => post(), 0, 1.1); if (Math.abs(z) < 9 || z < 0) K.at(sd * 17.2, z, sd * -Math.PI / 2, () => post(), 0, 1.1); }
    K.at(-2.5, -15.7, 0, () => { K.box(0x5a3a28, 0, 0.12, 0, 3.4, 0.36, 1, { ink: 0.03 }); K.box(0x6a4430, 0, 0.48, -0.42, 3.4, 0.6, 0.28, { ink: 0.03 }); for (const x of [-1.6, 1.6]) K.box(0x6a4430, x, 0.12, 0, 0.3, 0.66, 1, { ink: 0.025 }); for (const x of [-0.72, 0.72]) K.box(0x7a5038, x, 0.48, 0.06, 1.36, 0.12, 0.8); });
    K.at(-10, -16.2, 0, () => { K.box(0xc8ccd2, 0, 0, 0, 1.1, 1.05, 0.8, { ink: 0.025 }); K.box(0x3a404c, 0, 1.05, -0.05, 1.1, 0.22, 0.7, { ink: 0.02 }); K.box(0x4a9a6a, 0.36, 1.27, 0.2, 0.14, 0.01, 0.08); K.box(0xd8d6cc, 0, 0.62, 0.46, 0.5, 0.03, 0.2); }); K.at(4.95, -16.4, 0, () => cooler(K), 0, 1.15);
    for (const [x, z] of [[-7.2, -16.1], [1.9, -16.1], [-13.6, 15.9], [13.6, 15.9]]) K.at(x, z, 0, () => plant(K, 1.5), 0, 1.15); K.pane('flag', -10, 3.3, -Z + 0.05, 1.3, 0.87, 0); K.pane('clock', 4.95, 3.3, -Z + 0.05, 0.9, 0.9, 0);
    return K.done();
  },
  // 운동장: the school across its field at sunset
  school: () => {
    const K = schoolSet(1024, 512), leaf = [0x5a6a34, 0x74743a, 0x96743c];
    K.tile('bay', 0, 0, 200, 124, (g, w, h) => { rectOf(g, '#b8a08c', 0, 0, w, h); rectOf(g, '#8a7468', 0, h - 12, w, 12); rectOf(g, '#d0bca4', 0, 0, w, 4); for (const x of [10, 106]) { rectOf(g, '#4a4654', x, 18, 84, 78); for (let k = 0; k < 2; k++) { const gr = g.createLinearGradient(0, 18, 0, 96); gr.addColorStop(0, '#5a5a86'); gr.addColorStop(1, '#d08a68'); g.fillStyle = gr; g.fillRect(x + 4 + k * 40, 22, 36, 70); } } });
    K.tile('lit', 202, 0, 200, 124, (g, w, h) => { rectOf(g, '#b8a08c', 0, 0, w, h); rectOf(g, '#8a7468', 0, h - 12, w, 12); rectOf(g, '#d0bca4', 0, 0, w, 4); for (const x of [10, 106]) { rectOf(g, '#4a4654', x, 18, 84, 78); for (let k = 0; k < 2; k++) { rectOf(g, '#dcc07c', x + 4 + k * 40, 22, 36, 70); rectOf(g, 'rgba(90,60,40,.35)', x + 8 + k * 40, 62 + rnd(-6, 6), 12, 30); } } });
    K.tile('hall', 404, 0, 200, 124, (g, w, h) => { rectOf(g, '#a08a7a', 0, 0, w, h); rectOf(g, '#3c3a4a', 14, 14, w - 28, h - 14); for (let i = 0; i < 4; i++) rectOf(g, '#d8b878', 20 + i * 41, 20, 36, h - 22); rectOf(g, 'rgba(60,40,40,.5)', 20, 60, w - 40, 4); });
    K.tile('name', 606, 0, 416, 84, (g, w, h) => { rectOf(g, '#24447e', 0, 0, w, h); rectOf(g, '#d8b04a', 0, h - 6, w, 6); }, (g, w, h) => K.say('수성고등학교', w / 2, h / 2, 62, '#dce0e4')); K.tile('clock', 606, 86, 60, 60, clockFace); K.tile('flag', 668, 86, 90, 60, taegeuk);
    K.tile('crest', 760, 86, 90, 60, flatPaint('#2c5a9a'), (g, w, h) => K.say('수성', w / 2, h / 2 + 1, 32, '#dcd8b0')); K.tile('net', 852, 86, 170, 60, (g, w, h) => { rectOf(g, '#8a7a68', 0, 0, w, h); g.strokeStyle = '#d0ccc0'; g.lineWidth = 1.5; for (let x = 0; x <= w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const flats = (a, b) => (g, w, h) => { rectOf(g, a, 0, 0, w, h); for (let y = 6; y < h - 4; y += 10) for (let x = 6; x < w - 6; x += 13) rectOf(g, Math.random() < 0.22 ? '#dcb878' : b, x, y, 8, 6); }; K.tile('apt0', 0, 148, 120, 246, flats('#8a6474', '#6a4c66')); K.tile('apt1', 122, 148, 120, 246, flats('#7a5a72', '#5c4664')); K.tile('gate', 244, 148, 300, 90, (g, w, h) => { rectOf(g, '#8a7668', 0, 0, w, h); for (let x = 0; x < w; x += 50) { g.strokeStyle = 'rgba(60,44,40,.35)'; g.lineWidth = 2; g.strokeRect(x, 0, 50, h / 2); g.strokeRect(x - 25, h / 2, 50, h / 2); } });
    K.floor(18.8, 18.8);
    // the building: four storeys, a taller middle with the name, the clock and the way in
    const bays = (x, z, n, st, ry) => K.at(x, z, ry || 0, () => { for (let f = 0; f < st; f++) for (let i = 0; i < n; i++) K.pane((i * 7 + f * 3) % 5 === 0 ? 'lit' : 'bay', (i - (n - 1) / 2) * 6.4, f * 3.9, 0, 6.4, 3.9, 0, { own: true }); K.box(0xa08c7c, 0, st * 3.9, -5, n * 6.4 + 0.6, 0.6, 10.6, { ink: 0.06 }); });
    bays(-26.4, -46, 6, 4); bays(26.4, -46, 6, 4); K.box(0xb89c86, 0, 0, -47, 14.6, 19, 6, { ink: 0.06 }); for (let f = 1; f < 4; f++) for (const x of [-3.4, 3.4]) K.pane(f === 2 ? 'lit' : 'bay', x, f * 3.9, -43.96, 6.4, 3.9, 0, { own: true }); K.pane('hall', 0, 0, -43.94, 11, 3.9, 0, { own: true }); K.box(0x9a8474, 0, 3.8, -42.6, 13, 0.5, 3.4, { ink: 0.05 }); for (const x of [-5.6, 5.6]) K.drum(0xb8a490, x, 0, -41.4, 0.35, 3.8, { n: 8 });
    K.pane('name', 0, 16.1, -43.9, 13.4, 2.6, 0, { own: true }); K.pane('clock', 0, 19.4, -43.9, 2.2, 2.2, 0, { own: true }); K.box(0xa88e7a, 0, 19, -46, 5, 3, 4, { ink: 0.05 });
    // the platform where the head teacher never stops talking, and the flags beside it
    K.at(0, -18.2, 0, () => { K.box(0xa8a098, 0, 0, 0, 7, 0.95, 2.6, { ink: 0.035 }); K.box(0xc0b8ac, 0, 0.95, 0, 7.2, 0.08, 2.8); for (const x of [-3.2, 3.2]) for (const z of [-1.1, 1.1]) K.drum(0xc8ccd0, x, 1, z, 0.07, 2.6, { n: 6 }); K.box(0x3a6a94, 0, 3.6, 0, 7.8, 0.16, 3.2, { ink: 0.03 }); K.box(0x24447e, 0, 3.5, 1.62, 6, 1.12, 0.08, { ink: 0.03 }); K.pane('name', 0, 3.52, 1.67, 5.9, 1.1, 0, { own: true }); for (let i = 0; i < 3; i++) K.box(0x9a9288, 0, 0, 1.55 + i * 0.3, 2.2, 0.72 - i * 0.24, 0.32); K.box(0x7a5030, 0, 1.03, 0.4, 0.8, 1, 0.45, { ink: 0.022 }); });
    ['flag', 'crest'].forEach((t, i) => K.at(6.2 + i * 1.9, -18.6, 0, () => { K.drum(0xd0d4d8, 0, 0, 0, 0.06, 8, { n: 6 }); K.box(t === 'flag' ? 0xd8d8d4 : 0x2c5a9a, 0.86, 6.7, -0.03, 1.6, 1.06, 0.02); K.pane(t, 0.86, 6.7, 0, 1.6, 1.06, 0); }));
    // goals, the bars, the stand of steps, the wall with its gate behind the camera
    for (const sd of [-1, 1]) K.at(sd * 20.5, 0, -sd * Math.PI / 2, () => { K.pane('net', 0, 0, -1.4, 6.4, 2.3, 0); for (const x of [-3.2, 3.2]) { K.drum(0xdcdcd8, x, 0, 0, 0.07, 2.4, { n: 6, ink: 0.02 }); K.box(0xb8b8b4, x, 1.1, -0.7, 0.05, 0.05, 2.8, { rx: 1, mid: true }); } K.box(0xdcdcd8, 0, 2.36, 0, 6.5, 0.12, 0.12, { ink: 0.02 }); });
    K.at(-15.4, -12.6, 0.5, () => { for (let i = 0; i < 4; i++) { K.drum(0x3a6a94, -2.7 + i * 1.8, 0, 0, 0.06, 1.7 + i * 0.25, { n: 6 }); if (i < 3) K.box(0xc8ccd0, -1.8 + i * 1.8, 1.66 + i * 0.25, 0, 1.8, 0.05, 0.05); } });
    for (const sd of [-1, 1]) K.at(sd * 19, -25.4, 0, () => { for (let r = 0; r < 4; r++) K.box(r % 2 ? 0xb0a498 : 0xa0958a, 0, 0, -r * 0.9, 17, 0.45 * (r + 1), 0.9, { ink: 0.025 }); });
    for (const sd of [-1, 1]) K.at(sd * 33, 34, Math.PI, () => { for (let i = 0; i < 4; i++) K.pane('gate', (i - 1.5) * 12, 0, 0, 12, 2.6, 0); }); for (const x of [-7.4, 7.4]) K.box(0x9a8272, x, 0, 34, 1.5, 3.6, 1.5, { ink: 0.035 });
    // trees along the building and the walls (none straight in front: the home screen's camera stands out there), flats and hills behind it all
    for (const x of [-38, -31, -24, -17, -11, 11, 17, 24, 31, 38]) tree(K, x + rnd(-1, 1), -36 + rnd(-1.5, 1.5), rnd(6, 8.5), leaf); for (const sd of [-1, 1]) for (const z of [-22, -13, -4, 5, 14, 23]) tree(K, sd * (33 + rnd(-1, 2)), z, rnd(7, 10), leaf);
    for (let i = 0; i < 34; i++) { const a = (i + 0.5) / 34 * TAU, r = rnd(100, 125), x = Math.cos(a) * r, z = Math.sin(a) * r; K.at(x, z, -a - Math.PI / 2, () => K.pane('apt' + i % 2, 0, -1, 0, rnd(14, 22), z < 0 && Math.abs(x) < 60 ? rnd(24, 34) : rnd(26, 46), 0, { own: true })); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2, h = rnd(30, 52); K.drum(0x6a4668, Math.cos(a) * 165, -4, Math.sin(a) * 165, h * 1.5, h, { n: 7, k: 0.02, own: true }); }
    return K.done();
  }
};
