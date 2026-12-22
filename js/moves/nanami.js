'use strict';
/* ---------- 야동 (화장): 립스틱 바르기 (his basic, kit.js), 여장하기, 손키스, 러시아형 부르기 (area.js), 풀메이크업 변신 ---------- */
const YD = 0xff7aa8;
// hearts and sparkles coming off him
function sparkle(f, n) {
  emit(ADD, { at: f.chestPos(), n: n || 20, speed: [0.5, 2.2], color: [YD, 0xffffff, 0xffe27a], size: [0.05, 0.12], life: [0.4, 0.8], drag: 2, spread: 0.4 });
}
function heartMeshPop(at) {
  const h = heartMesh(0.3); h.position.copy(at);
  addFx(h, 800, p => { h.position.y += 0.006; h.lookAt(camera.position); h.scale.setScalar(0.3 * (p < 0.2 ? EASE.back(p / 0.2) : 1 - (p - 0.2) * 0.9)); });
}

/* ---------- (V66) 야동: wants to be a woman — the dress turns her, stage by stage, into a 여장괴물 ---------- */
// 하이힐 찍기: in close, up on one leg, and the stiletto comes down
async function doHeel(A, D, e) {
  callout('高跟', '하이힐 찍기', '#ff7aa8', true);
  A.hold = true; A.face = D.pos;
  meleeCam(A, D);
  await approach(A, D, e.blocked ? 1.6 : 1.15, 200, { wind: 'heelW' });
  flow(A, [['heelW', 55, null, { q: 0.8 }], ['heel', 62, EASE.in2, { q: -1.4 }], ['heel', 100], ['sassy', 160, EASE.inOut]]); snd('whoosh'); await wait(130);
  if (!e.blocked && !e.evaded) { shock(D.chestPos(), YD, 0.6, 240); sparks(D.chestPos(), 0xffffff, 12, 0.6); dust(D.pos, 8, 0.8); camShake(0.3); }
  await landHit(A, D, e, { melee: true, how: 'low', color: YD, kd: 0.7 });
  await wait(180); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 뽀뽀 세례: a flurry of blown kisses — the hearts land, and the life they take comes back to her
async function doKiss(A, D, e) {
  callout('接吻', '뽀뽀 세례', '#ff7aa8', true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D);
  flow(A, [['kissW', 130, EASE.inOut]]); await wait(140);
  for (let i = 0; i < 4; i++) {
    flow(A, i % 2 ? [['kissBlowL', 40], ['kissW', 40]] : [['kissBlow', 40], ['kissWL', 40]]); // one hand, then the other
    const h = heartMesh(0.22); addFx(h, 600, () => { h.lookAt(camera.position); });
    go(throwMesh(h, A.headPos(), D.chestPos().add(new V3(rnd(-0.25, 0.25), rnd(-0.2, 0.3), 0)), 240 + i * 40, 0.3, 0).then(() => { h.visible = false; }));
    snd('whoosh'); await wait(70);
  }
  flow(A, [['kissBlow', 100, EASE.inOut], ['sassy', 200, EASE.inOut]]);
  await wait(220);
  await landHit(A, D, e, { color: YD, kd: 0.5 });
  if (e.drain) for (let i = 0; i < 3; i++) heartMeshPop(A.headPos().add(new V3(rnd(-0.4, 0.4), rnd(0.1, 0.5), 0)));
  await wait(200); go(A.stance(260)); camFree(4.5);
}
// 드레스 회오리 (area): she spins, and the dress flares into a whirlwind of glitter over every enemy
async function twirlFx(A, targets) {
  A.hold = true;
  callout('旋風', '드레스 회오리', '#ff7aa8');
  snd('whoosh');
  for (let k = 0; k < 3; k++) ring(new V3(A.pos.x, 0.1 + k * 0.5, A.pos.z), k % 2 ? 0xffffff : YD, 0.4, 5 + k * 1.5, 520 + k * 90);
  flow(A, [['hug', 90, EASE.inOut, { q: -0.8 }], ['twirl', 130, null, { q: 1 }], ['twirl', 290], ['sassy', 200, null, { q: -0.6 }]]);
  await tween(520, p => { A.yaw += 0.55; }, EASE.lin);
  sparkle(A, 40);
  for (const D of targets) { const c = A.chestPos(), dd = D.chestPos().sub(c).normalize(); emit(ADD, { at: c, n: 26, speed: [5, 9], dir: dd, cone: 0.3, color: [YD, 0xffffff, 0xffe27a], size: [0.06, 0.14], life: [0.4, 0.7], drag: 1.2 }); }
  snd('boom'); camShake(0.5);
  await wait(240);
}
// 여장괴물 강림: the 여장괴물 swells, roars, leaps and comes down on the target with everything she has
async function doMonster(A, D, e) {
  A.hold = true; A.face = D.pos;
  const d = dirFrom(A, D);
  shotFit(A.chestPos(), d.clone().multiplyScalar(0.8).addScaledVector(sideOf(d), 0.6), 0.08, [{ x: A.pos.x, z: A.pos.z, h: A.height || 2.4 }], { k: 30, fov: 46, min: 3 });
  flow(A, [['hug', 130, EASE.inOut, { q: -1 }], ['roar', 130, null, { q: 1.6 }]]); A.expr('shout', 1800); snd('charge');
  callout('女装怪物', '여장괴물 강림', '#ff3d8a');
  pressure(A, YD, 1.4); sparkle(A, 50);
  await wait(480);
  camFree(4);
  flow(A, [['spring', 110, EASE.inOut, { q: -1.4 }]]); await wait(120);
  const to = D.pos.clone().addScaledVector(d, -0.9);
  snd('whoosh');
  flow(A, [['smashUp', 130, null, { q: 1.4 }], ['smashUp', 80], ['smashDown', 60]]);
  await moveTo(A, to, 280, { arc: 2.0 });
  A.squash(-2);
  hitstop(120); screenFlash('w'); snd('boom'); camShake(0.9); camKick(0.5);
  const at = D.chestPos();
  for (let k = 0; k < 3; k++) ring(new V3(D.pos.x, 0.05, D.pos.z), k % 2 ? 0xffffff : 0xff3d8a, 0.3, 2.4 + k * 1.2, 520);
  debris(D.pos, 10, 1.2); dust(D.pos, 26, 1.8);
  await landHit(A, D, e, { at, color: 0xff3d8a, how: 'down', kd: 1.2, lift: 0.6 });
  flow(A, [['smashDown', 100], ['roar', 180, EASE.inOut]]);
  await wait(300); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// a 여장 stage (engine: dress): a cloud of powder and glitter, and out she steps one look further along
const DRESS_STEP = [null, ['化粧', '여장 1단계 · 화장'], ['鬘', '여장 2단계 · 가발'], ['女装', '여장 3단계 · 드레스'], ['変身', '여장 4단계 · 변신 시작'], ['怪化', '여장 5단계 · 괴물이 되어 간다'], ['女装怪物', '완전한 여장괴물']];
async function doDress(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return; }
  const lvl = e.lvl, held = A.hold;
  A.hold = true; hudTurn(e.a);
  const fw = A.forward();
  shotFit(A.chestPos(), fw.clone().multiplyScalar(0.9).addScaledVector(sideOf(fw), 0.5), 0.06, [{ x: A.pos.x, z: A.pos.z, h: A.height || 2.2 }], { k: 30, fov: 44, min: 2.6 });
  flow(A, [['hug', 200, EASE.inOut, { q: -0.6 }]]);
  for (let i = 0; i < 5; i++) { emit(DUST, { at: A.chestPos(), n: 10, speed: [0.5, 2], color: lvl >= 4 ? [0xff5fa2, 0x7a1040, 0xffd0e0] : [0xffe6ee, 0xffffff, 0xffc8d8], size: [0.3, 0.6], life: [0.5, 0.9], drag: 1.5, grav: -0.5, kind: 1 }); await wait(70); }
  A.setDress(lvl);
  flow(A, lvl >= 4 ? [['roar', 130, null, { q: 1.6 }], ['roar', 420], ['sassy', 200, EASE.inOut]] : [['twirl', 130, null, { q: 1, spin: [1, 340] }], ['twirl', 160], ['sassy', 170, EASE.inOut]]);
  A.flash(lvl >= 4 ? 0xff3d8a : YD, 0.9); snd(lvl >= 4 ? 'boom' : 'heal');
  const st = DRESS_STEP[lvl] || DRESS_STEP[6];
  callout(st[0], st[1], lvl >= 4 ? '#ff3d8a' : '#ff7aa8', lvl < 6);
  ring(new V3(A.pos.x, 0.05, A.pos.z), lvl >= 4 ? 0xff3d8a : YD, 0.3, 2.4 + lvl * 0.3, 700); sparkle(A, 30 + lvl * 6);
  if (lvl >= 4) camShake(0.2 + (lvl - 4) * 0.2);
  tag(A, '공격력 +' + Math.round(TUNE.dressAtk * lvl * 100) + '% · 방어력 +' + Math.round(TUNE.dressDef * lvl * 100) + '%' + (lvl >= TUNE.dressMax ? ' · 매 턴 체력 +' + TUNE.dressHeal : ''), '#ffd0e0', 30);
  hud(e);
  await wait(lvl >= 6 ? 900 : 650);
  A.hold = held; if (!held) go(A.stance(300));
  camFree();
}
// 오줌받아라 (her domain, engine: pee): before each blow, a stream of it over the target — one of three things, chosen afresh
async function doPee(e) {
  const A = F[e.a], D = F[e.d];
  if (!A || !D || !A.on || A.down) { hud(e); return; }
  const held = A.hold; A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  sayBubble(() => A.headPos(), '오줌받아라!', 0.42, 900);
  A.to(P.spread, 160);
  const a = A.pos.clone().add(new V3(0, 0.95 * (A.B ? A.B.h : 1), 0)).addScaledVector(dirFrom(A, D), 0.35), b = D.chestPos();
  for (let i = 0; i < 24; i++) go(wait(i * 16).then(() => {
    const m = new THREE.Mesh(SPH, addMat(0xf2d43a, 0.85)); m.scale.setScalar(0.06);
    addFx(m, 360, p => { m.position.lerpVectors(a, b, p); m.position.y += Math.sin(p * Math.PI) * 0.9; }, null);
  }));
  snd('whoosh'); await wait(560);
  emit(ADD, { at: b, n: 30, speed: [1, 3], color: [0xf2d43a, 0xfff1a0], size: [0.05, 0.12], life: [0.3, 0.6], drag: 2, grav: 4 });
  D.flash(0xf2d43a, 0.8); D.jit = 0.25;
  tag(D, '젖음 ' + Math.max(e.atk || 0, e.def || 0) + '겹 · ' + (e.atk ? '공격력 −' + Math.round(TUNE.peeAtk * e.atk * 100) + '%' : '') + (e.atk && e.def ? ' · ' : '') + (e.def ? '방어력 −' + Math.round(TUNE.peeDef * e.def * 100) + '%' : ''), '#f2d43a', 52); // (V68: the stacks so far)
  hud(e);
  await wait(260);
  A.hold = held;
}
