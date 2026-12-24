'use strict';
/* ---------- V50.1 motion: how a body moves between its poses (fighter.js applies all of this) ----------
   · a pose change runs down the body: the hips and legs get there first, then the trunk, the arms, the hands last (LEAD)
   · the head and hands ride springs behind the pose, so a fast move carries through a little past its end (FOLLOW)
   · standing about in a fight, each one now and then does a little thing of their own (FIDGET); any real move ends it
   · the winners keep celebrating, each in their own way (CHEER)
   None of it runs with reduced motion. */
// a share of the move's time: + gets there that much early, − sets off that much late (every joint still ends on time)
const LEAD = { hips: 0.3, lHip: 0.22, rHip: 0.22, lKn: 0.22, rKn: 0.22, lAn: 0.22, rAn: 0.22, spine: 0.2, chest: 0.12, neck: 0.1, head: 0.1,
  lSh: 0.04, rSh: 0.04, lEl: -0.04, rEl: -0.04, lHa: -0.14, rHa: -0.14, lF: 0.2, rF: 0.2 };
// [stiffness (rad/s), damping ratio, how much of it shows, the most it may trail by (rad)]
const FOLLOW = { head: [22, 0.45, 0.4, 0.3], lHa: [20, 0.38, 1, 0.6], rHa: [20, 0.38, 1, 0.6] };
/* (V7.2) whose stance and whose win pose is whose (body/poses.js); they go into SPEC, where everything else looks them up */
const STANCE = { nanami: 'stanceN', hochang: 'stanceHc', koyun: 'stanceKy', jaegyu: 'stanceJg', jaegyuJ: 'stanceJj', jahom: 'stanceJh', eunwoo: 'stanceEw', gwanhyun: 'stanceGh', jungmin: 'stanceJm', yongmin: 'stanceYm', wonjai: 'stanceWj', maho: 'stanceMh' };
const WIN = { gojo: 'winG', yuta: 'winY', nanami: 'winN', nobara: 'winB', toji: 'winT', megumi: 'winM', panda: 'winP', kashimo: 'winK', geto: 'winGe', jogo: 'winJ', hyungjin: 'winHj',
  hochang: 'winHc', hongchan: 'winHn', chaeho: 'winC', koyun: 'winKy', jaegyu: 'winJg', jaegyuJ: 'coldCeleb', jahom: 'zeroTwoL', eunwoo: 'winEw', gwanhyun: 'winGh', jungmin: 'winJm', yongmin: 'winYm', wonjai: 'winWj' };
for (const id in STANCE) SPEC[id].stance = STANCE[id];
for (const id in WIN) SPEC[id].win = WIN[id];
/* How each one stands and walks (anything left out takes the first line's).
   IDLE: the weight moving over planted feet. bob: how far the hips dip, rate: rad/s, sway: from foot to foot, hop: 1 a boxer's
         bounce (both together), 0 a slow shift; turn: the trunk turning with it; arms: how much the guard rides on it; hip: the pelvis
         rocking from side to side; breath: how deep
   GAIT: step: how quick (and short) the steps are, lift: how high the feet come, arm: the swing of the arms, out: how far they hang
         from the body, guard: how much of the stance's own arms stays up, sway: the pelvis, roll: a waddle from side to side, lean: forward,
         slump: the chest bent over, bob: up and down, low: how far the knees stay bent, wide: the feet apart, toe: turned out,
         nod: the head going with each step, thud: the weight coming down */
const IDLE_DEF = { bob: 0.012, rate: 2.1, sway: 0.014, hop: 0, turn: 0.02, arms: 0.02, hip: 0, breath: 1 }, IDLE = {
  gojo: { bob: 0.006, rate: 1.3, sway: 0.02, arms: 0.025, turn: 0.03 },                    // in no hurry at all
  yuta: { bob: 0.014, rate: 3.6, sway: 0.008, arms: 0.05, breath: 1.7 },                   // puffing with anger
  nanami: { bob: 0.01, rate: 1.7, sway: 0.03, hip: 0.05, turn: 0.04 },                     // the hips going
  nobara: { bob: 0.03, rate: 3.4, sway: 0.03, turn: 0.09, arms: 0.05, hip: 0.03 },         // bobbing and weaving, chin out
  toji: { bob: 0.022, rate: 1.8, sway: 0.045, turn: 0.07, arms: 0.05 },                    // prowling from foot to foot
  megumi: { bob: 0.006, rate: 1.2, sway: 0.022, turn: 0.05, arms: 0.07 },                  // the hand drifting, slow as a pendulum
  panda: { bob: 0.022, rate: 1.7, sway: 0.04, hip: 0.045, arms: 0.04, breath: 1.5 },
  kashimo: { bob: 0.012, rate: 2.7, sway: 0.01, turn: 0.03, arms: 0.05, breath: 1.4 },     // twitchy
  geto: { bob: 0.01, rate: 1.4, sway: 0.022, hip: 0.02, breath: 1.7 },
  jogo: { bob: 0.022, rate: 1.9, sway: 0.02, arms: 0.05, turn: 0.03, breath: 1.9 },        // pumped up
  hyungjin: { bob: 0.016, rate: 2.6, sway: 0.03, arms: 0.05, turn: 0.02 },                 // a fencer measuring the distance
  hochang: { bob: 0.04, rate: 3.3, sway: 0.02, hop: 1, arms: 0.07, turn: 0.03 },           // bouncing on his feet
  hongchan: { bob: 0.007, rate: 1.5, sway: 0.02, hip: 0.025, turn: 0.03 },
  chaeho: { bob: 0.01, rate: 1.0, sway: 0.024, breath: 1.4, arms: 0.01 },                  // half asleep
  koyun: { bob: 0.018, rate: 2.5, sway: 0.016, arms: 0.05, turn: 0.04 },
  jaegyu: { bob: 0.007, rate: 1.5, sway: 0.018 },
  jaegyuJ: { bob: 0.034, rate: 3.7, sway: 0.02, hop: 1, arms: 0.04 },                      // cannot stand still
  jahom: { bob: 0.032, rate: 3.0, sway: 0.045, hip: 0.13, turn: 0.07, arms: 0.1 },         // there is always music on
  eunwoo: { bob: 0.004, rate: 1.4, sway: 0.004, turn: 0.008, breath: 1.7 },                // at attention, near enough
  gwanhyun: { bob: 0.042, rate: 4.4, sway: 0.012, hop: 1, arms: 0.06, turn: 0.03 },          // on the beat, always
  wonjai: { bob: 0.006, rate: 1.3, sway: 0.012, turn: 0.03, arms: 0.02, breath: 1.2 },      // working something out
  jungmin: { bob: 0.024, rate: 2.9, sway: 0.024, hop: 1, arms: 0.06, turn: 0.06 },         // on his toes, looking for who is free
  yongmin: { bob: 0.007, rate: 1.2, sway: 0.03, turn: 0.04, arms: 0.05, breath: 1.4 },     // would rather be at home
  maho: { bob: 0.024, rate: 4.2, sway: 0.014, hop: 1, arms: 0.05, turn: 0.04 }
};
const GAIT_DEF = { step: 1, lift: 1, arm: 1, out: 0.13, guard: 0.35, sway: 1, roll: 0, lean: 1, slump: 0, bob: 1, low: 0, wide: 1, toe: 0.12, nod: 0, thud: 0 }, GAIT = {
  gojo: { step: 0.88, arm: 0.8, guard: 0.45, lean: 0.2, sway: 1.2, toe: 0.2 },                                   // a stroll
  yuta: { step: 1.2, arm: 1.3, out: 0.32, guard: 0.45, lean: 0.4, wide: 1.4, thud: 0.12, lift: 1.4 },            // stamping
  nanami: { step: 1.05, arm: 0.7, guard: 0.75, sway: 2.6, wide: 0.15, toe: 0.02, lean: 0 },                      // along a line, hips swinging
  nobara: { step: 1.1, arm: 1.2, guard: 0.6, lift: 1.8, bob: 1.8, roll: 0.05, lean: 2, nod: 0.12, wide: 1.4 },
  toji: { step: 1.05, arm: 0.5, guard: 0.8, lean: 4.5, low: 0.09, wide: 1.3, lift: 0.9, bob: 0.5 },              // creeping
  megumi: { step: 0.95, arm: 0.7, guard: 0.7, bob: 0.4, lift: 0.7 },                                             // gliding
  panda: { step: 1.1, arm: 0.8, guard: 0.55, roll: 0.12, sway: 0.8, wide: 1.7, toe: 0.4, thud: 0.4, lean: 0, lift: 1.2, out: 0.5 }, // a waddle
  kashimo: { step: 0.92, arm: 0.7, guard: 0.45, slump: 0.16, lift: 0.5, toe: 0.05, nod: 0.05 },                  // shuffling along
  geto: { step: 0.95, arm: 0.6, guard: 0.6, roll: 0.075, wide: 1.5, toe: 0.45, thud: 0.34, lean: -0.8 },         // a stately one
  jogo: { step: 0.95, arm: 0.9, out: 0.55, guard: 0.5, roll: 0.04, wide: 2, toe: 0.35, thud: 0.22, low: 0.02 },  // lats in the way
  hyungjin: { step: 1.15, arm: 0.7, guard: 0.8, wide: 0.9, toe: 0.05 },
  hochang: { step: 1.12, arm: 1.1, guard: 0.6, bob: 2, lift: 1.5, low: 0.05, lean: 2.4 },                        // on springs
  hongchan: { step: 0.95, arm: 0.6, guard: 0.7, sway: 1.7, wide: 0.6, lean: 0 },
  chaeho: { step: 0.82, arm: 0.2, guard: 0.95, slump: 0.08, lift: 0.5, toe: 0.3, lean: 0, nod: 0.04 },           // hands stay where they are
  koyun: { step: 1.08, arm: 0.8, guard: 0.8, lean: 1.5 },
  jaegyu: { step: 0.95, arm: 0.9, guard: 0.35, lean: 0.4 },
  jaegyuJ: { step: 1.2, arm: 1.2, guard: 0.4, bob: 1.8, lift: 1.7, lean: 1.6 },                                  // skipping
  jahom: { step: 1, arm: 1.1, guard: 0.6, sway: 2.4, roll: 0.05, bob: 2, lift: 1.4, nod: 0.12 },                 // in time
  eunwoo: { step: 1, arm: 1.7, guard: 0.05, lift: 2.2, lean: -0.6, sway: 0.4, wide: 0.9, toe: 0.02, thud: 0.1 }, // marching
  gwanhyun: { step: 1.05, arm: 1, guard: 0.45, lift: 1.7, bob: 2.2, lean: 1.2 },                                 // bouncing along
  wonjai: { step: 0.95, arm: 0.45, guard: 0.6, lift: 0.8, bob: 0.5, lean: 0, wide: 0.8 },                        // measured steps
  jungmin: { step: 1.15, arm: 1.1, guard: 0.35, bob: 1.5, lift: 1.4, lean: 1.5 },                                // a midfielder's jog
  yongmin: { step: 0.92, arm: 0.35, guard: 0.75, slump: 0.1, lift: 0.55, toe: 0.28, lean: 0.4, nod: 0.03 },      // dragging his feet
  maho: { step: 1.35, arm: 1.2, guard: 0.6, lift: 1.7, bob: 1.8, wide: 1.3, toe: -0.1 }                          // a small child's trot
};
const idleOf = id => IDLE[id] && IDLE[id].full ? IDLE[id] : (IDLE[id] = Object.assign({ full: true }, IDLE_DEF, IDLE[id])), gaitOf = id => GAIT[id] && GAIT[id].full ? GAIT[id] : (GAIT[id] = Object.assign({ full: true }, GAIT_DEF, GAIT[id]));
// how tall whoever stands at this place is (where the eyes go)
const heightAt = at => { for (const id of ST.on) if (F[id].pos === at) return F[id].height; return 2.02; };
const LOOK_J = new Set(['neck', 'head']), LOOK_T = new Set(['hips', 'spine', 'chest', 'neck']);
// poses of a body that has just been struck (fighter.js taken)
const FLY = new Set([P.fly, P.flyF, P.flyL, P.flyR, P.flyFold]), HIT = new Set(['hitBack', 'hitFwd', 'hitHead', 'hitHeadL', 'hitGut', 'hitSpin', 'hitSpinL', 'hitArch', 'hurtR', 'hurtRL', 'hurtGut', 'hurtLow', 'hurtDown', 'hurtUp', 'hurtPush', 'stagger'].map(n => P[n]));
FLY.delete(undefined); HIT.delete(undefined);
const LEG_J = new Set(['lHip', 'rHip', 'lKn', 'rKn', 'lAn', 'rAn']);
// the knees go first when a fighter is finished (events.js doKo), before the body tips over onto its back
P.buckle = { hips: [0, 0.05, 0], spine: [0.45, 0, 0.06], chest: [0.22, 0, 0.04], neck: [0.25, 0, 0], head: [0.42, 0.15, 0.14],
  lSh: [0.12, 0, 0.14], lEl: [-0.25, 0, 0], lHa: [0.25, 0, 0], rSh: [0.2, 0, -0.1], rEl: [-0.3, 0, 0], rHa: [0.25, 0, 0],
  lHip: [-0.85, 0, 0.12], lKn: [1.4, 0, 0], lAn: [-0.5, 0, 0], rHip: [-0.6, 0, -0.1], rKn: [1.25, 0, 0], rAn: [-0.6, 0, 0] };

/* Little things of their own. d: [in, hold, out] seconds; pose: the joints it takes over (worked out like the stances, over each one's own);
   osc: [joint, axis, size, rad/s, phase] wobbles on top while it lasts; fx: something else at the start (a face, the cheekbones) */
const HALF = Math.PI / 2;
const FIDGET = {
  // 한길: rolls his neck; tugs the headband straight
  gojo: [
    { d: [0.35, 1.3, 0.45], pose: { head: [0.18, 0.03, -0.01] },
      osc: [['head', 2, 0.28, 4.6], ['head', 0, 0.14, 4.6, HALF], ['neck', 2, 0.1, 4.6]] },
    { d: [0.35, 0.9, 0.4], pose: { head: [0.22, 0.03, -0.01], lSh: [-1.04, -0.7, 1.49], lEl: [-1.78, 0, 0], lHa: [-0.18, -0.01, 0.14], lW: [-0.72, 0, 0], rSh: [-1.06, 0.71, -1.41], rEl: [-1.73, 0, 0],
      rHa: [-0.25, 0.02, -0.15], rW: [-0.71, 0, 0], hl: 'pinch', hr: 'pinch' },
      osc: [['head', 2, 0.06, 9]] }],
  // 홍림: up on his toes to look taller; a little stamp of the foot
  yuta: [
    { d: [0.4, 1.3, 0.45], pose: { chest: [-0.18, 0, 0], head: [-0.1, 0, 0], lSh: [0.36, -0.87, 0.35], lEl: [-0.24, 0, 0], lHa: [0.01, 0, -0.07], lW: [1.42, 0, 0], rSh: [0.36, 0.87, -0.35],
      rEl: [-0.24, 0, 0], rHa: [0.01, 0, 0.07], rW: [1.42, 0, 0], lHip: [-0.18, 0.26, 0.07], lKn: [0.28, 0, 0], lAn: [0.4, 0.01, -0.04], rHip: [-0.14, -0.26, -0.08], rKn: [0.28, 0, 0],
      rAn: [0.35, -0.01, 0.05], hl: 'fist', hr: 'fist' },
      osc: [['lAn', 0, 0.08, 9], ['rAn', 0, 0.08, 9]] },
    { d: [0.25, 0.9, 0.35], pose: { head: [0.21, 0, 0], lSh: [0.47, -0.49, 0.81], lEl: [-1.18, 0, 0], lHa: [-0.04, -0.01, 0.35], rSh: [0.47, 0.49, -0.81], rEl: [-1.18, 0, 0], rHa: [-0.04, 0.01, -0.35],
      lHip: [-0.26, 0.25, 0.11], lKn: [0.44, 0, 0], lAn: [-0.19, 0.03, -0.04], rHip: [-1.18, -0.01, -0.19], rKn: [1.8, 0, 0], rAn: [-0.62, -0.02, 0.06], hl: 'fist', hr: 'fist' },
      osc: [['rHip', 0, 0.3, 11], ['rKn', 0, 0.35, 11, Math.PI]], fx: f => f.expr('shout', 900) }],
  // 야동: dabs on lipstick; fixes the strand of hair that sticks up
  nanami: [
    { d: [0.35, 1.1, 0.45], pose: { head: [-0.02, 0.05, -0.13], rSh: [-0.53, 0.68, -0.91], rEl: [-2.05, 0, 0], rHa: [0.91, 0.07, -0.93] },
      osc: [['rHa', 1, 0.2, 12]] },
    { d: [0.3, 0.8, 0.4], pose: { head: [0.11, -0.06, -0.17], lSh: [-1.61, -0.97, 1.12], lEl: [-1.31, 0, 0], lHa: [-0.29, 0, -0.03], lW: [0.22, 0, 0], hl: 'pinch' },
      osc: [['lHa', 0, 0.2, 14]] }],
  // 제웅: rubs his cheekbone; and they swell up a little with pride
  nobara: [
    { d: [0.3, 1, 0.4], pose: { spine: [0.12, 0, 0], head: [-0.44, -0.08, -0.13], rSh: [-1.58, 0.5, -1.06], rEl: [-2.56, 0, 0], rHa: [0.42, -0.07, -0.31], rW: [-0.25, 0, 0], hr: 'relax' },
      osc: [['rHa', 0, 0.15, 15], ['rEl', 0, 0.06, 15]] },
    { d: [0.3, 0.8, 0.4], pose: { spine: [0.05, 0, 0], chest: [-0.06, 0, 0], head: [-0.35, 0.59, 0.21] },
      osc: [['head', 1, 0.5, 5]], fx: f => { if (f.cheekPop) f.cheekPop(900, 0.45); } }],
  // 대도: shifty glances left and right; cracks his knuckles
  toji: [
    { d: [0.35, 1.5, 0.45], pose: { spine: [0.44, 0.1, 0], head: [-0.58, 0.26, -0.09] },
      osc: [['head', 1, 0.6, 3.6], ['neck', 1, 0.2, 3.6]] },
    { d: [0.3, 1, 0.4], pose: { spine: [0.26, 0.1, 0], head: [-0.27, 0.23, -0.01], lSh: [0.05, -0.67, 0.91], lEl: [-2.23, 0, 0], lHa: [-0.05, 0, -0.13], lW: [0.56, 0, 0], rSh: [-1.48, 1.44, 0.27],
      rEl: [-1.73, 0, 0], rHa: [0.06, 0.01, 0.2], rW: [0.49, 0, 0], hl: 'open', hr: 'fist' },
      osc: [['lHa', 0, 0.22, 16], ['rHa', 0, 0.22, 16, Math.PI]] }],
  // 익배: slow circles of the hand (가스라이팅); palms up, "I never said that"
  megumi: [
    { d: [0.4, 1.6, 0.45], pose: { head: [0.1, 0.08, 0.12], rSh: [-1.11, 0.76, 0.02], rEl: [-0.84, 0, 0], rHa: [-0.69, 0.23, -0.62], rW: [1.87, 0, 0], hr: 'open' },
      osc: [['rHa', 2, 0.35, 6], ['rHa', 0, 0.25, 6, HALF], ['rSh', 0, 0.08, 6, HALF], ['rSh', 2, 0.1, 6], ['head', 2, 0.07, 6]] },
    { d: [0.3, 1, 0.4], pose: { head: [-0.02, 0.08, 0.23], lSh: [0.01, 0.3, 0.58], lEl: [-1.58, 0, 0], lHa: [0.07, 0.02, 0.61], lW: [-0.27, 0, 0], rSh: [-0.07, -0.06, -0.61], rEl: [-1.52, 0, 0],
      rHa: [0.1, -0.03, -0.64], rW: [-0.26, 0, 0], hl: 'up', hr: 'up' },
      osc: [['lSh', 2, 0.05, 5], ['rSh', 2, -0.05, 5]] }],
  // 조바오: pats his belly; something to chew on
  panda: [
    { d: [0.35, 1.2, 0.45], pose: { spine: [-0.1, 0, 0], head: [0.16, 0.06, 0.07], lSh: [0.23, -0.97, 1.11], lEl: [-0.79, 0, 0], lHa: [-0.65, 0.16, -0.47], lW: [0.64, 0, 0], rSh: [0.07, 1.22, -1.01],
      rEl: [-0.49, 0, 0], rHa: [-0.78, -0.21, 0.5], rW: [0.66, 0, 0], hl: 'open', hr: 'open' },
      osc: [['lEl', 0, 0.16, 13], ['rEl', 0, 0.16, 13, Math.PI]] },
    { d: [0.35, 1.2, 0.45], pose: { head: [-0.01, 0.12, -0.08], rSh: [-1.17, 0.93, -0.5], rEl: [-1.78, 0, 0], rHa: [-0.61, 0.07, -0.22], rW: [0.05, 0, 0], hr: 'claw' },
      osc: [['head', 0, 0.06, 15], ['rEl', 0, 0.08, 7.5]] }],
  // 예성: both hands at his face, at a spot; the headset put straight
  kashimo: [
    { d: [0.35, 1.2, 0.45], pose: { head: [-0.47, 0.12, -0.01], lSh: [-1.91, 0.03, 1.65], lEl: [-2.61, 0, 0], lHa: [0.29, 0.04, 0.24], lW: [-0.64, 0, 0], rSh: [-1.81, 0.66, -1.08], rEl: [-2.52, 0, 0],
      rHa: [0.59, -0.09, -0.3], rW: [-0.31, 0, 0], hl: 'pinch', hr: 'pinch' },
      osc: [['rHa', 2, 0.12, 18], ['lHa', 2, 0.12, 18, Math.PI]] },
    { d: [0.3, 0.8, 0.4], pose: { spine: [0.14, 0.05, 0], head: [-0.33, 0.12, 0.07], lSh: [-2.06, -0.3, 1.82], lEl: [-2.17, 0, 0], lHa: [0.48, -0.03, -0.1], lW: [-0.12, 0, 0], hl: 'relax' },
      osc: [['head', 0, 0.07, 9]] }],
  // 동연: straightens his crown; a queasy moment, a hand over his mouth
  geto: [
    { d: [0.35, 1, 0.45], pose: { head: [0.24, 0.01, 0.01], lSh: [-1.39, -1.22, 1.32], lEl: [-1.19, 0, 0], lHa: [-0.23, -0.01, 0.05], lW: [-0.37, 0, 0], rSh: [-1.38, 1.14, -1.31], rEl: [-1.24, 0, 0],
      rHa: [-0.24, 0.01, -0.06], rW: [-0.36, 0, 0], hl: 'pinch', hr: 'pinch' },
      osc: [['head', 2, 0.06, 8]] },
    { d: [0.3, 1.1, 0.45], pose: { spine: [0.22, 0, 0], chest: [0.12, 0, 0], head: [-0.1, 0.1, 0.01], rSh: [-1.73, 0.94, -0.05], rEl: [-2.31, 0, 0], rHa: [0.44, 0.05, 0.22], rW: [0, 0, 0], hr: 'flat' },
      osc: [['spine', 0, 0.06, 9]], fx: f => f.expr('hurt', 1300) }],
  // 주환: a quick double biceps; admires one arm
  jogo: [
    { d: [0.3, 1.1, 0.4], pose: { spine: [-0.02, 0, 0], chest: [-0.12, 0, 0], head: [0.05, 0.1, 0.01], lSh: [-1.21, -0.31, 1.7], lEl: [-2.02, 0, 0], lHa: [0.12, 0.01, 0.18], lW: [0.08, 0, 0],
      rSh: [-1.07, 0.38, -1.51], rEl: [-1.94, 0, 0], rHa: [0.04, -0.01, -0.36], rW: [0.15, 0, 0], hl: 'fist', hr: 'fist' },
      osc: [['lEl', 0, 0.12, 9], ['rEl', 0, 0.12, 9]], fx: f => f.expr('shout', 800) },
    { d: [0.35, 1.3, 0.45], pose: { head: [-0.01, -0.59, 0.12], rSh: [-0.35, -0.16, -0.71], rEl: [-2.18, 0, 0], rHa: [-0.71, 0.17, -0.46], rW: [-0.07, 0, 0], hr: 'fist' },
      osc: [['rEl', 0, 0.4, 6]] }],
  // 앤드류: pushes his glasses up; taps his chin with the pencil, thinking
  hyungjin: [
    { d: [0.3, 0.6, 0.35], pose: { head: [0.1, -0.77, 0.06], lSh: [-1.98, -0.91, -0.51], lEl: [-1.36, 0, 0], lHa: [-0.79, -0.17, 0.39], lW: [-0.05, 0, 0], hl: 'point' } },
    { d: [0.35, 1.3, 0.45], pose: { head: [-0.12, -0.57, 0.04], rSh: [0.17, -0.45, -0.57], rEl: [-2.56, 0, 0], rHa: [0.82, -0.25, 0.19] },
      osc: [['rHa', 0, 0.12, 10]] }],
  // 호창: bounces the ball; wipes the sweat off his forehead
  hochang: [
    { d: [0.3, 1.3, 0.4], pose: { head: [-0.47, -0.05, -0.02], rSh: [0.28, 0.85, -0.84], rEl: [-0.49, 0, 0], rHa: [1.39, -0.06, -2.19] },
      osc: [['rEl', 0, 0.28, 11], ['rHa', 0, 0.25, 11, 0.6], ['spine', 0, 0.03, 11]] },
    { d: [0.3, 0.8, 0.4], pose: { head: [-0.52, 0.06, 0.07], lSh: [-2.28, -0.71, 1.26], lEl: [-1.93, 0, 0], lHa: [-0.35, 0.05, -0.29], lW: [3.03, 0, 0], hl: 'relax' },
      osc: [['lSh', 1, 0.14, 7]] }],
  // 홍찬: a selfie, trying a few angles; his fringe put right
  hongchan: [
    { d: [0.4, 1.5, 0.45], pose: { head: [-0.09, -0.24, -0.21], lSh: [-0.75, -0.4, 0.65], lEl: [-2.07, 0, 0], lHa: [0, 0, 0.71], lW: [1.81, 0, 0], rSh: [-1.11, 0.37, -0.74], rEl: [-1.36, 0, 0],
      rHa: [-0.99, 3.12, -0.36], hl: 'peace' },
      osc: [['head', 2, 0.14, 4.5], ['head', 1, 0.1, 3]] },
    { d: [0.3, 0.9, 0.4], pose: { head: [0.14, 0.01, -0.12], lSh: [-1.12, -0.79, 0.93], lEl: [-1.72, 0, 0], lHa: [-0.23, -0.01, 0.09], lW: [-0.41, 0, 0], hl: 'pinch' },
      osc: [['lHa', 2, 0.18, 9]] }],
  // 채호: a big yawn and a stretch; nodding off on his feet
  chaeho: [
    { d: [0.5, 1.1, 0.5], pose: { spine: [-0.1, 0, -0.08], chest: [-0.16, 0, -0.05], head: [-0.14, -0.05, -0.03], lSh: [-0.89, -1.08, 0.57], lEl: [-1.41, 0, 0], lHa: [-0.48, -0.04, 0.18], lW: [-0.19, 0, 0],
      rSh: [-1.15, 0.93, -1.52], rEl: [-0.86, 0, 0], rHa: [0.07, 0, -0.14], rW: [1.09, 0, 0], hl: 'flat', hr: 'fist' },
      fx: f => f.expr('shout', 1300) },
    { d: [0.7, 1.2, 0.25], pose: { neck: [0.25, 0, 0], head: [0.11, -0.05, -0.14] },
      osc: [['head', 0, 0.12, 4], ['spine', 0, 0.03, 4]] }],
  // 코윤: looks his left fist over; sets the beret
  koyun: [
    { d: [0.35, 1.3, 0.45], pose: { head: [0.08, -0.25, 0.09], lSh: [-1.14, -0.87, -0.1], lEl: [-1.3, 0, 0], lHa: [-0.76, -0.22, 0.54], lW: [-0.13, 0, 0], hl: 'fist' },
      osc: [['lHa', 1, 0.45, 5]] },
    { d: [0.3, 0.8, 0.4], pose: { head: [-0.03, -0.5, -0.07], lSh: [-2.09, -0.91, 0.48], lEl: [-1.21, 0, 0], lHa: [-0.63, -0.01, 0.03], lW: [-0.37, 0, 0], hl: 'pinch' },
      osc: [['head', 2, 0.05, 8]] }],
  // 규언: pushes his glasses up; the ball tossed a little and caught
  jaegyu: [
    { d: [0.3, 0.7, 0.35], pose: { head: [0.12, 0.01, 0.04], lSh: [-0.95, -0.86, 0.71], lEl: [-1.87, 0, 0], lHa: [-0.29, -0.06, 0.39], lW: [0.03, 0, 0], hl: 'point' } },
    { d: [0.35, 1.4, 0.4], pose: { head: [0.2, -0.34, 0.04], rSh: [-0.02, 0.24, -0.62], rEl: [-1.37, 0, 0], rHa: [-0.02, -0.65, -0.12] },
      osc: [['rEl', 0, 0.22, 8]] }],
  // 재원: spins the ball up high; a hand through his hair
  jaegyuJ: [
    { d: [0.35, 1.4, 0.4], pose: { head: [-0.31, -0.29, -0.01], rSh: [-1.22, 0.08, -0.99], rEl: [-2.21, 0, 0], rHa: [-4.3, -0.42, 0.97] },
      osc: [['rHa', 2, 0.12, 14], ['rSh', 0, 0.05, 7]] },
    { d: [0.35, 0.9, 0.4], pose: { head: [-0.22, 0.15, 0.15], lSh: [-1.69, -0.94, 1.49], lEl: [-1.56, 0, 0], lHa: [-0.2, -0.08, 0.74], lW: [-0.2, 0, 0], hl: 'claw' },
      osc: [['lSh', 0, 0.12, 6]] }],
  // 자홈: sings to himself; fluffs up his curls
  jahom: [
    { d: [0.35, 1.8, 0.45], pose: { head: [-0.07, -0.13, 0.17], rSh: [-0.53, 0.64, -0.56], rEl: [-2.1, 0, 0], rHa: [-0.31, 0.07, -0.44], rW: [0.9, 0, 0], hr: 'fist' },
      osc: [['head', 2, 0.18, 6], ['hips', 2, 0.08, 6], ['spine', 2, -0.08, 6], ['lSh', 0, 0.15, 6]] },
    { d: [0.35, 1, 0.4], pose: { head: [0.13, -0.12, 0.07], lSh: [-1.71, -0.96, 1.03], lEl: [-1.45, 0, 0], lHa: [0.22, 0.04, 0.34], lW: [0.29, 0, 0], rSh: [-1.49, 0.69, -1.47], rEl: [-1.63, 0, 0],
      rHa: [0.3, -0.03, -0.22], rW: [0.24, 0, 0], hl: 'claw', hr: 'claw' },
      osc: [['lHa', 0, 0.25, 12], ['rHa', 0, 0.25, 12, Math.PI]] }],
  // 은우: thumps his chest; calls something out through his hands
  eunwoo: [
    { d: [0.3, 1.1, 0.4], pose: { head: [0.04, 0, 0], rSh: [0.11, 1.1, -0.83], rEl: [-1.74, 0, 0], rHa: [-0.38, -0.04, 0.21], rW: [0.4, 0, 0], hr: 'fist' },
      osc: [['rSh', 1, 0.16, 11]] },
    { d: [0.3, 1, 0.4], pose: { head: [0.02, 0.15, 0.02], lSh: [-0.55, -0.7, 0.72], lEl: [-1.84, 0, 0], lHa: [0.07, 0.02, 0.62], lW: [0.7, 0, 0], rSh: [-0.55, 0.7, -0.72], rEl: [-1.84, 0, 0],
      rHa: [0.07, -0.02, -0.62], rW: [0.7, 0, 0], hl: 'cup', hr: 'cup' },
      fx: f => f.expr('shout', 1200) }],
  // (V8) 관현: nods to the music, clicking his fingers; taps along on an unseen button
  gwanhyun: [
    { d: [0.3, 1.9, 0.4], pose: { head: [0.05, 0.2, 0.1], lSh: [-0.9, -0.2, 0.55], lEl: [-1.75, 0, 0], lHa: [0, 0, 0], lW: [0.6, 0, 0], hl: 'pinch' },
      osc: [['head', 0, 0.2, 8.8], ['lSh', 0, 0.1, 8.8], ['spine', 0, 0.04, 8.8]] },
    { d: [0.3, 1.4, 0.4], pose: { head: [0.3, 0.1, 0], lSh: [-0.75, -0.3, 0.2], lEl: [-1.5, 0, 0], lHa: [0, 0, 0], lW: [0, 0, 0], rSh: [-0.75, 0.3, -0.2], rEl: [-1.5, 0, 0], rHa: [0, 0, 0], hl: 'hold', hr: 'point' },
      osc: [['rHa', 0, 0.3, 17.6], ['head', 0, 0.06, 8.8]] }],
  // (V8) 원자이: pushes his glasses up; counts something off in the air
  wonjai: [
    { d: [0.3, 1, 0.4], pose: { head: [0.12, 0, 0], lSh: [-1.36, -0.45, 0.62], lEl: [-2.2, 0, 0], lHa: [0, 0, 0], lW: [1.2, 0, 0], hl: 'point' },
      osc: [['lEl', 0, 0.05, 9]] },
    { d: [0.35, 1.7, 0.45], pose: { head: [-0.14, 0.15, 0.06], lSh: [-1.35, 0, 0.42], lEl: [-1.0, 0, 0], lHa: [0, 0, 0], lW: [1.6, 0, 0], hl: 'point' },
      osc: [['lSh', 1, 0.16, 7], ['lEl', 0, 0.16, 11]] }],
  // 중민: calls out through his hand; waves someone forward
  jungmin: [
    { d: [0.3, 1, 0.4], pose: { head: [-0.04, 0.2, 0.04], lSh: [-0.55, -0.7, 0.72], lEl: [-1.84, 0, 0], lHa: [0.07, 0.02, 0.62], lW: [0.7, 0, 0], hl: 'cup' },
      fx: f => f.expr('shout', 900) },
    { d: [0.3, 1.1, 0.4], pose: { head: [-0.08, 0.3, 0.04], lSh: [-2.35, 0, 0.55], lEl: [-0.7, 0, 0], lHa: [0, 0, 0], lW: [1, 0, 0], hl: 'open' },
      osc: [['lEl', 0, 0.35, 9], ['lSh', 0, 0.12, 9]] }],
  // 용민: looks at his watch (how many periods left?); looks round for the teacher
  yongmin: [
    { d: [0.35, 1.3, 0.45], pose: { head: [0.26, 0.3, 0.04], lSh: [-0.95, -0.35, 0.3], lEl: [-1.7, -0.3, 0], lHa: [0, 0, 0], lW: [1.6, 0, 0], hl: 'fist' },
      osc: [['head', 0, 0.05, 5]] },
    { d: [0.35, 1.6, 0.4], pose: { spine: [0.2, 0.04, 0], head: [-0.2, 0.1, 0.02] },
      osc: [['head', 1, 0.7, 3.4], ['neck', 1, 0.2, 3.4]] }],
  // 최홍림: scratches his head; rubs his eyes
  maho: [
    { d: [0.35, 1.2, 0.45], pose: { head: [-0.05, 0.15, 0.25], rSh: [-1.72, 0.92, -1.41], rEl: [-1.48, 0, 0], rHa: [-0.39, 0.07, -0.34], rW: [-0.07, 0, 0], hr: 'claw' },
      osc: [['rEl', 0, 0.12, 20], ['rHa', 0, 0.2, 20, 1]] },
    { d: [0.3, 1, 0.4], pose: { head: [0.12, 0, 0], lSh: [-1.04, -0.63, 0.9], lEl: [-2.06, 0, 0], lHa: [-0.09, -0.01, 0.29], lW: [-0.02, 0, 0], rSh: [-1.04, 0.63, -0.9], rEl: [-2.06, 0, 0],
      rHa: [-0.09, 0.01, -0.29], rW: [-0.02, 0, 0], hl: 'fist', hr: 'fist' },
      osc: [['lHa', 2, 0.15, 13], ['rHa', 2, 0.15, 13, Math.PI]] }]
};
// nobody is in the middle of something (stage.js formation): only then does anyone start a little thing of their own
let FIDGET_OK = true;

/* The winners keep it up while the result is on. s: the way of it (a fist pumped, hops, a flex, a dance from leg to leg,
   a chant with stamping, laughing, or (the cool ones) a slow sway), t: seconds a beat, k: how big */
const CHEER = { gojo: { s: 'cool' }, yuta: { s: 'hop', t: 0.5, k: 1.25 }, nanami: { s: 'cool', t: 1.6, k: 1.8, hip: 0.07 }, nobara: { s: 'laugh', t: 0.36 }, toji: { s: 'cool', t: 2.4, k: 1.3 }, megumi: { s: 'cool', t: 3.4, k: 1.4 },
  panda: { s: 'pump', t: 1, k: 1 }, kashimo: { s: 'pump', t: 0.62, k: 0.7, both: true }, geto: { s: 'laugh', t: 0.5, k: 1.5 }, jogo: { s: 'flex' }, hyungjin: { s: 'pump', t: 0.95, k: 0.7 }, hochang: { s: 'hop', t: 0.66, k: 1.1 },
  hongchan: { s: 'cool', t: 2, k: 1.6, hip: 0.03 }, chaeho: { s: 'cool', t: 4.2, k: 1.5 }, koyun: { s: 'pump', t: 0.8 }, jaegyu: { s: 'cool', t: 3 }, jaegyuJ: { s: 'shiver' }, jahom: { s: 'dance', t: 0.9 },
  eunwoo: { s: 'chant', t: 0.9 }, gwanhyun: { s: 'hop', t: 0.48, k: 1.2 }, wonjai: { s: 'cool', t: 2.6, k: 1.2 }, jungmin: { s: 'hop', t: 0.6, k: 0.9 }, yongmin: { s: 'pump', t: 0.7, k: 0.8 } };
function startCheer(f) {
  if (REDUCE || !f.on || f.down || !f.hold) return;
  const w = P[SPEC[f.id] && SPEC[f.id].win] || {}, c = CHEER[f.id] || { s: 'cool' };
  const up = s => (w[s + 'El'] && w[s + 'Ha'] && w[s + 'Sh'] ? w[s + 'Sh'][0] < -2 || Math.abs(w[s + 'Sh'][2]) > 1.9 : false);
  f.cheer = { s: c.s, k: c.k || 1, T: c.t || 0, hip: c.hip || 0, both: !!c.both, t: 0, arm: up('r') ? 'r' : up('l') ? 'l' : null, upL: up('l'), upR: up('r'), off: {} };
}
// this frame's offsets on top of the winning pose (joint → [x, y, z]); 'hop' also lifts the body off the floor
const smoothSq = v => v * v * (3 - 2 * v);
function cheerPose(f, dt) {
  const c = f.cheer; c.t += dt;
  const t = c.t, o = c.off, k = c.k, on = Math.min(1, t * 2.5); // it grows out of the pose
  for (const n in o) { o[n][0] = 0; o[n][1] = 0; o[n][2] = 0; }
  const add = (j, x, y, z) => { const v = o[j] || (o[j] = [0, 0, 0]); v[0] += x * on; v[1] += (y || 0) * on; v[2] += (z || 0) * on; };
  const knees = q => { add('lKn', 0.32 * q); add('rKn', 0.32 * q); add('lHip', -0.16 * q); add('rHip', -0.16 * q); add('lAn', -0.16 * q); add('rAn', -0.16 * q); };
  if (c.s === 'pump') {
    const q = Math.pow(Math.max(0, Math.sin(t * TAU / (c.T || 0.85))), 2) * k;
    for (const a of c.both ? ['l', 'r'] : [c.arm || 'r']) { add(a + 'Sh', 0.35 * q); add(a + 'El', -0.6 * q); }
    knees(0.6 * q); add('head', -0.1 * q); add('chest', c.both ? 0.14 * q : -0.06 * q); if (c.both) add('spine', 0.1 * q);
    if (f.id === 'panda') add('spine', -0.08 * q);
  } else if (c.s === 'hop') {
    const s = Math.sin(t * TAU / (c.T || 0.62)), air = Math.max(0, s), low = Math.max(0, -s);
    f.root.position.y = f.hover + air * 0.2 * k * on * f.B.h;
    knees(1.3 * low); add('lAn', 0.4 * air); add('rAn', 0.4 * air);
    add('spine', 0.12 * low);
    if (!c.upL) add('lEl', 0.5 * air, 0, 0); else { add('lSh', 0, 0, 0.12 * Math.sin(t * 9)); add('lEl', -0.35 * low); }
    if (!c.upR) add('rEl', 0.5 * air, 0, 0); else { add('rSh', 0, 0, -0.12 * Math.sin(t * 9 + 1)); add('rEl', -0.35 * low); }
    add('head', -0.12 * air);
  } else if (c.s === 'flex') {
    const q = Math.pow(Math.max(0, Math.sin(t * TAU / 1.0)), 2), s = Math.sin(t * TAU / 4);
    add('lEl', -0.3 * q); add('rEl', -0.3 * q); add('lSh', 0, 0, 0.12 * q); add('rSh', 0, 0, -0.12 * q); add('chest', -0.08 * q, 0.22 * s); add('head', 0, 0.3 * s); knees(0.4 * q);
  } else if (c.s === 'dance') { // 제로투: the hips from side to side in time, the shoulders the other way
    const a = Math.sin(t * TAU / c.T), b = Math.abs(Math.cos(t * TAU / c.T));
    const r = -0.2 + 0.24 * a; add('hips', 0, 0.1 * a, r); add('lHip', 0, 0, -r); add('rHip', 0, 0, -r); /* over the feet */ add('spine', 0, 0, 0.2 - 0.26 * a); add('chest', 0, -0.12 * a, 0.06 * a); add('head', 0, 0, 0.14 * a - 0.1); knees(0.35 * b);
    add('rSh', 0.25 * a, 0, -0.12 * b); add('rEl', 0.3 * a); add('lSh', 0, 0, 0.12 * a);
  } else if (c.s === 'laugh') {
    const q = Math.abs(Math.sin(t * TAU / c.T / 2)) * k; add('spine', 0.05 * q); add('chest', 0.05 * q); add('head', -0.09 * q); add('lSh', 0, 0, 0.05 * q); add('rSh', 0, 0, -0.05 * q); knees(0.12 * q); add('head', 0, 0, 0.1 * Math.sin(t * 1.3));
  } else if (c.s === 'chant') { // the raised fist in time, a foot stamped with it
    const p = (t / c.T) % 1, q = p < 0.35 ? smoothSq(p / 0.35) : 1 - smoothSq((p - 0.35) / 0.65), a = c.arm || 'r';
    add(a + 'El', 0.55 * q - 0.25); add('head', -0.08 * q); add('chest', -0.05 * q); add('rHip', -0.42 * k * (1 - q) * (p > 0.6 ? 1 : 0) * smoothSq((p - 0.6) / 0.4 > 0 ? Math.sin((p - 0.6) / 0.4 * Math.PI) : 0)); knees(0.3 * (1 - q));
  } else if (c.s === 'shiver') { // the cold celebration: the hands rubbing the arms
    const s = Math.sin(t * 11), q = Math.min(1, Math.max(0, Math.sin(t * 1.4) + 0.75)); add('lSh', 0.1 * s * q); add('rSh', -0.1 * s * q); add('chest', 0.03 * s * q, 0.05 * Math.sin(t * 1.1)); add('head', 0, 0.12 * Math.sin(t * 0.9)); knees(0.12 + 0.06 * s * q);
  } else { // cool: the weight shifts slowly from foot to foot, the head tilts with it
    const s = Math.sin(t * TAU / (c.T || 2.85)) * k, h = Math.sin(t * TAU / (c.T || 2.85) / 2 + 1);
    add('hips', 0, 0.06 * s, c.hip * s); add('lHip', 0, 0, -c.hip * s); add('rHip', 0, 0, -c.hip * s); add('spine', 0, -0.03 * s, -c.hip * 1.15 * s); add('head', 0, 0.08 * Math.sin(t * 0.7), 0.05 * h);
    add('lKn', 0.06 * Math.max(0, s)); add('rKn', 0.06 * Math.max(0, -s));
  }
  return o;
}
