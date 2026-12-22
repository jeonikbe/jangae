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
// (V5.9) 탄핵: a huge gavel drops out of the sky on the target; for a while its increases count for nothing
async function doImpeach(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'impeach', '弾劾', '탄핵');
  callout('弾劾', '탄핵', CSSC.koyun);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4.2);
  flow(A, [['pokeWL', 80, EASE.inOut], ['pokeL', 90, EASE.back], ['pokeL', 40], ['bonkWL', 105, EASE.inOut]]); snd('tick');
  sayBubble(() => A.headPos(), '탄핵합니다.', 0.44, 1000);
  await wait(320);
  const g = new THREE.Group(), head = outlined(new THREE.CylinderGeometry(0.42, 0.42, 1.2, 18), gagMat(0x6b3a1e), 1.06), band = outlined(new THREE.CylinderGeometry(0.44, 0.44, 0.16, 18), gagMat(0xd4a23a), 1.04), grip = outlined(new THREE.CylinderGeometry(0.08, 0.1, 1.5, 10), gagMat(0x4a2814), 1.06);
  head.rotation.z = Math.PI / 2; band.rotation.z = Math.PI / 2; grip.position.y = 0.8; g.add(head, band, grip);
  const top = D.pos.clone().add(new V3(0, D.height + 4.5, 0)), hit = D.pos.clone().add(new V3(0, D.height + 0.35, 0));
  flow(A, [['bonkWL', 130, null, { q: 1 }], ['bonkL', 110, EASE.in2, { q: -1.4 }], ['bonkL', 200], ['receive', 220, EASE.inOut]]); snd('whoosh'); // his arm brings it down
  await throwMesh(g, top, hit, 260, 0, 0);
  const at = D.chestPos();
  if (!e.blocked && !e.evaded) {
    ring(new V3(D.pos.x, 0.05, D.pos.z), 0xd4a23a, 0.4, 2.6, 420); shock(at, KY, 1.4, 320); sparks(at, 0xffd36b, 14, 1);
    impact({ at, blur: 0.35, chroma: 0.018, ms: 300 }); camShake(0.55); snd('heavy');
  }
  g.visible = false;
  await landHit(A, D, e, { at, how: 'down', color: KY, kd: 0.6 });
  if (e.impeach) { tag(D, '탄핵 · ' + e.impeach + '턴 증가 무효', '#ff9ac8', 26); D.jit = 0.25; }
  await wait(240); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
