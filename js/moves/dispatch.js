'use strict';
/* ---------- which function stages which move (add a new move here) ---------- */
const ACT_FX = {
  strike: doMelee, slash: doMelee, blunt: doMelee, fist: doMelee, mstrike: doAeu, nocare: doNocare, pcbang: doPcbang,
  blue: doBlue, red: doRed, purple: doPurple, selfPurple: doPurple,
  speech: doSpeech, rika: doRika, beam: doBeam, copy: doCopy, angying: doAngying,
  cloud: doWeapon, soul: doWeapon, spear: doWeapon,
  paw: doPaw, belly: doBelly, drum: doDrum,
  rod: doRod, bolt: doBolt, thunder: doThunder, pimple: doPimple,
  gfist: doMelee, curse: doCurse, bite: doBite, uzumaki: doUzumaki,
  jfist: doMelee, insects: doInsects, erupt: doErupt, meteor: doMeteor,
  pen: doMelee, quiz: doQuiz, book: doBook, exam: doExam,
  dribble: doMelee, cross: doCross, three: doThree, dunk: doDunk,
  stick: doMelee, flash: doFlash, shot: doShot,
  tap: doMelee, copycat: doCopycat, first: doFirst, prodigy: doProdigy,
  // (V66) 야동 · 제웅
  heel: doHeel, kiss: doKiss, monster: doMonster, twirl: doTwirlOne,
  butt: doMelee, poke: doPoke, drill: doDrill, rise: doRise, missile: doMissile,
  // (V77) 코윤 · 재규
  jab: doMelee, seize: doSeize, lefthook: doLefthook, impeach: doImpeach, counter: doCounter,
  liftG: doMelee, liftJ: doMelee, passG: doPass, passJ: doPass, dribG: doDrib, dribJ: doDrib, shootG: doShoot, shootJ: doShoot,
  // (V5.7) 자홈
  hairWhip: doMelee, sauce: doSauce, ramja: doRamja, zerotwo: doZerotwo,
  // (V6.1) 은우
  megaphone: doMelee, anticom: doAnticom, march: doMarch, martial: doMartial,
  // (V7.3) 중민 (쿨링 브레이크 is an event of its own: doSpray)
  jmToe: doMelee, jmPass: doJmPass, jmCross: doJmCross,
  // (V7.5) 용민
  ymBag: doMelee, ymEarly: doYmEarly, ymSick: doYmSick, ymMin: doYmMin,
  // (V8) 관현 · 원자이
  gdCube: doGdCube, gdRing: doGdRing, gdFlip: doGdFlip, gdShip: doGdShip,
  wjSet: doMelee, wjFactor: doWjFactor, wjZero: doWjZero, wjInt: doWjInt
};
const BIG_SIDE = new Set(['jmCross', 'ymMin', 'gdShip', 'wjInt', 'pimple', 'martial', 'zerotwo', 'impeach', 'lefthook', 'shootJ', 'purple', 'selfPurple', 'beam', 'drum', 'thunder', 'uzumaki', 'meteor', 'exam', 'dunk', 'shot', 'prodigy', 'monster', 'missile', 'rise']);
async function doAct(e) {
  const A = e.shk ? shikiBody(e.shk) || F[e.a] : F[e.a];
  const D = e.sub ? shikiBody(e.sub) || F[e.d] : F[e.d]; // a blow meant for 익배 lands on 대하율
  if (!A || !D || !A.on) { hud(e); return wait(200); }
  if (BIG_SIDE.has(e.mv)) camSideFor(e.a);
  hudTurn(e.a);
  try {
    if (e.shk && SHIKI_FX[e.shk]) await SHIKI_FX[e.shk](A, D, e);
    else if (ACT_FX[e.mv]) await ACT_FX[e.mv](A, D, e);
    else await landHit(A, D, e);
  } finally {
    unAmp(A);
    if (cam.shot) camFree(3.5);
    if (!A.down && !A.trance) A.hold = false;
    if (!D.down && !D.trance) D.hold = false;
    A.flail = 0;
  }
}
