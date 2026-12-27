'use strict';
/* ---------- (V6.1) 은우 (극우청년): 확성기 (doMelee), 멸공, 애국 행진 (기본 공격만), 계엄령 (정지; V7.4: 국회의사당) ---------- */
const EW = 0x1f3c88, EWR = 0xd32f2f, EWW = 0xe8eefc;
// (V7.2) the megaphone in his right hand (made the first time it is wanted): out for a move, then put away
function megaphone(A, on) {
  if (on && !A.props.megaphone) {
    const g = new THREE.Group(), add = (geo, c, y, z, k) => { const m = outlined(geo, gagMat(c), k); m.position.set(0, y, z); g.add(m); return m; };
    add(new THREE.CylinderGeometry(0.016, 0.016, 0.15, 10), 0x2a2c33, 0, 0.03, 1.15).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.036, 0.09, 0.24, 20, 1, true), 0xf2f3f6, -0.09, 0.14, 1.05); add(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 16), EWR, 0.07, 0.14, 1.08);
    add(new THREE.CylinderGeometry(0.03, 0.024, 0.03, 14), 0x2a2c33, 0.135, 0.14, 1.1); add(new THREE.TorusGeometry(0.09, 0.008, 6, 22), EWR, -0.21, 0.14, 1).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(0.075, 20), 0x2a2c33, -0.17, 0.14, 1).rotation.x = Math.PI / 2;
    g.position.set(0, -0.06, 0.01); g.rotation.x = 0.45; g.userData.sep = true; A.j.rHa.add(g); A.props.megaphone = g;
  }
  A.setProp(on ? 'megaphone' : A.s.prop || null);
}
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
  await approach(A, D, e.blocked ? 1.8 : 1.2, 180, { wind: 'crossW' });
  flow(A, [['cross', 68, null, { lean: 1.4 }], ['crossF', 130], ['salute', 200, EASE.inOut]]); snd('whoosh'); await wait(80);
  if (!e.blocked && !e.evaded) { sparks(D.chestPos(), EWR, 22, 1); sparks(D.chestPos(), EW, 14, 1); }
  await landHit(A, D, e, { melee: true, how: 'r', color: EWW, kd: 0.7 });
  await wait(180); camFree(4.5);
  await hopBack(A, D, 4.6, 320);
}
// 애국 행진: a column of flags sweeps through; caught in it, the target can only swing back
async function doMarch(A, D, e) {
  callout('', '애국 행진', CSSC.eunwoo, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4.5);
  flow(A, [['salute', 90], ['march', 130, EASE.inOut, { q: 0.6 }], ['marchL', 140, EASE.inOut, { q: 0.6 }], ['march', 140, EASE.inOut, { q: 0.6 }], ['marchL', 140, EASE.inOut, { q: 0.6 }], ['salute', 200, EASE.inOut]]); sayBubble(() => A.headPos(), '행진 시작!', 0.4, 900); snd('turn');
  marchFlags(A, D, 7);
  for (let i = 0; i < 4; i++) go(wait(i * 160).then(() => { snd('land'); dust(D.pos, 4, 0.6); }));
  await wait(620);
  await landHit(A, D, e, { at: D.chestPos(), color: EWW, kd: 0.6 });
  if (e.burn) sayBubble(() => D.headPos(), '대열에 휩쓸렸어…', 0.36, 900);
  await wait(260); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// (V7.4, the user) 국회의사당: broad steps, a row of tall columns under a flat roof, the green dome on its drum. Its front looks along +z
const assemblyMesh = whole(() => {
  const g = new THREE.Group(), stone = gagMat(0xd9d5c9), pale = gagMat(0xf0ece0), shade = gagMat(0x4a5260), roof = gagMat(0xc9c4b6), green = gagMat(0x6fa08e), green2 = gagMat(0x568474), add = (geo, m, x, y, z, k) => { const p = k ? outlined(geo, m, k) : new THREE.Mesh(geo, m); p.position.set(x, y, z); g.add(p); return p; }, box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  for (let i = 0; i < 4; i++) add(box(9.6 - i * 0.5, 0.16, 4.6 - i * 0.42), i % 2 ? pale : stone, 0, 0.08 + i * 0.16, i * -0.05, i ? 0 : 1.012);
  add(box(7.2, 2.5, 2.5), shade, 0, 1.85, -0.25, 1.015); // the hall behind the columns, its windows dark
  for (let i = 0; i < 3; i++) add(box(7.24, 0.07, 2.54), stone, 0, 1.2 + i * 0.68, -0.25);
  for (let i = 0; i < 8; i++) { const x = -3.85 + i * 1.1; add(new THREE.CylinderGeometry(0.15, 0.18, 2.6, 8), pale, x, 1.9, 1.42, 1.1); add(box(0.46, 0.14, 0.46), stone, x, 3.12, 1.42); add(box(0.46, 0.12, 0.46), stone, x, 0.66, 1.42); } // the front eight
  for (const x of [-3.85, 3.85]) for (const z of [0.25, -0.95]) add(new THREE.CylinderGeometry(0.15, 0.18, 2.6, 8), pale, x, 1.9, z, 1.1);
  add(box(9, 0.34, 4.1), roof, 0, 3.36, 0, 1.014); add(box(8.5, 0.12, 3.7), pale, 0, 3.58, 0);
  add(new THREE.CylinderGeometry(1.72, 1.82, 0.5, 28), stone, 0, 3.88, -0.1, 1.02); add(new THREE.CylinderGeometry(1.86, 1.86, 0.1, 28), pale, 0, 4.15, -0.1);
  const dome = new THREE.SphereGeometry(1.72, 28, 12, 0, TAU, 0, Math.PI / 2); dome.scale(1, 0.82, 1); add(dome, green, 0, 4.18, -0.1, 1.02);
  for (let i = 0; i < 10; i++) { const r = add(new THREE.TorusGeometry(1.73, 0.022, 4, 18, Math.PI), green2, 0, 4.18, -0.1); r.rotation.y = i / 10 * Math.PI; r.scale.y = 0.82; } // its ribs
  add(new THREE.CylinderGeometry(0.2, 0.26, 0.16, 14), green2, 0, 5.62, -0.1);
  return g;
});
// 계엄령: 국회의사당 rises out of the ground behind the target, he reads it out through the megaphone, and everything stops
async function doMartial(A, D, e) {
  if (!e.copied && !seenCut.has('eunwooMl')) { seenCut.add('eunwooMl'); await cutin('eunwoo', '', '계엄령', 'eunwoo', teamOfFighter(A.id) === 1); }
  callout('', '계엄령', CSSC.eunwoo, true);
  A.hold = true; A.face = D.pos;
  const d = dirFrom(A, D), s = sideOf(d), tall = view.w < view.h, k = tall ? 0.62 : 0.95, at = D.pos.clone().addScaledVector(d, 5.6); at.y = 0;
  const hall = assemblyMesh(), deep = 6.2 * k; hall.scale.setScalar(k); hall.rotation.y = Math.atan2(-d.x, -d.z); hall.position.copy(at).setY(-deep);
  const RISE = 0.75, STAY = 2.5, SINK = 0.5; let boomed = false;
  addFx(hall, (STAY + SINK) * 1000, (p, dt, f) => {
    const up = Math.min(1, f.t / RISE), down = Math.max(0, (f.t - STAY) / SINK);
    hall.position.y = -deep * (1 - EASE.out(up)) - deep * EASE.in2(Math.min(1, down));
    if (!REDUCE && up < 1) { hall.position.x = at.x + rnd(-0.03, 0.03); if (Math.random() < 0.6) dust(at.clone().addScaledVector(s, rnd(-4, 4) * k).addScaledVector(d, -2.2 * k), 3, 1.6); }
    else { hall.position.x = at.x; if (!boomed) { boomed = true; ring(at.clone().setY(0.05), 0xffffff, 1, 5.5 * k, 520); camShake(0.35); snd('land'); } }
  });
  // low, from behind him, the building over the target's head
  const eye = A.pos.clone().addScaledVector(d, tall ? -5.2 : -3.6).addScaledVector(s, (cam.side > 0 ? 1 : -1) * (tall ? 0.9 : 1.7)).setY(1.5), look = D.pos.clone().addScaledVector(d, 1.6).setY(tall ? 1.7 : 1.9);
  camShot(eye, look, 5, 50);
  snd('domain'); camShake(0.4);
  megaphone(A, true);
  flow(A, [['shoutW', 130, EASE.inOut, { q: 0.8 }], ['megaT', 90, null, { lean: 1 }], ['megaT', 760], ['pokeL', 95, null, { lean: 0.8 }], ['pokeL', 300]]); A.expr('shout', 2200);
  sayBubble(() => A.headPos(), '계엄령을 선포한다!', 0.46, 1700);
  await wait(480);
  for (let i = 0; i < 4; i++) go(wait(i * 150).then(() => ring(A.headPos(), i % 2 ? EWR : EW, 0.2, 2.2, 480, d)));
  await wait(620);
  // the order goes out from the building: the ground rings red under the target
  for (let i = 0; i < 2; i++) go(wait(i * 110).then(() => ring(D.pos.clone().addScaledVector(d, 2.4 * (1 - i * 0.5)).setY(0.05), EWR, 2.6 - i * 0.8, 0.5, 380)));
  await wait(200);
  ring(new V3(D.pos.x, 0.05, D.pos.z), EWR, 0.3, 2.6, 520); lightPulse(D.chestPos(), EWR, 2.5, 500);
  if (!e.blocked && !e.evaded) { screenFlash('w'); camShake(0.6); }
  await landHit(A, D, e, { at: D.chestPos(), color: EWW, kd: 0.8 });
  if (e.stunned) sayBubble(() => D.headPos(), '…움직일 수가 없어', 0.36, 1000);
  await wait(420); camFree(4.5); megaphone(A, false);
  go(A.stance(260)); A.hold = false;
}
