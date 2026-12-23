'use strict';
/* ---------- (V7.2) each fighter's own blows and move poses (the shared ones are in poses.js) ----------
   · flow(f, steps): a run of poses beside the move's own waits (wind-up, key pose, follow-through, settle); it never holds a move
     up, so the timing of a move is still only its wait()s. Any other f.to() ends it
   · STRIKE: how each basic strike looks, beat for beat with MELEE (moves/kit.js), which keeps the timing
   · HURT: how a body takes a blow, by where it came from
   A pose named …L is the same thing done with the left */

// steps: [pose or its name, ms, ease, extra]; extra: q a push on the squash spring (+ up, − down), lean a push forward (+) or back,
// tw a twist, hop: [height, ms] off the floor and back, spin: [turns, ms] round on the spot
function flow(f, steps) {
  if (!f || f.down) return;
  const run = (i, over) => {
    while (i < steps.length - 1 && over > steps[i][1] / 1000) { over -= steps[i][1] / 1000; i++; } // a slow frame: straight on to where it ought to be
    if (i >= steps.length) return;
    const [p, ms, ease, x] = steps[i], done = f.to(typeof p === 'string' ? P[p] : p, ms, ease || EASE.out), me = f.anim;
    me.t = over;
    if (x && !REDUCE) flowKick(f, x);
    done.then(() => { if (i < steps.length - 1 && !f.anim && !f.down) run(i + 1, Math.max(0, me.t - me.d)); });
  };
  run(0, 0);
}
function flowKick(f, x) {
  if (x.q) f.squash(x.q);
  if (x.lean) f.spr.lxv += x.lean;
  if (x.tw) f.spr.twv += x.tw;
  if (x.hop) go(tween(x.hop[1], (e, p) => { f.pos.y = f.hover + Math.sin(p * Math.PI) * x.hop[0] * f.B.h; }));
  if (x.spin) { const y0 = f.yaw; go(tween(x.spin[1], e => { if (!f.down) f.yaw = y0 + TAU * x.spin[0] * e; }, EASE.out2)); }
}

/* ---------- hands for the shared poses (hl, hr: poses.js HANDS) ---------- */
{
  const H = { fist: ['windR', 'jabR', 'kickR', 'roundR', 'lowKick', 'lowKickL', 'uppercut', 'stompUp', 'stompDown', 'dropkick', 'headUp', 'headButt', 'cheekWind', 'cheekHit', 'cheekWindL', 'cheekHitL', 'crouchPower', 'winJ', 'hitFwd', 'singFist', 'smashDown'],
    fistUp: ['flex', 'zeroTwoL'], open: ['spread', 'float', 'land', 'hitBack', 'fly', 'trip', 'sitDrop', 'heal', 'auraFeel', 'spread', 'juggle', 'kneel'], claw: ['clawUp', 'clawDown', 'roar', 'pinch', 'vomit'],
    push: ['palm', 'summon', 'release', 'shoot'], grip: ['swordUp', 'swordDown', 'swordSide', 'swordSweep', 'twoUp', 'twoDown', 'bookUp', 'bookDown', 'liftUp', 'thrust'], flat: ['dash', 'scratch', 'coldCeleb'], relax: ['daze', 'buckle', 'lie'] };
  for (const h in H) for (const n of H[h]) if (P[n]) { if (!P[n].hl) P[n].hl = h; if (!P[n].hr) P[n].hr = h; }
  Object.assign(P.roar, { neck: [-0.1, 0, 0], head: [-0.2, 0, 0] }); // (the chest thrown up at them, not the face at the sky)
  const own = { point: ['relax', 'point'], thrust: ['open', 'grip'], sign: ['point', 'point'], tossR: ['open', 'open'], flick: ['open', 'pinch'], flick2: ['open', 'open'], yawn: ['open', 'fist'], snap: ['relax', 'pinch'], speak: ['open', 'open'],
    kissBlow: ['open', 'open'], lipstick: ['open', 'pinch'], selfie: ['peace', 'grip'], dribbleLow: ['open', 'cup'], dunkUp: ['open', 'cup'], dunkDown: ['open', 'push'], drink: ['fist', 'grip'], phone: ['relax', 'hold'], gamer: ['claw', 'claw'], join: ['push', 'push'], beatL: ['fist', 'fist'] };
  for (const n in own) if (P[n]) { P[n].hl = P[n].hl || own[n][0]; P[n].hr = P[n].hr || own[n][1]; }
}

/* ---------- the parts poses are put together from ----------
   legs with the left foot in front (LGR: the right): back, the weight on the back foot; mid, on both; fwd, driven over the front one */
const LG = {
  back: { hips: [0, -0.28, 0], lHip: [-0.6, 0, 0.1], lKn: [0.38, 0, 0], rHip: [-0.08, 0, -0.18], rKn: [0.85, 0, 0] },
  mid: { hips: [0, 0.18, 0], lHip: [-0.55, 0, 0.12], lKn: [0.6, 0, 0], rHip: [0.2, 0, -0.14], rKn: [0.55, 0, 0] },
  fwd: { hips: [0, 0.42, 0], lHip: [-0.85, 0, 0.08], lKn: [0.95, 0, 0], rHip: [0.62, 0, -0.1], rKn: [0.32, 0, 0] },
  deep: { hips: [0, 0.35, 0], lHip: [-1.2, 0, 0.14], lKn: [1.45, 0, 0], rHip: [0.5, 0, -0.14], rKn: [0.95, 0, 0] },
  wide: { hips: [0, 0, 0], lHip: [-0.5, 0, 0.42], lKn: [0.85, 0, 0], rHip: [-0.5, 0, -0.42], rKn: [0.85, 0, 0] },
  tall: { hips: [0, 0.1, 0], lHip: [-0.14, 0, 0.08], lKn: [0.14, 0, 0], rHip: [0.1, 0, -0.08], rKn: [0.16, 0, 0] },
  toes: { hips: [0, 0, 0], lHip: [-0.1, 0, 0.08], lKn: [0.1, 0, 0], lAn: [0.55, 0, 0], rHip: [0.08, 0, -0.08], rKn: [0.08, 0, 0], rAn: [0.55, 0, 0] },
  tuck: { hips: [0, 0, 0], lHip: [-1.1, 0, 0.12], lKn: [1.4, 0, 0], lAn: [0.4, 0, 0], rHip: [-0.35, 0, -0.12], rKn: [1.2, 0, 0], rAn: [0.5, 0, 0] }
};
const LGR = {}; for (const k in LG) LGR[k] = mirror(LG[k]);
const HIP_L = { lSh: [1.06, -0.88, 0.89], lEl: [-1.07, 0, 0], lHa: [-0.04, -0.27, 0.39], lW: [0.52, 0, 0], hl: 'flat' }, POCKET_L = { lSh: [0.3, -0.9, 0.43], lEl: [-0.52, 0, 0], lHa: [0, 0, 0.1], lW: [0.45, 0, 0], hl: 'flat' }, POCKET_R = mirror(POCKET_L); // a hand on the hip, in a pocket
const GUARD_L = { lSh: [-1.05, 0, 0.16], lEl: [-1.85, 0, 0], hl: 'fist' }, GUARD_R = { rSh: [-0.95, 0, -0.22], rEl: [-1.95, 0, 0], hr: 'fist' };
// a pose out of parts, the later ones on top; lr: its mirror image too, as nameL
const pose = (name, ...parts) => { P[name] = Object.assign({}, ...parts); };
const poseLR = (name, ...parts) => { pose(name, ...parts); P[name + 'L'] = mirror(P[name]); };
P.windL = mirror(P.windR); P.zeroTwoR = mirror(P.zeroTwoL); // (these and jabL were named by moves since V77 and never made: those blows stood to attention)

/* ---------- fists ---------- */
poseLR('guard', LG.mid, GUARD_L, GUARD_R, { spine: [0.14, -0.06, 0], chest: [0.06, -0.12, 0], head: [-0.06, 0, 0] });
poseLR('crossW', LG.back, GUARD_L, { spine: [0.1, -0.15, 0], chest: [0.05, -0.55, 0], head: [-0.05, 0.75, 0], rSh: [0.45, 0, -0.5], rEl: [-2.2, 0, 0], hr: 'fist' });
poseLR('cross', LG.fwd, { spine: [0.26, 0.14, 0], chest: [0.06, 0.56, 0], neck: [-0.08, -0.1, 0], head: [-0.16, -0.85, 0], rSh: [-1.62, 0, -1.0], rEl: [-0.05, 0, 0], lSh: [-0.6, 0, 0.42], lEl: [-2.1, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('crossF', LG.fwd, { spine: [0.38, 0.2, 0], chest: [0.12, 0.72, 0], neck: [-0.08, -0.1, 0], head: [-0.3, -0.9, 0], rSh: [-1.25, 0, -0.75], rEl: [-0.55, 0, 0], lSh: [-0.35, 0, 0.5], lEl: [-2.0, 0, 0], hl: 'fist', hr: 'fist' });
pose('jabL', LG.mid, GUARD_R, { hips: [0, -0.1, 0], spine: [0.16, -0.12, 0], chest: [0.03, -0.42, 0], neck: [0, 0.1, 0], head: [-0.1, 0.5, 0], lSh: [-1.62, 0, 0.6], lEl: [-0.04, 0, 0], hl: 'fist' });
P.jabRR = mirror(P.jabL); // (a right thrown by a left-hander)
poseLR('hookW', LG.back, GUARD_L, { spine: [0.16, -0.2, 0.05], chest: [0.05, -0.62, 0], head: [-0.05, 0.8, 0], rSh: [0.1, -0.55, -1.15], rEl: [-1.35, 0, 0], hr: 'fist' });
poseLR('hook', LG.fwd, { spine: [0.24, 0.16, 0.06], chest: [0.06, 0.5, 0], head: [-0.12, -0.75, 0], rSh: [0, 0.62, -1.5], rEl: [-1.3, 0, 0], lSh: [-0.5, 0, 0.4], lEl: [-2.1, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('hookF', LG.fwd, { spine: [0.32, 0.3, 0.08], chest: [0.1, 0.8, 0], head: [-0.18, -1.0, 0], rSh: [0.1, 1.25, -1.35], rEl: [-1.6, 0, 0], lSh: [0.2, 0, 0.55], lEl: [-1.7, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('hayW', LG.back, { spine: [0, -0.25, -0.05], chest: [-0.1, -0.75, 0], head: [0, 0.95, 0], rSh: [-0.5, -0.75, -1.75], rEl: [-1.0, 0, 0], lSh: [-1.2, 0, 0.1], lEl: [-0.6, 0, 0], hl: 'open', hr: 'fist' });
poseLR('hay', LG.deep, { spine: [0.42, 0.25, 0.1], chest: [0.14, 0.6, 0], head: [-0.35, -0.85, 0], rSh: [-0.35, 0.55, -1.75], rEl: [-0.55, 0, 0], lSh: [0.45, 0, 0.6], lEl: [-1.0, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('hayF', LG.deep, { spine: [0.6, 0.4, 0.12], chest: [0.2, 0.8, 0], head: [-0.5, -0.95, 0], rSh: [-0.1, 1.2, -1.0], rEl: [-0.8, 0, 0], lSh: [0.6, 0, 0.8], lEl: [-0.7, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('gutW', LG.back, GUARD_L, { spine: [0.35, -0.2, -0.12], chest: [0.12, -0.55, 0], head: [-0.3, 0.75, 0], rSh: [0.75, 0, -0.4], rEl: [-1.75, 0, 0], hr: 'fist' });
poseLR('gut', LG.deep, { spine: [0.44, 0.15, 0.1], chest: [0.1, 0.58, 0], head: [-0.42, -0.7, 0], rSh: [-1.05, 0, -0.75], rEl: [-0.7, 0, 0], lSh: [-0.7, 0, 0.35], lEl: [-2.1, 0, 0], hl: 'fist', hr: 'fistUp' });
poseLR('gutF', LG.fwd, { spine: [0.2, 0.2, 0.1], chest: [0, 0.75, 0], head: [-0.25, -0.85, 0], rSh: [-1.75, 0, -0.6], rEl: [-1.0, 0, 0], lSh: [-0.2, 0, 0.45], lEl: [-2.0, 0, 0], hl: 'fist', hr: 'fistUp' });
// an uppercut: right down into the legs, up through the chin, and the whole body stretched out after the fist
poseLR('upW', LG.deep, { hips: [0, -0.2, 0], spine: [0.5, -0.2, 0], chest: [0.2, -0.45, 0], head: [-0.5, 0.6, 0], rSh: [0.65, 0, -0.35], rEl: [-1.2, 0, 0], lSh: [-1.0, 0, 0.2], lEl: [-1.9, 0, 0], hl: 'fist', hr: 'fistUp' });
poseLR('upF', { hips: [0, 0.45, 0], spine: [-0.3, 0.1, 0], chest: [-0.2, 0.45, 0], neck: [-0.15, 0, 0], head: [-0.35, -0.5, 0], rSh: [-3.0, 0, -0.05], rEl: [-0.25, 0, 0], lSh: [0.55, 0, 0.4], lEl: [-1.3, 0, 0],
  lHip: [-1.25, 0, 0.1], lKn: [1.5, 0, 0], lAn: [0.4, 0, 0], rHip: [0.25, 0, -0.08], rKn: [0.35, 0, 0], rAn: [0.7, 0, 0], hl: 'fist', hr: 'fistUp' });
/* ---------- elbows, shoulders, bodies ---------- */
poseLR('elbowW', LG.back, { spine: [0.2, -0.2, 0], chest: [0.08, -0.6, 0], head: [-0.1, 0.8, 0], rSh: [-0.35, -0.3, -1.0], rEl: [-2.2, 0, 0], lSh: [-1.15, 0, 0.1], lEl: [-1.3, 0, 0], hl: 'open', hr: 'fist' });
poseLR('elbow', LG.fwd, { spine: [0.22, 0.2, 0.05], chest: [0.05, 0.6, 0], head: [-0.1, -0.85, 0], rSh: [-0.1, 0.55, -1.6], rEl: [-2.35, 0, 0], lSh: [-1.0, -0.2, 0.05], lEl: [-1.6, 0, 0], hl: 'open', hr: 'fist' });
poseLR('elbowF', LG.fwd, { spine: [0.28, 0.35, 0.05], chest: [0.08, 0.95, 0], head: [-0.15, -1.1, 0], rSh: [0.1, 1.0, -1.4], rEl: [-2.2, 0, 0], lSh: [0.1, 0, 0.6], lEl: [-1.1, 0, 0], hl: 'open', hr: 'fist' });
poseLR('shldW', LG.back, { spine: [0.45, -0.3, 0], chest: [0.2, -0.4, 0], head: [-0.4, 0.6, 0], rSh: [-0.4, 0, 0.35], rEl: [-1.9, 0, 0], lSh: [-0.5, 0, 0.5], lEl: [-1.4, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('shld', LG.deep, { hips: [0, 0.75, 0], spine: [0.4, 0.35, -0.2], chest: [0.12, 0.4, -0.1], head: [-0.25, -0.95, 0.15], rSh: [-0.35, 0, 0.45], rEl: [-1.9, 0, 0], lSh: [0.7, 0, 0.6], lEl: [-1.3, 0, 0], hl: 'fist', hr: 'fist' });
pose('bellyW', LG.back, { hips: [0.12, 0, 0], spine: [0.45, 0, 0], chest: [0.2, 0, 0], head: [-0.4, 0, 0], lSh: [-0.6, 0, 0.7], lEl: [-1.1, 0, 0], rSh: [-0.6, 0, -0.7], rEl: [-1.1, 0, 0], hl: 'fist', hr: 'fist' });
pose('bellyHit', LG.fwd, { hips: [-0.3, 0, 0], spine: [-0.42, 0, 0], chest: [-0.2, 0, 0], neck: [0.2, 0, 0], head: [0.35, 0, 0], lSh: [0.85, 0, 0.75], lEl: [-0.7, 0, 0], rSh: [0.85, 0, -0.75], rEl: [-0.7, 0, 0], hl: 'fist', hr: 'fist',
  lHip: [-0.5, 0, 0.14], lKn: [0.85, 0, 0], rHip: [0.75, 0, -0.12], rKn: [0.3, 0, 0] });
pose('bellyPat', LG.wide, { hips: [-0.1, 0, 0], spine: [-0.22, 0, 0], chest: [-0.1, 0, 0], head: [0.05, 0, 0.06], lSh: [-0.13, -0.97, 0.27], lEl: [-0.58, 0, 0], lHa: [-0.17, 0.5, -0.58], rSh: [-0.13, 0.97, -0.27], rEl: [-0.58, 0, 0], rHa: [-0.17, -0.5, 0.58], hl: 'flat', hr: 'flat' });
/* ---------- open hands ---------- */
poseLR('slapW', LG.back, { spine: [0, -0.2, -0.05], chest: [-0.08, -0.7, 0], head: [0, 0.9, 0], rSh: [0.05, -0.5, -1.4], rEl: [-0.45, 0, 0], rHa: [0.4, 0, 0], lSh: [-1.05, 0, 0.35], lEl: [-1.2, 0, 0], hl: 'open', hr: 'open' });
poseLR('slap', LG.fwd, { spine: [0.12, 0.15, 0.06], chest: [0, 0.5, 0], head: [-0.05, -0.65, 0], rSh: [0.05, 0.6, -1.5], rEl: [-0.3, 0, 0], rHa: [-0.3, 0, 0], lSh: [0.35, 0, 0.5], lEl: [-1.5, 0, 0], hl: 'open', hr: 'open' });
poseLR('slapF', LG.mid, { hips: [0, 0.45, 0], spine: [0.1, 0.25, 0.05], chest: [-0.02, 0.75, 0], head: [-0.05, -0.95, 0], rSh: [0.25, 1.3, -1.35], rEl: [-0.75, 0, 0], lSh: [0.4, 0, 0.6], lEl: [-1.4, 0, 0], hl: 'open', hr: 'open' });
pose('shoveW', LG.back, { hips: [0, 0, 0], spine: [0.12, 0, 0], chest: [-0.12, 0, 0], head: [-0.05, 0, 0], lSh: [0.35, 0, 0.35], lEl: [-2.15, 0, 0], lHa: [-0.4, 0, 0], rSh: [0.35, 0, -0.35], rEl: [-2.15, 0, 0], rHa: [-0.4, 0, 0], hl: 'push', hr: 'push' });
pose('shove', LG.fwd, { hips: [0, 0.1, 0], spine: [0.36, 0, 0], chest: [0.12, 0, 0], head: [-0.35, 0, 0], lSh: [-1.75, 0, 0.14], lEl: [-0.12, 0, 0], lHa: [-1.0, 0, 0], rSh: [-1.75, 0, -0.14], rEl: [-0.12, 0, 0], rHa: [-1.0, 0, 0], hl: 'push', hr: 'push' });
poseLR('pokeW', LG.mid, { spine: [-0.05, -0.1, 0], chest: [-0.06, -0.3, 0], head: [0.02, 0.4, 0.12], rSh: [-0.95, 0, -0.35], rEl: [-2.1, 0, 0], lSh: [0.05, 0, 0.2], lEl: [-0.6, 0, 0], hl: 'relax', hr: 'point' });
poseLR('poke', LG.fwd, { spine: [0.18, 0.12, 0], chest: [0, 0.4, 0], neck: [0, 0, 0], head: [-0.05, -0.55, 0.14], rSh: [-1.72, 0, -0.85], rEl: [-0.05, 0, 0], lSh: [0.35, 0, 0.3], lEl: [-0.9, 0, 0], hl: 'relax', hr: 'point' });
pose('shrug', LG.tall, { spine: [-0.06, 0, 0], chest: [-0.06, 0, 0], head: [0, 0.1, 0.22], lSh: [-0.5, 0, 0.5], lEl: [-1.35, 0, 0], rSh: [-0.5, 0, -0.5], rEl: [-1.35, 0, 0], hl: 'up', hr: 'up' });
/* ---------- feet ---------- */
// a snapping kick at the shin: the heel drawn right up behind, then the toe
poseLR('shinW', { hips: [0, -0.25, 0], spine: [0.24, 0, 0], chest: [0.05, -0.3, 0], head: [-0.12, 0.35, 0], rHip: [0.55, 0, -0.12], rKn: [1.75, 0, 0], rAn: [0.5, 0, 0], lHip: [-0.35, 0, 0.06], lKn: [0.6, 0, 0],
  lSh: [-0.9, 0, 0.35], lEl: [-1.4, 0, 0], rSh: [0.6, 0, -0.35], rEl: [-1.3, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('shin', { hips: [0, 0.4, 0], spine: [-0.1, 0, 0], chest: [0.05, 0.25, 0], head: [0.2, -0.45, 0], rHip: [-1.0, 0, -0.05], rKn: [0.08, 0, 0], rAn: [0.45, 0, 0], lHip: [0.05, 0, 0.06], lKn: [0.4, 0, 0],
  lSh: [0.5, 0, 0.7], lEl: [-0.8, 0, 0], rSh: [-0.5, 0, -0.75], rEl: [-1.0, 0, 0], hl: 'fist', hr: 'fist' });
// a front kick
poseLR('chamber', { hips: [0, 0.2, 0], spine: [0.05, 0, 0], chest: [0.05, 0.1, 0], head: [-0.05, -0.25, 0], rHip: [-1.75, 0, -0.08], rKn: [1.9, 0, 0], rAn: [0.3, 0, 0], lHip: [-0.1, 0, 0.06], lKn: [0.35, 0, 0], hl: 'fist', hr: 'fist',
  lSh: [-0.95, 0, 0.3], lEl: [-1.7, 0, 0], rSh: [-0.3, 0, -0.5], rEl: [-1.6, 0, 0] });
poseLR('kick', { hips: [-0.22, 0.45, 0], spine: [-0.18, 0, 0], chest: [0.05, 0.15, 0], head: [0.25, -0.5, 0], rHip: [-1.6, 0, -0.1], rKn: [0.06, 0, 0], rAn: [-0.35, 0, 0], lHip: [0.3, 0, 0.06], lKn: [0.25, 0, 0], hl: 'fist', hr: 'fist',
  lSh: [-0.5, 0, 0.55], lEl: [-1.5, 0, 0], rSh: [0.45, 0, -0.6], rEl: [-1.0, 0, 0] });
// a roundhouse: the hip turned over, the trunk falling away from the leg
poseLR('rhW', { hips: [0, 0.35, -0.12], spine: [0.1, -0.1, -0.05], chest: [0.02, -0.35, 0], head: [0, 0.1, 0.1], rHip: [-0.9, 0, -0.75], rKn: [1.9, 0, 0], rAn: [0.5, 0, 0], lHip: [-0.1, 0, 0.16], lKn: [0.45, 0, 0], hl: 'fist', hr: 'fist',
  lSh: [-1.0, 0, 0.4], lEl: [-1.7, 0, 0], rSh: [-0.6, 0, -0.7], rEl: [-1.5, 0, 0] });
poseLR('rh', { hips: [-0.12, 1.05, -0.42], spine: [0, -0.1, -0.1], chest: [0, -0.2, -0.05], head: [0.05, -0.65, 0.35], rHip: [-1.45, 0, -0.78], rKn: [0.12, 0, 0], rAn: [0.55, 0, 0], lHip: [0.1, 0, 0.46], lKn: [0.25, 0, 0], lAn: [0, 0, 0], hl: 'fist', hr: 'fist',
  lSh: [-0.9, 0, 0.5], lEl: [-1.8, 0, 0], rSh: [0.65, 0, -0.7], rEl: [-0.5, 0, 0] });
poseLR('rhF', { hips: [0, 1.35, -0.2], spine: [0.15, 0, 0], chest: [0.05, 0.1, 0], head: [-0.1, -1.0, 0.1], rHip: [-0.95, 0, -0.4], rKn: [1.0, 0, 0], rAn: [0.4, 0, 0], lHip: [-0.1, 0, 0.22], lKn: [0.5, 0, 0], hl: 'fist', hr: 'fist',
  lSh: [-0.6, 0, 0.6], lEl: [-1.6, 0, 0], rSh: [0.2, 0, -0.8], rEl: [-0.9, 0, 0] });
// the stiletto: up on one leg, then the heel driven down
pose('heelW', { hips: [0, 0.15, 0.06], spine: [-0.08, 0, 0], chest: [-0.06, 0.1, 0], head: [0.1, -0.25, -0.1], rHip: [-1.95, 0, -0.1], rKn: [1.75, 0, 0], rAn: [-0.3, 0, 0], lHip: [-0.04, 0, 0.04], lKn: [0.12, 0, 0], lAn: [0.35, 0, 0], hl: 'open', hr: 'open',
  lSh: [-0.3, 0, 1.25], lEl: [-0.6, 0, 0], lHa: [-0.6, 0, 0], rSh: [-0.3, 0, -1.25], rEl: [-0.6, 0, 0], rHa: [-0.6, 0, 0] });
pose('heel', { hips: [0, 0.35, 0], spine: [0.35, 0, 0], chest: [0.12, 0.15, 0], head: [0.15, -0.35, 0], rHip: [-0.95, 0, -0.06], rKn: [0.3, 0, 0], rAn: [-0.55, 0, 0], lHip: [-0.25, 0, 0.08], lKn: [0.75, 0, 0], hl: 'fist', hr: 'fist',
  lSh: [0.5, 0, 0.9], lEl: [-0.5, 0, 0], rSh: [0.4, 0, -1.0], rEl: [-0.5, 0, 0] });
// a flying kick
poseLR('flyKick', { hips: [-0.35, 0.5, 0], spine: [-0.1, 0, 0], chest: [0, 0.2, 0], head: [0.35, -0.6, 0], rHip: [-1.45, 0, -0.1], rKn: [0.05, 0, 0], rAn: [-0.4, 0, 0], lHip: [-0.9, 0, 0.35], lKn: [2.0, 0, 0], lAn: [0.5, 0, 0], hl: 'fist', hr: 'fist',
  lSh: [-0.6, 0, 0.7], lEl: [-1.4, 0, 0], rSh: [0.7, 0, -0.7], rEl: [-0.6, 0, 0] });
/* ---------- what is held: two hands on the pickaxe, the sword, the stick, a book, a drum ---------- */
pose('axeUp', LG.back, { spine: [-0.18, -0.15, 0], chest: [-0.15, -0.35, 0], head: [0.1, 0.45, 0], rSh: [-2.65, 0, -0.2], rEl: [-1.15, 0, 0], rHa: [0.7, 0, 0], lSh: [-2.45, 0, -0.3], lEl: [-1.3, 0, 0], hl: 'grip', hr: 'grip' });
pose('axeDown', LG.deep, { spine: [0.55, 0.1, 0], chest: [0.22, 0.3, 0], head: [-0.45, -0.4, 0], rSh: [-1.25, 0, 0.1], rEl: [-0.15, 0, 0], rHa: [1.15, 0, 0], lSh: [-1.15, 0, -0.38], lEl: [-0.4, 0, 0], hl: 'grip', hr: 'grip' });
// the pickaxe comes down on the shoulder (not on through him to the floor)
pose('axeHit', LG.fwd, { spine: [0.4, 0.1, 0], chest: [0.15, 0.3, 0], head: [-0.35, -0.4, 0], rSh: [-1.4, 0, 0.1], rEl: [-0.25, 0, 0], rHa: [-0.35, 0, 0], lSh: [-1.3, 0, -0.38], lEl: [-0.5, 0, 0], hl: 'grip', hr: 'grip' });
pose('axeSide', LG.back, { hips: [0, -0.45, 0], spine: [0.2, -0.3, 0], chest: [0.05, -0.65, 0], head: [-0.1, 1.15, 0], rSh: [-1.1, -0.35, -0.9], rEl: [-0.5, 0, 0], rHa: [0.2, -0.9, 0], lSh: [-1.35, 0, -0.55], lEl: [-0.35, 0, 0], hl: 'grip', hr: 'grip' });
pose('axeSwing', LG.deep, { hips: [0, 0.6, 0], spine: [0.3, 0.2, 0], chest: [0.1, 0.55, 0], head: [-0.25, -1.0, 0], rSh: [-1.45, 0, 0.25], rEl: [-0.1, 0, 0], rHa: [0.4, 1.0, 0], lSh: [-1.05, 0, 0.2], lEl: [-0.9, 0, 0], hl: 'grip', hr: 'grip' });
pose('axeThru', LG.fwd, { hips: [0, 0.75, 0], spine: [0.2, 0.35, 0], chest: [0.02, 0.8, 0], head: [-0.15, -1.2, 0], rSh: [-1.7, 0, 0.75], rEl: [-0.6, 0, 0], rHa: [0.2, 1.3, 0], lSh: [-1.0, 0, 0.6], lEl: [-1.3, 0, 0], hl: 'grip', hr: 'grip' });
pose('axeRest', LG.mid, { spine: [0.08, -0.05, 0], chest: [0, -0.1, 0], head: [-0.02, 0.05, 0], rSh: [-0.9, 0, -0.35], rEl: [-2.0, 0, 0], rHa: [0.3, 0, 0], lSh: [-0.2, 0, 0.35], lEl: [-0.8, 0, 0], hl: 'fist', hr: 'grip' });
// a pail swung low and back, then thrown up from the hips
pose('pailW', LG.back, { spine: [0.35, -0.3, 0], chest: [0.12, -0.6, 0], head: [-0.3, 0.95, 0], rSh: [0.75, 0, -0.35], rEl: [-0.35, 0, 0], rHa: [-0.4, 0, 0], lSh: [-0.6, 0, -0.35], lEl: [-0.7, 0, 0], hl: 'open', hr: 'grip' });
pose('pail', LG.fwd, { spine: [-0.05, 0.1, 0], chest: [-0.08, 0.45, 0], head: [-0.05, -0.6, 0], rSh: [-1.75, 0, -0.75], rEl: [-0.15, 0, 0], rHa: [0.3, 0, 0], lSh: [-1.4, 0, 0.35], lEl: [-0.5, 0, 0], hl: 'open', hr: 'grip' });
pose('pailF', LG.fwd, { hips: [0, 0.5, 0], spine: [-0.15, 0.15, 0], chest: [-0.15, 0.55, 0], head: [0, -0.75, 0], rSh: [-2.45, 0, -0.5], rEl: [-0.3, 0, 0], rHa: [0.6, 0, 0], lSh: [-0.7, 0, 0.7], lEl: [-0.6, 0, 0], hl: 'open', hr: 'grip' });
// (empty) hanging from the hand again
pose('pailDown', LG.mid, { hips: [0, 0.05, 0], spine: [0.06, 0, 0], chest: [0, 0.05, 0], head: [-0.04, -0.1, 0], rSh: [-0.3, 0, -0.3], rEl: [-0.55, 0, 0], rHa: [0.75, 0, 0], lSh: [-0.1, 0, 0.3], lEl: [-0.7, 0, 0], hl: 'relax', hr: 'grip' });
// both hands set something down in front (a block), then get well away from it
pose('setDown', LG.deep, { hips: [0, 0.1, 0], spine: [0.62, 0, 0], chest: [0.28, 0, 0], head: [-0.4, 0, 0], lSh: [-1.1, 0, 0.12], lEl: [-0.35, 0, 0], lHa: [-0.3, 0, 0], rSh: [-1.1, 0, -0.12], rEl: [-0.35, 0, 0], rHa: [-0.3, 0, 0], hl: 'push', hr: 'push' });
pose('cover', LG.back, { hips: [0, -0.5, 0], spine: [0.42, -0.15, 0], chest: [0.25, -0.2, 0], neck: [0.15, 0, 0], head: [0.25, 0.35, 0.1], lSh: [-1.95, 0, 0.55], lEl: [-2.2, 0, 0], rSh: [-1.95, 0, -0.55], rEl: [-2.2, 0, 0], hl: 'flat', hr: 'flat' });
// something heavy: hauled off the floor, held up, thrown over the head with the whole body
pose('grab', LG.wide, { spine: [0.62, 0, 0], chest: [0.3, 0, 0], head: [-0.4, 0, 0], lSh: [-1.0, 0, 0.35], lEl: [-0.35, 0, 0], rSh: [-1.0, 0, -0.35], rEl: [-0.35, 0, 0], hl: 'grip', hr: 'grip' });
pose('holdUp', LG.wide, { hips: [-0.04, 0, 0], spine: [-0.08, 0, 0], chest: [-0.1, 0, 0], head: [-0.12, 0, 0], lSh: [-2.85, 0, 0.22], lEl: [-0.15, 0, 0], lHa: [-1.1, 0, 0], rSh: [-2.85, 0, -0.22], rEl: [-0.15, 0, 0], rHa: [-1.1, 0, 0], hl: 'open', hr: 'open' });
pose('heaveW', LG.back, { hips: [-0.12, 0, 0], spine: [-0.32, 0, 0], chest: [-0.25, 0, 0], neck: [0.1, 0, 0], head: [0.05, 0, 0], lSh: [-3.1, 0, 0.32], lEl: [-0.75, 0, 0], rSh: [-3.1, 0, -0.32], rEl: [-0.75, 0, 0], hl: 'grip', hr: 'grip' });
pose('heave', LG.fwd, { hips: [0, 0.15, 0], spine: [0.35, 0, 0], chest: [0.2, 0, 0], head: [-0.25, 0, 0], lSh: [-2.1, 0, 0.2], lEl: [-0.1, 0, 0], lHa: [0.3, 0, 0], rSh: [-2.1, 0, -0.2], rEl: [-0.1, 0, 0], rHa: [0.3, 0, 0], hl: 'open', hr: 'open' });
pose('heaveF', LG.deep, { hips: [0, 0.15, 0], spine: [0.7, 0, 0], chest: [0.3, 0, 0], head: [-0.55, 0, 0], lSh: [-0.75, 0, 0.3], lEl: [-0.25, 0, 0], rSh: [-0.75, 0, -0.3], rEl: [-0.25, 0, 0], hl: 'open', hr: 'open' });
/* ---------- throwing with one hand ---------- */
poseLR('flingW', LG.back, { spine: [0.02, -0.25, 0], chest: [-0.05, -0.65, 0], head: [0, 0.9, 0], rSh: [-1.35, -0.4, -1.2], rEl: [-1.7, 0, 0], rHa: [-0.4, 0, 0], lSh: [-1.35, 0, 0.15], lEl: [-0.4, 0, 0], hl: 'open', hr: 'pinch' });
poseLR('fling', LG.fwd, { spine: [0.26, 0.15, 0], chest: [0.08, 0.5, 0], head: [-0.2, -0.7, 0], rSh: [-1.95, 0, -0.8], rEl: [-0.12, 0, 0], rHa: [0.35, 0, 0], lSh: [0.45, 0, 0.45], lEl: [-1.0, 0, 0], hl: 'open', hr: 'open' });
poseLR('flingF', LG.fwd, { spine: [0.45, 0.25, 0], chest: [0.15, 0.7, 0], head: [-0.35, -0.9, 0], rSh: [-0.95, 0, -0.3], rEl: [-0.25, 0, 0], rHa: [0.4, 0, 0], lSh: [0.6, 0, 0.6], lEl: [-0.8, 0, 0], hl: 'open', hr: 'open' });
// backhand, from across the chest (a card, a sheet of paper)
poseLR('cardW', LG.back, { hips: [0, 0.2, 0], spine: [0.1, 0.2, 0], chest: [0.05, 0.45, 0], head: [0, -0.6, 0], rSh: [-1.3, 0.3, 0.75], rEl: [-1.9, 0, 0], rHa: [0.5, 0, 0], lSh: [0.2, 0, 0.3], lEl: [-0.9, 0, 0], hl: 'relax', hr: 'pinch' });
poseLR('card', LG.fwd, { hips: [0, -0.05, 0], spine: [0.15, -0.1, 0], chest: [0, -0.35, 0], head: [-0.05, 0.45, 0], rSh: [-1.6, 0, 0.45], rEl: [-0.08, 0, 0], rHa: [-0.3, 0, 0], lSh: [0.4, 0, 0.4], lEl: [-1.0, 0, 0], hl: 'relax', hr: 'open' });

/* ---------- getting there, getting away ---------- */
pose('spring', LG.deep, { hips: [0, 0.15, 0], spine: [0.5, 0, 0], chest: [0.15, 0, 0], head: [-0.45, 0, 0], lSh: [0.35, 0, 0.3], lEl: [-1.2, 0, 0], rSh: [0.35, 0, -0.3], rEl: [-1.2, 0, 0], hl: 'fist', hr: 'fist' });
pose('leapIn', { hips: [0, 0.1, 0], spine: [0.45, 0, 0], chest: [0.15, 0, 0], neck: [-0.15, 0, 0], head: [-0.4, 0, 0], lSh: [-0.9, 0, 0.3], lEl: [-1.4, 0, 0], rSh: [0.75, 0, -0.3], rEl: [-1.1, 0, 0], hl: 'fist', hr: 'fist',
  lHip: [-1.25, 0, 0.06], lKn: [1.2, 0, 0], rHip: [0.85, 0, -0.06], rKn: [0.55, 0, 0], rAn: [0.6, 0, 0] });
pose('hopAway', LG.tuck, { spine: [0.1, 0, 0], chest: [0.05, 0, 0], head: [-0.05, 0, 0], lSh: [-0.75, 0, 0.45], lEl: [-1.3, 0, 0], rSh: [-0.5, 0, -0.55], rEl: [-1.1, 0, 0], hl: 'fist', hr: 'fist' });
pose('brake', LG.deep, { hips: [0, 0.1, 0], spine: [0.42, 0, 0], chest: [0.12, 0, 0], head: [-0.38, 0, 0], lSh: [-0.85, 0, 0.35], lEl: [-1.3, 0, 0], rSh: [0.3, 0, -0.7], rEl: [-0.8, 0, 0], hl: 'fist', hr: 'open' });

/* ---------- taking a blow (HURT, below): from a right, from a left, in the belly, on the shin, from above, under the chin, a shove ---------- */
poseLR('hurtR', { hips: [0, -0.25, 0], spine: [-0.18, -0.2, -0.1], chest: [-0.15, -0.4, 0], neck: [-0.1, -0.2, 0], head: [-0.15, -0.6, -0.3], lSh: [-0.35, 0, 0.8], lEl: [-0.7, 0, 0], rSh: [0.55, 0, -0.7], rEl: [-0.5, 0, 0], hl: 'open', hr: 'open',
  lHip: [-0.75, 0, 0.12], lKn: [0.5, 0, 0], rHip: [0.05, 0, -0.2], rKn: [0.75, 0, 0] });
pose('hurtGut', { hips: [0.25, 0, 0], spine: [0.7, 0, 0], chest: [0.32, 0, 0], neck: [-0.1, 0, 0], head: [-0.25, 0.1, 0.1], lSh: [-1.35, 0, 0.25], lEl: [-0.45, 0, 0], rSh: [-1.25, 0, -0.25], rEl: [-0.5, 0, 0], hl: 'open', hr: 'open',
  lHip: [-1.05, 0, 0.12], lKn: [0.75, 0, 0], rHip: [-0.6, 0, -0.14], rKn: [0.85, 0, 0] });
pose('hurtLow', { hips: [0, 0.15, 0], spine: [0.55, 0, 0.08], chest: [0.2, 0, 0], head: [-0.35, 0, 0.12], lHip: [-1.45, 0, 0.1], lKn: [1.75, 0, 0], lAn: [0.3, 0, 0], rHip: [-0.1, 0, -0.06], rKn: [0.45, 0, 0], hl: 'grip', hr: 'grip',
  lSh: [-0.85, 0, 0.12], lEl: [-0.55, 0, 0], rSh: [-0.95, 0, 0.25], rEl: [-0.6, 0, 0] });
pose('hurtDown', { hips: [0, 0.05, 0], spine: [0.5, 0, 0.05], chest: [0.3, 0, 0], neck: [0.25, 0, 0], head: [0.45, 0.1, 0.1], lSh: [-1.2, 0, 0.7], lEl: [-1.8, 0, 0], rSh: [-1.0, 0, -0.75], rEl: [-1.7, 0, 0], hl: 'open', hr: 'open',
  lHip: [-1.0, 0, 0.25], lKn: [1.5, 0, 0], rHip: [-0.6, 0, -0.25], rKn: [1.35, 0, 0] });
pose('hurtUp', LG.toes, { spine: [-0.35, 0, 0], chest: [-0.3, 0, 0], neck: [-0.3, 0, 0], head: [-0.65, 0, 0.1], lSh: [0.35, 0, 0.55], lEl: [-0.4, 0, 0], rSh: [0.35, 0, -0.55], rEl: [-0.4, 0, 0], hl: 'open', hr: 'open' });
pose('hurtPush', { hips: [-0.12, 0, 0], spine: [-0.1, 0, 0], chest: [0.15, 0, 0], neck: [0.2, 0, 0], head: [0.25, 0, 0], lSh: [-1.5, 0, 0.35], lEl: [-0.3, 0, 0], rSh: [-1.4, 0, -0.4], rEl: [-0.35, 0, 0], hl: 'open', hr: 'open',
  lHip: [-0.85, 0, 0.12], lKn: [0.35, 0, 0], lAn: [-0.35, 0, 0], rHip: [-0.3, 0, -0.14], rKn: [0.85, 0, 0] });
// sent flying: folded round the blow, everything trailing behind; then thrown open
pose('flyFold', { hips: [-0.1, 0, 0], spine: [0.45, 0, 0], chest: [0.3, 0, 0], head: [0.2, 0, 0], lSh: [-1.55, 0, 0.3], lEl: [-0.25, 0, 0], rSh: [-1.45, 0, -0.35], rEl: [-0.3, 0, 0], hl: 'open', hr: 'open', lHip: [-1.35, 0, 0.14], lKn: [0.45, 0, 0], rHip: [-1.1, 0, -0.16], rKn: [0.55, 0, 0] });
// catching himself: arms out, one foot behind
pose('stagger', { hips: [0, 0.2, 0], spine: [0.22, 0, 0.08], chest: [0.08, 0, 0], head: [0, 0, 0.1], lSh: [-0.5, 0, 1.05], lEl: [-0.6, 0, 0], rSh: [-0.2, 0, -1.15], rEl: [-0.5, 0, 0], hl: 'open', hr: 'open',
  lHip: [-0.6, 0, 0.2], lKn: [0.7, 0, 0], rHip: [0.35, 0, -0.22], rKn: [0.9, 0, 0] });
poseLR('dodge', LG.deep, { hips: [0, 0.3, 0.12], spine: [0.3, 0.1, -0.45], chest: [0.1, 0, -0.2], head: [-0.2, -0.3, 0.35], lSh: [-0.4, 0, 0.8], lEl: [-0.9, 0, 0], rSh: [0.3, 0, -0.7], rEl: [-0.7, 0, 0], hl: 'open', hr: 'open' });
pose('brace', LG.fwd, { hips: [0, -0.1, 0], spine: [0.3, 0, 0], chest: [0.12, 0, 0], head: [-0.1, 0, 0], lSh: [-1.35, 0, 0.05], lEl: [-1.1, 0, 0], rSh: [-1.25, 0, -0.05], rEl: [-1.15, 0, 0], hl: 'fist', hr: 'fist' }); // 한길 behind his shield
pose('swat', LG.toes, { hips: [0, 0.3, 0], spine: [-0.1, 0, 0], chest: [-0.05, -0.4, 0], head: [-0.1, 0.2, 0], lSh: [-2.6, 0, 0.1], lEl: [-0.1, 0, 0], lHa: [0.6, 0, 0], rSh: [0.2, 0, -0.6], rEl: [-1.0, 0, 0], hl: 'open', hr: 'open' }); // 호창's 블록슛
pose('lazyBlock', LG.tall, { spine: [-0.04, -0.1, 0], chest: [-0.05, -0.15, 0], head: [0, 0.5, 0.12], lSh: [-1.3, 0, 0.2], lEl: [-1.2, 0, 0], rSh: [0.25, 0, -0.18], rEl: [-0.55, 0, 0], hl: 'open', hr: 'relax' }); // 채호: one hand, not even looking
const HURT = { r: 'hurtR', l: 'hurtRL', gut: 'hurtGut', low: 'hurtLow', down: 'hurtDown', up: 'hurtUp', push: 'hurtPush' };
// which way a body gives: how names the kind of blow (HURT); from behind or the side the direction decides
function hurtPose(D, dir, how) {
  const s = Math.sin(D.yaw), c = Math.cos(D.yaw), z = dir.x * s + dir.z * c, x = dir.x * c - dir.z * s; // the push, in the body's own axes
  if (z > 0.35) return 'hitFwd';
  if (x > 0.75) return 'hurtRL';
  if (x < -0.75) return 'hurtR';
  return HURT[how] || 'hitBack';
}
// p with a share k of q mixed in (a flinch: part of the way into a HURT pose from the stance)
function blendPose(p, q, k) {
  const a = fullPose(p), b = fullPose(q);
  for (const j in a) for (let i = 0; i < a[j].length; i++) a[j][i] = lerp(a[j][i], b[j][i], k);
  return a;
}

/* ---------- each fighter's own ---------- */
// 홍림: stamping mad after his shin kicks
pose('huff', LG.wide, { spine: [0.2, 0, 0], chest: [-0.12, 0, 0], head: [-0.3, 0, 0], lSh: [0.45, 0, 0.45], lEl: [-0.6, 0, 0], rSh: [0.45, 0, -0.45], rEl: [-0.6, 0, 0], hl: 'fist', hr: 'fist' });
// 야동: a hand on the hip, the other thrown up by the hair
pose('sassy', HIP_L, { hips: [0, 0.25, -0.12], spine: [-0.02, -0.05, 0.14], chest: [-0.08, -0.15, 0.06], head: [-0.05, -0.05, -0.18], rSh: [-1.1, 0, -1.3], rEl: [-2.1, 0, 0], rHa: [-0.5, 0, 0], hr: 'open',
  lHip: [-0.35, 0, 0.0], lKn: [0.5, 0, 0], lAn: [0.35, 0, 0], rHip: [0.04, 0, -0.02], rKn: [0.04, 0, 0] });
// 앤드류: the pencil cocked by his ear, driven in, and a note taken of it
pose('stabW', LG.back, { spine: [0.1, -0.2, 0], chest: [0.02, -0.55, 0], head: [-0.04, 0.75, 0], rSh: [-1.5, -0.2, -0.75], rEl: [-2.25, 0, 0], rHa: [0.3, 0, 0], lSh: [-1.15, 0, 0.1], lEl: [-1.3, 0, 0], hl: 'flat', hr: 'grip' });
pose('stab', LG.fwd, { spine: [0.24, 0.12, 0], chest: [0.05, 0.52, 0], head: [-0.15, -0.75, 0], rSh: [-1.72, 0, -0.9], rEl: [-0.05, 0, 0], rHa: [0.1, 0, 0], lSh: [-0.3, 0, 0.4], lEl: [-1.9, 0, 0], hl: 'flat', hr: 'grip' });
pose('stabLow', LG.deep, { spine: [0.42, 0.12, 0], chest: [0.12, 0.5, 0], head: [-0.4, -0.7, 0], rSh: [-1.15, 0, -0.75], rEl: [-0.1, 0, 0], rHa: [0.1, 0, 0], lSh: [0.35, 0, 0.5], lEl: [-1.4, 0, 0], hl: 'flat', hr: 'grip' });
pose('note', LG.tall, { spine: [0.12, 0, 0], chest: [0.08, 0, 0], neck: [0.15, 0, 0], head: [0.32, 0.12, 0], lSh: [-0.75, -0.45, 0.12], lEl: [-1.55, 0, 0], rSh: [-0.7, 0.45, -0.15], rEl: [-1.75, 0, 0], rHa: [0.4, 0, 0], hl: 'up', hr: 'grip' });
pose('bookHit', LG.fwd, { hips: [0, 0.1, 0], spine: [0.28, 0, 0], chest: [0.1, 0, 0], head: [-0.3, 0, 0], rSh: [-2.41, 0.03, -0.1], rEl: [-0.62, 0, 0], lSh: [-2.47, -0.02, -0.12], lEl: [-0.38, 0, 0], hl: 'grip', hr: 'grip' }); // the workbook, as it meets the head
// 호창: the ball brought down on them from over the rim
pose('dunkHit', LG.fwd, { hips: [0, 0.1, 0], spine: [0.3, 0, 0], chest: [0.1, 0.15, 0], head: [-0.35, -0.1, 0], rSh: [-2.35, 0, 0.05], rEl: [-0.3, 0, 0], rHa: [1.2, 0, 0], lSh: [-0.6, 0, 0.7], lEl: [-0.8, 0, 0], hl: 'open', hr: 'push' });
pose('setShot', { hips: [0, 0.1, 0], spine: [-0.1, 0, 0], chest: [-0.12, 0, 0], head: [-0.2, 0, 0], rSh: [-1.81, -0.39, 0.71], rEl: [-0.97, 0, 0], rHa: [1.25, -0.17, -0.6], lSh: [-2.06, -0.08, -0.14], lEl: [-0.79, 0, 0], hl: 'flat', hr: 'push',
  lHip: [-0.5, 0, 0.1], lKn: [0.8, 0, 0], lAn: [-0.2, 0, 0], rHip: [-0.5, 0, -0.1], rKn: [0.8, 0, 0], rAn: [-0.2, 0, 0] }); // the ball up over his forehead, the other hand at its side
// 채호: not looking, one hand by his side; then the back of the other
pose('cardUp', LG.tall, { spine: [-0.06, 0, 0], chest: [-0.06, 0.1, 0], head: [-0.05, 0.1, 0.1], rSh: [-1.51, 0.02, -0.22], rEl: [-0.81, 0, 0], lSh: [0.38, 0, 0.2], lEl: [-0.8, -0.6, 0], hl: 'flat', hr: 'pinch' }); // the report card held up
pose('lazyW', LG.tall, { spine: [-0.06, 0, 0], chest: [-0.08, 0.3, 0], head: [-0.1, 0.15, 0.2], rSh: [-1.35, 0.5, 0.6], rEl: [-1.7, 0, 0], lSh: [0.2, 0, 0.12], lEl: [-0.5, 0, 0], hl: 'relax', hr: 'relax' });
pose('lazy', LG.tall, { hips: [0, -0.1, 0], spine: [-0.03, -0.1, 0], chest: [-0.05, -0.35, 0], head: [0, 0.95, 0.15], rSh: [-1.6, 0, 0.35], rEl: [-0.12, 0, 0], rHa: [-0.5, 0, 0], lSh: [0.25, 0, 0.12], lEl: [-0.5, 0, 0], hl: 'relax', hr: 'open' });
pose('pockets', LG.tall, POCKET_L, POCKET_R, { hips: [0, 0.2, 0], spine: [-0.08, 0, 0], chest: [-0.06, 0, 0], head: [-0.06, -0.1, 0.12] });
// 예성: the oil wiped off on his front
pose('wipe', LG.tall, { spine: [0.14, 0, 0], chest: [0.1, 0, 0], head: [0.22, 0, 0], lSh: [0.53, -0.92, 0.71], lEl: [-1.29, 0, 0], lHa: [0.3, 0.26, -0.5], rSh: [0.53, 0.92, -0.71], rEl: [-1.29, 0, 0], rHa: [0.3, -0.26, 0.5], hl: 'flat', hr: 'flat' });
// 자홈: his hair is the whip, the whole back behind it
poseLR('hairW', LG.wide, { hips: [0, -0.2, 0], spine: [-0.3, -0.25, -0.12], chest: [-0.22, -0.4, 0], neck: [-0.2, -0.2, 0], head: [-0.5, -0.35, -0.3], lSh: [-0.6, 0, 0.9], lEl: [-0.8, 0, 0], rSh: [0.6, 0, -0.8], rEl: [-0.6, 0, 0], hl: 'open', hr: 'open' });
poseLR('hair', LG.fwd, { spine: [0.62, 0.3, 0.12], chest: [0.3, 0.45, 0], neck: [0.25, 0.2, 0], head: [0.35, 0.35, 0.3], lSh: [0.8, 0, 0.75], lEl: [-0.4, 0, 0], rSh: [0.3, 0, -0.95], rEl: [-0.5, 0, 0], hl: 'open', hr: 'open' });
// 은우: shouted, then brought down on the head
poseLR('bonkW', LG.back, { spine: [-0.08, -0.2, 0], chest: [-0.1, -0.45, 0], head: [0, 0.6, 0], rSh: [-2.5, 0, -0.35], rEl: [-1.5, 0, 0], lSh: [-1.4, 0, 0.15], lEl: [-0.3, 0, 0], hl: 'point', hr: 'grip' });
poseLR('bonk', LG.deep, { spine: [0.45, 0.12, 0], chest: [0.15, 0.5, 0], head: [-0.4, -0.7, 0], rSh: [-1.55, 0, -0.75], rEl: [-0.15, 0, 0], rHa: [0.7, 0, 0], lSh: [0.45, 0, 0.5], lEl: [-1.2, 0, 0], hl: 'fist', hr: 'grip' });
// (the megaphone, eunwoo.js: held to his mouth, and brought down on them)
pose('megaT', LG.mid, { hips: [0, 0, 0], spine: [-0.06, 0, 0], chest: [-0.12, 0.05, 0], head: [-0.05, 0, 0], rSh: [-0.62, 0.6, 0.33], rEl: [-2.05, 0, 0], rHa: [0.74, 0.16, -0.71], lSh: [0.25, 0, 0.7], lEl: [-1.7, -0.4, 0], hl: 'fist', hr: 'grip' });
pose('megaD', LG.fwd, { hips: [0, 0.3, 0], spine: [0.3, 0.05, 0], chest: [0.08, 0.3, 0], head: [-0.3, -0.5, 0], rSh: [-2.12, 0.1, -0.3], rEl: [-0.7, 0, 0], rHa: [0.8, 0, -0.2], lSh: [0.45, 0, 0.5], lEl: [-1.2, 0, 0], hl: 'fist', hr: 'grip' });
// 중민: after a pass he points to where it went; the spray held out over someone, and on his own knee
pose('passF', { hips: [0, 0.55, 0], spine: [0.1, 0, 0], chest: [0.02, 0.1, 0], head: [-0.1, -0.55, 0], rHip: [-0.75, 0, 0.1], rKn: [0.4, 0, 0], rAn: [0.3, 0, 0], lHip: [0.12, 0, 0.06], lKn: [0.35, 0, 0], lSh: [-1.5, 0.05, 0.35], lEl: [-0.12, 0, 0], rSh: [0.55, 0, -0.75], rEl: [-0.5, 0, 0], hl: 'point', hr: 'open' });
pose('sprayT', LG.mid, { spine: [0.2, 0.05, 0], chest: [0.08, 0.2, 0], head: [0, -0.25, 0], rSh: [-1.3, 0, 0.05], rEl: [-0.35, 0, 0], rHa: [0.1, 0, 0], lSh: [-0.7, -0.3, 0.3], lEl: [-1.5, 0, 0], hl: 'open', hr: 'grip' });
pose('sprayS', LG.wide, { spine: [0.5, 0, 0], chest: [0.2, -0.1, 0], head: [0.15, 0.1, 0], rSh: [-0.75, 0.2, -0.1], rEl: [-0.6, 0, 0], rHa: [0.3, 0, 0], lSh: [-0.5, -0.1, 0.2], lEl: [-0.35, 0, 0], hl: 'open', hr: 'grip' });
pose('nut', LG.fwd, { hips: [0, 0.1, 0], spine: [0.5, 0, 0], chest: [0.22, 0, 0], neck: [0.2, 0, 0], head: [0.4, 0, 0], lSh: [-1.35, 0, -0.05], lEl: [-1.6, 0, 0], rSh: [-1.35, 0, 0.05], rEl: [-1.6, 0, 0], hl: 'grip', hr: 'grip' });
// 용민: the bag swung wide and brought down; the slip held out; a cough into his fist; waving the homework down; off home with a wave
pose('bagW', LG.back, { hips: [0, -0.3, 0], spine: [0.05, -0.2, -0.05], chest: [-0.04, -0.65, 0], head: [0, 0.85, 0], rSh: [0.55, -0.3, -0.95], rEl: [-0.25, 0, 0], lSh: [-1.0, 0, 0.35], lEl: [-1.1, 0, 0], hl: 'open', hr: 'fist' });
pose('bagS', LG.fwd, { spine: [0.16, 0.2, 0.06], chest: [0.02, 0.55, 0], head: [-0.1, -0.7, 0], rSh: [-1.35, 0.35, -0.5], rEl: [-0.08, 0, 0], rHa: [-0.2, 0, 0], lSh: [0.4, 0, 0.6], lEl: [-1.2, 0, 0], hl: 'open', hr: 'fist' });
pose('bagUp', LG.mid, { hips: [0, -0.1, 0], spine: [-0.15, -0.05, 0], chest: [-0.15, -0.15, 0], head: [0.05, 0.2, 0], rSh: [-2.75, 0, -0.25], rEl: [-0.5, 0, 0], rHa: [-0.35, 0, 0], lSh: [-1.3, 0, 0.25], lEl: [-0.5, 0, 0], hl: 'open', hr: 'fist' });
pose('bagD', LG.deep, { spine: [0.42, 0.1, 0], chest: [0.15, 0.35, 0], head: [-0.4, -0.5, 0], rSh: [-1.45, 0, -0.2], rEl: [-0.06, 0, 0], rHa: [0.15, 0, 0], lSh: [0.5, 0, 0.55], lEl: [-1.1, 0, 0], hl: 'fist', hr: 'fist' });
pose('slipW', LG.back, { spine: [0.02, 0.1, 0], chest: [-0.05, 0.4, 0], head: [0, -0.5, 0], lSh: [0.05, 0.5, 1.3], lEl: [-0.6, 0, 0], rSh: [0.1, 0, -0.3], rEl: [-0.3, 0, 0], hl: 'push', hr: 'fist' });
pose('slipH', LG.mid, { hips: [0, -0.35, 0], spine: [0.12, -0.12, 0], chest: [0, -0.35, 0], head: [-0.05, 0.5, 0], lSh: [-1.72, 0, 0.3], lEl: [-0.1, 0, 0], lHa: [-0.5, 0, 0], rSh: [0.35, 0, -0.35], rEl: [-0.4, 0, 0], hl: 'push', hr: 'fist' });
pose('coughW', LG.tall, { spine: [-0.12, 0, 0], chest: [-0.18, 0, 0], head: [-0.22, 0, 0], lSh: [-1.05, -0.45, 0.35], lEl: [-2.15, 0, 0], lHa: [0, 0, 0], rSh: [0.05, 0, -0.25], rEl: [-0.3, 0, 0], hl: 'fist', hr: 'fist' });
pose('coughF', LG.mid, { spine: [0.42, 0, 0], chest: [0.2, 0, 0], head: [-0.25, 0, 0], lSh: [-0.75, -0.3, 0.5], lEl: [-1.9, 0, 0], lHa: [0, 0, 0], rSh: [0.25, 0, -0.35], rEl: [-0.4, 0, 0], hl: 'fist', hr: 'fist' });
pose('dropW', LG.tall, { spine: [-0.1, 0, 0], chest: [-0.12, 0.05, 0], head: [-0.25, 0, 0], lSh: [-2.75, 0, 0.25], lEl: [-0.25, 0, 0], lHa: [0.2, 0, 0], rSh: [0.1, 0, -0.3], rEl: [-0.3, 0, 0], hl: 'point', hr: 'fist' });
pose('dropD', LG.fwd, { hips: [0, -0.2, 0], spine: [0.22, -0.1, 0], chest: [0.05, -0.25, 0], head: [-0.15, 0.35, 0], lSh: [-1.25, 0, 0.2], lEl: [-0.1, 0, 0], lHa: [0.2, 0, 0], rSh: [0.4, 0, -0.4], rEl: [-0.5, 0, 0], hl: 'point', hr: 'fist' });
P.byeYm = Object.assign({}, P.winYm, { hips: [0, 0.6, 0], chest: [-0.05, 0.3, 0], head: [-0.05, -0.75, 0.05] });
// 규언 · 재원: the ball on the other knee, between two touches, and how each of them ends a kick
P.juggleL = mirror(P.juggle);
pose('settle', LG.tall, { spine: [0.1, 0, 0], chest: [0.04, 0, 0], neck: [0.12, 0, 0], head: [0.28, 0, 0], lSh: [-0.3, 0, 0.6], lEl: [-0.6, 0, 0], rSh: [-0.3, 0, -0.6], rEl: [-0.6, 0, 0], lKn: [0.35, 0, 0], rKn: [0.35, 0, 0], hl: 'open', hr: 'open' });
pose('kickF', { hips: [0, 0.75, 0], spine: [0.12, 0, 0], chest: [0.05, 0.1, 0], head: [-0.1, -0.7, 0], rHip: [-0.9, 0, 0.1], rKn: [0.5, 0, 0], rAn: [0.3, 0, 0], lHip: [0.15, 0, 0.06], lKn: [0.35, 0, 0], hl: 'open', hr: 'open',
  lSh: [-1.0, 0, 0.6], lEl: [-0.6, 0, 0], rSh: [0.6, 0, -0.75], rEl: [-0.5, 0, 0] });
// a blow turned back by the shield
pose('recoil', LG.back, { spine: [-0.18, -0.1, 0], chest: [-0.15, -0.25, 0], head: [0.05, 0.2, 0], rSh: [-1.3, -0.3, -1.1], rEl: [-1.1, 0, 0], lSh: [-0.8, 0, 0.7], lEl: [-1.0, 0, 0], hl: 'open', hr: 'open' });
// legs reaching for the floor
pose('reach', { spine: [0.2, 0, 0], chest: [0.05, 0, 0], head: [-0.15, 0, 0], lSh: [-0.7, 0, 0.75], lEl: [-0.8, 0, 0], rSh: [-0.35, 0, -0.85], rEl: [-0.7, 0, 0], hl: 'open', hr: 'open', lHip: [-0.6, 0, 0.12], lKn: [0.35, 0, 0], lAn: [0.35, 0, 0], rHip: [0.15, 0, -0.14], rKn: [0.55, 0, 0], rAn: [0.4, 0, 0] });

/* ---------- key poses of the techniques ---------- */
// on hot ground: one knee snatched up, then the other
poseLR('hotFoot', { hips: [0, 0, 0], spine: [-0.1, 0, 0.1], chest: [-0.12, 0, 0], head: [0.25, 0, 0.1], lSh: [-0.6, 0, 1.2], lEl: [-1.0, 0, 0], rSh: [-0.4, 0, -1.4], rEl: [-0.7, 0, 0], hl: 'open', hr: 'open',
  lHip: [-1.6, 0, 0.2], lKn: [1.7, 0, 0], lAn: [0.3, 0, 0], rHip: [-0.05, 0, -0.1], rKn: [0.2, 0, 0], rAn: [0.5, 0, 0] });
// a shout: everything drawn in and back, then thrown at them
pose('shoutW', LG.back, { hips: [0, 0, 0], spine: [-0.28, 0, 0], chest: [-0.3, 0, 0], neck: [-0.1, 0, 0], head: [-0.25, 0, 0], lSh: [-0.35, 0, 0.75], lEl: [-1.7, 0, 0], rSh: [-0.35, 0, -0.75], rEl: [-1.7, 0, 0], hl: 'claw', hr: 'claw' });
pose('shoutF', LG.fwd, { hips: [0, 0.1, 0], spine: [0.42, 0, 0], chest: [0.1, 0, 0], neck: [-0.1, 0, 0], head: [-0.45, 0, 0], lSh: [0.75, 0, 0.5], lEl: [-0.55, 0, 0], rSh: [0.75, 0, -0.5], rEl: [-0.55, 0, 0], hl: 'fist', hr: 'fist' });
poseLR('kissW', LG.tall, HIP_L, { hips: [0, -0.15, 0.08], spine: [-0.02, 0, -0.08], chest: [-0.05, -0.2, 0], head: [0.05, 0.25, -0.15], rSh: [-1.35, 0.3, 0.1], rEl: [-2.35, 0, 0], rHa: [0.3, 0, 0], hr: 'flat' });
P.kissBlowL = mirror(P.kissBlow);
pose('twirl', LG.toes, { hips: [0, 0, 0], spine: [-0.08, 0, 0.1], chest: [-0.1, 0, 0], head: [-0.15, 0, 0.12], lSh: [-0.2, 0, 1.5], lEl: [-0.25, 0, 0], lHa: [-0.4, 0, 0], rSh: [-0.6, 0, -2.5], rEl: [-0.6, 0, 0], hl: 'open', hr: 'open', lHip: [-0.7, 0, 0.35], lKn: [1.5, 0, 0] });
pose('hug', LG.tall, { spine: [0.2, 0, 0], chest: [0.18, 0, 0], head: [0.3, 0.1, 0.1], lSh: [-0.65, 0, -0.45], lEl: [-1.75, 0, 0], rSh: [-0.6, 0, 0.45], rEl: [-1.8, 0, 0], hl: 'flat', hr: 'flat' });
// in the air over them, both fists back over the head
pose('smashUp', LG.tuck, { hips: [-0.15, 0, 0], spine: [-0.35, 0, 0], chest: [-0.28, 0, 0], head: [0.3, 0, 0], lSh: [-3.0, 0, 0.18], lEl: [-1.1, 0, 0], rSh: [-3.0, 0, -0.18], rEl: [-1.1, 0, 0], hl: 'fist', hr: 'fist' });
pose('whistle', LG.tall, POCKET_L, { spine: [-0.05, 0, 0], chest: [-0.1, 0, 0], head: [-0.05, 0, 0], rSh: [-1.35, 0.35, 0.05], rEl: [-2.4, 0, 0], rHa: [0.3, 0, 0], hr: 'pinch' });
pose('snatch', LG.deep, { spine: [0.5, 0.1, 0], chest: [0.15, 0.45, 0], head: [-0.45, -0.6, 0], rSh: [-1.05, 0, -0.6], rEl: [-0.1, 0, 0], lSh: [0.5, 0, 0.5], lEl: [-1.0, 0, 0], hl: 'open', hr: 'grip' });
pose('yank', LG.back, { spine: [-0.05, -0.2, 0], chest: [-0.05, -0.6, 0], head: [-0.05, 0.8, 0], rSh: [-0.7, 0, -0.9], rEl: [-2.1, 0, 0], lSh: [-1.0, 0, 0.35], lEl: [-0.6, 0, 0], hl: 'open', hr: 'grip' });
// 익배: a palm held up at them and his face turned away
pose('away', LG.tall, POCKET_L, { hips: [0, -0.15, 0], spine: [-0.06, 0, 0], chest: [-0.05, 0.1, 0], neck: [-0.05, 0.35, 0], head: [-0.15, 0.85, 0.1], rSh: [-1.6, 0, 0.05], rEl: [-0.15, 0, 0], rHa: [-1.1, 0, 0], hr: 'push' });
// 예성: his own cheeks between his hands; a squeeze of the air
pose('squeeze', LG.mid, { spine: [0.2, 0, 0], chest: [0.12, 0, 0], head: [0.12, 0, 0], lSh: [-1.35, 0, 0.35], lEl: [-2.3, 0, 0], rSh: [-1.35, 0, -0.35], rEl: [-2.3, 0, 0], hl: 'claw', hr: 'claw' });
pose('pop', LG.fwd, { hips: [0, 0.1, 0], spine: [0.3, 0, 0], chest: [0.12, 0, 0], head: [-0.2, 0, 0], lSh: [-1.5, 0, -0.2], lEl: [-0.45, 0, 0], rSh: [-1.5, 0, 0.2], rEl: [-0.45, 0, 0], hl: 'pinch', hr: 'pinch' });
// 동연: it comes up; the mouth wiped after
pose('gulp', LG.back, { hips: [0, 0, 0], spine: [-0.3, 0, 0], chest: [-0.22, 0, 0], neck: [-0.15, 0, 0], head: [-0.35, 0, 0], lSh: [-0.25, -0.5, 0.2], lEl: [-1.5, 0, 0], rSh: [-1.4, 0.3, 0.1], rEl: [-2.3, 0, 0], hl: 'flat', hr: 'flat' });
pose('mouthWipe', LG.tall, { spine: [0.05, 0, 0], chest: [0, 0.25, 0], head: [0, -0.25, 0], rSh: [-1.35, 0.6, 0.35], rEl: [-2.1, 0, 0], lSh: [0.1, 0, 0.25], lEl: [-0.4, 0, 0], hl: 'relax', hr: 'fist' });
// 주환: down on a knee, the fist in the floor
pose('floorHit', { hips: [0, 0.3, 0], spine: [0.95, 0.1, 0], chest: [0.42, 0.3, 0], head: [-0.9, -0.4, 0], rSh: [-1.0, 0, 0.0], rEl: [-0.02, 0, 0], lSh: [0.7, 0, 0.7], lEl: [-0.8, 0, 0], hl: 'fist', hr: 'fist',
  lHip: [-1.65, 0, 0.2], lKn: [1.75, 0, 0], rHip: [-0.1, 0, -0.15], rKn: [1.7, 0, 0], rAn: [0.6, 0, 0] });
// 앤드류: conducting the answer sheets
poseLR('conduct', LG.wide, { spine: [-0.05, 0.1, 0.05], chest: [-0.1, 0.2, 0], head: [-0.1, -0.2, 0], rSh: [-2.5, 0, -0.45], rEl: [-0.5, 0, 0], rHa: [0.4, 0, 0], lSh: [-0.9, 0, 0.9], lEl: [-0.8, 0, 0], hl: 'open', hr: 'open' });
P.dribbleLowL = mirror(P.dribbleLow);
// 홍찬: the phone aimed at them with both hands
pose('aim', LG.fwd, { hips: [0, 0.1, 0], spine: [0.15, 0, 0], chest: [0.05, 0, 0], head: [-0.05, 0, 0.1], lSh: [-1.55, 0, -0.12], lEl: [-0.4, 0, 0], rSh: [-1.6, 0, 0.12], rEl: [-0.3, 0, 0], rHa: [1.1, 0, 0], hl: 'grip', hr: 'grip' });
P.angleHn = Object.assign({}, P.winHn, LG.tall, { hips: [0, 0.2, 0.1], spine: [0, 0, -0.14], chest: [-0.05, 0.15, -0.04], head: [0.05, -0.2, 0.22], rSh: [-1.75, 0, -0.95] }); // another angle
// the stick swung at them, and brought down on the head
pose('rodSwing', LG.fwd, { hips: [0, 0.35, 0], spine: [0.2, 0.05, 0], chest: [0.05, 0.15, 0], head: [-0.2, -0.5, 0], rSh: [-1.39, -0.12, 0.24], rEl: [-0.36, 0, 0], rHa: [0.62, -0.67, -0.14], lSh: [-1.14, 0.23, -0.44], lEl: [-0.21, 0, 0], hl: 'grip', hr: 'grip' });
pose('rodDown', LG.fwd, { hips: [0, 0.1, 0], spine: [0.32, 0, 0], chest: [0.12, 0, 0], head: [-0.36, 0, 0], rSh: [-1.71, -0.16, 0.27], rEl: [-0.29, 0, 0], rHa: [0.73, -0.05, -0.16], lSh: [-1.54, -0.07, -0.44], lEl: [-0.18, 0, 0], hl: 'grip', hr: 'grip' });
// 코윤: the left palm held out for it; a finger at his temple
pose('receive', LG.tall, POCKET_R, { spine: [-0.05, 0, 0], chest: [-0.05, -0.2, 0], head: [-0.05, 0.2, 0.1], lSh: [-0.95, 0, 0.1], lEl: [-0.75, 0, 0], hl: 'up' });
pose('think', LG.tall, POCKET_R, { hips: [0, -0.1, 0], spine: [0.02, 0, 0], chest: [0, -0.15, 0], head: [0.05, 0.12, 0.12], lSh: [-1.42, 0.06, 1.15], lEl: [-2.4, 0, 0], hl: 'point' });
// 축구부: the whole leg drawn back, the arms out against it; and 규언's dainty one
pose('kickW', { hips: [0, -0.4, 0], spine: [0.3, 0, 0], chest: [0.08, -0.4, 0], head: [-0.15, 0.6, 0], rHip: [0.95, 0, -0.1], rKn: [1.55, 0, 0], rAn: [0.6, 0, 0], lHip: [-0.4, 0, 0.06], lKn: [0.7, 0, 0], hl: 'open', hr: 'open',
  lSh: [-1.2, 0, 0.9], lEl: [-0.4, 0, 0], rSh: [0.8, 0, -0.75], rEl: [-0.5, 0, 0] });
pose('girlW', { hips: [0, 0, 0.08], spine: [0.05, 0, -0.08], chest: [0, 0, 0], head: [0.15, 0, 0.18], rHip: [0.45, 0, 0.05], rKn: [1.5, 0, 0], rAn: [0.5, 0, 0], lHip: [-0.15, 0, -0.06], lKn: [0.3, 0, 0], lSh: [-0.9, 0.2, 0.25], lEl: [-2.1, 0, 0], rSh: [-0.9, -0.2, -0.25], rEl: [-2.1, 0, 0], lHa: [-0.6, 0, 0], rHa: [-0.6, 0, 0], hl: 'open', hr: 'open' });
pose('girlK', { hips: [0, 0.1, 0.05], spine: [-0.08, 0, 0], chest: [-0.05, 0, 0], head: [0.2, 0, 0.2], rHip: [-0.6, 0, 0.05], rKn: [0.2, 0, 0], rAn: [0.3, 0, 0], lHip: [0.02, 0, -0.04], lKn: [0.2, 0, 0], lSh: [-0.5, 0, 1.0], lEl: [-1.7, 0, 0], rSh: [-0.5, 0, -1.0], rEl: [-1.7, 0, 0], lHa: [-0.6, 0, 0], rHa: [-0.6, 0, 0], hl: 'open', hr: 'open' });
pose('hypeUp', LG.toes, { hips: [0, 0.1, 0], spine: [-0.12, 0, 0], chest: [-0.15, 0.1, 0], head: [-0.15, -0.1, 0], rSh: [-2.85, 0, -0.3], rEl: [-0.2, 0, 0], rHa: [1.25, 0, 0], lSh: [-1.9, 0, 0.9], lEl: [-1.5, 0, 0], hl: 'fist', hr: 'cup', lHip: [-0.8, 0, 0.1], lKn: [1.2, 0, 0] }); // the ball held up as he jumps
// 자홈: singing from one hip to the other; the swing of 제로투 put into them
P.singSway = Object.assign({}, P.singFist, { hips: [0, 0.2, -0.16], spine: [-0.06, 0, 0.18], chest: [-0.12, 0.1, 0], head: [-0.25, 0, -0.18], lHip: [-0.25, 0, 0.16], lKn: [0.5, 0, 0] });
pose('hipHit', { hips: [0, 1.0, 0.3], spine: [0.05, -0.2, -0.3], chest: [0, -0.35, -0.1], head: [0.05, -0.5, 0.2], lSh: [-0.6, 0, 0.9], lEl: [-1.3, 0, 0], rSh: [-1.6, 0, -1.4], rEl: [-1.8, 0, 0], hl: 'open', hr: 'open', lHip: [-0.1, 0, -0.1], lKn: [0.55, 0, 0], rHip: [-0.25, 0, -0.35], rKn: [0.35, 0, 0] });
// 은우: a salute; marching on the spot
pose('salute', LG.tall, { hips: [0, 0, 0], spine: [-0.05, 0, 0], chest: [-0.12, 0, 0], head: [-0.05, 0, 0], rSh: [-1.34, 0.42, -1.05], rEl: [-2.09, 0, 0], rHa: [0.31, -0.24, 0.33], lSh: [0.02, 0, 0.06], lEl: [-0.05, 0, 0], hl: 'flat', hr: 'flat', lHip: [0, 0, 0.03], lKn: [0, 0, 0], rHip: [0, 0, -0.03], rKn: [0, 0, 0] });
poseLR('march', { hips: [0, 0.1, 0], spine: [-0.05, 0, 0], chest: [-0.1, -0.12, 0], head: [-0.05, 0.05, 0], lSh: [-1.35, 0, 0.05], lEl: [-0.15, 0, 0], rSh: [0.6, 0, -0.08], rEl: [-0.1, 0, 0], hl: 'fist', hr: 'fist', rHip: [-1.45, 0, -0.04], rKn: [1.45, 0, 0], lHip: [0, 0, 0.04], lKn: [0.02, 0, 0] });
// a domain gathering: the sign, sunk down into the legs; and 폭식 모드's other fist on the chest
{ const R = { rSh: [-0.71, 0.72, -0.06], rEl: [-1.1, 0, 0], rHa: [-0.45, 0.6, -0.5] }; P.seal = Object.assign({}, P.sign, { chest: [-0.03, 0, 0], head: [0.05, 0, 0] }, R, mirror(R), { hl: 'point', hr: 'point' }); } // the hands put together in front of the chest (sign has them before the face)
P.signLow = Object.assign({}, P.seal, LG.wide, { spine: [0.26, 0, 0], chest: [0.12, 0, 0], head: [-0.05, 0, 0] });
P.reign = Object.assign({}, P.spread, { spine: [-0.06, 0, 0], chest: [-0.14, 0, 0], neck: [0, 0, 0], head: [0.04, 0, 0], lSh: [-0.25, 0, 0.95], rSh: [-0.25, 0, -0.95], hl: 'claw', hr: 'claw' }); // standing in his domain
// down on one knee with the shin along the floor; the fists brought down, the back foot's toes on the ground
P.knee = Object.assign({}, P.kneel, { lHip: [-1.57, 0, 0.12], lKn: [1.6, 0, 0], lAn: [-0.05, 0, 0], rHip: [0.12, 0, -0.1], rKn: [1.5, 0, 0], rAn: [0.75, 0, 0] });
P.slamDown = Object.assign({}, P.smashDown, { rHip: [0.02, 0, -0.2], rKn: [1.3, 0, 0], rAn: [-0.3, 0, 0] });
P.beatR = mirror(P.beatL);

/* ---------- STRIKE: [run-up poses], one entry a beat of MELEE's (null: carry on), how each contact lands, what he does after; gap: how far off he stops (1), so that two heads bent toward each other don't meet ---------- */
const IO = EASE.inOut;
const STRIKE = {
  strike: { wind: 'axeUp', b: [[['axeUp', 95, IO, { q: 0.5 }]], [['axeHit', 58, null, { q: -0.8 }]], [['axeSide', 85, IO]], [['axeSwing', 58]]], how: ['down', 'r'], after: [['axeThru', 130], ['axeRest', 170, IO]] },
  slash: { wind: 'shinW', b: [[['shinW', 78, IO]], [['shin', 52]], [['shinWL', 70, IO, { q: 0.4 }]], [['shinL', 52]], [['shinW', 70, IO, { q: 0.4 }]], [['shin', 58]]], how: ['low', 'low', 'low'], after: [['shinW', 100], ['huff', 90, null, { q: -1 }]] },
  blunt: { wind: 'lipstick', b: [[['lipstick', 110], ['sassy', 90, IO]], [['slapW', 80, IO]], [['slap', 60, null, { lean: 0.8 }]]], how: ['r'], after: [['slapF', 120], ['sassy', 170, IO]] },
  butt: { wind: 'cheekWind', b: [[['cheekWind', 95, IO]], [['cheekHit', 58, null, { lean: 1 }]], [['cheekWindL', 85, IO]], [['cheekHitL', 58, null, { lean: 1.2 }]]], how: ['r', 'l'], after: [['headUp', 170, IO]] },
  fist: { gap: 1.2, wind: 'hookW', b: [[['hook', 41]], [['gutL', 41]], [['hay', 64, null, { lean: 0.8 }]]], how: ['r', 'gut', 'r'], after: [['hayF', 120], ['guard', 160, IO]] },
  mstrike: { wind: 'pokeW', b: [[['poke', 47]], [['pokeW', 78, IO]], [['poke', 58, EASE.back, { lean: 1 }]]], how: ['up', 'up'], after: [['pokeW', 120], ['shrug', 150, IO]] },
  rod: { wind: 'slapW', b: [[['slap', 50]], [['slapL', 50]], [['slapW', 72, IO]], [['slap', 60, null, { lean: 0.6 }]]], how: ['r', 'l', 'r'], after: [['slapF', 110], ['wipe', 150, IO]] },
  gfist: { gap: 1.2, wind: 'gutWL', b: [[['gutL', 47]], [['shove', 47]], [['bellyHit', 64, null, { lean: 1.4, q: 0.6 }]]], how: ['gut', 'push', 'push'], after: [['bellyPat', 220, IO, { q: -0.7 }]] },
  jfist: { gap: 1.3, wind: 'flex', b: [[['flex', 60], ['gutWL', 62, IO]], [['gutL', 50]], [['gut', 50]], [['gutWL', 68, IO]], [['gutL', 64, null, { lean: 1, q: -0.5 }]]], how: ['gut', 'gut', 'gut'], after: [['gutFL', 120], ['flex', 160, IO, { q: 0.6 }]] },
  pen: { gap: 1.3, wind: 'stabW', b: [[['stab', 43]], [['stabW', 60, IO]], [['stabLow', 43]], [['stab', 60, null, { lean: 1 }]]], how: ['r', 'gut', 'up'], after: [['stabW', 110], ['note', 150, IO]] },
  dribble: { gap: 1.3, wind: 'dribbleLow', b: [[['dribbleLow', 60, null, { tw: 1.5 }], ['elbowWL', 45, IO]], [['elbowL', 51]], [['elbow', 64, null, { lean: 0.8 }]]], how: ['gut', 'l', 'r'], after: [['elbowF', 120], ['dribbleLow', 160, IO]] },
  stick: { gap: 1.5, wind: 'axeSide', b: [[['axeSide', 85, IO]], [['rodSwing', 58]], [['axeUp', 94, IO, { q: 0.5 }]], [['rodDown', 62, null, { q: -0.7 }]]], how: ['r', 'down'], after: [['axeRest', 90], ['selfie', 150, IO]] },
  tap: { gap: 1.05, wind: 'yawn', b: [[['yawn', 100], ['lazyW', 75, IO]], [['lazy', 58]]], how: ['r'], after: [['pockets', 200, IO]] },
  jab: { gap: 1.2, wind: 'guard', b: [[['jabL', 47]], [['hookWL', 51, IO]], [['gutL', 47]], [['upFL', 60, null, { q: 1.2 }]]], how: ['l', 'gut', 'up'], after: [['upFL', 90], ['guard', 160, IO]] },
  counter: { gap: 1.1, wind: 'hookWL', b: [[['hookWL', 51, IO]], [['hookL', 51, null, { lean: 0.8 }]]], how: ['l'], after: [['hookFL', 110], ['guard', 160, IO]] },
  liftG: { gap: 1.45, wind: 'settle', b: [[['juggle', 51]], [['settle', 40]], [['juggleL', 51]], [['settle', 40]], [['juggle', 51]], [['settle', 40]], [['juggleL', 51]], [['settle', 40]], [['juggle', 51]], [['kick', 68, null, { lean: 0.8 }]]],
    b0: [[['juggle', 110]], [['daze', 170, IO]], [['kick', 68]]], how: ['gut', 'gut', 'gut', 'gut', 'gut', 'gut'], after: [['kickF', 110], ['stagger', 150, IO]] },
  liftJ: { gap: 1.45, wind: 'settle', b: [[['juggle', 68]], [['settle', 58]], [['juggleL', 68]], [['settle', 58]], [['juggle', 68]], [['kick', 62, null, { lean: 0.8 }]]], how: ['gut', 'gut', 'gut', 'gut'], after: [['kickF', 120], ['pockets', 170, IO]] },
  hairWhip: { gap: 1.15, wind: 'hairW', b: [[['hairW', 94, IO, { q: 0.6 }]], [['hair', 58, null, { tw: 2 }]], [['hairWL', 80, IO, { q: 0.5 }]], [['hairL', 58, null, { tw: -2.4 }]]], how: ['r', 'l'], after: [['hairW', 160, IO], ['guard', 120, IO]] },
  megaphone: { gap: 1.4, wind: 'megaT', b: [[['megaT', 45], ['bonkW', 48, IO]], [['megaD', 58]], [['bonkW', 80, IO]], [['megaD', 58, null, { q: -0.8 }]]], how: ['down', 'down'], after: [['bonk', 130], ['megaT', 150, IO]] },
  gPunch: { gap: 1.2, wind: 'guard', b: [[['crossW', 94, IO]], [['cross', 58, null, { lean: 0.6 }]], [['hookWL', 80, IO]], [['hookL', 58, null, { lean: 0.6 }]]], how: ['r', 'l'], after: [['hookFL', 110], ['guard', 170, IO]] },
  gKick: { gap: 1.4, wind: 'guard', b: [[['chamber', 94, IO]], [['kick', 58, null, { lean: 0.6 }]], [['rhW', 80, IO]], [['rh', 58]]], how: ['push', 'r'], after: [['rhF', 120], ['guard', 170, IO]] },
  gShoulder: { gap: 1.05, wind: 'spring', b: [[['shldW', 94, IO, { q: -0.8 }]], [['shld', 58, null, { lean: 1.4 }]], [['elbowWL', 80, IO]], [['elbowL', 58]]], how: ['push', 'l'], after: [['elbowFL', 110], ['guard', 170, IO]] },
  gFlying: { gap: 1.4, wind: 'spring', b: [[['spring', 94, IO, { q: -1 }]], [['flyKick', 58, null, { hop: [0.45, 190] }]], [['chamberL', 80, IO]], [['flyKickL', 58, null, { hop: [0.55, 240] }]]], how: ['push', 'push'], after: [['reach', 100], ['brake', 130, null, { q: -1 }]] },
  jmToe: { gap: 1.45, wind: 'settle', b: [[['juggleL', 61]], [['settle', 49]], [['juggle', 61]], [['settle', 24], ['kickW', 25, IO]], [['kick', 62, null, { lean: 0.9, q: 0.4 }]]], how: ['gut', 'gut', 'gut'], after: [['kickF', 110], ['passF', 170, IO]] }, // (V7.3) 중민
  ymBag: { gap: 1.5, wind: 'bagW', b: [[['bagW', 85, IO, { tw: -1.5 }]], [['bagS', 58, null, { lean: 0.6, tw: 2 }]], [['bagUp', 94, IO, { q: 0.6 }]], [['bagD', 62, null, { q: -0.8, lean: 0.6 }]]], how: ['r', 'down'], after: [['bagD', 110], ['stanceYm', 180, IO]] } // (V7.5) 용민
};
// how each of them gets away again: in the air, and coming down (the rest: hopAway, brake)
const HOP = { panda: ['spread', 'land'], nanami: ['sassy', 'land'], yuta: ['huff', 'brake'], chaeho: ['pockets', 'settle'], jaegyuJ: ['settle', 'settle'], jogo: ['flex', 'land'], geto: ['spread', 'land'], jahom: ['hairW', 'brake'], hongchan: ['selfie', 'land'] };
