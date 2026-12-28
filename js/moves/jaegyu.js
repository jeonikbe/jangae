'use strict';
/* ---------- 축구부 규언 and 재원 (V77–V5.6 the two halves of 재규; V5.7 two fighters, F.jaegyu and F.jaegyuJ) —
   규언 (리프팅 0~5개, 삑사리 패스, 어어? 드리블, 소녀 슛, AURA) and 재원 (리프팅, 완벽한 패스, 슈슈슉 드리블, 콜파머 슛, 신남). ---------- */
const JG = 0x2457d6, JGH = 0xa8c0ff;
const kickTo = (b, from, to, ms, arc, spin) => throwMesh(b, from, to, ms, arc, spin); // (the same ball, kicked again: V78 throwMesh hands it over)
const goalAt = (A, D, e) => (e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.chestPos());
// (V7.2) the ball let down from his hand and lying at his feet until it is kicked (kickTo takes it over from there)
function layBall(A, b, at) {
  const from = A.handPos('r'); A.setProp(null);
  b.position.copy(from); b.userData.flight = addFx(b, 3000, (p, dt, f) => { const q = Math.min(1, f.t / 0.07); b.position.lerpVectors(from, at, q * q); });
}
// 리프팅's last touch: kicked into the target and off it again; with 0개 the ball just drops off his foot
function liftBall(A, D, e, kick, ms) {
  const b = soccerMesh(0.13), f = A.forward(), T = kick ? ms / 1000 : 0.24, R = kick ? 0.34 : 0.05;
  const from = kick ? A.pos.clone().addScaledVector(f, 0.45).setY(e.lift === 0 ? 0.14 : 0.6) : A.handPos('r'), to = kick ? goalAt(A, D, e).addScaledVector(f, -0.2) : A.pos.clone().addScaledVector(f, 0.45).setY(0.14);
  A.setProp(null); if (A.upBall) A.upBall.visible = false;
  b.position.copy(from);
  addFx(b, (T + R) * 1000, (p, dt, x) => {
    const q = Math.min(1, x.t / T), k = Math.max(0, x.t - T) / R;
    b.position.lerpVectors(from, to, kick ? q : q * q); b.rotation.x += dt * 14;
    if (kick && k) { b.position.addScaledVector(f, -0.7 * k); b.position.y = Math.max(0.13, to.y + 0.7 * k - 1.9 * k * k); }
  });
}
// 패스: 규언's goes the wrong way and only hits the target on the way back; 재원's finds 규언 when he is on the same side, who knocks it on
async function doPass(A, D, e) {
  const good = e.mv === 'passJ';
  callout(good ? '完璧' : '誤蹴', good ? '완벽한 패스' : '삑사리 패스', CSSC.jaegyu, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), foot = A.pos.clone().addScaledVector(d, 0.4).setY(0.14), b = soccerMesh(0.13), to = goalAt(A, D, e);
  layBall(A, b, foot);
  flow(A, good ? [['shinW', 45, EASE.inOut], ['shin', 41], ['shin', 120], ['pockets', 260, EASE.inOut]] : [['girlW', 45, EASE.inOut], ['kick', 41], ['kickF', 120], ['stagger', 150], ['daze', 260, EASE.inOut]]); snd('whoosh'); await wait(90);
  const mate = good && e.auraTo && F[e.auraTo] && F[e.auraTo].on ? F[e.auraTo] : null; // (V5.7) 규언 on 재원's side
  if (good && mate && mate.on && !mate.down) {
    const mf = mate.pos.clone().setY(0.3);
    await kickTo(b, foot, mf, 300, 0.4, 6); snd('tick');
    mate.hold = true; mate.face = D.pos; flow(mate, [['shin', 60], ['kickF', 160]]); sayBubble(() => mate.headPos(), '나이스!', 0.38, 700);
    await kickTo(b, mf, to, 260, 0.3, 8);
    later(230, () => { if (!mate.down) { mate.hold = false; go(mate.stance(260)); } });
  } else if (good) await kickTo(b, foot, to, 320, 0.5, 8);
  else {
    const off = A.pos.clone().addScaledVector(d, 1.5).addScaledVector(sideOf(d), 1.7).setY(0.5);
    sayBubble(() => A.headPos(), '앗', 0.36, 600);
    await kickTo(b, foot, off, 260, 0.6, 10); snd('tick');
    await kickTo(b, off, to, 260, 0.4, 10);
  }
  b.visible = false;
  await landHit(A, D, e, { at: to, how: 'gut', color: JGH, kd: 0.4 });
  if (e.aura !== undefined) tag(mate || A, shortOf('jaegyu') + ' AURA +' + TUNE.passAura + ' → ' + e.aura, '#a8c0ff', 52);
  await wait(220); camFree(4.5); A.setProp('soccer');
  go(A.stance(260)); A.hold = false;
}
// 드리블: 규언's "어어?" (the ball gets caught under his feet and he falls on the target); 재원's 슈슈슉 (left, right, left, past him)
async function doDrib(A, D, e) {
  const good = e.mv === 'dribJ';
  callout(good ? 'シュシュッ' : 'アレ', good ? '슈슈슉 드리블' : '어어? 드리블', CSSC.jaegyu, true);
  await approach(A, D, 1.8, 200, { wind: 'dribbleLow' });
  A.setProp(null);
  const d = dirFrom(A, D), s = sideOf(d), b = soccerMesh(0.13);
  if (good) {
    for (const k of [1, -1, 1]) {
      flow(A, [[k > 0 ? 'dribbleLowL' : 'dribbleLow', 52, null, { tw: k * 3 }]]);
      go(kickTo(b, A.pos.clone().addScaledVector(s, -k * 0.3).setY(0.14), A.pos.clone().addScaledVector(s, k * 0.3).addScaledVector(d, 0.3).setY(0.14), 80, 0, 8));
      await moveTo(A, A.pos.clone().addScaledVector(s, k * 0.45).addScaledVector(d, 0.2), 80, { ghosts: true, ghostColor: JG });
      snd('tick');
      if (!e.blocked && !e.evaded) { D.jit = 0.2; D.lockYaw = null; D.face = A.pos; flow(D, [[k > 0 ? 'dodge' : 'dodgeL', 70]]); }
    }
    sayBubble(() => A.headPos(), '슈슈슉', 0.4, 700);
    flow(A, [['shld', 58, null, { lean: 1.4 }], ['shld', 100], ['pockets', 220, EASE.inOut]]); snd('whoosh'); await wait(70);
  } else {
    flow(A, [['dribbleLow', 90], ['stagger', 70]]);
    go(kickTo(b, A.pos.clone().addScaledVector(d, 0.3).setY(0.14), A.pos.clone().addScaledVector(d, 0.9).setY(0.14), 200, 0, 6));
    await moveTo(A, A.pos.clone().addScaledVector(d, 0.35), 160);
    sayBubble(() => A.headPos(), '어어?', 0.42, 900);
    flow(A, [['hotFoot', 60], ['trip', 100, EASE.in2]]); snd('whoosh');
    await moveTo(A, D.pos.clone().addScaledVector(d, e.blocked ? -1.5 : -0.95), 180, { ease: EASE.in });
  }
  b.visible = false;
  await landHit(A, D, e, { melee: true, how: good ? 'r' : 'push', color: JGH, kd: good ? 0.7 : 0.5 });
  await wait(200); camFree(4.5); A.setProp('soccer');
  await hopBack(A, D, 4.6, 360);
}
// 슛: 규언's 소녀 슛 rolls along the floor; 재원's 콜파머 슛 curls in, and he doesn't even smile
async function doShoot(A, D, e) {
  const good = e.mv === 'shootJ';
  if (good && !e.copied && !seenCut.has('jaegyuJshoot')) { seenCut.add('jaegyuJshoot'); await cutin('jaegyuJ', '冷静', '콜파머 슛', 'jaegyuJ', teamOfFighter(A.id) === 1); }
  callout(good ? '冷静' : '少女', good ? '콜파머 슛' : '소녀 슛', CSSC.jaegyu, !good);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), foot = A.pos.clone().addScaledVector(d, 0.45).setY(0.16), b = soccerMesh(0.14);
  layBall(A, b, foot);
  if (good) { // (V5.9) 콜파머 슛, much heavier: the power gathers at his right foot, the ground cracks, and the shot tears the air
    flow(A, [['settle', 100, EASE.inOut], ['kickW', 260, EASE.inOut, { q: -1 }]]); snd('charge', 0.5);
    const gnd = new V3(A.pos.x, 0.04, A.pos.z);
    for (let i = 0; i < 4; i++) {
      emit(ADD, { at: foot.clone().add(new V3(0, 0.15, 0)), n: 16, speed: [1.2, 3], dir: UPV, cone: 1.3, color: [0xffffff, JGH, JG], size: [0.04, 0.11], life: [0.25, 0.45], drag: 3, grav: -2 });
      if (i === 1) ring(gnd, JGH, 0.3, 1.6, 320);
      await wait(95);
    }
    ring(gnd, 0xffffff, 0.2, 2.4, 380); debris(gnd, 10, 0.8); camShake(0.3);
    slowmo(0.35, 460); hitstop(80);
  } else { flow(A, [['settle', 80, EASE.inOut], ['girlW', 200, EASE.inOut, { q: 0.5 }]]); await wait(300); }
  flow(A, good ? [['kick', 52, null, { lean: 1 }], ['kick', 90], ['kickF', 170], ['pockets', 280, EASE.inOut]] : [['girlK', 55], ['girlK', 200], ['hug', 260, EASE.inOut]]); snd(good ? 'heavy' : 'whoosh'); await wait(60);
  const to = e.blocked ? goalAt(A, D, e) : good ? D.chestPos() : D.pos.clone().addScaledVector(d, -0.2).setY(0.3);
  if (good) {
    screenFlash('w'); speedLines(); snd('boom');
    shock(foot, 0xffffff, 1.1, 220); streaks(foot, JGH, 14, 1.3, d);
    const mid = A.pos.clone().lerp(D.pos, 0.5).addScaledVector(sideOf(d), 1.2).setY(1.4);
    const trail = () => emit(ADD, { at: b.position.clone(), n: 5, speed: [0, 0.6], color: [0xffffff, JGH, JG], size: [0.08, 0.2], life: [0.2, 0.45], drag: 2 });
    go(tween(380, trail, EASE.lin));
    await kickTo(b, foot, mid, 190, 0.2, 18); await kickTo(b, mid, to, 190, 0, 18);
    if (!e.blocked && !e.evaded) {
      hitstop(140); screenFlash('w');
      shock(to, JG, 2.4, 460); shock(to, 0xffffff, 1.4, 260);
      const n = cam.pos.clone().sub(to).normalize();
      ring(to, 0xffffff, 0.2, 2.8, 460, n); ring(to, JGH, 0.4, 3.6, 560, n);
      ring(new V3(D.pos.x, 0.05, D.pos.z), JGH, 0.5, 3.2, 520);
      sparks(to, 0xffffff, 36, 1.4); sparks(to, JGH, 24, 1.1); flare(to, 0xffffff, 2.2, 360); lightPulse(to, JGH, 3, 420);
      impact({ at: to, blur: 0.7, chroma: 0.035, ms: 520 }); camShake(1.0); snd('boom');
    }
  } else {
    sayBubble(() => A.headPos(), '슛!', 0.4, 700);
    await kickTo(b, foot, to, 700, 0.05, 4);
  }
  b.visible = false;
  await landHit(A, D, e, { at: to, color: good ? 0xffffff : JGH, kd: good ? 1.6 : 0.3, lift: good ? 0.3 : 0, how: good ? 'gut' : 'low' });
  if (good && !e.blocked && !e.evaded) sayBubble(() => A.headPos(), '…', 0.38, 800); // he doesn't even smile
  await wait(260); camFree(4.5); A.setProp('soccer');
  go(A.stance(260)); A.hold = false;
}
// AURA (규언's turn): up, he feels it; down, it drains out of him
async function doAura(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  hudTurn(e.a);
  const up = e.step >= 0;
  A.hold = true; flow(A, up ? [['hug', 110, EASE.inOut, { q: -0.6 }], ['auraFeel', 190]] : [['auraFeel', 110], ['daze', 230, EASE.inOut, { q: -0.7 }]]);
  // (V5.9) easy to read: a big number, arrows of light going up (or grey ones dripping down), more the higher the AURA already is
  const lvl = clamp(Math.abs(e.aura) / TUNE.auraInf, 0, 1), gnd = new V3(A.pos.x, 0.05, A.pos.z);
  num(A.headPos(), 'AURA ' + (!e.step ? '그대로' : (up ? '▲ +' : '▼ −') + Math.abs(e.step)), up ? 'heal' : 'self', -30);
  if (up) {
    emit(ADD, { at: A.pos.clone().add(new V3(0, 0.3, 0)), n: 30 + Math.round(50 * lvl), speed: [0.8, 2.6 + 2 * lvl], dir: UPV, cone: 0.45, color: [0xa8c0ff, 0xffffff, 0x2457d6], size: [0.05, 0.15], life: [0.5, 1.1], drag: 1, grav: -1.5 });
    ring(gnd, 0xa8c0ff, 0.3, 1.2 + 1.4 * lvl, 420); if (lvl > 0.5) pillar(A.pos, 0xa8c0ff, 2.6 + 2 * lvl, 0.55, 700);
    snd('charge', 0.3 + 0.3 * lvl); A.squash(0.4);
  } else {
    emit(DUST, { at: A.headPos(), n: 18, speed: [0.3, 1.2], dir: new V3(0, -1, 0), cone: 0.6, color: [0x8a8fa0, 0x5a5f70], size: [0.06, 0.14], life: [0.6, 1.0], grav: 2.5 });
    ring(gnd, 0x5a5f70, 1.4, 0.3, 420); A.flash(0x5a5f70, 0.4); sayBubble(() => A.headPos(), '…현타', 0.38, 800, null, 0.3);
  }
  tag(A, 'AURA ' + (e.step ? (up ? '+' : '−') + Math.abs(e.step) : '그대로') + ' → ' + e.aura + (!wholePct(e.aura * TUNE.auraAtkK) && !wholePct(e.aura * TUNE.auraDefK) ? '' : ' (공격력 ' + (e.aura >= 0 ? '+' : '−') + Math.abs(wholePct(e.aura * TUNE.auraAtkK)) + '% · 방어력 ' + (e.aura >= 0 ? '+' : '−') + Math.abs(wholePct(e.aura * TUNE.auraDefK)) + '%)'), up ? '#a8c0ff' : '#9fa8c0', 20);
  hud(e);
  await wait(650);
  A.hold = false; go(A.stance(300));
}
async function doAuraInf(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  await cutin('jaegyu', '無限', 'AURA +무한', 'jaegyu', teamOfFighter(e.a) === 1);
  callout('無限', 'AURA +무한', CSSC.jaegyu);
  A.hold = true; flow(A, [['auraFeel', 150, null, { q: 1.6 }], ['auraFeel', 420], ['roar', 160, null, { q: 1 }], ['roar', 260], ['auraFeel', 240, EASE.inOut]]); A.expr('shout', 1600);
  // (V5.9) as loud as it gets: a rainbow pillar, rings racing out, the screen flashing white, the ground shaking
  const RB = [0xff5a5a, 0xffb34a, 0xfff06a, 0x6aff8a, 0x5ac8ff, 0xa87aff], gnd = new V3(A.pos.x, 0.05, A.pos.z);
  screenFlash('w'); hitstop(160); slowmo(0.4, 900); camShake(1.2); snd('boom'); snd('heavy');
  pressure(A, JG, 2.0); pillar(A.pos, 0xffffff, 9, 0.9, 1400); lightPulse(A.chestPos(), 0xa8c0ff, 4, 900);
  for (let i = 0; i < RB.length; i++) {
    ring(gnd, RB[i], 0.3, 3 + i * 0.8, 520 + i * 80);
    emit(ADD, { at: A.pos.clone().add(new V3(0, 0.4, 0)), n: 26, speed: [2, 6], dir: UPV, cone: 0.35, color: [RB[i], 0xffffff], size: [0.06, 0.18], life: [0.6, 1.2], drag: 1, grav: -1 });
    await wait(90);
  }
  swirl(A.chestPos(), RB, 40, 1.4, 900, 1); sparks(A.chestPos(), 0xffffff, 40, 1.6); flare(A.headPos(), 0xffffff, 3, 500);
  num(A.headPos(), 'AURA ∞', 'crit', -40); sayBubble(() => A.headPos(), 'AURA 느껴져?!', 0.46, 1100);
  tag(A, 'AURA +무한 · 공격력 +' + Math.round(TUNE.auraInfAtk * 100) + '% · 방어력 +' + Math.round(TUNE.auraInfDef * 100) + '%', '#a8c0ff', 20);
  hud(e);
  await wait(900);
  A.hold = false; go(A.stance(300));
}
// (V7.5) AURA +무한 breaks: cracks run through the light, it bursts like glass, and he drops out of the air with nothing left (the storm round him goes in stage.js infAura)
async function doAuraBreak(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  hudTurn(e.a); callout('', 'AURA +무한 깨짐', '#9fa8c0', true);
  A.hold = true; flow(A, [['auraFeel', 120, null, { q: 1 }], ['auraFeel', 260]]);
  const c = A.chestPos();
  for (let i = 0; i < 3; i++) { bolt(c.clone().add(new V3(rnd(-0.9, 0.9), rnd(-0.5, 1.1), rnd(-0.6, 0.6))), c.clone().add(new V3(rnd(-0.9, 0.9), rnd(-0.5, 1.1), rnd(-0.6, 0.6))), 0xcfe0ff, 260, 0.03); snd('tick'); await wait(110); }
  hitstop(120); screenFlash('w'); snd('cut'); snd('block'); camShake(0.7);
  shards(c, 0xa8c0ff, 60); shards(c, 0xffffff, 24); shock(c, 0xa8c0ff, 2.6, 460); ring(new V3(A.pos.x, 0.05, A.pos.z), 0x5a8cff, 2.4, 0.2, 520);
  A.aura = null; if (A.st) A.st.auraInf = false; // (the storm lets go of him now, not after the move)
  flow(A, [['hurtUp', 90, null, { q: 1.2 }], ['land', 200, EASE.in2, { q: -2 }], ['knee', 220, EASE.inOut], ['daze', 240, EASE.inOut]]); A.expr('hurt', 1400);
  num(A.headPos(), 'AURA 0', 'self', -30); hud(e);
  await wait(420); snd('land'); dust(A.pos, 14, 1); sayBubble(() => A.headPos(), '…어?', 0.42, 1000);
  tag(A, 'AURA +무한이 깨졌다 · AURA 0', '#9fa8c0', 20);
  await wait(620); A.hold = false; go(A.stance(320));
}
// 신남 (재원's turn, now and then)
async function doHype(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  if (!A.hold) flow(A, [['spring', 90, EASE.inOut, { q: -1.2 }], ['hypeUp', 90, null, { q: 1.4, hop: [0.35, 260] }], ['hypeUp', 150], [A.base, 150, EASE.inOut]]); // a jump for it
  sayBubble(() => A.headPos(), '가자!', 0.4, 800); snd('tick');
  emit(ADD, { at: A.headPos(), n: 18, speed: [0.5, 1.6], color: [0xffe27a, 0xa8c0ff, 0xffffff], size: [0.05, 0.1], life: [0.4, 0.7], drag: 2 });
  tag(A, '신남 · 공격력 +' + Math.round(TUNE.hypeAtk * 100) + '% · 방어력 +' + Math.round(TUNE.hypeDef * 100) + '% · ' + e.turns + '턴', '#ffe27a', 20);
  hud(e);
  await wait(500);
}
// (V6.4) 세리머니: GOAL! the 콜파머 celebration (arms crossed, shivering), then the blue glow of 무적 until his next turn (stage.js)
async function doGoal(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  callout('', '골!', '#7fb8ff');
  A.hold = true; flow(A, [['kickF', 110], ['coldCeleb', 200, EASE.inOut]]); snd('win');
  sayBubble(() => A.headPos(), '골~!', 0.45, 1000);
  ring(new V3(A.pos.x, 0.05, A.pos.z), 0x5a8cff, 0.3, 2.6, 700);
  lightPulse(A.chestPos(), 0x5a8cff, 3, 600);
  if (!LITE) emit(ADD, { at: A.chestPos(), n: 40, speed: [0.8, 2.6], color: [0x5a8cff, 0xa8c0ff, 0xffffff], size: [0.06, 0.14], life: [0.5, 0.9], drag: 1.5 });
  tag(A, '세리머니 · 다음 턴까지 무적', '#7fb8ff', 52);
  hud(e);
  await wait(900); A.hold = false; go(A.stance(300));
}
