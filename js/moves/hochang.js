'use strict';
/* ---------- 호창 (농구): 크로스오버, 3점슛, 덩크, and 「농구 코트」 (engine id court) ---------- */
const HC = 0x7ac943, HCO = 0xff9d3a;
// 크로스오버: left, right, left again — the target's ankles go the wrong way
async function doCross(A, D, e) {
  callout('足首', '크로스오버', CSSC.hochang, true);
  await approach(A, D, 1.6, 200, { wind: 'dribbleLow' });
  const d = dirFrom(A, D), s = sideOf(d);
  A.setProp(null); // (one ball: the one on the floor)
  for (const k of [1, -1, 1]) {
    flow(A, [[k > 0 ? 'dribbleLowL' : 'dribbleLow', 60, null, { tw: k * 3 }]]);
    const b = ballMesh(0.15), from = A.pos.clone().addScaledVector(s, -k * 0.35).setY(0.6), to = A.pos.clone().addScaledVector(s, k * 0.35).setY(0.15);
    go(throwMesh(b, from, to, 90, 0, 8).then(() => { b.visible = false; }));
    await moveTo(A, A.pos.clone().addScaledVector(s, k * 0.45), 90, { ghosts: true, ghostColor: HC });
    snd('tick');
    if (!e.blocked && !e.evaded) { D.jit = 0.25; D.lockYaw = null; D.face = A.pos; flow(D, [[k > 0 ? 'dodge' : 'dodgeL', 80]]); } // (sent the wrong way)
  }
  if (e.stunned) { D.hold = true; flow(D, [['trip', 60], ['knee', 110]]); sayBubble(() => D.headPos(), '발목…', 0.38, 900); }
  A.setProp('ball');
  flow(A, [['elbow', 58, null, { lean: 1 }], ['elbowF', 150], ['dribbleLow', 200, EASE.inOut]]); snd('whoosh');
  await wait(70);
  await landHit(A, D, e, { color: 0xffb070, how: 'r', kd: e.stunned ? 0.2 : 0.7 });
  await wait(220); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 3점슛: a high arc from range; a clean one goes in with a swish
async function doThree(A, D, e) {
  callout('三点', '3점슛', CSSC.hochang, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  flow(A, [['dribbleLow', 80, EASE.inOut, { q: -1.2 }], ['setShot', 115, EASE.inOut]]); await wait(200);
  const from = A.handPos('r'); A.setProp(null); // (in his hands until it leaves them)
  flow(A, [['release', 75, null, { q: 1.6, hop: [0.34, 340] }], ['release', 330], ['settle', 160, EASE.inOut]]); snd('whoosh');
  const b = ballMesh(0.17), to = e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.headPos();
  await throwMesh(b, from, to, 520, 2.6, 6);
  b.visible = false;
  if (!e.blocked && !e.evaded) { ring(to, 0xffffff, 0.1, 0.9, 260, cam.pos.clone().sub(to).normalize()); if (e.swish) { callout('三点', '클린슛!', '#c4eb9f', true); snd('heal'); } }
  await landHit(A, D, e, { at: to, how: 'down', color: 0xffb070, kd: 0.6 });
  A.setProp('ball');
  await wait(260); camFree(4.5);
  go(A.stance(260));
}
// 덩크: up into the air, the target is the hoop
async function doDunk(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'dunk', '扣籃', '덩크');
  callout('扣籃', '덩크', CSSC.hochang);
  await approach(A, D, 1.3, 220, { wind: 'spring' });
  // a hoop springs up behind the target for the gag
  const d = dirFrom(A, D), hoop = hoopMesh(0.85), hp = D.pos.clone().addScaledVector(d, 0.9);
  hoop.position.copy(hp); hoop.rotation.y = Math.atan2(-d.x, -d.z);
  addFx(hoop, 1700, p => { hoop.scale.setScalar(0.85 * (p < 0.12 ? EASE.back(p / 0.12) : p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1)); });
  flow(A, [['dunkUp', 110, null, { q: 1.6 }], ['dunkUp', 90], ['dunkHit', 55, EASE.in2]]); snd('charge', 0.4);
  await moveTo(A, D.pos.clone().addScaledVector(d, e.blocked ? -1.5 : -0.85), 260, { arc: 1.8, ease: EASE.out });
  A.squash(-1.8); snd('heavy');
  const at = gojoBlock(D, A, e);
  impact({ at, blur: 0.55, chroma: 0.025, ms: 420 }); shock(at, HCO, 1.8, 380);
  ring(new V3(D.pos.x, 0.05, D.pos.z), HCO, 0.3, 3, 520); dust(D.pos, 18, 1.4); camShake(0.7);
  await landHit(A, D, e, { at, color: 0xffb070, flash: 0xffd0a0, how: 'down', kd: 1.2, lift: 0.2 });
  flow(A, [['dunkDown', 90], ['huff', 160, EASE.inOut]]);
  await wait(260); camFree(4);
  await hopBack(A, D, 4.6, 380);
}

/* ---------- the court itself: a wooden floor with its lines, hoops all round, stands behind them ---------- */
