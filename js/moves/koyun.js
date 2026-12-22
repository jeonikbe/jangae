'use strict';
/* ---------- (V77) 코윤 (좌파·왼손·재산몰수): (V5.9) 재산몰수, 좌파 드래프트, 탄핵, 두뇌 가속 (reading a technique, a left answering it); ---------- */
const KY = 0xc2185b, KYP = 0x9b4dff;
// 재산몰수: "재산몰수!" — a slap of the left hand, and gold runs from the target's pockets to his
async function doSeize(A, D, e) {
  callout('没収', '재산몰수', CSSC.koyun, true);
  A.hold = true; A.face = D.pos;
  await approach(A, D, e.blocked ? 1.8 : 1.3, 200, { wind: 'pokeWL' });
  flow(A, [['pokeL', 80, EASE.back], ['pokeL', 110], ['slapWL', 100, EASE.inOut]]); snd('tick');
  sayBubble(() => A.headPos(), '재산몰수!', 0.44, 1000);
  await wait(300);
  flow(A, [['slapL', 52, null, { lean: 0.6 }], ['slapFL', 130], ['receive', 200, EASE.inOut]]); snd('whoosh'); await wait(60);
  await landHit(A, D, e, { melee: true, how: 'l', color: 0xffd36b, kd: 0.35 });
  if (e.seize) {
    const from = D.chestPos(), to = A.chestPos();
    await tween(520, p => emit(ADD, { at: from.clone().lerp(to, p), n: 3, speed: [0, 0.5], color: [0xffd36b, 0xfff1b0], size: [0.05, 0.11], life: [0.3, 0.5], drag: 2 }), EASE.lin);
    tag(A, '몰수 · 주력 +' + e.seize, '#ffd36b', 52); snd('heal');
  }
  await wait(160); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
  A.hold = false;
}
// (V5.9) 좌파 드래프트 (was 좌파 레프트): a big left hook that drags a gust with it, past the target's own defence
async function doLefthook(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'lefthook', '左翼', '좌파 드래프트');
  callout('左翼', '좌파 드래프트', CSSC.koyun);
  await approach(A, D, e.blocked ? 1.9 : 1.3, 220, { wind: 'hookWL' });
  flow(A, [['hayWL', 165, EASE.inOut, { q: -1, tw: 2 }]]); snd('charge', 0.3); await wait(180);
  flow(A, [['hayL', 48, null, { lean: 1.6 }], ['hayL', 60], ['hayFL', 150], ['guard', 220, EASE.inOut]]); snd('heavy'); await wait(55);
  const at = D.chestPos();
  if (!e.blocked && !e.evaded) {
    shock(at, KY, 1.6, 360); ring(at, KYP, 0.2, 1.8, 400, dirFrom(D, A));
    emit(ADD, { at, n: 30, speed: [1.5, 4], dir: dirFrom(A, D), cone: 0.5, color: [0xffffff, 0xff9ac8, KY], size: [0.04, 0.12], life: [0.25, 0.5], drag: 2.5 }); // the draft
    impact({ at, blur: 0.4, chroma: 0.02, ms: 360 }); camShake(0.5);
  }
  await landHit(A, D, e, { at, how: 'l', color: KY, kd: 1.0, lift: 0.15 });
  await wait(240); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 두뇌 가속's answer: one quick left (the reading itself is doBrain)
async function doCounter(A, D, e) {
  tag(A, '두뇌 가속 · 왼손 반격', CSSC.koyun, 78);
  await doMelee(A, D, e);
}
// 두뇌 가속 (was 브레인 악셀): he saw it coming — the technique never happens
async function doBrain(e) {
  const A = F[e.a], D = (e.shk && shikiBody(e.shk)) || F[e.d]; // (V7.1) 최홍림's blow read: it is 최홍림 who stops
  if (!A || !A.on) { hud(e); return wait(200); }
  hudTurn(e.a);
  callout('加速', '두뇌 가속', CSSC.koyun, true); snd('zap');
  const h = A.headPos();
  ring(h, 0xff7ab0, 0.1, 1.2, 420, cam.pos.clone().sub(h).normalize());
  emit(ADD, { at: h, n: 24, speed: [0.4, 1.6], color: [0xff7ab0, 0xffffff], size: [0.04, 0.1], life: [0.3, 0.6], drag: 2 });
  if (D && D.on) A.face = D.pos;
  if (!A.down) flow(A, [['think', 130, EASE.inOut], ['think', 380], [A.base, 190, EASE.inOut]]);
  sayBubble(() => A.headPos(), '읽었어.', 0.42, 900);
  if (D && D.on && !D.down) { if (!D.trance) flow(D, [['spring', 110, EASE.inOut], ['recoil', 130, null, { lean: -1 }], ['stagger', 220, EASE.inOut], [D.base, 220, EASE.inOut]]); D.jit = 0.3; D.expr('hurt', 700); tag(D, '「' + META[e.mv].ko + '」 읽힘 · 취소', '#ff9ac8', 26); sayBubble(() => D.headPos(), '어…?', 0.36, 800, null, 0.3); }
  hud(e);
  await wait(700);
}
// (V7.4, the user) a judge's gavel, held level: the handle runs along +z from the wrist end, the head stands across its far end
const GAVEL_L = 1.9;
function gavelMesh() {
  const g = new THREE.Group(), wood = gagMat(0x7a4420), dark = gagMat(0x4a2814), gold = gagMat(0xd4a23a), add = (geo, m, y, z, k) => { const p = outlined(geo, m, k || 1.05); p.position.set(0, y, z); g.add(p); return p; };
  add(new THREE.CylinderGeometry(0.075, 0.1, GAVEL_L, 12), dark, 0, GAVEL_L / 2, 1.08).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.72, 22), wood, 0, GAVEL_L);
  for (const y of [-0.46, 0.46]) add(new THREE.CylinderGeometry(0.46, 0.46, 0.2, 22), wood, y, GAVEL_L); // the two striking faces
  for (const y of [-0.33, 0, 0.33]) add(new THREE.CylinderGeometry(0.43, 0.43, 0.06, 22), gold, y, GAVEL_L, 1.02);
  g.rotation.order = 'YXZ';
  return g;
}
// (V5.9; V7.4) 탄핵: "탄핵합니다." — a judge's gavel over their head comes down three times, 탕 탕 탕, and the third is the sentence.
// For a while the target's increases count for nothing
async function doImpeach(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'impeach', '弾劾', '탄핵');
  callout('弾劾', '탄핵', CSSC.koyun, true);
  A.hold = true; A.face = D.pos;
  const d = dirFrom(A, D), s = sideOf(d), H = D.height || 2, clean = !e.blocked && !e.evaded;
  shotFit(D.pos.clone().addScaledVector(d, -1).setY(H * 0.95), s.clone().multiplyScalar(cam.side > 0 ? 1 : -1).addScaledVector(d, -0.55), 0.08, [boxOf(A), { x: D.pos.x, z: D.pos.z, h: H + 2.5 }], { k: 4.5, fov: 46 });
  flow(A, [['pokeWL', 80, EASE.inOut], ['pokeL', 90, EASE.back], ['pokeL', 60], ['bonkWL', 110, EASE.inOut]]); snd('tick');
  sayBubble(() => A.headPos(), '탄핵합니다.', 0.44, 1000);
  const g = gavelMesh(), hitY = H + 0.62, UP = -1.05; // level, its lower face is on their head
  g.position.copy(D.pos).addScaledVector(d, -GAVEL_L).setY(hitY); g.rotation.set(UP, Math.atan2(d.x, d.z), 0);
  if (e.blocked) g.position.addScaledVector(d, -0.95); // (off the shield)
  const fx = addFx(g, 8000, (p, dt, f) => { g.scale.setScalar(Math.min(1, 0.05 + f.t / 0.16)); }); // (it is there until the last blow is done)
  snd('whoosh'); if (clean && !D.down && !D.trance) flow(D, [['hurtUp', 130, EASE.inOut], ['cover', 170]]); // (sees it coming)
  await wait(380);
  const top = () => D.pos.clone().setY(H + 0.1);
  for (let i = 0; i < 3; i++) {
    const last = i === 2;
    flow(A, [['bonkWL', last ? 130 : 85, EASE.inOut], ['bonkL', 70, EASE.in2, { q: -1 }], ['bonkL', 90]]); // his left hand beats time
    const from = g.rotation.x, up = last ? UP - 0.25 : UP * 0.8;
    await tween(last ? 170 : 110, p => { g.rotation.x = lerp(from, up, p); }, EASE.out2);
    await tween(last ? 85 : 75, p => { g.rotation.x = lerp(up, 0, p); }, EASE.in2);
    snd('gavel'); sayBubble(() => g.position.clone().addScaledVector(d, GAVEL_L).setY(hitY + 0.75), '탕!', last ? 0.62 : 0.46, last ? 700 : 340);
    ring(top(), 0xffd36b, 0.2, last ? 2.4 : 1.4, last ? 420 : 280); sparks(top(), 0xffd36b, last ? 18 : 8, last ? 1.1 : 0.6); camShake(last ? 0.55 : 0.22);
    if (clean) { D.squash(last ? -2.2 : -1.3); D.jit = 0.2; if (!last && !D.down && !D.trance) flow(D, [['hurtDown', 45], ['cover', 120, EASE.inOut]]); }
    if (!last) { hitstop(40); await wait(70); }
  }
  if (clean) { shock(D.chestPos(), KY, 1.4, 320); impact({ at: D.chestPos(), blur: 0.35, chroma: 0.018, ms: 300 }); ring(new V3(D.pos.x, 0.05, D.pos.z), 0xd4a23a, 0.4, 2.6, 420); snd('heavy'); }
  go(wait(200).then(() => tween(180, p => { g.rotation.x = lerp(0, UP, p); g.scale.setScalar(Math.max(0.01, 1 - p)); }, EASE.in2)).then(() => { fx.life = fx.t; })); // lifted off and gone
  fx.update = null;
  await landHit(A, D, e, { at: e.blocked ? goalAt(A, D, e) : D.chestPos(), how: 'down', color: KY, kd: 0.6 });
  if (e.impeach) { tag(D, '탄핵 · ' + e.impeach + '턴 증가 무효', '#ff9ac8', 26); D.jit = 0.25; }
  await wait(280); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
