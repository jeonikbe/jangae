'use strict';
/* ---------- (V8) 관현 (지오메트리 대시): 큐브 점프, 점프 링, 중력 포탈, 로켓 모드 — and 비트 드롭, every fourth attack.
   The cube, the spikes, the portal and the ship are this game's own shapes ---------- */
const GH = 0x9bdc00, GHC = 0x35d6ff, GHY = 0xffd83a, GHP = 0xff5ad2;
// what he turns into: a square block with a face on each side
const cubeMesh = whole(k => {
  const g = new THREE.Group(), add = (m, x, y, z, sx, sy, sz, ol) => { const b = ol ? outlined(GAG_BOX, gagMat(m), 1.06) : new THREE.Mesh(GAG_BOX, gagMat(m)); b.position.set(x, y, z); b.scale.set(sx, sy, sz); g.add(b); return b; };
  add(0x20a8cc, 0, 0, 0, 1, 1, 1, true);
  for (const s of [1, -1]) {
    add(GH, s * 0.5, 0, 0, 0.03, 0.78, 0.78); add(GH, 0, 0, s * 0.5, 0.78, 0.78, 0.03); add(GH, 0, s * 0.5, 0, 0.78, 0.03, 0.78);
    for (const z of [0.19, -0.19]) add(0x14161c, s * 0.515, 0.12, z, 0.03, 0.18, 0.18); // the face is on the sides: it is seen from there as it rolls
    add(0x14161c, s * 0.515, -0.18, 0, 0.03, 0.12, 0.5);
  }
  g.scale.setScalar(k || 1);
  return g;
});
const SPIKE_GEO = (() => { const g = new THREE.ConeGeometry(0.5, 1, 4); g.rotateY(Math.PI / 4); g.translate(0, 0.5, 0); g.userData.keep = true; return g; })();
// a spike standing on the floor (up −1: hanging from above), there for a moment
function gdSpike(at, h, life, up) {
  const m = outlined(SPIKE_GEO, gagMat(0x1b2030), 1.1), c = new THREE.Mesh(SPIKE_GEO, gagMat(GHC)); c.scale.set(0.5, 0.45, 0.5); c.position.y = 0.02; m.add(c);
  m.position.copy(at); if (up < 0) m.rotation.x = Math.PI;
  addFx(m, life || 900, p => { const k = p < 0.12 ? EASE.back(p / 0.12) : p > 0.85 ? (1 - p) / 0.15 : 1; m.scale.set(h * 0.62, Math.max(0.01, h * k), h * 0.62); });
  return m;
}
const SQ_RING = (() => { const g = new THREE.RingGeometry(1.24, 1.414, 4, 1); g.rotateZ(Math.PI / 4); g.userData.keep = true; return g; })();
// a square that opens out (facing the camera, or flat on the floor)
function squareRing(at, color, r0, r1, life, flatOn) {
  const m = new THREE.Mesh(SQ_RING, addMat(color, 0.9)); m.position.copy(at); if (flatOn) m.rotation.x = -Math.PI / 2;
  addFx(m, life, p => { m.scale.setScalar(lerp(r0, r1, EASE.out(p))); m.material.opacity = 0.9 * (1 - p); if (!flatOn) m.lookAt(camera.position); });
}
const squareBurst = (at, n, k) => { for (let i = 0; i < (LITE ? Math.ceil(n / 2) : n); i++) { const b = new THREE.Mesh(GAG_BOX, gagMat(pick([GH, GHC, GHY, 0xffffff]))), v = new V3(rnd(-1, 1), rnd(0.2, 1.3), rnd(-1, 1)).multiplyScalar(rnd(1.6, 3.6) * (k || 1)), s = rnd(0.05, 0.12); b.position.copy(at); b.scale.setScalar(s); addFx(b, rnd(420, 700), (p, dt) => { b.position.addScaledVector(v, dt); v.y -= 7 * dt; b.rotation.x += 6 * dt; b.rotation.z += 5 * dt; b.scale.setScalar(s * (1 - p * p)); }); } };
// 비트 드롭: the fourth attack lands and the whole picture jumps with it (kit.js landHit)
function beatDrop(at) {
  for (let i = 0; i < 3; i++) go(wait(i * 70).then(() => squareRing(at, [GH, GHC, GHP][i], 0.3, 2.2 + i * 0.8, 460)));
  squareRing(new V3(at.x, 0.05, at.z), GHC, 0.4, 3.4, 560, true); squareBurst(at, 14, 1.2);
  snd('drop'); camKick(0.45); camShake(0.4); impact({ at, blur: 0.35, chroma: 0.022, ms: 340 });
}
// which beat it is: small squares over his head, the one that comes next lit
function beatDots(A, e) {
  if (e.beat === undefined || e.copied) return;
  const n = TUNE.dropEvery, on = e.beat, g = new THREE.Group();
  for (let i = 0; i < n; i++) { const m = outlined(GAG_BOX, gagMat(i < on ? GH : i === n - 1 ? 0xff5ad2 : 0x3a4052), 1.12); m.scale.setScalar(i === n - 1 ? 0.12 : 0.085); m.position.x = (i - (n - 1) / 2) * 0.17; g.add(m); }
  addFx(g, 1000, p => { g.position.copy(A.headPos()).add(new V3(0, 0.42, 0)); g.quaternion.copy(camera.quaternion); g.scale.setScalar(p < 0.12 ? EASE.back(p / 0.12) : p > 0.85 ? Math.max(0.01, (1 - p) / 0.15) : 1); });
}
const CUBE = 0.86;
// into the cube and back out: the body is hidden while the cube is there (put back whatever ends the effect)
function becomeCube(A) {
  const c = cubeMesh(CUBE); c.rotation.order = 'YXZ'; c.rotation.y = A.yaw; c.position.copy(A.pos).setY(0.5 * CUBE + A.pos.y);
  squareRing(A.chestPos(), GH, 0.2, 1.1, 300); squareBurst(A.chestPos(), 6, 0.7); snd('tick');
  const seen = on => { A.root.visible = A.shadow.visible = on; }; seen(false);
  const fx = addFx(c, 60000, null, () => seen(true));
  return { c, off() { if (fx.t >= fx.life) return; squareRing(c.position, GHC, 0.2, 1.1, 300); squareBurst(c.position, 6, 0.7); c.visible = false; seen(true); fx.t = fx.life; } };
}
// one hop of the cube, a quarter turn in the air, its landing on the beat
async function cubeHop(A, C, to, ms, h, turns, y1) {
  const from = A.pos.clone(), y0 = C.c.position.y, half = CUBE / 2, r0 = C.c.rotation.x, end = y1 === undefined ? half : y1;
  await tween(ms, p => {
    A.pos.x = lerp(from.x, to.x, p); A.pos.z = lerp(from.z, to.z, p);
    C.c.position.set(A.pos.x, lerp(y0, end, p) + Math.sin(p * Math.PI) * h, A.pos.z); C.c.rotation.x = r0 + (REDUCE ? 0 : Math.PI / 2 * turns * p);
  }, EASE.lin);
}
// from the side, with room over their heads for the jump (top: how high it goes)
function jumpCam(A, D, top) {
  const d = dirFrom(A, D), look = A.pos.clone().lerp(D.pos, 0.55).setY(top * 0.45);
  shotFit(look, d.clone().multiplyScalar(-0.45).addScaledVector(sideOf(d), cam.side > 0 ? 1 : -1), 0.08, [boxOf(A), { x: D.pos.x, z: D.pos.z, h: top }], { k: 5, fov: 48 });
}
// 큐브 점프: two hops over the spikes, the third onto their head
async function doGdCube(A, D, e) {
  const d = dirFrom(A, D);
  A.hold = true; A.face = D.pos; jumpCam(A, D, (D.height || 2) + 1.35);
  flow(A, [['spring', 90, EASE.inOut]]); await wait(90);
  const start = A.pos.clone(), gap = e.blocked ? 1.35 : 0, far = Math.max(0.6, start.distanceTo(D.pos) - 1.35), C = becomeCube(A), at = k => start.clone().addScaledVector(d, far * k), H = D.height || 2;
  for (let i = 0; i < 2; i++) { gdSpike(at(i * 0.5 + 0.25).setY(0), 0.5, 620); }
  for (let i = 0; i < 2; i++) { await cubeHop(A, C, at((i + 1) / 2), 165, 0.85, 1); snd('beat'); dust(A.pos, 4, 0.5); squareRing(new V3(A.pos.x, 0.05, A.pos.z), GH, 0.3, 0.9, 260, true); }
  const over = D.pos.clone().addScaledVector(d, -gap);
  if (!e.blocked && !e.evaded && !D.down && !D.trance) flow(D, [['hurtUp', 110, EASE.inOut], ['cover', 90]]); // (sees it coming)
  await cubeHop(A, C, over, 210, H * 0.75 + 0.5, 2, e.blocked || e.evaded ? 0.5 : H + 0.35);
  snd('heavy');
  await landHit(A, D, e, { at: e.blocked ? goalAt(A, D, e) : D.headPos(), how: 'down', color: GH, kd: 0.5 });
  beatDots(A, e);
  if (!e.evaded) squareBurst(D.headPos(), 7, 0.8);
  // off their head again and back to being himself
  const back = inArena(D.pos.clone().addScaledVector(d, -2.9));
  await cubeHop(A, C, back, 230, 0.8, -1); snd('land'); C.off();
  flow(A, [['land', 60], ['brake', 90]]); await wait(120); camFree(4.5);
  go(A.stance(240)); A.hold = false;
}
// 점프 링: a leap, the ring in mid-air throws him up again, and down feet first: a beat sooner to the drop
async function doGdRing(A, D, e) {
  callout('', '점프 링', CSSC.gwanhyun, true);
  A.hold = true; A.face = D.pos; jumpCam(A, D, 3.7);
  const d = dirFrom(A, D), start = A.pos.clone(), end = D.pos.clone().addScaledVector(d, e.blocked ? -1.7 : -1.05), mid = start.clone().lerp(end, 0.45), RY = 1.7;
  const ringM = new THREE.Group(), tor = outlined(new THREE.TorusGeometry(0.36, 0.07, 10, 28), gagMat(GHY), 1.02), glow = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 8, 28), addMat(GHY, 0.35)); ringM.add(tor, glow);
  ringM.position.copy(mid).setY(RY - 0.15);
  const R = addFx(ringM, 1500, (p, dt, f) => { ringM.quaternion.copy(camera.quaternion); const k = p < 0.1 ? EASE.back(p / 0.1) : p > 0.9 ? (1 - p) / 0.1 : 1 + Math.sin(f.t * 14) * 0.05; ringM.scale.setScalar(Math.max(0.01, k)); });
  await wait(200);
  flow(A, [['spring', 80, EASE.inOut, { q: -1 }], ['hopAway', 160]]); await wait(90); snd('whoosh'); A.noWalk = true;
  await tween(230, p => { A.pos.x = lerp(start.x, mid.x, p); A.pos.z = lerp(start.z, mid.z, p); A.pos.y = Math.sin(p * Math.PI * 0.5) * (RY - 0.9); }, EASE.lin);
  // the ring: a chime, a flash, and up again
  endFx(R); snd('ring'); squareRing(ringM.position, GHY, 0.3, 1.5, 380); ring(ringM.position, GHY, 0.3, 1.7, 420, camera.position.clone().sub(ringM.position).normalize()); sparks(ringM.position, GHY, 16, 0.7);
  tag(A, '박자 한 칸 더', '#ffd83a', 52);
  const y0 = A.pos.y; flow(A, [['smashUp', 120], ['flyKick', 160]]);
  await tween(300, p => { A.pos.x = lerp(mid.x, end.x, p); A.pos.z = lerp(mid.z, end.z, p); A.pos.y = lerp(y0, 0, p) + Math.sin(p * Math.PI) * 0.95; }, EASE.lin);
  A.pos.y = 0; A.noWalk = false; dust(A.pos, 7, 0.8); A.squash(-1.4);
  await landHit(A, D, e, { melee: true, how: 'push', color: GHY, kd: 0.8 });
  beatDots(A, e);
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// the portal: two arcs of light round a bright middle, lying on the floor under them
function gdPortal(at, r, life, color) {
  const g = new THREE.Group(); g.position.copy(at); g.rotation.x = -Math.PI / 2;
  const disk = new THREE.Mesh(new THREE.CircleGeometry(1, 36), addMat(color, 0.3)), arcs = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 30, Math.PI * 0.86), addMat(i ? 0xffffff : color, 0.95)); m.rotation.z = i * Math.PI; return m; }); g.add(disk, ...arcs);
  addFx(g, life, (p, dt) => { const k = p < 0.15 ? EASE.out(p / 0.15) : p > 0.8 ? (1 - p) / 0.2 : 1; g.scale.setScalar(Math.max(0.01, r * k)); if (!REDUCE) for (const [i, m] of arcs.entries()) m.rotation.z += dt * (i ? -5 : 5); });
  return g;
}
// 중력 포탈: up becomes down for them, they fall to a ceiling that isn't there, and then it all turns back
async function doGdFlip(A, D, e) {
  callout('', '중력 포탈', CSSC.gwanhyun, true);
  A.hold = true; A.face = D.pos;
  const d = dirFrom(A, D), hitOk = !e.blocked && !e.evaded, up = hitOk && !REDUCE && !D.down && !D.trance, H = D.height || 2, top = 1.9 + H;
  shotFit(D.pos.clone().lerp(A.pos, 0.35).setY(1.6), d.clone().multiplyScalar(-0.6).addScaledVector(sideOf(d), cam.side > 0 ? 1 : -1), 0.1, [boxOf(A), { x: D.pos.x, z: D.pos.z, h: up ? top + 0.3 : H }], { k: 4, fov: 48 });
  flow(A, [['guard', 90, EASE.inOut], ['point', 90], ['point', 260], ['headUp', 160, EASE.inOut], ['headUp', 260], [A.base, 240, EASE.inOut]]); snd('portal');
  const at = e.blocked ? D.pos.clone().addScaledVector(d, -0.95) : D.pos.clone();
  gdPortal(at.clone().setY(0.06), 1.05, up ? 1000 : 700, GHY); squareRing(at.clone().setY(0.06), GHY, 0.3, 1.6, 420, true);
  await wait(300);
  if (up) {
    const held = D.hold; D.hold = true; D.noWalk = true; const y0 = D.hover || 0;
    flow(D, [['fly', 150], ['hurtUp', 160]]); emit(ADD, { at: D.pos.clone().setY(0.2), n: 30, speed: [2, 5], dir: UPV, cone: 0.3, color: [GHY, 0xffffff], size: [0.05, 0.12], life: [0.3, 0.6], drag: 1 }); snd('whoosh');
    // feet first to the ceiling: turned over on the way (his feet are the pivot, so they end at the top)
    await tween(360, p => { const k = EASE.in2(p); D.pos.y = y0 + k * top; D.body.rotation.x = -Math.PI * EASE.inOut(p); }, EASE.lin);
    const roof = D.pos.clone(); gdPortal(roof.clone().setY(top + 0.04), 1.0, 520, GHC); squareRing(roof, GHC, 0.3, 1.7, 360, true); snd('land'); D.squash(-1.2); camShake(0.2);
    await wait(170);
    // and it turns back
    snd('portal'); await tween(260, p => { D.pos.y = y0 + (1 - EASE.in2(p)) * top; D.body.rotation.x = -Math.PI * (1 + EASE.in2(p)); }, EASE.lin);
    D.pos.y = y0; D.body.rotation.x = 0; D.noWalk = false; D.hold = held; snd('boom'); camShake(0.5); dust(D.pos, 18, 1.4); ring(new V3(D.pos.x, 0.05, D.pos.z), 0xffffff, 0.3, 2.2, 400);
  }
  await landHit(A, D, e, { at: hitOk ? D.chestPos() : goalAt(A, D, e), how: 'down', color: GHY, kd: 0.6 });
  beatDots(A, e);
  if (e.burn) sayBubble(() => D.headPos(), '어디가 위야…?', 0.38, 1000);
  await wait(300); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// the ship the cube flies in: a stubby hull with a fin, the flame behind it (nose along +z)
const gdShipMesh = whole(() => {
  const g = new THREE.Group(), add = (geo, c, x, y, z, k) => { const m = outlined(geo, gagMat(c), k || 1.05); m.position.set(x, y, z); g.add(m); return m; };
  const hull = new THREE.CylinderGeometry(0.2, 0.42, 1.5, 8); hull.rotateX(Math.PI / 2); hull.scale(1.15, 0.7, 1); add(hull, GH, 0, 0, 0.1);
  const nose = new THREE.ConeGeometry(0.2, 0.42, 8); nose.rotateX(Math.PI / 2); nose.scale(1.15, 0.7, 1); add(nose, 0x20a8cc, 0, 0, 1.05);
  add(new THREE.BoxGeometry(1.5, 0.07, 0.42), 0x20a8cc, 0, -0.03, -0.38, 1.04); add(new THREE.BoxGeometry(0.08, 0.5, 0.36), 0x20a8cc, 0, 0.34, -0.5, 1.05);
  const jet = new THREE.CylinderGeometry(0.26, 0.2, 0.2, 10); jet.rotateX(Math.PI / 2); add(jet, 0x2a2e3c, 0, 0, -0.74);
  const c = cubeMesh(0.56); c.position.set(0, 0.42, 0.12); g.add(c);
  g.scale.setScalar(0.85);
  return g;
});
// 로켓 모드: he folds into the cube, the ship catches it, and it weaves through a corridor of spikes into them
async function doGdShip(A, D, e) {
  if (!e.copied && !seenCut.has('gwanhyunShip')) { seenCut.add('gwanhyunShip'); await cutin('gwanhyun', '', '로켓 모드', 'gwanhyun', teamOfFighter(A.id) === 1); }
  callout('', '로켓 모드', CSSC.gwanhyun, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), start = inArena(A.pos.clone().addScaledVector(d, -1.2)), goal = D.chestPos().addScaledVector(d, e.blocked ? -1.1 : -0.35);
  sayBubble(() => A.headPos(), '로켓 모드!', 0.44, 800); flow(A, [['spring', 120, EASE.inOut], ['smashUp', 130]]); snd('charge', 0.5); await wait(300);
  const C = becomeCube(A); C.c.visible = false;
  const ship = gdShipMesh(); ship.rotation.order = 'YXZ'; ship.rotation.y = Math.atan2(d.x, d.z);
  const F0 = addFx(ship, 60000, null), len = start.distanceTo(D.pos), N = LITE ? 3 : 5;
  // the corridor: spikes below and above, one after the other
  for (let i = 0; i < N; i++) { const q = 0.16 + i / N * 0.7, p = start.clone().addScaledVector(d, len * q), low = i % 2 === 0; go(wait(i * 45).then(() => gdSpike(p.setY(low ? 0 : 3.1), low ? 0.95 : 0.9, 1300, low ? 1 : -1))); }
  const y = q => 1.45 + (REDUCE ? 0 : Math.sin(q * Math.PI * (N - 0.5)) * 0.62 * (1 - q * 0.55));
  const fly = (q, dt) => { ship.position.copy(start).addScaledVector(d, (len - 0.9) * q).setY(lerp(y(q), goal.y, q * q * q)); const slope = (y(Math.min(1, q + 0.02)) - y(q)) / (0.02 * len); ship.rotation.x = -Math.atan(slope) * 0.8; A.pos.x = ship.position.x; A.pos.z = ship.position.z;
    const tail = ship.position.clone().addScaledVector(d, -0.85); emit(ADD, { at: tail, n: 3, speed: [1, 3], dir: d.clone().negate(), cone: 0.35, color: [GHY, 0xff8a2a, 0xffffff], size: [0.1, 0.22], life: [0.2, 0.42], drag: 1.5 }); };
  ship.position.copy(start).setY(y(0)); snd('ship'); squareRing(ship.position, GH, 0.3, 1.8, 380); await wait(140);
  await tween(780, p => fly(EASE.in(p) * 0.45 + p * 0.55), EASE.lin);
  snd('boom'); squareBurst(goal, 16, 1.3); if (!e.evaded) { shock(goal, GH, 2, 400); impact({ at: goal, blur: 0.45, chroma: 0.024, ms: 400 }); screenFlash('w'); }
  // the ship goes to pieces, the cube bounces clear
  ship.visible = false; F0.t = F0.life; C.c.visible = true; C.c.position.copy(ship.position);
  const back = inArena(D.pos.clone().addScaledVector(d, -3.1)), hop = cubeHop(A, C, back, 420, 1.3, -3);
  await landHit(A, D, e, { at: e.blocked ? goalAt(A, D, e) : D.chestPos(), how: 'push', color: GH, kd: 1.3, lift: 0.5 });
  beatDots(A, e);
  await hop; snd('land'); C.off(); flow(A, [['land', 60], ['brake', 110]]);
  await wait(260); camFree(4);
  go(A.stance(280)); A.hold = false;
}
