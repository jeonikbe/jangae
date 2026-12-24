'use strict';
/* ---------- choreography toolkit: moving in, landing blows, reactions ---------- */
const dirFrom = (a, b) => { const d = flat(b.pos.clone().sub(a.pos)); return d.lengthSq() < 1e-6 ? new V3(1, 0, 0) : d.normalize(); };
const isBeast = b => b && b.kind && b.kind !== 'human' && !(b instanceof Fighter);
async function moveTo(f, to, ms, o) {
  o = o || {};
  const from = f.pos.clone(), dest = inArena(to.clone()), y0 = f.hover || 0;
  let gt = 0;
  await tween(ms, (e, p) => {
    f.pos.x = lerp(from.x, dest.x, e); f.pos.z = lerp(from.z, dest.z, e);
    f.pos.y = y0 + (o.arc ? Math.sin(p * Math.PI) * o.arc : 0);
    if (o.round) f.pos.addScaledVector(o.round, Math.sin(e * Math.PI)); // (V7.2) in a bow to one side
    if (o.ghosts && p - gt > 0.3) { gt = p; ghost(f, o.ghostColor); }
  }, o.ease || EASE.out);
  f.pos.y = y0;
}
// a close shot from the side for an exchange of blows (pulled back on a narrow screen until both fit)
function meleeCam(A, D, k) {
  const d = dirFrom(A, D), mid = D.pos.clone().addScaledVector(d, -0.6);
  const s = sideOf(d).multiplyScalar(cam.side > 0 ? 1 : -1);
  const hA = A.height || 2, hD = D.height || 2;
  const look = mid.clone(); look.y = clamp(Math.max(hA, hD) * 0.5, 0.8, 1.7);
  const pts = boxPts([{ x: mid.x - d.x * 0.6, z: mid.z - d.z * 0.6, h: hA }, { x: mid.x + d.x * 0.7, z: mid.z + d.z * 0.7, h: hD }], d, []);
  const pos = new V3();
  const place = () => { for (let r = 3; r < 16; r += 0.3) { pos.copy(mid).addScaledVector(s, r).addScaledVector(d, 0.12 * r).add(new V3(0, 1.1 + r * 0.06, 0)); if (fits(pos, look, 0.66, 44, pts)) break; } };
  place();
  // (V65) somebody else in front of the lens: the same shot from the other side
  const subj = [{ x: A.pos.x, z: A.pos.z }, { x: D.pos.x, z: D.pos.z }];
  if (blockedView(pos, look, subj)) { const keep = pos.clone(); s.negate(); place(); if (blockedView(pos, look, subj)) pos.copy(keep); }
  camShot(pos, look, k || 5, 44);
}
// a two-shot for a ranged technique: from behind and beside the one acting, both in the picture
const boxOf = b => ({ x: b.pos.x, z: b.pos.z, h: b.height || 2 });
function rangedCam(A, D, k) {
  const d = dirFrom(A, D), look = A.pos.clone().lerp(D.pos, 0.55); look.y = 1.1;
  const s = sideOf(d); if (s.dot(tmpV.subVectors(cam.pos, look)) < 0) s.negate();
  shotFit(look, d.clone().multiplyScalar(-0.7).addScaledVector(s, 0.95), 0.13, [boxOf(A), boxOf(D)], { k: k || 3.5, fov: 46 });
}
// the camera swings round a point on an arc (domain openings, the big charges)
function sweepCam(center, r, y, a0, a1, ms, fov) {
  return tween(ms, p => {
    const a = lerp(a0, a1, p);
    camShot(new V3(center.x + Math.sin(a) * r, center.y + y, center.z + Math.cos(a) * r), center, 14, fov || 46, true);
  }, EASE.inOut);
}
// a step through space: gone in a flicker, there in the next frame
async function blink(A, to, ms) {
  ghost(A, FXC(A.id), 260); emit(ADD, { at: A.chestPos(), n: 24, speed: [1, 4], color: [FXC(A.id), 0xffffff], size: [0.05, 0.12], life: [0.2, 0.4], drag: 4 });
  snd('whoosh');
  await moveTo(A, to, ms || 90, { ghosts: true, ghostColor: FXC(A.id), ease: EASE.out2 });
  emit(ADD, { at: A.chestPos(), n: 18, speed: [0.5, 2.5], color: [FXC(A.id), 0xffffff], size: [0.05, 0.1], life: [0.2, 0.35], drag: 4 });
}
async function approach(A, D, gap, ms, o) {
  const d = dirFrom(A, D);
  A.hold = true; A.face = D.pos;
  if (!o || o.cam !== false) meleeCam(A, D);
  const loud = !REDUCE && !(o && o.quiet);
  // the coil before the burst: a beat of sinking into the legs, dust under the back foot
  // (V7.2) down into the legs, a long low leap, and he arrives with the blow already drawn back (o.wind: that pose, strikes.js)
  if (loud) { A.squash(-1.3); flow(A, [['spring', 50]]); dust(A.pos.clone().addScaledVector(d, -0.3), 3, 0.5); await wait(50); }
  snd('whoosh'); if (!o || !o.quiet) speedLines();
  const big = f => (f.B ? Math.max(0, f.B.h - 1.2) * (f === A ? 2.2 : 0.9) - (f === A ? Math.max(0, 0.8 - f.B.h) * 1.1 : 0) : 0); // the giant 홍림 needs more room; 최홍림's legs are short
  const g = (gap || 1.05) + big(A) + big(D);
  const to = D.pos.clone().addScaledVector(d, -g);
  if (loud) dashTrail(A.pos, inArena(to.clone()), (o && o.ghost) || FXC(A.id));
  const T = ms || 230; A.noWalk = true; // (the leap, not the run cycle over it)
  flow(A, [['leapIn', T * 0.4], [(o && o.wind) || 'guard', T * 0.55, EASE.inOut]]);
  await moveTo(A, to, T, { ghosts: !isBeast(A), ease: EASE.out2, ghostColor: o && o.ghost });
  A.noWalk = false;
  if (loud) dust(A.pos.clone().addScaledVector(d, 0.25), 3, 0.8); // the brake
}
async function hopBack(A, D, dist, ms) {
  const d = dirFrom(D, A);
  if (isBeast(A)) { await moveTo(A, A.pos.clone().addScaledVector(d, (dist || 3) * 0.6), ms || 380, { ease: EASE.inOut }); return; }
  const [air, down] = HOP[A.id] || ['hopAway', 'brake'];
  flow(A, [[air, 120], ['reach', (ms || 380) * 0.6, EASE.inOut]]); A.squash(0.8); // (V7.2) his own way of jumping clear
  await moveTo(A, A.pos.clone().addScaledVector(d, Math.max(1.4, (dist || 4.6) - A.pos.distanceTo(D.pos) + 1.2)), ms || 380, { arc: 0.55, ease: EASE.inOut });
  A.to(P[down], 70); A.squash(-1); dust(A.pos, 5, 0.5);
  await wait(90);
  go(A.stance(260));
}
async function knock(D, dir, dist, lift, ms, spin, how) { // how: the kind of blow (strikes.js HURT)
  const m = D.mass || 1;
  dist /= m; lift /= m;
  const from = D.pos.clone(), to = inArena(from.clone().addScaledVector(dir, dist)), y0 = D.hover || 0;
  D.noWalk = true; const held = D.hold; D.hold = true;
  flow(D, lift > 0.35 ? [[how === 'up' ? 'hurtUp' : 'flyFold', 80], ['fly', ms * 0.6, EASE.inOut]] : [[hurtPose(D, dir, how), 80], ['stagger', ms * 0.75, EASE.inOut]]);
  await tween(ms, (e, p) => {
    D.pos.x = lerp(from.x, to.x, e); D.pos.z = lerp(from.z, to.z, e);
    D.pos.y = y0 + Math.sin(p * Math.PI) * lift;
    if (!isBeast(D) && !D.down && !D.trance) D.body.rotation.x = -(spin || 0) * Math.sin(p * Math.PI);
    if (p > 0.3 && Math.random() < 0.25) dust(D.pos, 1, 0.4);
  }, EASE.out2);
  D.pos.y = y0; if (!isBeast(D) && !D.down) D.body.rotation.x = 0;
  if (lift > 0.35) {
    snd('land'); dust(D.pos, 16, 1.1); camShake(0.25);
    if (!REDUCE && !D.down && !D.trance) { // one skip off the floor before it settles
      const a = D.pos.clone(), b = inArena(a.clone().addScaledVector(dir, dist * 0.14));
      await tween(140, (e2, p) => { D.pos.x = lerp(a.x, b.x, e2); D.pos.z = lerp(a.z, b.z, e2); D.pos.y = y0 + Math.sin(p * Math.PI) * lift * 0.2; }, EASE.out2);
      D.pos.y = y0; dust(D.pos, 6, 0.7); D.squash(-0.8); flow(D, [['land', 70], ['stagger', 160]]); await wait(50);
    } else { flow(D, [['land', 80], ['stagger', 160]]); await wait(170); }
  } else dust(D.pos, 5, 0.6);
  // (V58) a knock-back often outlives the move that started it, and the move lets go of the body when it ends: keep that
  // letting-go (D.hold already false), or the body stays frozen until its own next action — several events in a team fight
  D.noWalk = false; D.hold = held && D.hold && !D.down ? held : false;
  if (!D.down && !D.trance) go(D.stance(300));
}
// (V7.2) part of the way into a hurt pose and back (k: how far), for anything that touches a body without knocking it back
function flinch(D, dir, how, k) {
  if (!D.down && !D.trance) flow(D, [[blendPose(D.base, P[hurtPose(D, dir, how)], k || (how === 'gut' ? 0.45 : 0.65)), 45], [D.base, 260, EASE.inOut]]);
}
// a light contact before the final blow of a combo
function tap(A, D, e, color, how) {
  const at = D.chestPos();
  if (e.blocked) { barrier(D, A.chestPos()); snd('block'); return; }
  if (e.evaded) return;
  D.flash(0xffffff, 0.6); D.jit = 0.2; D.expr('hurt', 300);
  const d = dirFrom(A, D);
  flinch(D, d, how); D.hitReact(d, 0.3); streaks(at, color || 0xffffff, 4, 0.55, d); flare(at, color || 0xffffff, 0.7, 150);
  sparks(at, color || 0xffffff, 10, 0.6); snd('hit'); hitstop(35); camShake(0.08);
}
// 토우지 slips the blow: a blur to the side
// (V6.4) 세리머니: the blow reaches 재원 and does nothing — a blue flash where it struck
function goalBlock(D) {
  D.flash(0x5a8cff, 0.8); snd('block');
  ring(D.chestPos(), 0x5a8cff, 0.3, 1.4, 360); if (!LITE) emit(ADD, { at: D.chestPos(), n: 14, speed: [0.6, 2], color: [0x5a8cff, 0xa8c0ff, 0xffffff], size: [0.06, 0.14], life: [0.3, 0.6], drag: 2 });
  num(D.chestPos(), '무적', 'blk'); tag(D, '세리머니 · 무적', '#7fb8ff', 26);
}
function evade(D, A) {
  if (D.id === 'yongmin') return skipSchool(D, A); // (V7.5) moves/yongmin.js
  const s = sideOf(dirFrom(A, D)).multiplyScalar(Math.random() < 0.5 ? 1.3 : -1.3);
  go(moveTo(D, D.pos.clone().add(s), 150, { ghosts: true, ghostColor: 0xa4efbf }));
  if (!D.down && !D.trance) flow(D, [[s.x * Math.cos(D.yaw) - s.z * Math.sin(D.yaw) > 0 ? 'dodge' : 'dodgeL', 70], ['brake', 130, EASE.inOut], [D.base, 260, EASE.inOut]]); // under it and away, leaning the way he goes
  snd('whoosh'); tag(D, '회피 · 도둑의 빠른 발', CSSC.toji, 26); num(D.chestPos(), '회피', 'dim');
}
// the blow lands: 무하한, 육안, 크리티컬, damage, knock-back, status tags
// (V66) 제웅's pointy cheekbones (a single blow on him) and 광대지옥 send part of a blow back into whoever threw it — never its last HP
function backFx(A, back, s, by) {
  if (!A || !back) return;
  const me = s && s[A.id], hell = !!me && Object.values(s).some(x => x.id === 'nobara' && x.dom > 0 && x.team !== me.team);
  const why = by === 'nobara' ? (hell ? '뾰족한 광대 · 광대지옥' : '뾰족한 광대') : '광대지옥';
  A.flash(0xff8a7a, 0.8); A.jit = 0.25; sparks(A.chestPos(), 0xff8a7a, 8, 0.5);
  num(A.chestPos(), '−' + back, 'self'); tag(A, why + ' 반사 −' + back, '#ff8a7a', 78);
}
// what the one being hit did about it: 블록슛, 재능, the mirror, a 덩어리 in the way, 제웅's cheekbones (t: puts up a tag)
function replyFx(A, D, e, at, d, t) {
  if ((e.swat || e.natural) && !D.down && !D.trance) flow(D, e.swat ? [['swat', 70, EASE.back], ['swat', 160], ['land', 90]] : [['lazyBlock', 80], ['lazyBlock', 220]]);
  if (e.swat) { t('블록슛 · 피해 −' + Math.round(TUNE.swatCut * 100) + '%', CSSC.hochang); emit(ADD, { at: at.clone().addScaledVector(d, -0.5), n: 16, speed: [1, 3], color: [0xffb070, 0xffffff], size: [0.05, 0.12], life: [0.2, 0.4], drag: 3 }); }
  if (e.natural) t('대충 막음 · 피해 −' + Math.round(TUNE.talentDefCut * 100) + '%', CSSC.chaeho);
  if (e.back) backFx((e.backSub && shikiBody(e.backSub)) || A, e.back, e.s, e.sub ? null : e.d);
  if (e.mirror) { // 거울 셀카: part of the blow flies back at whoever threw it
    const back = e.mirrorSub ? shikiBody(e.mirrorSub) || A : A;
    beam(at, back.chestPos(), 0xf5b3f0, 0.08, 320); camFlash(at, 0.8);
    back.flash(0xf5b3f0, 1); back.jit = 0.35; num(back.chestPos(), '−' + e.mirror, 'self');
    t((e.mirrorBy ? shortOf(e.mirrorBy) + '의 거울' : '거울') + ' · 피해 −' + Math.round(TUNE.mirrorCut * (e.mirrorK || 1) * 100) + '%', CSSC.hongchan); tag(back, '거울에 반사됨 −' + e.mirror, '#f5b3f0', 26);
    // V50.5: a teammate's mirror — a line of light from 홍찬 to whoever it stood in for
    if (e.mirrorBy && F[e.mirrorBy] && F[e.mirrorBy].on) { const M = F[e.mirrorBy]; beam(M.chestPos(), at, 0xf5b3f0, 0.05, 260); M.flash(0xf5b3f0, 0.7); }
    mirrorStand(null, false);
  }
  if (e.shield !== undefined) { emit(ADD, { at: at.clone().addScaledVector(d, -0.4), n: 26, speed: [0.5, 2], color: [0x8a3ad0, 0xc89cff], size: [0.15, 0.3], life: [0.4, 0.7], drag: 2 }); t('뱃속 덩어리가 대신 막았다 · 남은 ' + e.shield, '#ecb886'); }
}
async function landHit(A, D, e, o) {
  o = o || {};
  const at = o.at || D.chestPos();
  const d = dirFrom(A, D);
  if (e.blocked) {
    barrier(D, A.chestPos()); snd('block'); camShake(0.15); hitstop(60);
    { const bp = D.chestPos().addScaledVector(d, -0.85), back = d.clone().negate(); streaks(bp, 0xaac1ff, 9, 0.9, back); flare(bp, 0xcfe0ff, 1.5, 220); if (A.hitReact) A.hitReact(back, 0.45); }
    num(at, '무효', 'blk'); tag(D, '방패가 막았다', CSSC.gojo, 26);
    if (o.melee) { go(moveTo(A, A.pos.clone().addScaledVector(d, -0.7), 220)); flow(A, [['recoil', 90], ['brake', 130, EASE.inOut]]); }
    if (!D.down && !D.trance) flow(D, [['brace', 60], ['brace', 220], [D.base, 280, EASE.inOut]]);
    hud(e); return;
  }
  if (e.evaded) { if (e.goalSave) goalBlock(D); else evade(D, A); hud(e); return; }
  const dmg = e.dmg || 0, power = clamp(dmg / 110, 0.35, 3.2);
  if (e.crit) await blackFlash(A, D, at);
  {
    D.flash(o.flash || 0xffffff, 1); D.jit = 0.4; D.expr('hurt', 700);
    D.hitReact(d, power);
    streaks(at, o.color || 0xffffff, Math.round(5 + power * 5), 0.7 + power * 0.3, d);
    flare(at, o.color || 0xffffff, 1.0 + power * 0.75, 190 + power * 45);
    if (dmg >= 150) impact({ at, blur: 0.14 + power * 0.07, chroma: 0.005 + power * 0.004, ms: 230 + power * 40 });
    if (power > 1.3) ring(new V3(D.pos.x, 0.04, D.pos.z), 0xffffff, 0.3, 1.1 + power * 0.5, 380);
    // the blow that ends a fighter: the world holds its breath for it
    if (!e.finShown && !e.sub && e.s && e.s[D.id] && e.s[D.id].hp <= 0 && D.id !== 'maho') {
      e.finShown = true;
      hitstop(200); slowmo(0.4, 620); camKick(0.5);
      impact({ at, blur: 0.5, chroma: 0.028, vig: 0.42, ms: 600 });
      streaks(at, 0xffffff, 20, 1.9, d); flare(at, 0xffffff, 3.2, 360); ring(at, 0xffffff, 0.2, 2.8, 460, cam.pos.clone().sub(at).normalize());
    }
    sparks(at, o.color || 0xffffff, 16 + power * 12, 0.7 + power * 0.3);
    ring(at, o.color || 0xffffff, 0.2, 0.7 + power * 0.5, 320, d.clone().negate());
    lightPulse(at, o.color || 0xffffff, 1.6 + power, 260);
    snd(dmg >= 200 ? 'heavy' : 'hit');
    hitstop(clamp(45 + power * 32, 45, 150)); camShake(0.12 + power * 0.14); camKick(0.15 + power * 0.1);
    num(at, '−' + dmg, e.crit ? 'crit' : dmg >= 250 ? 'huge' : dmg >= 150 ? 'big' : '');
    const kd = o.kd === undefined ? 0.4 + power * 0.6 : o.kd, lift = o.lift === undefined ? (power > 1.6 ? 0.7 : 0) : o.lift;
    if (kd > 0) { const k = knock(D, d, kd, lift, 240 + kd * 80, lift > 0.6 ? 0.5 : 0, o.how); if (o.waitKnock) await k; else go(k); }
    if (dmg >= 180) scorch(D.pos, 0.9 + power * 0.3, o.scorch);
  }
  let dy = 26;
  const t = (txt, c) => { tag(D, txt, c, dy); dy += 26; };
  if (e.burn) t(e.mv === 'spear' ? '이어폰을 도둑맞음 · 다음 행동은 기본 공격만' : e.mv === 'nocare' ? '김빠짐 · 다음 행동은 기본 공격만' : '허둥지둥 · 다음 행동은 기본 공격만', '#ffd36b');
  if (e.low) { t('저주파 · 찌릿찌릿', '#9fe8ff'); lowBuzz(D); } // (V8) 용민 (moves/yongmin.js)
  if (e.stunned) { t(e.mv === 'pcbang' ? 'PC방에 붙잡힘 · 행동 불가 1턴' : '행동 불가 1턴', '#ffe27a'); if (e.mv !== 'pcbang') { D.dazed = true; later(700, () => { D.dazed = false; }); } }
  if (e.sure && A.id !== 'gojo') t('필중', '#ffffff'); // (한길's 최강 makes every blow sure: no tag for it)
  if (e.gap) t('미세한 틈새 · 모든 방어 무시', CSSC.yuta);
  else if (e.pierceAll) t('모든 방어 무시', '#ffffff');
  if (e.pierceDef) t('피해 경감 무시', '#a4efbf');
  { // how much bigger or smaller every boost and defence made it (the log names each one)
    const up = (e.up || []).reduce((m, [, v]) => m * (1 + v), 1), dn = (e.dn || []).reduce((m, [, v]) => m * (1 - v), 1);
    const a = Math.round((up - 1) * 100), b = Math.round((1 - dn) * 100);
    if (a || b) t([a ? '공격력 ' + (a > 0 ? '+' : '−') + Math.abs(a) + '%' : '', b ? '방어력 +' + b + '%' : ''].filter(Boolean).join(' · '), a > 0 ? '#ffd36b' : '#cfe9ff');
  }
  if (e.swish) t('클린슛 ×' + TUNE.threeMult, '#c4eb9f');
  if (e.talent) { tag(A, '재능 발휘 ×' + TUNE.talentMult, '#ffe27a', 52); const s = starMesh(0.35); s.position.copy(A.headPos()).add(new V3(0, 0.5, 0)); addFx(s, 700, p => { s.position.y += 0.01; s.rotation.y += 0.2; s.scale.setScalar(0.35 * (p < 0.2 ? p / 0.2 : 1 - (p - 0.2) * 0.8)); }); }
  if (e.study) tag(A, '공부 +' + e.study, '#b4d8f5', 52);
  if (e.drop) { tag(A, '비트 드롭!', '#e0ff8a', 78); beatDrop(at); } // (V8) 관현 (moves/gwanhyun.js)
  if (e.floor) t('버림 −' + e.floor, '#bfeed6'); // (V8) 원자이
  if (e.drain) { num(A.chestPos(), '+' + e.drain, 'heal'); tag(A, (e.mv === 'kiss' ? '뽀뽀 흡수 +' : A.id === 'panda' ? '먹방 +' : '훔친 간식 +') + e.drain, e.mv === 'kiss' ? '#ff9ac8' : CSSC[A.id] || CSSC.toji, 52); }
  if (e.cold) { t('감기 · 공격력 −' + Math.round(TUNE.coldAtk * 100) + '% · ' + e.cold + '턴', '#c8f0c0'); later(420, () => { if (!D.down) sayBubble(() => D.headPos(), '에취!', 0.38, 800); }); } // (V7.5) 용민
  if (e.wound) t('광대 드릴 상처 · ' + e.wound + '턴 동안 받는 피해 +' + Math.round(TUNE.drillCut * 100) + '%', '#ff8a7a');
  if (e.ceGain) tag(A, '속공 · 주력 +' + e.ceGain, CSSC.hochang, 52);
  replyFx(A, D, e, at, d, t);
  if (e.unInf === 'spear') t('방패까지 훔쳤다', '#a4efbf');
  else if (e.unInf === 'weapon') t('도구가 방패를 뚫었다', '#a4efbf');
  else if (e.unInf === 'breach') t('방패가 없어진 틈', '#a4efbf');
  if (e.broke) tag(A, META[e.mv].ko + (A.id === 'toji' ? ' 들통' : ' 고장'), '#ffd36b', 52);
  if (e.rikaCe) tag(A, '우유 기운 · 주력 +' + e.rikaCe, '#d8c4ff', 52);
  if (e.selfDmg) { A.flash(0xd8c4ff, 1); num(A.chestPos(), '−' + e.selfDmg, 'self'); tag(A, e.mv === 'speech' ? '목이 상했다' : '폭탄에 휘말림', '#c49bff', 26); if (e.mv === 'selfPurple') go(knock(A, d.clone().negate(), 1.4, 0.4, 420)); }
  if (e.sub && e.subBroke) { tag(D, SH_NAME[e.sub].kr + ' 쓰러짐', '#ff9aa6', dy); go(shikiGone(e.sub, true)); }
  hud(e);
}
async function blackFlash(A, D, at) {
  hitstop(240); screenFlash('inv'); snd('bf');
  callout('黒閃', '크리티컬', '#ff3048');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + rnd(-0.3, 0.3);
    const tip = at.clone().add(new V3(Math.cos(a) * rnd(1.2, 2.2), Math.sin(a) * rnd(0.8, 1.6), rnd(-0.6, 0.6)));
    bolt(at, tip, i % 2 ? 0xff1030 : 0x220005, 420, 0.035);
  }
  shock(at, 0x18000a, 2.4, 420); ring(at, 0xff3048, 0.2, 2.6, 420, cam.pos.clone().sub(at).normalize());
  streaks(at, 0xff3048, 18, 1.7); flare(at, 0xff3048, 3.4, 380);
  impact({ at, blur: 0.55, chroma: 0.032, vig: 0.5, ms: 460 });
  camShake(0.9); camKick(0.5);
  await wait(60);
}
function unAmp(A) { if (A.actAura) { A.aura = null; A.actAura = false; } }
// 특급의 기세: cursed energy pours off a special grade while a technique runs (doAct clears it when the move ends)
function sgAura(A, colors, rate) { A.aura = { color: colors, rate: rate || 70 }; A.actAura = true; }
// the weight of it: a ring and a gust out from his feet, dust thrown up, the camera shudders
function pressure(A, color, k) {
  k = k || 1;
  const p = A.pos;
  ring(new V3(p.x, 0.04, p.z), color, 0.3, 2.6 * k, 520); ring(new V3(p.x, 0.06, p.z), 0xffffff, 0.2, 1.5 * k, 380);
  emit(ADD, { at: new V3(p.x, 0.1, p.z), n: Math.round(40 * k), speed: [1.5, 4.5], dir: UPV, cone: 0.35, color: [color, 0xffffff], size: [0.06, 0.16], life: [0.3, 0.7], drag: 1.5 });
  dust(p, Math.round(10 * k), 1.4); camShake(0.15 * k);
}
const gojoBlock = (D, A, e) => (e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.chestPos());
// 한길 swings a pickaxe and knocks blocks loose
const SG_MELEE = {
  gojo: {
    start(A) { A.setProp('pickaxe'); },
    tap(A, D) { const at = D.chestPos(); cubeBurst(at, ['stone', 'dirt'], 3, 0.7, 0.09); snd('block'); },
    hit(A, D) {
      const at = D.chestPos(), d = dirFrom(A, D);
      cubeBurst(at, ['stone', 'dirt', 'grass'], 8, 1.1, 0.11); ring(at, 0xffffff, 0.1, 1.2, 260, d.clone().negate());
      shock(at, 0x9fa1a8, 1.4, 320); impact({ at, blur: 0.4, chroma: 0.015, ms: 320 }); camKick(0.3);
    },
    end(A) { A.setProp(null); }
  }
};

/* ---------- basic strikes: each fighter's own rhythm ---------- */
// [what the beat is, ms, what happens at the end of it: 'tap' | 'hit' | sound]; the body's part in it is strikes.js STRIKE
const MELEE = {
  strike: { seq: [['swordUp', 110], ['swordDown', 70, 'tap', 'heavy'], ['swordSide', 95], ['swordSweep', 70, 'hit', 'heavy']], color: 0xcfd2da },
  slash: { seq: [['windR', 90], ['lowKick', 65, 'tap'], ['windL', 80], ['lowKickL', 65, 'tap'], ['windR', 80], ['lowKick', 70, 'hit']], color: 0xd8c4ff, low: true },
  blunt: { seq: [['lipstick', 170], ['windR', 90], ['palm', 70, 'hit']], color: 0xff7aa8, lips: true }, // 야동: lipstick on, then a slap
  fist: { seq: [['jabR', 45, 'tap'], ['jabL', 45, 'tap'], ['roundR', 75, 'hit']], color: 0xa4efbf, fast: true },
  mstrike: { seq: [['jabR', 55, 'tap'], ['windR', 90], ['palm', 70, 'hit']], color: 0x9be8ee }, // 아으: a jab, then a slap
  paw: { seq: [['jabR', 65, 'tap'], ['jabL', 65, 'tap'], ['windR', 90], ['jabR', 70, 'hit']], color: 0xffb3d1 },
  rod: { seq: [['jabR', 60, 'tap'], ['jabL', 60, 'tap'], ['windR', 85], ['palm', 70, 'hit']], color: 0xfff1b0, oily: true },
  gfist: { seq: [['jabR', 55, 'tap'], ['jabL', 55, 'tap'], ['roundR', 75, 'hit']], color: 0xecb886 },
  jfist: { seq: [['flex', 140], ['jabR', 60, 'tap'], ['jabL', 60, 'tap'], ['windR', 80], ['jabR', 75, 'hit', 'heavy']], color: 0xffc06a, muscle: true },
  pen: { seq: [['jabR', 50, 'tap'], ['windR', 70], ['jabR', 50, 'tap'], ['thrust', 70, 'hit']], color: 0xb4d8f5 },         // 앤드류: jabs with the pencil
  dribble: { seq: [['dribbleLow', 110, 'tap'], ['jabL', 60, 'tap'], ['roundR', 75, 'hit', 'heavy']], color: 0xffb070, ball: true }, // 호창
  stick: { seq: [['swordSide', 100], ['swordSweep', 70, 'tap', 'whoosh'], ['twoUp', 110], ['twoDown', 75, 'hit']], color: 0xf5b3f0 }, // 홍찬: the selfie stick
  tap: { seq: [['yawn', 180], ['palm', 70, 'hit']], color: 0xa0ecdc, lazy: true },                                  // 채호: a yawn, then a lazy slap
  // (V77) 코윤: only ever the left hand; 브레인 악셀's answer is one fast left
  jab: { seq: [['jabL', 55, 'tap'], ['stanceKy', 60], ['jabL', 55, 'tap'], ['jabL', 70, 'hit']], color: 0xf48fb1 },
  counter: { seq: [['windL', 60], ['jabL', 60, 'hit', 'heavy']], color: 0xff7ab0, fast: true, ghost: 0xff7ab0 },
  // (V77) 재규: the ball kept up on the knee, then kicked at the target (규언 drops it after a couple; 재원 never does)
  liftG: { seq: [['juggle', 60, 'tap'], ['stanceJg', 45], ['juggle', 60, 'tap'], ['stanceJg', 45], ['juggle', 60, 'tap'], ['stanceJg', 45], ['juggle', 60, 'tap'], ['stanceJg', 45], ['juggle', 60, 'tap'], ['kickR', 80, 'hit']], // (V7) 5개
    seq0: [['juggle', 150], ['stanceJg', 200], ['kickR', 80, 'hit']], color: 0xa8c0ff, soccer: 1 }, // 0개: it drops at once
  liftJ: { seq: [['juggle', 80, 'tap'], ['stanceJj', 70], ['juggle', 80, 'tap'], ['stanceJj', 70], ['juggle', 80, 'tap'], ['kickR', 75, 'hit']], color: 0xa8c0ff, soccer: 2 },
  jmToe: { seq: [['juggle', 72, 'tap'], ['stanceJm', 58], ['juggle', 72, 'tap'], ['stanceJm', 58], ['kickR', 76, 'hit']], color: 0xd3bdf2, soccer: 2 }, // (V7.4) 중민's 리프팅: from foot to foot, then on to them
  ymBag: { seq: [['swordSide', 100], ['swordSweep', 66, 'tap', 'whoosh'], ['swordSide', 140], ['swordSweep', 64, 'hit', 'whoosh']], color: 0xc2eaff, bat: true }, // (V8) 용민's 빠따: low at the shin, then the full swing
  wjSet: { seq: [['swordSide', 100], ['swordSweep', 70, 'tap', 'whoosh'], ['windR', 95], ['thrust', 72, 'hit']], color: 0xffe0a0 } // (V8) 원자이: the edge of the set square, then its point
};
async function doMelee(A, D, e) {
  await doMeleeNoHop(A, D, e);
  await wait(200);
  if (MELEE[e.mv] && (MELEE[e.mv].ball || MELEE[e.mv].soccer)) A.setProp(A.s.prop || null); // the ball back in his hands
  if (A.id === 'gojo') SG_MELEE.gojo.end(A); // (put away after the follow-through, not at the blow)
  camFree(4.5);
  await hopBack(A, D, 4.6, 360);
  if (e.mv === 'megaphone') megaphone(A, false);
}
// the exchange itself, without stepping back (for moves that add something after);
// o.mv: someone else's basic (최홍림 strikes with 홍림's)
async function doMeleeNoHop(A, D, e, o) {
  const M = MELEE[(o && o.mv) || e.mv] || MELEE.strike;
  // 한길's own basic gets its own flourishes (SG_MELEE)
  const X = A.id === 'gojo' && e.mv === 'strike' ? SG_MELEE.gojo : null;
  const S = STRIKE[(o && o.mv) || e.mv] || STRIKE.strike, B = (e.lift === 0 && S.b0) || S.b; // (V7.2) how it looks, beat for beat (strikes.js)
  if (A.id === 'toji') A.setProp(null);
  if (X) X.start(A, D, e);
  if (e.mv === 'megaphone') megaphone(A, true); // (은우, eunwoo.js)
  await approach(A, D, (S.gap || 1.0) + (e.blocked ? 0.6 : 0), M.fast ? 150 : 220, { ghost: M.fast ? M.ghost || 0xa4efbf : undefined, wind: S.wind });
  if (e.lift === 0) sayBubble(() => A.headPos(), '앗', 0.36, 700);
  let bi = 0, hi = 0;
  for (const [pose, ms, what, sound] of e.lift === 0 ? M.seq0 : M.seq) {
    flow(A, B[bi++]);
    if (M.soccer && (what === 'hit' || (e.lift === 0 && bi === 1))) liftBall(A, D, e, what === 'hit', ms * 0.85); // (jaegyu.js)
    if (sound) snd(sound); else if (what) snd('whoosh');
    await wait(ms * 0.85);
    if (X && X[what] && !e.blocked && !e.evaded) X[what](A, D, e);
    if (M.muscle && what && !e.blocked && !e.evaded) emit(ADD, { at: D.chestPos(), n: what === 'hit' ? 26 : 10, speed: [1, 4], color: [0xffffff, 0xffe0a0], size: [0.05, 0.12], life: [0.2, 0.4], drag: 3 }); // 주환: sweat flies off every punch
    if (M.oily && what && !e.blocked && !e.evaded) emit(DUST, { at: D.chestPos(), n: what === 'hit' ? 10 : 4, speed: [0.5, 2], color: [0xfff1b0, 0xffe27a], size: [0.08, 0.18], life: [0.3, 0.6], grav: 4, kind: 1 }); // 예성: oil drips
    if (M.lips && pose === 'lipstick') { emit(ADD, { at: A.headPos(), n: 10, speed: [0.3, 1], color: [0xff7aa8, 0xffffff], size: [0.04, 0.09], life: [0.3, 0.5], drag: 2 }); num(A.headPos().add(new V3(0, 0.45, 0)), '음파', 'dim'); } // 야동
    if (M.bat && what && !e.blocked && !e.evaded) { snd('bat'); if (what === 'hit') { sayBubble(() => D.headPos(), '깡!', 0.5, 620); camKick(0.3); } } // (V8) 용민
    if (M.lazy && pose === 'yawn') sayBubble(() => A.headPos(), '하암', 0.36, 500); // 채호
    if (M.soccer && what === 'tap') { A.setProp(null); const b = A.upBall = soccerMesh(0.13), at = A.pos.clone().addScaledVector(A.forward(), 0.35); go(throwMesh(b, at.clone().setY(0.75), at.clone().setY(0.75), M.soccer === 1 ? 88 : 126, 0.55, 5).then(() => { b.visible = false; })); snd('tick'); } // 재규
    if (M.ball && what === 'tap' && !e.blocked) { A.setProp(null); const b = ballMesh(0.15); b.visible = !hi; const at = A.pos.clone().addScaledVector(A.forward(), 0.4); go(throwMesh(b, at.clone().setY(0.9), at.clone().setY(0.15), 90, 0, 6).then(() => { b.visible = false; })); snd('tick'); } // 호창: a bounce
    if (what && !e.evaded) { // the arc of the swing, between the two of them
      const dd = dirFrom(A, D), at = M.low ? D.pos.clone().setY(0.42 * (D.B ? D.B.h : 1)) : D.chestPos();
      smear(at.addScaledVector(dd, e.blocked ? -0.85 : -0.38), dd, M.color, what === 'hit' ? 0.62 : 0.4, what === 'hit' ? 240 : 180);
    }
    if (what === 'tap') {
      tap(A, D, e, M.color, S.how[hi++]);
    }
    if (what === 'hit') {
      flow(A, S.after); // the follow-through (the hitstop holds the blow itself)
      await landHit(A, D, e, { melee: true, color: M.color, how: S.how[hi] });
    }
  }
  if (e.lift !== undefined) tag(A, '리프팅 ' + e.lift + '개' + (e.liftAura ? ' · AURA ' + (e.lift ? '+' : '−') + Math.abs(e.liftAura) : ''), e.lift ? '#a8c0ff' : '#9fa8c0', 52); // (V7) 규언
  unAmp(A);
}
