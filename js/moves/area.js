'use strict';
/* ---------- area attacks: 드레스 회오리, 피지 폭풍, 폭풍 구토 ---------- */
// 드레스 회오리 on a single target (홍림's 따라 하기)
async function doTwirlOne(A, D, e) {
  await twirlFx(A, [D]);
  await landHit(A, D, e, { color: 0xffd0e0, kd: 0.6 });
  await wait(300); go(A.stance(260));
}
async function doAoe(e) {
  const A = F[e.a];
  if (!A) { hud(e); return; }
  hudTurn(e.a);
  const targets = e.hits.map(h => (h.sub ? shikiBody(h.sub) : null) || F[h.d]).filter(Boolean);
  if (e.mv === 'wave') {
    camSideFor(e.a); camFree();
    A.hold = true; flow(A, [['squeeze', 90, EASE.inOut, { q: -1.4 }], ['spread', 70, null, { q: 2 }], ['spread', 360], ['wipe', 260, EASE.inOut]]); callout('皮脂嵐', '피지 폭풍', '#ffaaa8');
    acneBurst(A, 10); snd('zap'); await wait(170);
    const c = A.chestPos();
    for (let k = 0; k < 3; k++) ring(new V3(A.pos.x, 0.08 + k * 0.4, A.pos.z), k ? KC : KW, 0.4, 6 + k, 520 + k * 80);
    for (const D of targets) { const dd = D.chestPos().sub(c).normalize(); emit(DUST, { at: c, n: 30, speed: [5, 9], dir: dd, cone: 0.25, color: [0xfff1b0, 0xffe27a, 0xffd0c0], size: [0.15, 0.35], life: [0.5, 0.8], drag: 0.8, grav: 2, kind: 1 }); }
    snd('boom'); camShake(0.6);
    await wait(260);
  } else if (e.mv === 'horde') {
    camSideFor(e.a); camFree();
    A.hold = true; flow(A, [['gulp', 41], ['vomit', 80, null, { lean: 1.6, q: -0.8 }], ['vomit', 420], ['mouthWipe', 220, EASE.inOut]]); A.expr('shout', 800); callout('大吐', '폭풍 구토', CSSC.geto);
    snd('whoosh');
    for (const D of targets) for (let k = 0; k < 3; k++) go(curseFly(curseFrom(A).addScaledVector(A.forward(), 0.4).add(new V3(0, -0.28, 0)), D.chestPos().add(new V3(rnd(-0.3, 0.3), rnd(-0.3, 0.3), 0)), 380 + k * 70, 0.8));
    await wait(520); snd('heavy'); camShake(0.4);
  } else if (e.mv === 'twirl') {
    camSideFor(e.a); camFree();
    await twirlFx(A, targets);
  }
  // each target takes its share
  for (let i = 0; i < e.hits.length; i++) {
    const h = e.hits[i], D = targets[i];
    if (!D) continue;
    const at = D.chestPos();
    if (h.blocked) { barrier(D, A.chestPos()); num(at, '무효', 'blk'); continue; }
    if (h.evaded) { if (h.goalSave) goalBlock(D); else evade(D, A); continue; }
    D.flash(0xffffff, 0.9); D.jit = 0.4; D.expr('hurt', 600);
    { const d = dirFrom(A, D); D.hitReact(d, 0.8); if (!D.down && !D.trance) flow(D, [[hurtPose(D, d, 'push'), 60], ['stagger', 200, EASE.inOut], [D.base, 300, EASE.inOut]]); }
    num(at, '−' + h.dmg, h.dmg >= 150 ? 'big' : '');
    if (h.back) backFx(A, h.back, e.s, null); // (V66) 광대지옥
    if (h.stunned) { tag(D, '행동 불가 1턴', '#ffe27a', 26); D.dazed = true; setTimeout(() => { D.dazed = false; }, 700); }
    if (h.sub) tag(D, '최홍림이 대신 맞았다', CSSC.maho, 52);
    hitstop(40); camShake(0.2);
    await wait(140);
  }
  // 대하율 caught in it
  for (const x of e.sh || []) {
    const b = shikiBody(x.k); if (!b) continue;
    b.flash(0xffffff, 0.8); b.jit = 0.4; b.hitReact(dirFrom(A, b), 0.8); num(b.chestPos(), '−' + x.dmg, 'dim');
    if (x.broke) { tag(b, SH_NAME[x.k].kr + ' 쓰러짐', '#ff9aa6', 26); go(shikiGone(x.k, true)); }
  }
  hud(e);
  await wait(420);
  A.hold = false; go(A.stance(300)); camFree();
}
