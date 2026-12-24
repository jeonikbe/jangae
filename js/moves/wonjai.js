'use strict';
/* ---------- (V8) 원자이 (수학, unreleased): 삼각자 찌르기 (doMelee), 인수분해, 0으로 나누기, 적분 ---------- */
const WJ = 0x3f8f6b, WJH = 0xbfeed6, WJW = 0xf4f4ea;
// chalk writing in the air: white strokes on nothing, always turned to the camera (kept under the bloom line so it never glows)
const CHALK_TEX = {};
function chalkTex(text, color) {
  const key = text + '|' + color;
  if (!CHALK_TEX[key]) CHALK_TEX[key] = fontTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let size = 190; const font = () => { g.font = 'italic 700 ' + size + 'px "Times New Roman", Georgia, "Noto Sans KR", serif'; }; font(); while (g.measureText(text).width > w - 44 && size > 30) { size -= 6; font(); }
    g.lineWidth = 14; g.strokeStyle = '#12261e'; g.strokeText(text, w / 2, h / 2); g.fillStyle = color; g.fillText(text, w / 2, h / 2);
  });
  return CHALK_TEX[key];
}
function chalk(text, size, color) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: chalkTex(text, color || '#f4f4ea'), color: 0xd8d8d8, transparent: true, depthWrite: false, depthTest: false })); // (the texture is kept, the material is not)
  s.scale.set(size * 2, size, 1); s.renderOrder = 6; s.userData.k = size;
  return s;
}
const chalkDust = (at, n) => emit(DUST, { at, n, speed: [0.5, 2], color: [0xffffff, 0xe6f2ea], size: [0.06, 0.16], life: [0.3, 0.7], drag: 2.2, kind: 1 });
// a line of writing that stands at a point for a while
function chalkAt(at, text, size, ms, color) {
  const s = chalk(text, size, color); s.position.copy(at);
  addFx(s, ms, p => { const k = p < 0.12 ? EASE.back(p / 0.12) : p > 0.82 ? Math.max(0.01, (1 - p) / 0.18) : 1; s.scale.set(size * 2 * k, size * k, 1); });
  chalkDust(at, 6); return s;
}
// 인수분해: their defence written out, taken between two brackets, and pulled apart
async function doWjFactor(A, D, e) {
  callout('', '인수분해', CSSC.wonjai, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), c = e.blocked ? goalAt(A, D, e) : D.chestPos(), right = new V3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
  flow(A, [['guard', 80, EASE.inOut], ['point', 90], ['point', 300], ['pokeW', 130, EASE.inOut], ['pokeL', 80, null, { lean: 0.6 }], ['pokeL', 240], [A.base, 240, EASE.inOut]]);
  snd('chalk'); chalkAt(c.clone().add(new V3(0, 0.75, 0)).addScaledVector(d, -1.1), 'x²−5x+6', 0.6, 700); await wait(330);
  // the brackets come in from both sides and close on them
  const L = chalk('(', 1.5), R = chalk(')', 1.5), side = p => lerp(1.9, 0.55, EASE.in2(p));
  const place = q => { L.position.copy(c).addScaledVector(right, -q); R.position.copy(c).addScaledVector(right, q); };
  place(1.9); const fl = addFx(L, 3000, null), fr = addFx(R, 3000, null); snd('whoosh');
  if (!e.blocked && !e.evaded && !D.down && !D.trance) flow(D, [['hurtPush', 120, EASE.inOut], ['cover', 120]]);
  await tween(230, p => place(side(p)), EASE.lin);
  snd('heavy'); chalkDust(c, 18); camShake(0.25);
  await landHit(A, D, e, { at: c, how: 'gut', color: WJW, kd: 0.5 });
  // two factors fly apart
  if (!e.blocked && !e.evaded) { const a = chalk('(x−2)', 0.46, '#ffe27a'), b = chalk('(x−3)', 0.46, '#ffe27a'); for (const [m, k] of [[a, -1], [b, 1]]) { m.position.copy(c); addFx(m, 760, p => { m.position.copy(c).addScaledVector(right, k * (0.4 + 1.5 * EASE.out(p))).add(new V3(0, 0.5 + 0.5 * Math.sin(p * Math.PI), 0)); m.material.opacity = p > 0.7 ? (1 - p) / 0.3 : 1; }); } }
  go(tween(240, p => { place(0.55 + 1.6 * EASE.out(p)); L.material.opacity = R.material.opacity = 1 - p; }, EASE.lin).then(() => { fl.t = fl.life; fr.t = fr.life; }));
  await wait(300); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// 0으로 나누기: a fraction bar under their feet, a zero below it, and nothing adds up any more
async function doWjZero(A, D, e) {
  callout('', '0으로 나누기', CSSC.wonjai, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), at = e.blocked ? D.pos.clone().addScaledVector(d, -0.95) : D.pos.clone(), H = D.height || 2;
  flow(A, [['think', 160, EASE.inOut], ['think', 220], ['guard', 90, EASE.inOut], ['point', 80, null, { lean: 0.8 }], ['point', 320], [A.base, 240, EASE.inOut]]);
  sayBubble(() => A.headPos(), '나누기 0은?', 0.44, 950); snd('chalk'); await wait(360);
  // the bar draws itself under them, then a big zero drops through it
  const bar = outlined(GAG_BOX, gagMat(WJW), 1.05); bar.position.copy(at).setY(0.05); bar.rotation.y = Math.atan2(d.x, d.z);
  addFx(bar, 1500, p => { const k = p < 0.12 ? EASE.out(p / 0.12) : p > 0.88 ? (1 - p) / 0.12 : 1; bar.scale.set(2.3 * Math.max(0.01, k), 0.07, 0.14); });
  snd('tick'); await wait(150);
  const z = chalk('0', 1.5, '#ffd0d8'), from = at.clone().setY(H + 0.75), to = at.clone().setY(H * 0.55); z.position.copy(from); const fz = addFx(z, 3000, null);
  if (!e.blocked && !e.evaded && !D.down && !D.trance) flow(D, [['hurtUp', 140, EASE.inOut], ['cover', 120]]);
  await tween(150, p => { const k = EASE.back(p); z.scale.set(3 * k, 1.5 * k, 1); }, EASE.lin); await wait(170);
  await tween(130, p => { z.position.lerpVectors(from, to, EASE.in2(p)); }, EASE.lin);
  snd('error'); chalkDust(to, 16);
  if (!e.evaded) { // it doesn't compute: the picture breaks up into blocks
    screenFlash('w'); impact({ at: to, blur: 0.2, chroma: 0.05, ms: 420 }); camShake(0.4);
    for (let i = 0; i < (LITE ? 6 : 14); i++) { const b = new THREE.Mesh(PLANE, addMat(pick([0xff4a6a, 0x4adfff, 0xffffff]), 0.8)); b.position.copy(to).add(new V3(rnd(-0.9, 0.9), rnd(-0.9, 0.9), rnd(-0.5, 0.5))); addFx(b, rnd(200, 520), (p, dt, f) => { b.quaternion.copy(camera.quaternion); if (!REDUCE) b.position.x += Math.sin(f.t * 60 + i) * 0.02; b.scale.set(0.5 - 0.3 * p, 0.06 + 0.04 * (i % 3), 1); b.material.opacity = 0.8 * (1 - p); }); }
  }
  go(tween(260, p => { z.scale.set(3 * (1 + p * 0.5), 1.5 * (1 + p * 0.5), 1); z.material.opacity = 1 - p; }, EASE.lin).then(() => { fz.t = fz.life; }));
  await landHit(A, D, e, { at: e.blocked ? goalAt(A, D, e) : D.chestPos(), how: 'down', color: 0xffd0d8, kd: 0.5 });
  if (e.stunned) { chalkAt(D.chestPos().addScaledVector(new V3().setFromMatrixColumn(camera.matrixWorld, 0), -0.95), 'ERROR', 0.42, 1100, '#ff8a9a'); }
  await wait(340); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// 적분: a huge ∫, and the area under the curve fills up, bar after bar, until it stands under them
async function doWjInt(A, D, e) {
  if (!e.copied && !seenCut.has('wonjaiInt')) { seenCut.add('wonjaiInt'); await cutin('wonjai', '', '적분', 'wonjai', teamOfFighter(A.id) === 1); }
  callout('', '적분', CSSC.wonjai, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  const d = dirFrom(A, D), s = sideOf(d), len = A.pos.distanceTo(D.pos), n = LITE ? 7 : 12, stop = e.blocked ? 0.95 : 0, a0 = 1.0, H = D.height || 2;
  flow(A, [['dropW', 200, EASE.inOut, { q: 0.8 }], ['dropW', 300], ['point', 90, null, { lean: 0.8 }], ['point', 620], [A.base, 260, EASE.inOut]]); snd('charge', 0.7);
  const sym = chalk('∫', 2.6), symAt = A.pos.clone().addScaledVector(d, 0.55).addScaledVector(s, cam.side > 0 ? -0.9 : 0.9).setY(1.75); sym.position.copy(symAt);
  addFx(sym, 1900, p => { const k = p < 0.12 ? EASE.back(p / 0.12) : p > 0.85 ? Math.max(0.01, (1 - p) / 0.15) : 1; sym.scale.set(5.2 * k, 2.6 * k, 1); }); chalkDust(symAt, 14); snd('chalk');
  if (e.area) { tag(A, '쌓아 둔 피해 +' + e.area, '#bfeed6', 52); swirl(A.chestPos(), [WJH, 0xffffff], 50, 1.7, 0.6); }
  await wait(480);
  // the bars: each one a slice, higher and higher along the curve (more of them has been saved up → higher)
  const K = 0.75 + 0.5 * Math.min(1, (e.area || 0) / TUNE.intMax), w = (len - a0 - stop) / n, yaw = Math.atan2(d.x, d.z), GEO = GAG_BOX;
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n, h = K * (0.18 + 1.5 * u * u), m = outlined(GEO, gagMat(i % 2 ? 0x4fa981 : 0x8fd8b4), 1.03), at = A.pos.clone().addScaledVector(d, a0 + w * (i + 0.5)); m.position.copy(at).setY(0); m.rotation.y = yaw; m.scale.set(0.8, 0.01, w * 0.94);
    go(wait(i * 34).then(() => { snd(i % 3 ? 'tick' : 'beat'); addFx(m, 1150, p => { const k = p < 0.14 ? EASE.back(p / 0.14) : p > 0.8 ? Math.max(0.01, (1 - p) / 0.2) : 1, y = Math.max(0.01, h * k); m.scale.y = y; m.position.y = y / 2; }); if (!LITE) dust(at, 2, 0.5); }));
  }
  await wait(n * 34 + 60);
  // the last one comes up right under them
  const last = outlined(GAG_BOX, gagMat(WJW), 1.03), base = D.pos.clone().addScaledVector(d, -stop), top = K * 2.1; last.rotation.y = yaw; last.position.copy(base).setY(0); last.scale.set(1.15, 0.01, 0.95);
  addFx(last, 720, p => { const k = p < 0.16 ? EASE.out(p / 0.16) : p > 0.6 ? Math.max(0.01, 1 - (p - 0.6) / 0.4) : 1, y = Math.max(0.01, top * k); last.scale.y = y; last.position.y = y / 2; });
  snd('boom'); camShake(0.6); if (!e.evaded) { ring(base.clone().setY(0.05), WJH, 0.4, 3, 460); shock(base.clone().setY(H * 0.5), WJ, 1.9, 380); impact({ at: D.chestPos(), blur: 0.4, chroma: 0.02, ms: 400 }); }
  chalkDust(base.clone().setY(0.6), 30);
  await landHit(A, D, e, { at: e.blocked ? goalAt(A, D, e) : D.chestPos(), how: 'up', color: WJH, kd: 0.9, lift: 1.1 });
  if (!e.blocked && !e.evaded) chalkAt(D.pos.clone().setY(H + 0.35).addScaledVector(d, -1.5), '= ' + (e.dmg || 0) + ' + C', 0.55, 1200, '#ffe27a');
  await wait(380); camFree(4);
  go(A.stance(280)); A.hold = false;
}
