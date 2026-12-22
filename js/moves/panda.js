'use strict';
/* ---------- 조바오: oil drums (드럼통 던지기, 드럼통 가두기, 드럼통 폭탄) ---------- */
// a drum held over 조바오's head for a moment (gone when it is thrown: the throw uses its own copy)
function holdDrum(A, bomb, k, ms) {
  const m = drumMesh(bomb); m.scale.setScalar(k);
  const at = () => A.handPos('l').lerp(A.handPos('r'), 0.5).add(new V3(0, 0.5 * k, 0)); // (V7.2) in his hands: up off the floor with them
  m.position.copy(at());
  const fx = addFx(m, ms, (p, dt, me) => {
    m.position.copy(at()); m.scale.setScalar(k * clamp(me.t / 0.14, 0.05, 1)); // (it grows on the way up)
    if (m.userData.spark) m.userData.spark.scale.setScalar(0.3 + Math.random() * 0.2);
  });
  at.gone = () => { fx.t = fx.life; }; // (out of his hands: the thrown one takes over)
  return at;
}
// a drum that hits something and bounces away along the floor
function drumBounce(at, d, k, bomb) {
  const m = drumMesh(bomb); m.scale.setScalar(k); m.position.copy(at);
  const v = d.clone().multiplyScalar(-2.2).add(new V3(rnd(-0.8, 0.8), 3.2, rnd(-0.8, 0.8))), spin = rnd(5, 9);
  addFx(m, 1100, (p, dt) => {
    v.y -= 12 * dt; m.position.addScaledVector(v, dt);
    if (m.position.y < 0.4 * k) { m.position.y = 0.4 * k; v.y = Math.abs(v.y) * 0.35; v.x *= 0.7; v.z *= 0.7; }
    m.rotation.x += spin * dt; m.rotation.z += spin * 0.5 * dt;
    if (p > 0.8) m.scale.setScalar(k * (1 - (p - 0.8) / 0.2));
  });
}
// 드럼통 던지기 (his basic): a drum out of nowhere, up over his head, and thrown
async function doPaw(A, D, e) {
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  const k = A.form === 'gorilla' ? 1.1 : 0.85, d = dirFrom(A, D);
  flow(A, [['grab', 80, EASE.inOut, { q: -1 }], ['holdUp', 110, null, { q: 1.2 }], ['heaveW', 110, EASE.inOut]]); snd('charge', 0.2);
  const held = holdDrum(A, false, k, 330);
  await wait(300);
  flow(A, [['heave', 65, null, { lean: 1.6 }], ['heaveF', 130], ['bellyPat', 240, EASE.inOut]]); snd('whoosh');
  const from = held(), to = D.chestPos().addScaledVector(d, e.blocked ? -0.9 : -0.25);
  held.gone();
  const m = drumMesh(false); m.scale.setScalar(k);
  await throwMesh(m, from, to, 260, 0.8, 9);
  m.visible = false;
  drumBounce(to, d, k, false);
  if (!e.blocked && !e.evaded) { shock(to, 0xffd6e8, 1.2, 300); dust(D.pos, 8, 0.8); }
  snd('heavy');
  await landHit(A, D, e, { color: 0xffd6e8, how: 'gut', kd: 1.0, lift: 0.3 });
  await wait(260); camFree(4.5);
  go(A.stance(260));
}
// 드럼통 가두기: he lifts a drum and brings it down over the target; it rattles inside, then the drum tips over
async function doBelly(A, D, e) {
  callout(META.belly.jp, META.belly.kr, CSSC.panda, true);
  A.hold = true; A.face = D.pos;
  await approach(A, D, e.blocked ? 1.95 : 1.55, 240, { wind: 'grab' });
  const H = D.height || 2, k = Math.max(1, H * 0.52), d = dirFrom(A, D);
  flow(A, [['holdUp', 170, null, { q: 1.4 }]]); snd('charge', 0.25);
  const held = holdDrum(A, false, k, 260);
  await wait(240);
  flow(A, [['heave', 70], ['heaveF', 80, EASE.in2, { q: -1.6 }], ['setDown', 160]]); snd('whoosh');
  // the drum covers the body up to the neck (its height is about two thirds of the target)
  const sy = (H * 0.66) / 1.1, inside = !e.blocked && !e.evaded;
  const spot = inside ? D.pos.clone().setY(H * 0.33) : D.pos.clone().addScaledVector(d, e.blocked ? -1.0 : -0.6).setY(H * 0.33);
  const from = held(), m = drumMesh(false); m.scale.set(k, sy, k); held.gone();
  await new Promise(res => addFx(m, 160, p => { m.position.lerpVectors(from, spot, EASE.out(p)); m.position.y = lerp(from.y + 0.25 * Math.sin(p * Math.PI), spot.y, p * p * p); }, res)); // over his head first, then down
  m.visible = false;
  snd('heavy'); camShake(0.4); dust(spot, 12, 1);
  if (!inside) { drumBounce(spot, d, k, false); await landHit(A, D, e, { melee: true, color: 0xffd6e8, kd: 0.6 }); await wait(220); camFree(4.5); await hopBack(A, D, 4.6, 380); return; }
  // trapped: the drum sits over it and shakes while it struggles
  const trap = drumMesh(false); trap.scale.set(k, sy, k); trap.position.copy(spot);
  const keep = e.stunned ? 1300 : 650;
  addFx(trap, keep + 450, (p, dt, me) => {
    const t = me.t * 1000;
    if (t < keep) { trap.position.set(spot.x + rnd(-0.03, 0.03), spot.y + Math.abs(Math.sin(t / 70)) * 0.05, spot.z + rnd(-0.03, 0.03)); trap.rotation.z = Math.sin(t / 55) * 0.06; }
    else { const q = (t - keep) / 450; trap.rotation.x = -q * 1.5; trap.position.copy(spot).addScaledVector(d, q * 0.9); trap.position.y = spot.y * (1 - q * 0.5); }
  });
  const heldD = D.hold; D.hold = true; D.jit = 0.3;
  flow(D, [['bound', 90], ['bound', keep], [D.base, 300, EASE.inOut]]); // arms pinned while it is over him
  flow(A, [['setDown', 140], ['bellyPat', 260, EASE.inOut, { q: 0.6 }]]);
  ring(new V3(D.pos.x, 0.05, D.pos.z), 0xffb3d1, 0.3, 2.2, 500);
  await landHit(A, D, e, { melee: true, color: 0xffd6e8, kd: 0 });
  if (e.stunned) { num(D.headPos().add(new V3(0, 0.4, 0)), '갇힘!', 'big'); emit(ADD, { at: D.headPos(), n: 24, speed: [0.6, 2], color: [0xffe27a, 0xffffff], size: [0.05, 0.11], life: [0.4, 0.8], drag: 3 }); }
  await wait(keep - 120);
  D.hold = heldD;
  await wait(300); camFree(4.5);
  await hopBack(A, D, 4.6, 380);
}
// 드럼통 폭탄 (폭식 모드 only): a red drum with a lit fuse, thrown down by the target — the blast goes through every guard
async function doDrum(A, D, e) {
  const d = dirFrom(A, D);
  letterbox(true);
  if (!e.copied) await cutinOnce(A.id, 'drum', '爆樽', '드럼통 폭탄');
  A.hold = true; A.face = D.pos;
  shotFit(A.chestPos(), d.clone().multiplyScalar(0.7).addScaledVector(sideOf(d), 0.75), 0.02, [A.pos], { k: 4, fov: 46, min: 2.6 });
  const k = 1.15;
  flow(A, [['grab', 120, EASE.inOut, { q: -1.2 }], ['holdUp', 200, null, { q: 1.4 }], ['holdUp', 330], ['heaveW', 150, EASE.inOut]]); A.expr('shout', 1800);
  const held = holdDrum(A, true, k, 900);
  for (let i = 0; i < 6; i++) { await wait(130); const f = held().add(new V3(-0.2 * k, 0.8 * k, 0)); sparks(f, 0xffc040, 6, 0.4); snd('tick'); }
  callout('爆樽', '드럼통 폭탄', '#ff5fa2');
  flow(A, [['heave', 80, null, { lean: 1.8 }], ['heaveF', 150], ['heaveF', 180], ['cover', 240, EASE.inOut]]); snd('whoosh');
  rangedCam(A, D, 4);
  const at = gojoBlock(D, A, e), spot = D.pos.clone().addScaledVector(d, e.blocked ? -1.1 : -0.5).setY(0.6 * k);
  const fly = drumMesh(true); fly.scale.setScalar(k);
  const from = held(); held.gone();
  await throwMesh(fly, from, spot, 380, 1.4, 5);
  fly.visible = false;
  // it lands, the fuse burns down…
  const sit = drumMesh(true); sit.scale.setScalar(k); sit.position.copy(spot);
  addFx(sit, 520, () => { sit.position.set(spot.x + rnd(-0.02, 0.02), spot.y, spot.z + rnd(-0.02, 0.02)); if (sit.userData.spark) sit.userData.spark.scale.setScalar(0.3 + Math.random() * 0.3); });
  snd('heavy'); dust(spot, 8, 0.8);
  for (let i = 0; i < 3; i++) { await wait(150); sparks(spot.clone().add(new V3(-0.2 * k, 0.8 * k, 0)), 0xffc040, 8, 0.5); snd('tick'); }
  await wait(70);
  // …and it goes off
  slowmo(0.4, 420); screenFlash('w'); snd('boom'); snd('heavy');
  shock(spot, 0xffa040, 3.2, 600); shock(spot, 0xffffff, 1.6, 360);
  ring(new V3(spot.x, 0.05, spot.z), 0xff7a2a, 0.4, 5, 700); ring(new V3(spot.x, 0.06, spot.z), 0xffd6a0, 0.3, 3, 500);
  emit(ADD, { at: spot, n: 90, speed: [2, 8], dir: UPV, cone: 1.4, color: [0xffa040, 0xffd060, 0xff5a20, 0xffffff], size: [0.12, 0.32], life: [0.3, 0.8], drag: 2.2, grav: -1 });
  emit(DUST, { at: spot, n: 30, speed: [1, 4], dir: UPV, cone: 1.2, color: [0x2a2420, 0x4a4038, 0x6a5e54], size: [0.6, 1.3], life: [0.8, 1.5], drag: 1.6, grav: -0.6, kind: 1 });
  cubeBurst(spot, ['tnt'], 10, 1.5, 0.12); debris(D.pos, 14, 1.6);
  impact({ at: spot, blur: 1.0, chroma: 0.04, ms: 700 }); camShake(1.1); lightPulse(spot, 0xffa040, 7, 700);
  if (e.pierceDef && !e.blocked) { shards(at, 0xffd6a0, 14); tag(D, '폭발이 방어를 통과했다', '#ffb3d1', 52); }
  await landHit(A, D, e, { at, color: 0xffd6a0, kd: 2.6, lift: 0.9, scorch: 0x3a2a20 });
  flow(A, [['stagger', 130, null, { lean: -1 }], ['bellyPat', 260, EASE.inOut]]);
  letterbox(false);
  await wait(300); camFree(4);
  go(A.stance(300));
}
