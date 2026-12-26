'use strict';
/* status chips per fighter (V78: only what matters right now, in a few words: one 공격력/방어력 total (V6: always shown), a transformation or a
   charge that is up, and what is being done to this fighter. Cooldowns and standing passives are in the codex, not here.) */
// 간이영역 is up while the domain it was cast against is still open
const simpleOn = (f, s) => !!f.simpleVs && !!s[f.simpleVs] && s[f.simpleVs].dom > 0;
const pctOf = v => Math.round(v * 1000) / 10; // a whole percent, or one decimal when it isn't (앤드류's 공부: 1.5% a stage)
// 한길's 최강: the highest attack increase among the enemies still standing
const strongestOf = (id, f, s) => (id !== 'gojo' || eqOf(f) ? 0 : Math.max(0, ...Object.keys(s).filter(k => s[k].team !== f.team && s[k].hp > 0).map(k => atkBonus(s[k], k))));
function chipsFor(id, f, s) {
  const out = []; // (V6.2) the 공격력/방어력 chip stays even on a fighter that is down
  const allies = Object.keys(s).filter(k => k !== id && s[k].team === f.team && s[k].hp > 0);
  // an enemy domain open on this fighter
  const foeDom = k => !f.hr && Object.keys(s).some(x => s[x].team !== f.team && s[x].hp > 0 && s[x].dom > 0 && CHAR[x] && CHAR[x].domain === k);
  // ---- 1. the totals, built the way the engine applies them ----
  let atk = 1 + atkBonus(f, id); // the engine's own formula
  if (id === 'jaegyu' && duoAtk(f, id) < 1) atk *= duoAtk(f, id); // AURA below 0
  const best = strongestOf(id, f, s);
  if (best > 0) atk *= 1 + best;
  if (foeDom('swords') && TUNE.swordAtk) atk *= 1 - TUNE.swordAtk;
  if (f.peeA > 0) atk *= Math.max(0.1, 1 - TUNE.peeAtk * f.peeA);
  atk *= coldK(f); // (V7.5) 감기
  if (f.atkK && f.atkK !== 1) atk *= f.atkK;
  let own = defOf(f.id ? f : Object.assign({ id }, f)), cut = 0, more = 1; // the engine's own-defence list
  const eq = eqOf(f); // (V7) 탄핵 · 「사회주의」: the 방패's cut and PC방 don't count either, as in the engine
  if (f.pcroom > 0 && !eq) own += TUNE.pcroomCut;
  if (f.peeD > 0) more *= 1 + TUNE.peeDef * f.peeD;
  if (f.wound > 0) more *= 1 + TUNE.drillCut;
  if (id === 'gojo' && !eq) cut += (1 - TUNE.infinityGuard) + (f.sixEyes && !f.burnout ? TUNE.sixEyesCut : 0); // (V6.4) the 방패 stays on under 기본 공격만
  const A = wholePct(atk - 1), D = wholePct(Math.min(TUNE.defCap || 0.9, 1 - (1 - Math.min(0.9, cut)) * (1 - Math.min(0.9, own)) * more)); // whole percents, rounded as in the narration
  // (V6) both totals are shown (V6.2: unless 0%)
  // (V6.2) two chips, one under the other (stage.js fillChips puts them in their own two-line block)
  const sg = v => (v < 0 ? '−' : '+') + Math.abs(v) + '%';
  // (V6.2) a total of 0% is not shown
  if (A) out.push(['공격력 ' + sg(A), A < 0 ? 'warn' : 'hot', 'stat']);
  if (D) out.push(['방어력 ' + sg(D), D < 0 ? 'warn' : 'on', 'stat']);
  if (f.hp <= 0) { out.push([f.paid ? '기권' : '전투 불능', 'warn']); return out; } // (V8) 기권: paid off by 용민
  if (best > 0) out.push(['최강 · 상대 공격력 +' + wholePct(best) + '% 복사', 'hot']);
  // ---- 2. what is up on this fighter right now (a transformation, a charge) ----
  if (f.dom > 0) out.push(['영역 · ' + f.dom + '턴', 'hot']);
  if (simpleOn(f, s)) out.push(['간이영역', 'hot']);
  if (f.goal > 0) out.push(['세리머니 · 무적', 'hot']); // (V6.4)
  if (f.assist > 0) out.push(['어시스트', 'hot']); // (V7.3) from 중민: his next attack
  if (f.early) out.push(['조퇴 · 회피 ' + pctOf(TUNE.skipP + TUNE.earlyP) + '%', 'hot']); // (V7.5) 용민
  if (id === 'yuta') { if (f.rika > 0) out.push(['우유 원샷 · ' + f.rika + '턴', 'hot']); if (f.gap) out.push(['미세한 틈새 ' + pctOf(TUNE.gapP[f.gap - 1]) + '%', 'hot']); }
  else if (id === 'nanami') { const lv = f.dress || 0; if (lv) out.push([lv >= TUNE.dressMax ? '완전한 여장괴물' : '여장 ' + lv + '/' + TUNE.dressMax, lv >= TUNE.monsterAt ? 'hot' : 'on']); }
  else if (id === 'panda') { if (f.gorilla > 0) out.push(['폭식 · ' + f.gorilla + '턴', 'hot']); if (allies.length && f.hp > f.maxHp * TUNE.tankAt) out.push(['탱커', 'on']); }
  else if (id === 'megumi') { const dae = (f.summons || []).find(x => x.k === 'mahoraga'); if (dae) out.push(['최홍림' + (dae.left < 99 ? ' · ' + dae.left + '턴' : ''), 'hot']); if (f.pcroom > 0) out.push(['PC방 · ' + f.pcroom + '턴', 'hot']); }
  else if (id === 'kashimo') { if (f.amber > 0) out.push(['대폭발 · ' + (f.amber + (f.amberFresh ? 1 : 0)) + '턴', 'hot']); if (f.liz) out.push(['리즈시절', 'hot']); }
  else if (id === 'geto' && f.spirits) out.push(['덩어리 ×' + f.spirits, 'on']);
  else if (id === 'hyungjin' && f.study) out.push(['공부 ' + f.study + '/' + TUNE.studyMax, f.study >= TUNE.studyMax ? 'hot' : 'on']);
  else if (id === 'hongchan' && f.mirror > 0) out.push(['거울 준비', 'hot']);
  else if (id === 'koyun' && f.brain >= f.brainAt) out.push(['두뇌 가속 준비', 'hot']);
  if (id === 'koyun' && !f.extreme && Object.keys(s).some(x => s[x].team !== f.team && s[x].hp > 0 && LEFT_FOES.has(x))) out.push(['좌익', 'hot']); // (V5.7)
  else if (id === 'jaegyu') out.push([f.auraInf ? 'AURA +무한' : 'AURA ' + (f.aura || 0), f.auraInf || (f.aura || 0) > 0 ? 'hot' : (f.aura || 0) < 0 ? 'warn' : '']); // (V5.7) 규언
  else if (id === 'jaegyuJ' && f.hype > 0) out.push(['신남', 'hot']); // (V5.7) 재원
  if (id === 'gwanhyun') { if (f.tries) out.push(['시도 ' + f.tries + '/' + TUNE.tryMax, f.tries >= TUNE.tryMax ? 'hot' : 'on']); out.push(dropOn(f, id) ? ['비트 드롭 준비', 'hot'] : ['박자 ' + (f.beat + 1) + '/' + TUNE.dropEvery, 'on']); } // (V8)
  if (id === 'wonjai') { const sum = Math.min(TUNE.intMax, r5(f.area * TUNE.intK)); out.push(f.prime ? ['소수 턴' + (isPrime(f.nth) ? ' · ' + f.nth : ''), 'hot'] : [f.nth + '턴째 · 다음 소수 ' + nextPrime(f.nth + 1), 'on']); if (sum) out.push(['적분 +' + sum, sum >= TUNE.intMax ? 'hot' : 'on']); } // (V8)
  if (f.extreme) out.push(['극단주의자', 'hot']); // (V6.2) 코윤 vs 은우, one on one
  else if (id === 'eunwoo' && rightStep(f)) out.push(['우익 ' + rightStep(f) + '/' + TUNE.rightAt.length, rightStep(f) >= TUNE.rightAt.length ? 'hot' : 'on']); // (V6.2) 보수: dug in; (V8.1) how far
  if (f.resting) out.push(['휴식 중', 'on']);
  // ---- 3. what is being done to this fighter ----
  if (f.stun > 0) out.push(['행동 불가', 'warn']);
  else if (f.bind > 0) out.push(['기본 공격만 · 고함', 'warn']);
  else if (f.burnout > 0) out.push(['기본 공격만', 'warn']);
  if (f.peeA > 0 || f.peeD > 0) out.push(['젖음 · 회복 불가', 'warn']);
  if (f.wound > 0) out.push(['상처 ' + f.wound + '턴', 'warn']);
  if (f.scald > 0) out.push(['근육통 ' + f.scald + '턴', 'warn']);
  if (f.charge > 0) out.push(['여드름 ×' + f.charge, 'warn']);
  if (f.cold > 0) out.push(['감기 ' + f.cold + '턴', 'warn']); // (V7.5) from 용민
  if (foeDom('garden')) out.push(['주력 ' + TUNE.gardenCost + '배', 'warn']);
  if (foeDom('hell')) out.push(['때리면 반사', 'warn']);
  if (foeDom('social')) out.push(['증가 몰수', 'warn']); // (V5.7) 사회주의
  if (f.impeach > 0) out.push(['탄핵 ' + f.impeach, 'warn']); // (V5.9)
  return out;
}
