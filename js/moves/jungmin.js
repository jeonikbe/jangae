'use strict';
/* ---------- (V7.3) 중민 (축구부 서포터): 리프팅 (doMelee), 스루패스 (어시스트), 쿨링 브레이크 (doSpray, an event of its own), 택배 크로스 ---------- */
const JM = 0x2457d6, JMH = 0xa8c0ff; // (V8.3) the blue of 규언 and 재원
// the ball that comes off the enemy and runs on: one to every teammate, or back to 중민 himself when he is alone (V8.3: beside others he just lights up with them)
async function assistBall(A, D, e, id) {
  const M = F[id]; if (!M || !M.on || M.down) return;
  if (M === A && e.assistTo.length > 1) await wait(300);
  else {
    const b = soccerMesh(0.13), from = D.chestPos(), d = dirFrom(M, D), to = M.pos.clone().addScaledVector(d, 0.4).setY(0.16);
    await throwMesh(b, from, to, 300, 0.7, 9);
    b.visible = false; snd('tick');
  }
  if (M !== A) { flow(M, [['juggle', 90], ['settle', 130], [M.base, 220, EASE.inOut]]); sayBubble(() => M.headPos(), '나이스!', 0.38, 700); } // (중민 himself is still in the middle of his own move)
  ring(new V3(M.pos.x, 0.05, M.pos.z), JMH, 0.3, 1.5, 420);
  emit(ADD, { at: M.pos.clone().add(new V3(0, 0.4, 0)), n: 22, speed: [0.6, 2], dir: UPV, cone: 0.5, color: [JMH, JM, 0xffffff], size: [0.05, 0.12], life: [0.4, 0.7], drag: 1.5, grav: -1 });
  tag(M, '어시스트 · 다음 공격력 +' + Math.round(TUNE.assistAtk * 100) + '%', JMH_CSS, 52);
  if (id === 'jaegyu' && e.assistAura !== undefined) tag(M, 'AURA +' + TUNE.assistAura + ' → ' + e.assistAura, '#a8c0ff', 78);
  if (id === 'jaegyuJ' && e.assistHype) tag(M, '신남!', '#ffe27a', 78);
}
const JMH_CSS = '#a8c0ff';
// 스루패스: side-footed into the enemy, and off them to everyone who is running
async function doJmPass(A, D, e) {
  callout('', '스루패스', CSSC.jungmin, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), foot = A.pos.clone().addScaledVector(d, 0.4).setY(0.14), b = soccerMesh(0.13), to = goalAt(A, D, e);
  layBall(A, b, foot);
  sayBubble(() => A.headPos(), '뛰어!', 0.4, 700);
  flow(A, [['shinW', 45, EASE.inOut], ['shin', 41], ['shin', 110], ['passF', 240, EASE.inOut]]); snd('whoosh'); await wait(90);
  await kickTo(b, foot, to, 280, 0.35, 9);
  b.visible = false;
  for (const id of e.assistTo || []) go(assistBall(A, D, e, id)); // the ball runs on while the blow lands
  await landHit(A, D, e, { at: to, how: 'gut', color: JMH, kd: 0.4 });
  await wait(e.assistTo ? 420 : 220); camFree(4.5); A.setProp(A.s.prop || null);
  go(A.stance(260)); A.hold = false;
}
// a parcel: a cardboard box taped shut, a label on it
function parcelMesh() {
  const g = new THREE.Group(), add = (x, y, z, c, py, k) => { const m = outlined(GAG_BOX, gagMat(c), k || 1.04); m.scale.set(x, y, z); m.position.y = py || 0; g.add(m); return m; };
  add(0.5, 0.36, 0.44, 0xc8935a);
  for (const [x, y, z, c, py, pz] of [[0.09, 0.366, 0.446, 0xf0dcae, 0, 0], [0.2, 0.13, 0.45, 0xffffff, 0.02, 0]]) { const m = new THREE.Mesh(GAG_BOX, gagMat(c)); m.scale.set(x, y, z); m.position.set(c === 0xffffff ? 0.12 : 0, py, pz); g.add(m); }
  return g;
}
// 택배 크로스: whipped up out of the picture, and what comes down on their head is a parcel, delivered to the door
async function doJmCross(A, D, e) {
  if (!e.copied && !seenCut.has('jungminCross')) { seenCut.add('jungminCross'); await cutin('jungmin', '', '택배 크로스', 'jungmin', teamOfFighter(A.id) === 1); }
  callout('', '택배 크로스', CSSC.jungmin);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), foot = A.pos.clone().addScaledVector(d, 0.45).setY(0.16), b = soccerMesh(0.14), H = D.height || 2;
  layBall(A, b, foot);
  flow(A, [['settle', 90, EASE.inOut], ['kickW', 190, EASE.inOut, { q: -0.6 }]]); await wait(290);
  flow(A, [['kick', 52, null, { lean: 0.8 }], ['kick', 90], ['kickF', 150], ['passF', 260, EASE.inOut]]); snd('whoosh'); await wait(60);
  snd('heavy'); streaks(foot, JMH, 10, 1.0, UPV); ring(new V3(foot.x, 0.05, foot.z), JMH, 0.2, 1.8, 360); dust(foot, 8, 0.8);
  sayBubble(() => A.headPos(), '택배요~', 0.44, 1000);
  const over = D.pos.clone().addScaledVector(d, e.blocked ? -0.9 : 0).setY(H + 4.4);
  await kickTo(b, foot, over, 420, 1.2, 16); b.visible = false;
  // the parcel falls straight down on them
  const box = parcelMesh(), land = D.pos.clone().addScaledVector(d, e.blocked ? -0.9 : 0).setY(H + 0.1);
  if (!e.blocked && !e.evaded && !D.down && !D.trance) flow(D, [['hurtUp', 90, EASE.inOut], ['cover', 120]]); // (sees it coming)
  await throwMesh(box, over, land, 240, 0, 4); box.visible = false;
  if (!e.evaded) {
    // it bursts open: cardboard everywhere, and the ball hops off
    const at = land.clone();
    emit(DUST, { at, n: 26, speed: [1.5, 4.5], color: [0xc8935a, 0xf0dcae, 0x8a5f36], size: [0.08, 0.2], life: [0.5, 0.9], grav: 7, kind: 1 });
    shock(at, JMH, 1.4, 320); sparks(at, 0xffffff, 18, 1); camShake(0.45); snd('boom');
    const b2 = soccerMesh(0.14); go(throwMesh(b2, at, D.pos.clone().addScaledVector(sideOf(d), 1.8).setY(0.14), 520, 0.6, 9).then(() => { b2.visible = false; }));
  }
  await landHit(A, D, e, { at: e.blocked ? goalAt(A, D, e) : D.chestPos(), how: 'down', color: JMH, kd: 0.8 });
  // 주력 for everyone on his side
  for (const [id, g] of e.teamCe || []) { const M = F[id]; if (!M || !M.on || M.down) continue;
    emit(ADD, { at: M.chestPos(), n: 18, speed: [0.5, 1.8], dir: UPV, cone: 0.7, color: [JMH, 0x8fd3ff, 0xffffff], size: [0.05, 0.12], life: [0.4, 0.7], drag: 1.5 });
    tag(M, '주력 +' + g, '#8fd3ff', 26); }
  await wait(300); camFree(4.5); A.setProp(A.s.prop || null);
  go(A.stance(260)); A.hold = false;
}
// 쿨링 브레이크 (V7.4; was 마법 스프레이): he runs over (or bends down to his own knee), a white cloud of it, and it doesn't hurt any more
async function doSpray(e) {
  const A = F[e.a], D = F[e.d] || A, self = D === A;
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  hudTurn(e.a); callout('', '쿨링 브레이크', CSSC.jungmin, true);
  A.hold = true;
  try {
    if (!self) {
      A.face = D.pos;
      const d = dirFrom(A, D), gap = 1.35, far = A.pos.distanceTo(D.pos);
      if (far > gap + 0.2) await moveTo(A, D.pos.clone().addScaledVector(d, -gap), clamp(far * 130, 180, 520), { ease: EASE.inOut });
    }
    // a closer look, from the open side (in front of him; for a teammate from where the enemies stand, so nobody is in the way)
    if (self) { const fw = A.forward(); shotFit(A.chestPos().add(new V3(0, -0.2, 0)), fw.clone().multiplyScalar(0.8).addScaledVector(sideOf(fw), 0.6), 0.1, [A.pos], { k: 5, fov: 44, min: 3 }); }
    else { const mid = A.pos.clone().lerp(D.pos, 0.5), s = sideOf(dirFrom(A, D)); if (s.dot(mid) > 0) s.negate(); shotFit(mid.setY(1), s, 0.12, [boxOf(A), boxOf(D)], { k: 5, fov: 44, min: 3 }); }
    A.setProp('spray'); snd('tick');
    flow(A, self ? [['sprayS', 170, EASE.inOut], ['sprayS', 640], ['spring', 90, EASE.inOut]] : [['sprayT', 150, EASE.inOut], ['sprayT', 700]]);
    await wait(170);
    const to = self ? A.pos.clone().addScaledVector(A.forward(), 0.3).setY(0.5) : D.chestPos();
    go(tween(520, () => { const from = A.handPos('r'), v = to.clone().sub(from); if (v.lengthSq() < 1e-4) return; emit(DUST, { at: from, n: 2, speed: [1.4, 3], dir: v.normalize(), cone: 0.3, color: [0xdfe8f6, 0xc9d8ee], size: [0.08, 0.2], life: [0.35, 0.7], drag: 2.4, kind: 1 }); }, EASE.lin));
    for (let i = 0; i < 2; i++) { snd('whoosh'); sayBubble(() => A.handPos('r'), '칙!', 0.3, 260); await wait(230); }
    lightPulse(D.chestPos(), 0x7dffb2, 2, 500); snd('heal');
    for (const [id, heal, clear] of e.all) { // (V8.3) the cloud reaches his whole side
      const M = F[id]; if (!M || !M.on || M.down) continue;
      if (M !== D) emit(DUST, { at: M.chestPos(), n: LITE ? 6 : 14, speed: [0.5, 1.6], color: [0xdfe8f6, 0xc9d8ee], size: [0.08, 0.2], life: [0.35, 0.7], drag: 2.4, kind: 1 });
      healFx(M, 0x7dffb2);
      if (heal) num(M.chestPos(), '+' + heal, 'heal');
      if (clear) tag(M, '나쁜 상태 해제', '#bfffd8', 26);
      if (M !== A && !M.trance && !M.hold) flow(M, [['spring', 110, EASE.inOut], ['heal', 200, null, { q: 1 }], [M.base, 240, EASE.inOut]]);
    }
    hud(e);
    await wait(420);
  } finally { A.setProp(A.s.prop || null); } // (cut short by 결과로 too: the ball back in his hand)
  camFree(4);
  go(A.stance(280)); A.hold = false; // (he jogs back to his place by himself: stage.js formation)
}
