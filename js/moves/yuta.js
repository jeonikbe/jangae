'use strict';
/* ---------- 홍림: the small one (고함, 점프 어퍼컷, 우유 원샷 거인, 163의 분노) ---------- */
// 「내려다보지 마」: a shout so loud the rings of it knock the target stiff
async function doSpeech(A, D, e) {
  A.hold = true; A.face = D.pos; flow(A, [['shoutW', 70, EASE.inOut, { q: 1 }], ['shoutF', 60, null, { lean: 1.4, q: -0.6 }], ['shoutF', 260], ['huff', 220, EASE.inOut]]); A.expr('shout', 900);
  rangedCam(A, D);
  callout('見下すな', '「내려다보지 마」', '#c49bff');
  snd('zap');
  const from = A.headPos(), d = D.chestPos().sub(from).normalize();
  for (let i = 0; i < 5; i++) { const p = from.clone().lerp(D.chestPos(), (i + 1) / 6); ring(p, i % 2 ? 0xffffff : 0xc49bff, 0.2, 1.0 + i * 0.2, 420, d); camShake(0.12); await wait(50); }
  if (e.blocked) { barrier(D, A.chestPos()); snd('block'); tag(D, '방패가 고함을 막았다', CSSC.gojo, 26); }
  else if (e.evaded) { if (e.goalSave) goalBlock(D); else evade(D, A); }
  if (!e.blocked && !e.evaded && e.dmg > 0) { // the shout hurts too (since V46): its number, a flinch
    const T = (e.sub && shikiBody(e.sub)) || D;
    T.flash(0xffffff, 0.8); if (T.hitReact) T.hitReact(d, 0.6); sparks(T.chestPos(), 0xc49bff, 14, 0.7); snd('hit');
    num(T.chestPos(), '−' + e.dmg, e.dmg >= 150 ? 'big' : '');
    if (e.gap) tag(D, '미세한 틈새 · 모든 방어 무시', CSSC.yuta, 52);
    let dy = 78; replyFx(A, D, e, T.chestPos(), d, (txt, c) => { tag(D, txt, c, dy); dy += 26; });
  }
  if (e.blocked || e.evaded) { /* nothing held */ }
  else if (e.bound) {
    const held = D.hold; D.hold = true; go(D.to(P.bound, 200)); D.flash(0xc49bff, 0.8);
    for (let k = 0; k < 3; k++) { const at = D.pos.clone().add(new V3(0, 0.6 + k * 0.45, 0)); ring(at, 0xa66cff, 0.9, 0.55, 900); }
    tag(D, '기세에 눌림 · ' + e.bound + '턴 동안 기본 공격과 반전술식만', '#c49bff', 26);
    await wait(500); D.hold = held; if (!D.down) go(D.stance(300));
  } else if (!e.sub && !(e.s && e.s[e.d] && e.s[e.d].hp <= 0)) tag(D, '버텨 냈다', '#ffffff', 26); // (a fallen target, or 대하율 taking it, held nothing out)
  hud(e);
  await wait(300); go(A.stance(280));
}
// 점프 어퍼컷: a crouch, a spring off the floor, a fist under the chin that sends the target up
async function doRika(A, D, e) {
  callout('跳躍', '점프 어퍼컷', '#c49bff', true);
  A.hold = true; A.face = D.pos;
  meleeCam(A, D);
  await approach(A, D, e.blocked ? 1.6 : A.giant ? 1.2 : 0.85, 200, { ghost: 0xc49bff, wind: 'spring' });
  flow(A, [['upW', 135, EASE.inOut, { q: -1.4 }]]); snd('charge', 0.3); await wait(150);
  ring(new V3(A.pos.x, 0.04, A.pos.z), 0xc49bff, 0.2, 1.4, 300); dust(A.pos, 8, 0.8);
  flow(A, [['upF', 90, null, { q: 1.8 }], ['upF', 210], ['reach', 110, EASE.inOut], ['brake', 110, null, { q: -1.2 }]]); snd('whoosh');
  const h = A.giant ? 0.6 : 1.1;
  go(tween(420, p => { A.pos.y = Math.sin(p * Math.PI) * h; }).then(() => { A.pos.y = 0; }));
  await wait(120);
  const at = gojoBlock(D, A, e);
  hitstop(80); snd('heavy');
  shock(at, 0xc49bff, 1.8, 360); ring(at, 0xffffff, 0.1, 1.3, 280, UPV);
  emit(ADD, { at, n: 30, speed: [2, 6], dir: UPV, cone: 0.5, color: [0xd8c4ff, 0xffffff], size: [0.05, 0.14], life: [0.2, 0.5], drag: 3 });
  impact({ at, blur: 0.5, chroma: 0.018, ms: 380 });
  await landHit(A, D, e, { at, color: 0xd8c4ff, how: 'up', kd: 1.2, lift: 1.1 });
  await wait(260); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 163의 분노: the giant raises a foot and brings it down; the floor rolls in a wave to the target
async function doBeam(A, D, e) {
  letterbox(true);
  await cutinOnce(A.id, 'beam', '百六十三', '163의 분노');
  const d = dirFrom(A, D);
  A.hold = true; A.face = D.pos; A.expr('shout', 1600);
  shotFit(A.pos.clone().lerp(D.pos, 0.35).add(new V3(0, 1.6, 0)), d.clone().multiplyScalar(-0.7).addScaledVector(sideOf(d), 0.75), 0.12, [A.pos, D.pos, { x: A.pos.x, z: A.pos.z, h: 4.2 }], { k: 3, fov: 52 });
  flow(A, [['huff', 170, EASE.inOut, { q: -0.6 }], ['stompUp', 260, EASE.inOut, { q: 0.9 }]]); snd('charge', 0.9);
  num(A.headPos().add(new V3(0, 0.6, 0)), '163!', 'big');
  await tween(700, p => { if (Math.random() < 0.3) emit(ADD, { at: A.pos.clone().add(new V3(rnd(-1, 1), 0.1, rnd(-1, 1))), n: 2, speed: [0.5, 2], dir: UPV, cone: 0.3, color: [0xc49bff, 0xffffff], size: [0.06, 0.14], life: [0.3, 0.6], grav: -1 }); if (Math.random() < 0.12) camShake(0.15 + p * 0.25); });
  callout('百六十三', '163의 분노', '#c49bff');
  flow(A, [['stompDown', 70, EASE.in2, { q: -2 }], ['stompDown', 240], ['shoutF', 260, EASE.inOut]]); await wait(80);
  hitstop(150); screenFlash('w'); snd('boom'); snd('heavy');
  const foot = new V3(A.pos.x, 0, A.pos.z).addScaledVector(d, 0.6);
  footprint(foot, A.B.h * 0.9); dust(foot, 30, 2.2); shock(foot.clone().setY(0.4), 0xc49bff, 3, 500);
  ring(new V3(foot.x, 0.05, foot.z), 0xd8c4ff, 0.6, 5, 700); camShake(1.2);
  // the shock runs along the floor to the target
  camFree(5);
  const end = e.evaded ? D.pos.clone().addScaledVector(sideOf(d), 1.4) : D.pos.clone();
  groundCut(foot, new V3(end.x, 0, end.z).addScaledVector(d, 2), 0xa66cff, 1.4, 1400);
  for (let i = 1; i <= 7; i++) { const pt = foot.clone().lerp(end, i / 7); go(wait(i * 40).then(() => { debris(pt, 4, 1.1); dust(pt, 6, 1.2); ring(new V3(pt.x, 0.05, pt.z), 0xc49bff, 0.2, 1.4, 360); })); }
  await wait(300);
  const at = end.clone().setY(1.1);
  shock(at, 0xa66cff, 4, 700); ring(new V3(end.x, 0.05, end.z), 0xd8c4ff, 0.5, 5, 700);
  debris(end, 18, 1.6); dust(end, 20, 1.5); impact({ at, blur: 1.1, chroma: 0.034, ms: 760 }); camShake(1.0);
  await landHit(A, D, e, { at, color: 0xd8c4ff, kd: 3.4, lift: 1.2, flash: 0xd8c4ff });
  letterbox(false); camFree(4);
  await wait(420); go(A.stance(300));
}
// 따라 하기: the giant copies what the target just did, twice the size
async function doCopy(A, D, e) {
  callout('模倣', '따라 하기 · ' + META[e.src].kr, '#c49bff');
  A.flash(0xc49bff, 0.8);
  flow(A, [[D.base, 200, EASE.inOut], [D.base, 60], ['spring', 100, EASE.inOut]]); // the other one's stance first
  emit(ADD, { at: A.headPos(), n: 30, speed: [0.5, 2], color: [0xd8c4ff, 0xffffff], size: [0.05, 0.12], life: [0.4, 0.7], drag: 2 });
  if (A.giant) tag(A, '거인 크기로 따라 했다', '#d8c4ff', 52);
  await wait(380);
  const e2 = Object.assign({}, e, { mv: e.src, copied: true });
  const fn = ACT_FX[e.src];
  if (fn) await fn(A, D, e2); else await landHit(A, D, e2);
  A.setProp(null);
}

// 큰 놈 사냥: right after his attack (not as a giant) 홍림 mutters 「앙잉..」 and kicks the shin once more
async function doAngying(A, D, e) {
  sayBubble(() => A.headPos(), '앙잉..', 0.42, 750);
  A.expr('shout', 700); snd('tick');
  await doMeleeNoHop(A, D, e, { mv: 'slash' });
  await wait(160); camFree(4.5);
  await hopBack(A, D, 4.6, 320);
}
