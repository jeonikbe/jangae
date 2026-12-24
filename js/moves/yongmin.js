'use strict';
/* ---------- (V7.5) 용민 (학교째기): 빠따 후리기 (doMelee; V8), 조퇴, 병결 (감기), 최소성취보장, (V8) 저주파, 부자 — and the pink birds that are all that is left where he was ---------- */
const YM = 0x5cc4f5, YMH = 0xc2eaff, YMP = 0xff8fcf;
// a little pink bird: a round body, a head, a beak, two wings that beat (g.userData.wings)
function birdMesh(k) {
  const g = new THREE.Group(), pink = gagMat(YMP), pale = gagMat(0xffc4e6), add = (m, x, y, z, sx, sy, sz, at) => { m.position.set(x, y, z); m.scale.set(sx, sy, sz); (at || g).add(m); return m; };
  add(outlined(SPH, pink, 1.12), 0, 0, 0, 0.5, 0.44, 0.78); add(outlined(SPH, pink, 1.14), 0, 0.34, 0.56, 0.32, 0.32, 0.32);
  add(new THREE.Mesh(SPH, pale), 0, -0.12, 0.14, 0.4, 0.36, 0.56);
  add(new THREE.Mesh(BIRD_BEAK, gagMat(0xffc23a)), 0, 0.32, 0.96, 1, 1, 1);
  for (const x of [0.2, -0.2]) add(new THREE.Mesh(SPH, gagMat(0x1a1218)), x, 0.42, 0.78, 0.06, 0.07, 0.06);
  add(new THREE.Mesh(GAG_BOX, pink), 0, 0.12, -0.92, 0.34, 0.07, 0.6).rotation.x = 0.35;
  g.userData.wings = [1, -1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.36, 0.16, 0); g.add(w); add(outlined(SPH, pale, 1.1), s * 0.5, 0, -0.08, 0.56, 0.06, 0.36, w); w.userData.s = s; return w; });
  g.scale.setScalar(k || 0.12);
  return g;
}
const BIRD_BEAK = (() => { const g = new THREE.ConeGeometry(0.1, 0.26, 7); g.rotateX(Math.PI / 2); g.userData.keep = true; return g; })();
const flap = (b, t) => { for (const w of b.userData.wings) w.rotation.z = w.userData.s * (0.25 + 0.75 * Math.sin(t * 26 + b.id)); };
// birds taking off from where he was
function birdsUp(at, n) {
  for (let i = 0; i < (LITE ? Math.ceil(n / 2) : n); i++) {
    const b = birdMesh(rnd(0.09, 0.14)), a = rnd(0, TAU), v = new V3(Math.cos(a) * rnd(0.8, 1.9), rnd(1.6, 2.8), Math.sin(a) * rnd(0.8, 1.9)), s0 = b.scale.x;
    b.position.copy(at).add(new V3(rnd(-0.3, 0.3), rnd(-0.4, 0.4), rnd(-0.3, 0.3))); b.rotation.y = Math.atan2(v.x, v.z);
    addFx(b, rnd(900, 1300), (p, dt, f) => { b.position.addScaledVector(v, dt); v.y += 0.9 * dt; flap(b, f.t); b.scale.setScalar(s0 * (p > 0.8 ? Math.max(0.01, (1 - p) / 0.2) : 1)); });
  }
}
// 조퇴한 동안: three of them circle over his head until he is back at school (stage.js stateSigns, every frame)
function birdRing(f, on, rt) {
  if (on && !f.birds) { const g = new THREE.Group(); for (let i = 0; i < (LITE ? 2 : 3); i++) g.add(birdMesh(0.085)); f.root.add(g); f.birds = g; }
  if (!f.birds) return;
  f.birds.visible = on; if (!on) return;
  const t = REDUCE ? 0 : rt, n = f.birds.children.length; f.birds.position.set(0, f.height + 0.12, 0);
  f.birds.children.forEach((b, i) => { const a = t * 2.1 + i * TAU / n; b.position.set(Math.cos(a) * 0.46, Math.sin(t * 3.1 + i * 2) * 0.07, Math.sin(a) * 0.46); b.rotation.y = -a; flap(b, REDUCE ? 0 : t); });
}
// 학교째기: the blow finds an empty seat, and a few birds
function skipSchool(D, A) {
  const s = sideOf(dirFrom(A, D)).multiplyScalar(Math.random() < 0.5 ? 1.5 : -1.5), early = !!(D.st && D.st.early);
  birdsUp(D.chestPos(), 5);
  emit(DUST, { at: D.chestPos(), n: 14, speed: [0.6, 2], color: [0xffffff, 0xffd6ec, YMH], size: [0.16, 0.34], life: [0.3, 0.6], drag: 2.5, kind: 1 });
  go(moveTo(D, D.pos.clone().add(s), 150, { ghosts: true, ghostColor: YMP }));
  if (!D.down && !D.trance) flow(D, [[s.x * Math.cos(D.yaw) - s.z * Math.sin(D.yaw) > 0 ? 'dodge' : 'dodgeL', 70], ['brake', 130, EASE.inOut], [D.base, 260, EASE.inOut]]);
  snd('whoosh'); tag(D, early ? '회피 · 벌써 조퇴했다' : '회피 · 학교를 쨌다', CSSC.yongmin, 26); num(D.chestPos(), '회피', 'dim');
}
// the slip that lets him out: 조퇴증, a red seal on it
const SLIP_MAT = new THREE.MeshBasicMaterial({ color: 0xd8d8d8, side: THREE.DoubleSide, map: fontTex(192, 256, (g, w, h) => {
  g.fillStyle = '#f7f4ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b3a55'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18);
  g.fillStyle = '#1c2436'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, '조퇴증', w - 40, 58); g.fillText('조퇴증', w / 2, 58);
  g.strokeStyle = '#a8adb8'; g.lineWidth = 3; for (let y = 104; y < 190; y += 22) { g.beginPath(); g.moveTo(28, y); g.lineTo(w - 28, y); g.stroke(); }
  g.strokeStyle = '#d0263a'; g.lineWidth = 6; g.beginPath(); g.arc(w - 54, h - 52, 28, 0, TAU); g.stroke(); g.fillStyle = '#d0263a'; fitText(g, '허가', 44, 34); g.fillText('허가', w - 54, h - 50);
}) }); SLIP_MAT.userData.keep = true;
function slipMesh(k) { const m = new THREE.Mesh(PLANE, SLIP_MAT); m.scale.set(0.36 * k, 0.48 * k, 1); return m; }
// 조퇴: the slip slapped onto them, and he is off home
async function doYmEarly(A, D, e) {
  callout('', '조퇴', CSSC.yongmin, true);
  await approach(A, D, e.blocked ? 1.7 : 1.15, 200, { wind: 'slipW' });
  const slip = slipMesh(1.1), hold = addFx(slip, 1400, () => { slip.position.copy(A.handPos('l')).addScaledVector(A.forward(), 0.1); slip.lookAt(camera.position); });
  sayBubble(() => A.headPos(), '저 조퇴할게요', 0.5, 1200);
  flow(A, [['slipW', 90, EASE.inOut], ['slipH', 60, null, { lean: 0.9 }], ['slipH', 200]]); await wait(110); snd('whoosh'); await wait(60);
  hold.t = hold.life; slip.visible = false;
  if (!e.blocked && !e.evaded && !D.down) { const s = slipMesh(1.05); addFx(s, 850, p => { s.position.copy(D.headPos()).addScaledVector(dirFrom(D, A), 0.3); s.position.y -= 0.1 + (p > 0.55 ? (p - 0.55) * 1.6 : 0); s.lookAt(camera.position); }); }
  await landHit(A, D, e, { melee: true, how: 'up', color: YMH, kd: 0.6 });
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
  if (A.down || !e.early) return;
  if (A.st) A.st.early = true; // (the birds come now, not after the move)
  { const fw = A.forward(); A.hold = true; shotFit(A.chestPos().add(new V3(0, 0.15, 0)), fw.clone().multiplyScalar(0.85).addScaledVector(sideOf(fw), 0.5), 0.06, [A.pos], { k: 5, fov: 44, min: 3 }); }
  flow(A, [['byeYm', 180, EASE.inOut], ['byeYm', 380], [A.base, 240, EASE.inOut]]); snd('tick'); birdsUp(A.headPos(), 3);
  tag(A, '조퇴 · 다음 차례까지 회피 ' + Math.round((TUNE.skipP + TUNE.earlyP) * 100) + '%', CSSC.yongmin, 26); sayBubble(() => A.headPos(), '안녕~', 0.42, 900);
  await wait(620); camFree(4);
}
// one of the germs in the cough: green, knobbly, cross
function germMesh(k) {
  const g = new THREE.Group(), c = gagMat(0x8fd07f), add = (mat, x, y, z, s) => { const m = new THREE.Mesh(SPH, mat); m.position.set(x, y, z); m.scale.setScalar(s); g.add(m); };
  const b = outlined(SPH, c, 1.12); b.scale.setScalar(0.5); g.add(b);
  for (const [x, y, z] of [[0.5, 0.2, 0], [-0.5, 0.2, 0], [0, 0.55, 0], [0.3, -0.42, 0.1], [-0.3, -0.42, 0.1], [0, 0.1, -0.5]]) add(gagMat(0x6fb561), x, y, z, 0.13);
  for (const s of [1, -1]) { add(gagMat(0xffffff), s * 0.18, 0.1, 0.42, 0.13); add(gagMat(0x1a1218), s * 0.17, 0.08, 0.52, 0.065); }
  g.scale.setScalar(k || 0.3); return g;
}
// 병결: he should be in bed; two dry coughs, and the third one goes right into their face
async function doYmSick(A, D, e) {
  callout('', '병결', CSSC.yongmin, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), puff = n => emit(DUST, { at: A.headPos().addScaledVector(d, 0.32).add(new V3(0, -0.12, 0)), n, speed: [1.5, 4], dir: d, cone: 0.4, color: [0xe4f6de, 0xb4dcae], size: [0.12, 0.3], life: [0.35, 0.7], drag: 2, kind: 1 });
  for (let i = 0; i < 2; i++) { flow(A, [['coughW', 80, EASE.inOut], ['coughF', 60, null, { lean: 0.5, q: -0.5 }]]); await wait(90); snd('cough'); sayBubble(() => A.headPos(), '콜록', 0.36 + i * 0.06, 420); puff(6); await wait(170); }
  flow(A, [['coughW', 170, EASE.inOut, { q: 0.8 }], ['coughF', 55, null, { lean: 1.6, q: -1.4 }], ['coughF', 180], ['stanceYm', 260, EASE.inOut]]); await wait(190);
  snd('cough'); snd('whoosh'); sayBubble(() => A.headPos(), '에취!!', 0.56, 700); puff(26); camShake(0.2);
  const from = A.headPos().addScaledVector(d, 0.35), to = goalAt(A, D, e), s = sideOf(d);
  let last = null; for (let i = 0; i < (LITE ? 3 : 6); i++) { const g = germMesh(rnd(0.2, 0.34)); g.rotation.y = Math.atan2(d.x, d.z); last = throwMesh(g, from, to.clone().addScaledVector(s, rnd(-0.35, 0.35)).add(new V3(0, rnd(-0.25, 0.35), 0)), 300 + i * 14, rnd(0.1, 0.6), 3).then(() => { g.visible = false; }); }
  go(tween(300, p => emit(DUST, { at: from.clone().lerp(to, p), n: 3, speed: [0.3, 1], color: [0xe4f6de, 0xb4dcae], size: [0.2, 0.42], life: [0.35, 0.6], drag: 2, kind: 1 }), EASE.lin));
  await last;
  if (!e.blocked && !e.evaded) emit(DUST, { at: to, n: 22, speed: [0.8, 2.6], color: [0xe4f6de, 0xb4dcae, 0x8fd07f], size: [0.18, 0.42], life: [0.5, 0.9], drag: 2, kind: 1 });
  await landHit(A, D, e, { at: to, how: 'up', color: 0xc8f0c0, kd: 0.4 });
  await wait(320); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// 최소성취보장: every bit of make-up work he never did comes down on them at once; short of 40% himself, he is simply let through
const PASS_MAT = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, color: 0xd4d4d4, map: fontTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#d0263a'; g.fillStyle = '#d0263a'; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, h / 2, 108, 0, TAU); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 90, 0, TAU); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, '이수', 150, 92); g.fillText('이수', w / 2, h / 2 + 6);
}) }); PASS_MAT.userData.keep = true;
async function doYmMin(A, D, e) {
  if (!e.copied && !seenCut.has('yongminMin')) { seenCut.add('yongminMin'); await cutin('yongmin', '', '최소성취보장', 'yongmin', teamOfFighter(A.id) === 1); }
  callout('', '최소성취보장', CSSC.yongmin, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), H = D.height || 2, off = e.blocked ? -0.95 : 0, base = D.pos.clone().addScaledVector(d, off), COL = [0x2c5aa0, 0xc83a4a, 0x3f9a5a, 0xe0a030, 0x7a4fb0];
  sayBubble(() => A.headPos(), '보충 과제…', 0.42, 800); snd('charge', 0.6);
  flow(A, [['shrug', 150, EASE.inOut], ['shrug', 160], ['dropW', 170, EASE.inOut, { q: 0.6 }]]);
  // the homework gathers high over them, a heap of it
  const n = LITE ? 6 : 10, books = [];
  for (let i = 0; i < n; i++) {
    const b = i % 3 === 2 ? paperMesh(1.3) : bookMesh(0.72, COL[i % COL.length]), hang = base.clone().add(new V3(rnd(-0.5, 0.5), H + 2.5 + i * 0.16, rnd(-0.5, 0.5)));
    b.rotation.set(rnd(-0.3, 0.3), rnd(0, TAU), rnd(-0.3, 0.3)); books.push({ b, hang }); go(wait(i * 34).then(() => throwMesh(b, hang.clone().add(new V3(rnd(-1.5, 1.5), 3, rnd(-1.5, 1.5))), hang, 230, 0, 2).then(() => throwMesh(b, hang, hang.clone().add(new V3(0, 0.08, 0)), 1400, 0, 0))));
  }
  shadowPool(base, 1.2, 1100, 0x1a2a40);
  if (!e.blocked && !e.evaded && !D.down && !D.trance) go(wait(420).then(() => flow(D, [['hurtUp', 130, EASE.inOut], ['cover', 160]]))); // (sees it coming)
  await wait(660);
  flow(A, [['dropD', 60, null, { lean: 0.8, q: -0.8 }], ['dropD', 260], ['stanceYm', 260, EASE.inOut]]); snd('whoosh');
  const at = base.clone().setY(H * 0.8), falls = books.map(({ b, hang }, i) => wait(i * 16).then(() => throwMesh(b, b.position.clone(), base.clone().add(new V3((hang.x - base.x) * 0.5, Math.max(0.3, H * 0.75 - i * 0.03), (hang.z - base.z) * 0.5)), 170, 0, 5)));
  const all = Promise.all(falls); all.catch(() => {}); // (cut short by 결과로: nobody waits for them)
  await falls[0]; snd('boom'); camShake(0.6);
  if (!e.evaded) { shock(at, YM, 1.8, 380); sparks(at, 0xffffff, 18, 1); impact({ at, blur: 0.4, chroma: 0.02, ms: 380 }); }
  dust(base, 16, 1.4); emit(DUST, { at, n: 24, speed: [1.5, 4], color: [0xf6f4ec, 0xffffff], size: [0.08, 0.18], life: [0.5, 1], grav: 4, kind: 1 });
  all.then(() => { for (const { b } of books) { const a = rnd(0, TAU), r = rnd(1, 2.3); go(throwMesh(b, b.position.clone(), base.clone().add(new V3(Math.cos(a) * r, 0.1, Math.sin(a) * r)), rnd(360, 560), 0.7, 9).then(() => { b.visible = false; })); } }).catch(() => {}); // it bursts apart over them
  await landHit(A, D, e, { at: e.blocked ? goalAt(A, D, e) : D.chestPos(), how: 'down', color: YMH, kd: 0.9 });
  if (e.reach) { // short of 40%: the stamp, and he is through
    await wait(200);
    const s = new THREE.Sprite(PASS_MAT); s.renderOrder = 6; addFx(s, 1300, p => { s.position.copy(A.headPos()).addScaledVector(d, 0.85); s.scale.setScalar(p < 0.1 ? 2 - 10 * p : 1 - 0.12 * Math.max(0, p - 0.85) / 0.15); }); snd('gavel');
    healFx(A, 0x7dffb2); lightPulse(A.chestPos(), 0x7dffb2, 2, 500); snd('heal'); num(A.chestPos(), '+' + e.reach, 'heal'); tag(A, '성취율 ' + Math.round(TUNE.reachAt * 100) + '% 보장', '#bfffd8', 26);
    if (!A.down) flow(A, [['spring', 110, EASE.inOut], ['heal', 220, null, { q: 1 }], ['stanceYm', 260, EASE.inOut]]);
    await wait(620);
  }
  await wait(300); camFree(4);
  go(A.stance(280)); A.hold = false;
}
// (V8) 저주파: the spot he hit hums — rings of current run over them, the muscles twitch by themselves
function lowBuzz(D) {
  snd('buzz'); D.jit = 0.45;
  for (let i = 0; i < 4; i++) go(wait(i * 110).then(() => { const at = D.chestPos(); at.y += (i % 2 ? 0.25 : -0.25); ring(at, i % 2 ? 0x9fe8ff : 0x5cc4f5, 0.25, 0.95, 320, UPV); if (!D.down) { D.jit = 0.4; bolt(at.clone().add(new V3(rnd(-0.4, 0.4), 0.45, rnd(-0.2, 0.2))), at.clone().add(new V3(rnd(-0.4, 0.4), -0.45, rnd(-0.2, 0.2))), 0x9fe8ff, 200, 0.012); } }));
  later(260, () => { if (!D.down) sayBubble(() => D.headPos(), '찌릿!', 0.4, 700); });
}
// (V8) 부자: a wad of notes (this game's own: a ₩ on plain paper), and one of them fluttering down
const NOTE_MAT = new THREE.MeshBasicMaterial({ color: 0xd8d8d8, side: THREE.DoubleSide, map: fontTex(256, 128, (g, w, h) => {
  g.fillStyle = '#e9d58a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a07a2a'; g.lineWidth = 8; g.strokeRect(9, 9, w - 18, h - 18); g.beginPath(); g.arc(w / 2, h / 2, 40, 0, TAU); g.stroke();
  g.fillStyle = '#7a5a18'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 56px "Arial Black", Impact, sans-serif'; g.fillText('₩', w / 2, h / 2 + 4);
}) }); NOTE_MAT.userData.keep = true;
function wadMesh(k) {
  const g = new THREE.Group(), b = outlined(GAG_BOX, gagMat(0xe2cc7c), 1.05); b.scale.set(0.34, 0.09, 0.17); g.add(b);
  const band = new THREE.Mesh(GAG_BOX, gagMat(0xf6f6f2)); band.scale.set(0.08, 0.094, 0.176); g.add(band);
  for (const s of [1, -1]) { const n = new THREE.Mesh(PLANE, NOTE_MAT); n.scale.set(0.33, 0.165, 1); n.rotation.x = -Math.PI / 2; n.position.y = s * 0.0475; g.add(n); }
  g.scale.setScalar(k || 1); return g;
}
function noteFall(at, n, r) {
  for (let i = 0; i < (LITE ? Math.ceil(n / 2) : n); i++) {
    const m = new THREE.Mesh(PLANE, NOTE_MAT), a = rnd(0, TAU), q = rnd(0, r), y0 = at.y + rnd(0, 1.4), w = rnd(1, 3), x = at.x + Math.cos(a) * q, z = at.z + Math.sin(a) * q; m.scale.set(0.3, 0.15, 1); m.position.set(x, y0, z); m.rotation.set(rnd(0, TAU), rnd(0, TAU), 0);
    addFx(m, rnd(1500, 2300), (p, dt, f) => { const y = Math.max(0.03, y0 - f.t * 1.5); m.position.set(x + Math.sin(f.t * 3 + i) * 0.18, y, z + Math.cos(f.t * 2.4 + i) * 0.14); if (y > 0.04) { m.rotation.x += w * dt; m.rotation.y += dt; } else m.rotation.set(-Math.PI / 2, 0, i); });
  }
}
async function doBribe(e) {
  const A = F[e.a], D = F[e.d]; if (!A || !D || !A.on || !D.on) { hud(e); return; }
  hudTurn(e.a); letterbox(true); A.hold = true; D.hold = true; A.face = D.pos; D.face = A.pos;
  const d = dirFrom(A, D), fw = d.clone().multiplyScalar(0.85).addScaledVector(sideOf(d), 0.5);
  shotFit(A.chestPos().add(new V3(0, 0.15, 0)), fw, 0.04, [A.pos], { k: 5, fov: 42, min: 2.6 });
  callout('', '부자', CSSC.yongmin);
  // out of his pocket: one wad, held up to the light
  const wad = wadMesh(1.15), W0 = addFx(wad, 60000, () => { if (wad.userData.go) return; wad.position.copy(A.handPos('l')).addScaledVector(d, 0.08); wad.rotation.y = A.yaw; });
  flow(A, [['slipW', 170, EASE.inOut], ['slipH', 110, null, { q: 0.6 }], ['slipH', 900]]); snd('cash'); await wait(260);
  sayBubble(() => A.headPos(), '이 정도면 되지?', 0.5, 1100); emit(ADD, { at: A.handPos('l'), n: 14, speed: [0.4, 1.4], color: [0xffe27a, 0xffffff], size: [0.04, 0.1], life: [0.4, 0.8], drag: 2 });
  await wait(820);
  // over to them; they count it
  shotFit(D.chestPos().add(new V3(0, 0.1, 0)), d.clone().multiplyScalar(-0.85).addScaledVector(sideOf(d), 0.5), 0.06, [{ x: D.pos.x, z: D.pos.z, h: D.height || 2 }], { k: 5, fov: 44, min: 2.8 });
  flow(A, [['flingW', 90, EASE.inOut], ['fling', 70], [A.base, 260, EASE.inOut]]); snd('whoosh');
  const from = A.handPos('l'), to = D.chestPos().addScaledVector(d, -0.3); wad.userData.go = true;
  await tween(340, p => { wad.position.lerpVectors(from, to, p); wad.position.y += Math.sin(p * Math.PI) * 0.7; wad.rotation.x = p * 6; }, EASE.lin);
  W0.t = W0.life; wad.visible = false; snd('cash'); noteFall(D.headPos().add(new V3(0, 0.9, 0)), 22, 1.3);
  if (!D.down) flow(D, [['hurtUp', 90], ['hug', 200, EASE.inOut], ['hug', 700]]);
  sayBubble(() => D.headPos(), '저 기권할게요!', 0.46, 1200); await wait(900);
  hud(e); letterbox(false);
  A.hold = false; go(A.stance(260));
}
// the one who took it sits down on the spot, a white flag stuck in the floor beside him (doKo does the rest)
async function giveUp(A) {
  const side = sideOf(A.forward()), at = A.pos.clone().addScaledVector(side, 0.88), g = new THREE.Group(); g.position.copy(at);
  const pole = outlined(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 7), gagMat(0x8a6a44), 1.2); pole.position.y = 0.62; g.add(pole);
  const flag = outlined(new THREE.BoxGeometry(0.46, 0.3, 0.012), gagMat(0xf4f4f0), 1.04); flag.position.set(0.24, 1.08, 0); g.add(flag);
  // (he goes down with his size as it is right now: the giant 홍림 shrinks while he sits)
  addFx(g, 6e5, (p, dt, f) => { if (A.down && A.body.rotation.x === 0) A.body.position.y = -0.8 * A.B.h * EASE.in2(Math.min(1, f.t / 0.3)); g.scale.setScalar(Math.min(1, f.t * 6) || 0.01); if (!REDUCE) flag.rotation.y = Math.sin(f.t * 4) * 0.22; g.rotation.y = Math.atan2(camera.position.x - at.x, camera.position.z - at.z); });
  snd('tick'); A.to(P.gaveUp, 300, EASE.inOut); await wait(300); snd('land'); dust(A.pos, 6, 0.6);
  const w = wadMesh(1); w.position.copy(A.pos).addScaledVector(side, -0.5).setY(0.05); w.rotation.y = 0.5; addFx(w, 6e5, null);
}
