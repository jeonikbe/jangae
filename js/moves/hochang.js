'use strict';
/* ---------- 호창 (농구): 크로스오버, 3점슛, 덩크, and 「농구 코트」 (engine id court) ---------- */
const HC = 0x7ac943, HCO = 0xff9d3a;
// 크로스오버: left, right, left again — the target's ankles go the wrong way
async function doCross(A, D, e) {
  callout('足首', '크로스오버', CSSC.hochang, true);
  await approach(A, D, 1.6, 200);
  const d = dirFrom(A, D), s = sideOf(d);
  for (const k of [1, -1, 1]) {
    A.to(P.dribbleLow, 70);
    const b = ballMesh(0.15), from = A.pos.clone().addScaledVector(s, -k * 0.35).setY(0.6), to = A.pos.clone().addScaledVector(s, k * 0.35).setY(0.15);
    go(throwMesh(b, from, to, 90, 0, 8).then(() => { b.visible = false; }));
    await moveTo(A, A.pos.clone().addScaledVector(s, k * 0.45), 90, { ghosts: true, ghostColor: HC });
    snd('tick');
    if (!e.blocked && !e.evaded) { D.jit = 0.25; D.lockYaw = null; D.face = A.pos; }
  }
  if (e.stunned) { D.hold = true; go(D.to(P.kneel, 160)); sayBubble(() => D.headPos(), '발목…', 0.38, 900); }
  A.to(P.roundR, 80); snd('whoosh');
  await wait(70);
  await landHit(A, D, e, { color: 0xffb070, kd: e.stunned ? 0.2 : 0.7 });
  await wait(220); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 3점슛: a high arc from range; a clean one goes in with a swish
async function doThree(A, D, e) {
  callout('三点', '3점슛', CSSC.hochang, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.setProp(null);
  A.to(P.shoot, 200); await wait(200);
  A.to(P.release, 90); snd('whoosh');
  const b = ballMesh(0.17), to = e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.headPos();
  await throwMesh(b, A.handPos('r'), to, 520, 2.6, 6);
  b.visible = false;
  if (!e.blocked && !e.evaded) { ring(to, 0xffffff, 0.1, 0.9, 260, cam.pos.clone().sub(to).normalize()); if (e.swish) { callout('三点', '클린슛!', '#c4eb9f', true); snd('heal'); } }
  await landHit(A, D, e, { at: to, color: 0xffb070, kd: 0.6 });
  A.setProp('ball');
  await wait(260); camFree(4.5);
  go(A.stance(260));
}
// 덩크: up into the air, the target is the hoop
async function doDunk(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'dunk', '扣籃', '덩크');
  callout('扣籃', '덩크', CSSC.hochang);
  await approach(A, D, 1.3, 220);
  // a hoop springs up behind the target for the gag
  const d = dirFrom(A, D), hoop = hoopMesh(0.85), hp = D.pos.clone().addScaledVector(d, 0.9);
  hoop.position.copy(hp); hoop.rotation.y = Math.atan2(-d.x, -d.z);
  addFx(hoop, 1700, p => { hoop.scale.setScalar(0.85 * (p < 0.12 ? EASE.back(p / 0.12) : p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1)); });
  A.to(P.dunkUp, 140); snd('charge', 0.4);
  await moveTo(A, D.pos.clone().addScaledVector(d, -0.5), 260, { arc: 1.8, ease: EASE.out });
  A.to(P.dunkDown, 70); snd('heavy');
  const at = gojoBlock(D, A, e);
  impact({ at, blur: 0.55, chroma: 0.025, ms: 420 }); shock(at, HCO, 1.8, 380);
  ring(new V3(D.pos.x, 0.05, D.pos.z), HCO, 0.3, 3, 520); dust(D.pos, 18, 1.4); camShake(0.7);
  await landHit(A, D, e, { at, color: 0xffb070, flash: 0xffd0a0, kd: 1.2, lift: 0.2 });
  await wait(260); camFree(4);
  await hopBack(A, D, 4.6, 380);
}

/* ---------- the court itself: a wooden floor with its lines, hoops all round, stands behind them ---------- */
