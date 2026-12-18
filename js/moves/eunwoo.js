'use strict';
/* ---------- (V6.1) 은우 (극우청년, unreleased): 확성기 (doMelee), 멸공, 애국 행진 (기본 공격만), 계엄령 (정지) ---------- */
const EW = 0x1f3c88, EWR = 0xd32f2f, EWW = 0xe8eefc;
// small flags on poles that march past the target
function marchFlags(A, D, n) {
  const dir = dirFrom(A, D), side = new V3(-dir.z, 0, dir.x);
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    const pole = outlined(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), gagMat(0x6b5a44), 1.05); pole.position.y = 0.45; g.add(pole);
    const flag = outlined(new THREE.BoxGeometry(0.34, 0.22, 0.01), gagMat(i % 2 ? EWR : EW), 1.04); flag.position.set(0.17, 0.78, 0); g.add(flag);
    const from = D.pos.clone().addScaledVector(side, -2.4 + i * 0.25).addScaledVector(dir, -0.6 + (i % 3) * 0.45), to = from.clone().addScaledVector(side, 4.8);
    g.position.copy(from); g.rotation.y = Math.atan2(side.x, side.z);
    addFx(g, 1500, p => { g.position.lerpVectors(from, to, p); g.position.y = Math.abs(Math.sin(p * 20 + i)) * 0.08; flag.rotation.y = Math.sin(p * 30 + i) * 0.3; });
  }
}
// 멸공: a shout, then a straight punch
async function doAnticom(A, D, e) {
  callout('', '멸공', CSSC.eunwoo, true);
  A.hold = true; A.face = D.pos; meleeCam(A, D);
  A.expr('shout', 900); sayBubble(() => A.headPos(), '멸공!', 0.42, 800); snd('charge', 0.25);
  await approach(A, D, 0.95, 180);
  A.to(P.roundR, 90); snd('whoosh'); await wait(80);
  if (!e.blocked && !e.evaded) { sparks(D.chestPos(), EWR, 22, 1); sparks(D.chestPos(), EW, 14, 1); }
  await landHit(A, D, e, { melee: true, color: EWW, kd: 0.7 });
  await wait(180); camFree(4.5);
  await hopBack(A, D, 4.6, 320);
}
// 애국 행진: a column of flags sweeps through; caught in it, the target can only swing back
async function doMarch(A, D, e) {
  callout('', '애국 행진', CSSC.eunwoo, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4.5);
  A.to(P.singFist, 200); sayBubble(() => A.headPos(), '행진 시작!', 0.4, 900); snd('turn');
  marchFlags(A, D, 7);
  for (let i = 0; i < 4; i++) go(wait(i * 160).then(() => { snd('land'); dust(D.pos, 4, 0.6); }));
  await wait(620);
  await landHit(A, D, e, { at: D.chestPos(), color: EWW, kd: 0.6 });
  if (e.burn) sayBubble(() => D.headPos(), '대열에 휩쓸렸어…', 0.36, 900);
  await wait(260); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// 계엄령: read out through the megaphone; the ground rings and everything stops
async function doMartial(A, D, e) {
  if (!e.copied && !seenCut.has('eunwooMl')) { seenCut.add('eunwooMl'); await cutin('eunwoo', '', '계엄령', 'eunwoo', teamOfFighter(A.id) === 1); }
  callout('', '계엄령', CSSC.eunwoo);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 5);
  A.to(P.singFist, 220); A.expr('shout', 1600); snd('domain');
  sayBubble(() => A.headPos(), '지금부터 계엄령을 선포한다!', 0.42, 1300);
  for (let i = 0; i < 4; i++) go(wait(i * 150).then(() => ring(A.headPos(), i % 2 ? EWR : EW, 0.2, 2.2, 480, dirFrom(A, D))));
  await wait(560);
  ring(new V3(D.pos.x, 0.05, D.pos.z), EWR, 0.3, 2.6, 520); lightPulse(D.chestPos(), EWR, 2.5, 500);
  if (!e.blocked && !e.evaded) { screenFlash('w'); camShake(0.6); }
  await landHit(A, D, e, { at: D.chestPos(), color: EWW, kd: 0.8 });
  if (e.stunned) sayBubble(() => D.headPos(), '…움직일 수가 없어', 0.36, 1000);
  await wait(260); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
