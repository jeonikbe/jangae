'use strict';
/* ---------- the fighter ---------- */
const GIANT_SIZE = 1.75; // 홍림's 우유 원샷: this much bigger than his (small) self
const _calm = new Float64Array(22); // what a body is compared by from frame to frame (still)
class Fighter {
  constructor(id) {
    this.id = id; this.s = SPEC[id]; this.kind = this.s.kind || 'human';
    const fid = this.s.faceId || id; this.faceId = fid; // 대하율 wears 하율's face
    if (FACE_META && FACE_META[fid] && FACE_META[fid].skin) this.s = Object.assign({}, this.s, { skin: new THREE.Color(FACE_META[fid].skin).getHex() });
    this.root = new THREE.Group(); scene.add(this.root);
    // sway sits between the root and the body: the lean of a dash, the recoil of a blow and the squash of a landing all
    // happen here, so the poses, the knock-back spin and the lying body (which turn `body`) never fight with them
    this.sway = new THREE.Group(); this.root.add(this.sway);
    this.body = new THREE.Group(); this.sway.add(this.body);
    const B = this.s.build || {}; this.B = { h: B.h || 1, sh: B.sh || 1, arm: B.arm || 1, leg: B.leg || 1 };
    this.baseH = this.B.h; this.sizeTo = 1;
    this.body.scale.setScalar(this.B.h);
    this.j = {}; this.mats = []; this.marks = []; this.hand = {}; this.props = {}; this.prop = null; this.skirt = null; this.links = null; this.tails = null; this.dyn = null; this.skinList = null; this.half = null; this.fin = null; this.skins = null;
    this.outM = outlineMat(); OUTM = this.outM;
    if (this.kind === 'spirit') this.buildSpirit(); else this.build();
    this.liteOn = false;
    if (this.kind === 'spirit') { // merge the static pieces of each moving part
      const units = Object.values(this.j), stops = new Set(units); this.units = units;
      for (const u of units) bakeUnit(u, stops);
    } else { this.rigBones(); this.rigBake(); } // (V7.2) one skin over all of them (rig.js)
    OUTM = OUT;
    this.height = (this.kind === 'spirit' ? 2.15 : 2.02) * this.B.h;
    this.mass = this.kind === 'human' ? 1 : 3;
    this.pose = fullPose(P[this.s.stance]); this.anim = null; this.base = P[this.s.stance];
    this.yaw = 0; this.face = null; this.lockYaw = null;
    this.hold = false; this.down = false; this.moveW = 0; this.phase = 0; this.prev = new V3(); this.vel = new V3();
    this.flashV = 0; this.flashC = new THREE.Color(0xffffff); this.jit = 0; this.dazed = false; this.glowEyes = 0;
    this.aura = null; this.auraT = 0; this.exprT = 0; this.hover = this.kind === 'spirit' ? 0.35 : 0; this.alpha = 1;
    // springs (value, speed): lx / lz lean forward and sideways, sq squash (−) and stretch (+), wh the whip of chest and head,
    // tw the twist of the trunk when a blow comes in from the side (V50.1)
    this.spr = { lx: 0, lxv: 0, lz: 0, lzv: 0, sq: 0, sqv: 0, wh: 0, whv: 0, tw: 0, twv: 0 }; this.prevY = 0;
    // V50.1 (motion.js): the head and hands trailing on springs, a little thing of their own now and then, the winners' celebration
    this.fol = null; this.folSnap = true; this.fid = null; this.fidT = rnd(2, 6); this.cheer = null; this.plantOff = 0; this.plantKO = false; this.plantKeep = 0;
    // (V7.2) where each foot stands, the stride (rig.js), the last blow taken, how much the eyes are on the enemy
    this.foot = { l: { t: -1 }, r: { t: -1 } }; this.gait = { run: 0, duty: 0.6, span: 0.4, dx: 0, dz: 1 }; this.hit = null; this.lookW = 0; this.lookX = 0; this.lookY = 0;
    this.seed = [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 628 / 100; // everyone breathes on their own beat
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: TEX.shadow, transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.setScalar(this.B.h); scene.add(this.shadow);
    const col = FXC(id);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.ring.rotation.x = -Math.PI / 2; scene.add(this.ring);
    this.ringOn = 0;
    if (this.s.prop) this.setProp(this.s.prop);
  }
  mat(c, extra) { const m = toonRim(c, extra); this.mats.push(m); return m; } // (V5.3) with the rim light
  G(name, parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); this.j[name] = g; return g; }
  get pos() { return this.root.position; }
  chestPos(out) { return this.j.chest.getWorldPosition(out || new V3()).add(new V3(0, 0.16 * this.B.h, 0)); }
  headPos(out) { return this.headC.getWorldPosition(out || new V3()); }
  handPos(side, out) { return this.hand[side || 'r'].getWorldPosition(out || new V3()); }
  tipPos(out) { // the end of whatever is in the right hand
    const p = this.prop && this.props[this.prop];
    if (!p) return this.handPos('r', out);
    p.updateWorldMatrix(true, false);
    return p.localToWorld((out || new V3()).set(0, 0, this.prop === 'hammer' ? 0.26 : this.prop === 'dagger' ? 0.36 : this.prop === 'staff' ? 1.0 : 0.85));
  }
  forward() { return new V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  setProp(name) {
    const p = this.props[name];
    if (p && p.userData.make) { const o = OUTM; OUTM = this.outM; p.userData.make(); OUTM = o; p.userData.make = null; if (this.alpha < 0.999) { const a = this.alpha; this.alpha = -1; this.setAlpha(a); } } // (its new materials are as faded as he is)
    for (const [k, g] of Object.entries(this.props)) g.visible = k === name;
    this.prop = this.props[name] ? name : null;
    this.links = this.prop === 'staff' ? this.props.staff.userData.links : null;
  }
  // 홍림's 우유 원샷: he grows into a giant (instant: no growing, e.g. a skip or a new fight)
  setGiant(on, instant) {
    on = !!on;
    if (on === !!this.giant && !instant) return;
    this.giant = on; this.sizeTo = on ? GIANT_SIZE : 1;
    if (instant) this.applySize(this.sizeTo);
  }
  applySize(k) { this.B.h = this.baseH * k; this.body.scale.setScalar(this.B.h); this.height = 2.02 * this.B.h; }
  to(pose, ms, ease) {
    if (this.anim) this.anim.res();
    if (this.fid) this.fid.cut = true; // a real move ends a little thing of their own
    if ((ms || 200) < 40) this.folSnap = true; // a jump straight into a pose: nothing trails behind it
    let via = null, d = Math.max(0.001, (ms || 200) / 1000); const due = d; // (due: whoever waits for the pose waits no longer than asked)
    if (!REDUCE && this.half && d > 0.04) { // (V7.2) a blow is taken by how it came; from the floor he gets up over one knee
      const was = this.anim ? null : this.at;
      if (pose === P.hitBack || pose === P.fly || (pose === P.land && was === 'fly')) pose = this.taken(pose);
      if (pose === this.base && this.at === 'down') { via = P.rise; d = Math.max(d, 0.56); } else if (pose === this.base && this.at === 'hit') d = Math.max(d, 0.4);
      this.at = pose === P.landHard ? 'down' : FLY.has(pose) ? 'fly' : HIT.has(pose) ? 'hit' : null;
    }
    if (pose && pose.free && this.prop) { this.propOff = this.prop; this.setProp(null); } else if (this.propOff && pose === this.base) { if (!this.prop) this.setProp(this.propOff); this.propOff = null; } // both hands empty for this one
    const full = fullPose(pose), e = ease || EASE.out;
    return new Promise(res => {
      this.anim = { from: fullPose(this.pose), to: full, t: 0, d, ease: e, res, due, home: pose === this.base };
      if (via) { this.anim.to = fullPose(via); this.anim.d = d * 0.45; this.anim.ease = EASE.inOut; this.anim.next = { to: full, d: d * 0.55, ease: EASE.inOut }; }
    });
  }
  // which way the body goes with a blow (hitReact kept where it came from): thrown forward from behind, spun from the side,
  // and from the front the head snaps back or the belly folds, not the same one twice running
  taken(pose) {
    const h = this.hit || { x: 0, z: -1, p: 1, n: 0 };
    if (pose === P.land) return P.landHard;
    if (pose === P.fly) return h.z > 0.4 ? P.flyF : h.x > 0.45 ? P.flyL : h.x < -0.45 ? P.flyR : P.fly;
    if (h.z > 0.45) return P.hitArch;
    if (Math.abs(h.x) > 0.6) return h.x > 0 ? P.hitSpinL : P.hitSpin;
    const L = h.p < 0.8 ? [P.hitHead, P.hitHeadL] : [P.hitGut, P.hitHead, P.hitBack, P.hitHeadL]; return L[(h.n = (h.n || 0) + 1) % L.length];
  }
  stance(ms) { return this.to(this.base, ms || 260, EASE.inOut); }
  expr(name, ms) {
    if (!this.faceMat) return;
    this.faceMat.map = this.faceTex[name] || this.faceTex.normal; this.exprT = (ms || 700) / 1000;
    if (this.photoMat) this.photoMat.color.set(name === 'hurt' ? 0xffd2d2 : 0xffffff);
  }
  koFace() { if (this.faceMat) this.faceMat.map = this.faceTex.ko; if (this.photoMat) this.photoMat.color.setRGB(0.62, 0.6, 0.66); }
  flash(c, v) { this.flashC.set(c || 0xffffff); this.flashV = v || 1; }
  // fade the whole body (spirits appearing, shikigami sinking back into the shadow)
  setAlpha(a) {
    if (Math.abs(a - this.alpha) < 0.001) return;
    this.alpha = a;
    const fade = a < 0.999;
    for (const m of this.mats.concat(this.skinInk ? [this.outM, this.skinInk] : [this.outM])) {
      if (m.userData.baseT === undefined) { m.userData.baseT = m.transparent; m.userData.baseO = m.opacity; }
      const t = fade || m.userData.baseT;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.opacity = m.userData.baseO * a; m.depthWrite = a > 0.5;
    }
    if (this.faceMat) this.faceMat.opacity = a;
    if (this.photoMat) this.photoMat.opacity = a;
    if (this.extraMats) for (const m of this.extraMats) { if (m.transparent !== fade) { m.transparent = fade; m.needsUpdate = true; } m.opacity = a; }
    this.root.visible = a > 0.01;
  }
  reset(x, z) {
    this.calmT = 0; this.sway.frozen = false;
    this.root.position.set(x, this.hover, z); this.body.rotation.set(0, 0, 0); this.body.position.set(0, 0, 0);
    for (const k in this.spr) this.spr[k] = 0;
    this.sway.rotation.set(0, 0, 0); this.sway.scale.set(1, 1, 1); this.prevY = 0;
    this.st = null; this.wearyK = 0; if (this.dizzy) this.dizzy.visible = false; if (this.birds) this.birds.visible = false;
    if (this.dyn) for (const d of this.dyn) d.snap = true;
    this.folSnap = true; this.fid = null; this.fidT = rnd(2, 6); this.cheer = null; this.at = null; this.propOff = null; this.foot.l.set = this.foot.r.set = false; this.lookW = this.lookX = this.lookY = 0; this.plantKO = false; this.plantKeep = 0; this.koDue = false;
    this.pose = fullPose(this.base); this.anim = null; this.down = false; this.hold = false; this.dazed = false; this.lockYaw = null;
    this.flashV = 0; this.jit = 0; this.aura = null; this.glowEyes = 0; this.prev.copy(this.root.position); this.moveW = 0; this.noWalk = false;
    if (this.faceMat) this.faceMat.map = this.faceTex.normal;
    if (this.photoMat) this.photoMat.color.set(0xffffff);
    if (this.panda && this.form !== 'panda') this.setForm('panda');
    this.exprT = 0;
    if (this.s.prop) this.setProp(this.s.prop); else this.setProp(null);
    for (const m of this.mats) m.emissive.setRGB(0, 0, 0);
    this.root.visible = true; this.shadow.visible = true; this.ring.visible = true;
  }
  // a blow lands from `dir` (world, pointing the way the force goes): the body rocks away from it, chest and head whip, a beat of squash
  hitReact(dir, power) {
    if (this.down || REDUCE) return;
    const k = clamp(power === undefined ? 1 : power, 0.15, 2.4) / (this.mass > 1 ? 1.7 : 1);
    const l = tmpV2.copy(dir).setY(0); if (l.lengthSq() < 1e-6) return;
    l.normalize().applyAxisAngle(UPV, -this.yaw);
    const S = this.spr;
    S.lxv += l.z * k * 2.1; S.lzv -= l.x * k * 2.1; S.whv += l.z * k * 4.6; S.sqv -= k * 0.75;
    S.twv += l.x * k * 3.2; // from the side, the trunk turns with it
    const h = this.hit || (this.hit = { n: Math.floor(rnd(0, 4)) }); h.x = l.x; h.z = l.z; h.p = k; // for the pose that follows (taken)
    if (Math.abs(l.x) < 0.3) { h.s = -(h.s || 1); S.twv += h.s * k * 1.5; S.lzv += h.s * k * 0.7; } // straight on: a little to one side, then to the other
    this.lookW = Math.min(this.lookW, 0.25); // his eyes come back to the enemy a moment later
    if (this.fid) this.fid.cut = true;
  }
  // a push on the squash spring (−: flatter, +: taller), for jumps and wind-ups
  squash(v) { if (!REDUCE) this.spr.sqv += v; }
  hide() { this.root.visible = false; this.shadow.visible = false; this.ring.visible = false; this.ringOn = 0; }
  show(at, yaw) { this.reset(at.x, at.z); this.yaw = yaw || 0; this.root.rotation.y = this.yaw; this.alpha = -1; this.setAlpha(1); }
  get on() { return this.root.visible; }
  mouthPos(out) { return this.headPos(out); }
  // lean follows the body's speed (and overshoots when it stops), the squash answers a landing; all of it settles by itself
  springs(dt) {
    const S = this.spr;
    if (dt <= 0) return;
    if (REDUCE || this.down) { for (const k in S) S[k] = 0; this.prevY = Math.max(0, this.root.position.y - this.hover); return; }
    const y = Math.max(0, this.root.position.y - this.hover), air = y > 0.05;
    if (this.prevY > 0.07 && y <= 0.02 && this.kind !== 'spirit') S.sqv -= clamp((this.prevY / dt) * 0.09, 0.45, 2.3) / (this.mass > 1 ? 1.5 : 1); // touch-down
    this.prevY = y;
    const l = tmpV2.copy(this.vel).applyAxisAngle(UPV, -this.yaw);
    const k = air ? 0.35 : 1, inv = 1 / this.B.h;
    const tx = clamp(l.z * inv * 0.022, -0.17, 0.2) * k, tz = clamp(-l.x * inv * 0.026, -0.17, 0.17) * k;
    const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n;
    for (let i = 0; i < n; i++) {
      S.lxv += (-150 * (S.lx - tx) - 15 * S.lxv) * h; S.lx += S.lxv * h;
      S.lzv += (-150 * (S.lz - tz) - 15 * S.lzv) * h; S.lz += S.lzv * h;
      S.sqv += (-320 * S.sq - 19 * S.sqv) * h; S.sq += S.sqv * h;
      S.whv += (-230 * S.wh - 15 * S.whv) * h; S.wh += S.whv * h;
      S.twv += (-200 * S.tw - 13 * S.twv) * h; S.tw += S.twv * h;
    }
  }
  // V50.1: standing about in a fight, now and then a little thing of their own (motion.js FIDGET). Anything real ends it:
  // a move, a blow, a step, someone else starting something. Returns what is playing (its weight in .w) or null.
  fidget(dt) {
    const list = FIDGET[this.id], st = this.st;
    const free = !!list && !REDUCE && !!st && !st.stun && !st.burn && !st.rest && !st.weary && FIDGET_OK && !this.hold && !this.down && !this.anim
      && !this.dazed && !this.trance && this.moveW < 0.05 && this.foot.l.t < 0 && this.foot.r.t < 0 && this.alpha > 0.99 && this.root.position.y < this.hover + 0.02;
    let f = this.fid;
    if (!f) {
      if (!free || dt <= 0) return null;
      this.fidT -= dt;
      if (this.fidT > 0) return null;
      f = this.fid = { g: pick(list), t: 0, w: 0, cut: false, cw: 1 };
      if (f.g.fx) f.g.fx(this);
    }
    if (!free) f.cut = true;
    f.t += dt;
    const [a, b, c] = f.g.d;
    let w = f.t < a ? EASE.inOut(f.t / a) : f.t < a + b ? 1 : f.t < a + b + c ? 1 - EASE.inOut((f.t - a - b) / c) : 0;
    if (f.cut) { f.cw = Math.min(f.cw, f.w) * Math.exp(-dt * 16); w = Math.min(w, f.cw); }
    f.w = w;
    if (f.t >= a + b + c || (f.cut && w < 0.01)) { this.fid = null; this.fidT = rnd(5, 10); return null; }
    return f;
  }
  /* (V8.1) 최적화 모드: a body nothing has stirred for a second keeps the pose it stands in. Its joints, feet, fingers and bones (most of what a
     body costs a frame) are not worked out again until something about it changes: a pose asked for, a step, a turn, the enemy its eyes are on,
     what it holds, its size … (the numbers below). core.js leaves a frozen branch alone, and rig.js its bones */
  still(dt) {
    const p = this.root.position, b = this.body.position, r = this.body.rotation, k = this.body.scale, f = this.face, N = _calm, V = this.calmV || (this.calmV = new Float64Array(N.length).fill(NaN));
    N[0] = p.x; N[1] = p.y; N[2] = p.z; N[3] = this.yaw; N[4] = this.lockYaw === null ? 99 : this.lockYaw; N[5] = b.x; N[6] = b.y; N[7] = b.z; N[8] = r.x; N[9] = r.y; N[10] = r.z; N[11] = k.x; N[12] = k.y; N[13] = k.z;
    N[14] = f ? f.x : 99; N[15] = f ? f.z : 99; N[16] = f ? heightAt(f) : 0; N[17] = this.sizeTo; N[18] = this.glowEyes; N[19] = this.alpha; N[20] = this.plantKeep;
    N[21] = (this.down ? 1 : 0) + (this.hold ? 2 : 0) + (this.trance ? 4 : 0) + (this.noWalk ? 8 : 0) + (this.plantKO ? 16 : 0) + (this.dressLvl || 0) * 32 + (this.form === 'gorilla' ? 1024 : 0);
    let same = !this.anim && !this.amberOn && !this.dazed && !(this.jit > 0) && !(this.links && this.flail) && this.calmP === this.prop && this.calmO === this.pose;
    for (let i = 0; i < N.length; i++) if (!(Math.abs(V[i] - N[i]) < 1e-4)) { same = false; V[i] = N[i]; }
    this.calmP = this.prop; this.calmO = this.pose;
    this.calmT = same ? (this.calmT || 0) + dt : 0;
    return (this.sway.frozen = this.calmT > 1);
  }
  update(dt, rt) {
    if (!this.root.visible) return;
    if (this.liteOn !== LITE) this.setLiteBody(LITE);
    if (!LITE) { this.sway.frozen = false; this.move(dt, rt); } else if (!this.still(dt)) this.move(dt, rt);
    this.showOn(dt, rt);
  }
  // the pose of this frame: the joints, the walk, the feet on the floor, the loose things
  move(dt, rt) {
    if (this.anim) {
      const a = this.anim; a.t += dt;
      if (a.t >= a.due) { a.due = Infinity; a.res(); }
      const p = Math.min(1, a.t / a.d), chain = !REDUCE && a.d > 0.03;
      for (const j of JOINTS) {
        // V50.1: down the body in order (motion.js LEAD): the hips lead, the hands come in last
        const L = chain ? (a.home && LOOK_J.has(j) ? 0.4 : LEAD[j] || 0) : 0; // (V7.2) back to the stance: the eyes find the enemy first
        const e = a.ease(L > 0 ? Math.min(1, p / (1 - L)) : L < 0 ? Math.max(0, (p + L) / (1 + L)) : p);
        const f0 = a.from[j], t0 = a.to[j], o = this.pose[j];
        o[0] = f0[0] + (t0[0] - f0[0]) * e; o[1] = f0[1] + (t0[1] - f0[1]) * e; o[2] = f0[2] + (t0[2] - f0[2]) * e;
      }
      if (p >= 1) {
        if (a.next) this.anim = { from: fullPose(this.pose), to: a.next.to, t: a.t - a.d, d: a.next.d, ease: a.next.ease, res: a.res, due: a.due - a.d, home: a.home };
        else { this.anim = null; a.res(); }
      }
    }
    if (dt > 0) {
      this.vel.subVectors(this.root.position, this.prev).divideScalar(dt); this.vel.y = 0;
      this.prev.copy(this.root.position);
    }
    const spd = this.vel.length() / this.B.h;
    this.springs(dt);
    const legs = this.kind !== 'spirit';
    const wantW = !legs || this.down || this.noWalk || this.root.position.y > this.hover + 0.05 ? 0 : clamp((spd - 0.3) / 0.6, 0, 1);
    if (dt > 0) this.moveW = lerp(this.moveW, wantW, 1 - Math.exp(-dt * (wantW < this.moveW ? 20 : 14)));
    const GT = gaitOf(this.id), R = this.gait;
    if (dt > 0 && legs && wantW > 0) { // (V7.2) the stride: which way over the floor, and how quick the feet are for it (rig.js gaitFoot)
      const c = Math.cos(this.yaw), n = Math.sin(this.yaw), v = this.vel, k = 1 / Math.max(1e-6, spd * this.B.h), tx = (v.x * c - v.z * n) * k, tz = (v.x * n + v.z * c) * k, q = this.moveW < 0.06 ? 1 : 1 - Math.exp(-dt * 14);
      R.dx = lerp(R.dx, tx, q); R.dz = lerp(R.dz, tz, q); const m = Math.hypot(R.dx, R.dz) || 1; if (m > 1) { R.dx /= m; R.dz /= m; }
      if (this.moveW < 0.12 && !this.going) { this.going = true; const L = this.foot.l, r = this.foot.r; this.phase = (L.x - r.x) * v.x + (L.z - r.z) * v.z >= 0 ? Math.PI / 2 : -Math.PI / 2; } // the foot left behind goes first
      const was = Math.sin(this.phase - Math.PI / 2); this.phase = (this.phase + dt * TAU * this.gaitPace(spd, GT)) % TAU;
      if (GT.thud && !REDUCE && this.moveW > 0.4 && was * Math.sin(this.phase - Math.PI / 2) < 0) this.spr.sqv -= GT.thud; // a heavy one comes down on each foot
    } else if (this.moveW < 0.05) this.going = false;
    let turn = 0; // how far round the enemy still is
    if (this.face && !this.down) {
      const dx = this.face.x - this.root.position.x, dz = this.face.z - this.root.position.z;
      const want = this.lockYaw !== null ? this.lockYaw : Math.atan2(dx, dz);
      let d = want - this.yaw; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      this.yaw += d * (1 - Math.exp(-dt * 10)); turn = d;
    }
    this.root.rotation.y = this.yaw;
    const w = this.moveW, ph = this.phase, sw = Math.sin(ph), cw = Math.cos(ph), run = R.run, fw = R.dz; // sw 1: the left foot landing in front, −1: the right
    const life = this.down || REDUCE ? 0 : (1 - w) * (this.anim ? 0.45 : 1);
    // a little thing of their own, and the winners' celebration (motion.js)
    const fg = this.fidget(dt), gp = fg ? fg.g.pose : null, gw = fg ? fg.w : 0;
    let osc = null;
    if (fg && fg.g.osc) { osc = {}; for (const [jn, ax, size, fr, phs] of fg.g.osc) { const o = osc[jn] || (osc[jn] = [0, 0, 0]); o[ax] += size * Math.sin(fg.t * fr + (phs || 0)); } }
    if (this.cheer && (REDUCE || this.down || !this.hold)) { if (this.cheer.s === 'hop') this.root.position.y = this.hover; this.cheer = null; }
    const ch = this.cheer ? cheerPose(this, dt) : null;
    const tw = this.down ? 0 : clamp(this.spr.tw, -0.5, 0.5);
    const fol = REDUCE ? null : this.fol || (this.fol = {}), snap = this.folSnap; this.folSnap = false;
    // nearly done (st.weary, from the engine's snapshot): the breath comes faster and deeper and the body sags a little
    this.wearyK = lerp(this.wearyK || 0, this.st && this.st.weary && !this.hold ? 1 : 0, 1 - Math.exp(-dt * 3));
    const wk = this.wearyK;
    this.brT = (this.brT === undefined ? this.seed : this.brT) + dt * (2.1 + 1.7 * wk);
    const br = Math.sin(this.brT) * (1 + 1.4 * wk), drift = Math.sin(rt * 0.63 + this.seed * 1.7), wh = this.down ? 0 : clamp(this.spr.wh, -0.55, 0.55);
    // (V7.2) the weight moving over the feet (motion.js IDLE; they stay where they are: rig.js stand)
    const ID = idleOf(this.id), idT = this.brT / 2.1 * ID.rate, ids = Math.sin(idT), idc = Math.cos(idT * 2), idK = life * (1 - 0.5 * wk);
    const swayV = this.swayV || (this.swayV = [0, 0, 0]);
    swayV[0] = ID.sway * ids * idK; swayV[1] = -ID.bob * (ID.hop ? 0.5 + 0.5 * idc : 0.5 - 0.5 * idc) * idK; swayV[2] = ID.hop ? ID.sway * 0.5 * Math.sin(idT * 2 + 0.8) * idK : 0;
    const rideA = ID.arms * (ID.hop ? -idc : ids), rideT = ID.turn * ids, hipR = ID.hip * ids, deep = ID.breath;
    // his eyes: on the enemy whatever the trunk is doing (the walk's lean, a turn), up at a big one, down at a small one
    const seen = !!this.face && !this.down && !this.dazed && !this.trance && !ch && !(gp && gp.head && gw > 0.05);
    if (dt > 0) {
      this.lookW = lerp(this.lookW, seen ? 1 : 0, 1 - Math.exp(-dt * (seen ? 5 : 10)));
      let up = 0; if (seen && (!this.anim || this.anim.home)) { const h = heightAt(this.face), far = Math.max(0.8, Math.hypot(this.face.x - this.root.position.x, this.face.z - this.root.position.z)); up = clamp(Math.atan2(this.height * 0.93 - h * 0.88, far), -0.5, 0.55); }
      this.lookX = lerp(this.lookX, up, 1 - Math.exp(-dt * 6)); this.lookY = lerp(this.lookY, seen ? clamp(turn, -0.7, 0.7) : 0, 1 - Math.exp(-dt * 10));
    }
    let bx = this.down ? 0 : this.spr.lx, by = 0; // how far the trunk has bent and turned away from its pose
    for (const j of JOINTS) {
      const v = this.pose[j], g = this.j[j];
      if (!g) continue;
      let x = v[0], y = v[1], z = v[2];
      if (gw > 0.001) { const q = gp[j]; if (q) { x = lerp(x, q[0], gw); y = lerp(y, q[1], gw); z = lerp(z, q[2], gw); } }
      if (osc && osc[j]) { const o = osc[j]; x += o[0] * gw; y += o[1] * gw; z += o[2] * gw; }
      if (w > 0.001 && !LEG_J.has(j)) {
        // the walk: the pelvis swings with the stride and the shoulders against it, the arms with the shoulders; a run leans in and pumps
        // the elbows. guard: how much of the stance's own arms stays up while they walk
        let rx = x, ry = y, rz = z; const g = GT.guard * (1 - run), a = GT.arm;
        switch (j) {
          case 'hips': rx = 0; ry = -0.15 * sw * fw * GT.sway * (1 - run * 0.4) + R.dx * 0.3; rz = 0.045 * cw * GT.sway + GT.roll * cw; break;
          case 'spine': rx = (lerp(0.05 * GT.lean, 0.17 + 0.02 * GT.lean, run) + 0.02 * Math.abs(cw)) * fw; ry = -R.dx * 0.15; rz = -GT.roll * 0.7 * cw - 0.03 * cw * GT.sway; break;
          case 'chest': rx = lerp(x * 0.6, 0.12, run) + GT.slump; ry = lerp(0.2, 0.34, run) * sw * fw * a + 0.07 * sw * fw - R.dx * 0.15; rz = -GT.roll * 0.2 * cw; break;
          case 'neck': ry = 0; break;
          case 'head': rx = x + GT.nod * (0.5 - 0.5 * Math.cos(2 * ph)) - 0.8 * bx * (1 - this.lookW); ry = y - 0.8 * by * (1 - this.lookW); rz = z + GT.roll * 0.3 * cw; break;
          case 'lSh': rx = lerp(0.45 * sw * a * fw + 0.02, 0.8 * sw - 0.2, run); ry = lerp(0, -0.25, run); rz = GT.out; break;
          case 'rSh': rx = lerp(-0.45 * sw * a * fw + 0.02, -0.8 * sw - 0.2, run); ry = lerp(0, 0.25, run); rz = -GT.out; break;
          case 'lEl': rx = lerp(-0.25 - 0.32 * Math.max(0, -sw) * a, -1.5 + 0.3 * sw, run); break;
          case 'rEl': rx = lerp(-0.25 - 0.32 * Math.max(0, sw) * a, -1.5 - 0.3 * sw, run); break;
          case 'lHa': case 'rHa': rx = lerp(-0.12, 0, run); ry = 0; rz = 0; break;
          default: break;
        }
        const arm = j[1] === 'S' || j[1] === 'E' || j[1] === 'H', keep = arm ? (j[0] === 'r' && this.prop ? Math.max(g, 0.85 * (1 - run * (this.prop === 'ball' || this.prop === 'soccer' ? 0.1 : 0.7))) : g) : 0; // (a ball is carried clear of the body)
        if (keep > 0) { const sg = j[0] === 'l' ? sw : -sw, ax = j[1] === 'S' ? 0.14 * sg * a * fw : 0; rx = lerp(rx, x + ax, keep); ry = lerp(ry, y, keep); rz = lerp(rz, z, keep); }
        x = lerp(x, rx, w); y = lerp(y, ry, w); z = lerp(z, rz, w);
      }
      // alive while standing: the chest rises with the breath, the head stays level against it, the weight drifts from foot to foot
      if (life > 0.001) {
        if (j === 'chest') x += br * 0.032 * deep * life;
        else if (j === 'head') { x += (0.09 * wk - br * 0.02) * life; y += drift * 0.03 * life; }
        else if (j === 'neck') x -= br * 0.008 * life;
        else if (j === 'hips') { y += drift * 0.035 * life; z += hipR * life; }
        else if (j === 'spine') { y -= drift * 0.03 * life; x += 0.11 * wk * life; z -= hipR * 1.15 * life; }
        else if (j === 'lHip' || j === 'rHip') z -= hipR * life; // the legs stay upright under a rocking pelvis
        else if (j === 'lSh') z += br * 0.018 * deep * life;
        else if (j === 'rSh') z -= br * 0.018 * deep * life;
      }
      if (rideA !== 0 && life > 0.001) { if (j === 'lSh' || j === 'rSh') x += rideA * life; else if (j === 'chest') y += rideT * life; else if (j === 'head') y -= rideT * 0.7 * life; }
      if (wh !== 0) { if (j === 'chest') x += wh * 0.5; else if (j === 'head') x += wh; else if (j === 'neck') x += wh * 0.35; }
      if (tw !== 0) { if (j === 'chest') y += tw * 0.5; else if (j === 'spine') y += tw * 0.3; else if (j === 'head') y += tw * 0.3; }
      if (LOOK_T.has(j)) { bx += x - v[0]; by += y - v[1]; }
      else if (j === 'head' && this.lookW > 0.01) { x += clamp(this.lookX - bx, -0.6, 0.6) * this.lookW; y += clamp(this.lookY - by, -0.8, 0.8) * this.lookW; }
      if (ch && ch[j]) { const o = ch[j]; x += o[0]; y += o[1]; z += o[2]; }
      if (fol) { // the head and hands trail a little behind fast moves and carry through past their end (motion.js FOLLOW)
        const F2 = FOLLOW[j];
        if (F2) {
          const s = fol[j] || (fol[j] = [x, y, z, 0, 0, 0]);
          if (snap || dt <= 0) { if (snap) { s[0] = x; s[1] = y; s[2] = z; s[3] = s[4] = s[5] = 0; } }
          else {
            const om = F2[0], k2 = om * om, c2 = 2 * F2[1] * om, lim = F2[3], n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
            for (let c = 0; c < 3; c++) {
              const tg = c === 0 ? x : c === 1 ? y : z;
              let p = s[c], vv = s[c + 3];
              for (let i = 0; i < n; i++) { vv += (k2 * (tg - p) - c2 * vv) * h; p += vv * h; }
              if (p > tg + lim) { p = tg + lim; vv = Math.min(vv, 0); } else if (p < tg - lim) { p = tg - lim; vv = Math.max(vv, 0); }
              s[c] = p; s[c + 3] = vv;
            }
          }
          const mx = F2[2]; x += (s[0] - x) * mx; y += (s[1] - y) * mx; z += (s[2] - z) * mx;
        }
      }
      if (j === 'lEl' || j === 'rEl') x = clamp(x, -2.7, 0); else if (j === 'lKn' || j === 'rKn') x = clamp(x, 0, 2.6); // no joint bends the wrong way, whatever a springy ease does
      if (this.dazed && (j === 'head' || j === 'chest')) { x += Math.sin(rt * 37) * 0.04; z += Math.sin(rt * 29) * 0.05; }
      g.rotation.set(x, y, z);
    }
    { const cur = this.B.h / this.baseH; if (Math.abs(cur - this.sizeTo) > 0.0005) this.applySize(lerp(cur, this.sizeTo, 1 - Math.exp(-dt * 5))); }
    { // the springs' say: lean and squash, on the group above the body
      const S = this.spr, sw2 = this.sway;
      if (this.down) { sw2.rotation.set(0, 0, 0); sw2.scale.set(1, 1, 1); }
      else { const q = clamp(S.sq, -0.22, 0.2); sw2.rotation.x = clamp(S.lx, -0.5, 0.5); sw2.rotation.z = clamp(S.lz, -0.4, 0.4); sw2.scale.set(1 - q * 0.55, 1 + q, 1 - q * 0.55); }
    }
    const H = this.j.hips;
    H.position.set(0, 0.97, 0);
    if (this.half) { // (V7.2) an arm going up takes its shoulder with it; the toes bend as a foot leaves the floor
      for (const s of ['l', 'r']) {
        const sh = this.j[s + 'Sh'], q = sh.userData.p0 || (sh.userData.p0 = sh.position.clone()), r = sh.rotation, sx = s === 'l' ? 1 : -1, up = clamp(1 - Math.cos(r.x) * Math.cos(r.z), 0, 2) / 2;
        sh.position.set(q.x - sx * up * 0.028, q.y + up * 0.05, q.z + clamp(-Math.sin(r.x), -1, 1) * 0.02 * (r.x > -2 ? 1 : 0.5));
      }
      this.poseHands(gp, gw, w * run);
    }
    if (!legs) {
      H.position.y = 0.97 + Math.sin(rt * 1.6) * 0.04;
    } else if (!this.down || this.plantKO) {
      // the lowest point of the feet (or a knee) is kept on the floor; V50.1: it lets go gradually as the body leaves the floor
      // (and takes hold gradually on the way down) instead of all at once
      const air = this.root.position.y - this.hover, pk = REDUCE ? (air < 0.02 ? 1 : 0) : clamp(1 - air / 0.14, 0, 1);
      if (this.down) { // the knees giving way: the feet stay on the floor, no more
        this.legPlaces();
        let min = Infinity; for (const m of this.marks) min = Math.min(min, m.matrixWorld.elements[13]);
        this.plantOff = (this.root.position.y - min) / this.B.h * pk; H.position.y += this.plantOff;
      } else if (pk > 0) this.stand(dt, pk, w * pk, swayV, GT);
      else { this.plantOff = 0; this.foot.l.set = this.foot.r.set = false; for (const s of ['l', 'r']) this.j[s + 'To'].rotation.x = 0; }
    } else if (this.plantKeep > 0) H.position.y += this.plantOff * this.plantKeep; // a finished fighter tipping over (events.js doKo)
    this.poseHelpers(dt);
    if (this.skirt) {
      const local = tmpV2.copy(this.vel).applyAxisAngle(UPV, -this.yaw);
      const tx = clamp(-local.z * 0.07, -0.55, 0.3) + (this.root.position.y > 0.05 ? -0.25 : 0), tz = clamp(local.x * 0.07, -0.4, 0.4);
      this.skirt.rotation.x = lerp(this.skirt.rotation.x, tx - this.pose.lHip[0] * 0.15 - this.pose.rHip[0] * 0.15, 1 - Math.exp(-dt * 8));
      this.skirt.rotation.z = lerp(this.skirt.rotation.z, tz, 1 - Math.exp(-dt * 8));
    }
    if (this.tails) {
      const local = tmpV2.copy(this.vel).applyAxisAngle(UPV, -this.yaw);
      this.tails.forEach((t, i) => { t.rotation.x = lerp(t.rotation.x, clamp(-local.z * 0.09 * (t.userData.trail ? -1 : 1), -0.8, 0.4) + Math.sin(rt * 2 + i) * 0.06, 1 - Math.exp(-dt * 6)); });
    }
    if (this.links) { // 유운's rods trail and swing
      const sw2 = this.prop === 'staff' ? (this.flail || 0) : 0;
      this.links[0].rotation.x = lerp(this.links[0].rotation.x, Math.sin(rt * 9) * 0.6 * sw2 + 0.15, 1 - Math.exp(-dt * 10));
      this.links[1].rotation.x = lerp(this.links[1].rotation.x, Math.sin(rt * 9 + 1) * 0.8 * sw2 + 0.2, 1 - Math.exp(-dt * 10));
    }
  }
  // what shows on it: the flash of a blow, the eyes, the face, the shadow and the ring on the floor, its aura
  showOn(dt, rt) {
    if (this.flashV > 0.01) {
      for (const m of this.mats) m.emissive.copy(this.flashC).multiplyScalar(this.flashV);
      this.flashV *= Math.exp(-dt * 9);
      if (this.flashV <= 0.01) for (const m of this.mats) m.emissive.setRGB(0, 0, 0);
    }
    if (this.jit > 0) { this.body.position.x = rnd(-1, 1) * this.jit * 0.06; this.body.position.z = rnd(-1, 1) * this.jit * 0.06; this.jit = Math.max(0, this.jit - dt * 4); if (!this.jit) this.body.position.set(0, 0, 0); }
    const eg = clamp(this.glowEyes + (this.kind === 'human' ? 0 : 1) + (this.eyeBase || 0), 0, 2);
    this.eyeMat.opacity = eg * 0.45 * (0.85 + Math.sin(rt * 5) * 0.15);
    for (const sp of this.eyeGlows) { sp.visible = eg > 0.01; if (!eg) continue; sp.scale.set((0.07 + eg * 0.05) * (this.kind === 'human' ? 1 : 1.3), (0.07 + eg * 0.05) * (this.kind === 'human' ? 1 : 0.7), 1); }
    if (this.exprT > 0) { this.exprT -= dt; if (this.exprT <= 0 && !this.down && this.faceMat) { this.faceMat.map = this.faceTex.normal; if (this.photoMat) this.photoMat.color.set(0xffffff); } }
    const y = Math.max(0, this.root.position.y - this.hover);
    this.shadow.position.set(this.root.position.x, 0.015, this.root.position.z);
    const sc = clamp(1 - y * 0.18, 0.4, 1) * (this.down ? 1.5 : 1) * this.B.h;
    this.shadow.scale.set(sc, sc, sc); this.shadow.material.opacity = clamp(1 - y * 0.25, 0.25, 1) * this.alpha;
    { const R = this.ring, o = R.material.opacity = lerp(R.material.opacity, this.ringOn * (0.55 + Math.sin(rt * 4) * 0.25), 1 - Math.exp(-dt * 8)); R.position.set(this.root.position.x, 0.02, this.root.position.z); R.visible = o > 0.004; } // (V8.1) not drawn while there is nothing to see of it
    if (this.aura && dt > 0) {
      this.auraT += dt * this.aura.rate;
      while (this.auraT > 1) {
        this.auraT -= 1;
        const p = this.root.position, k = this.B.h;
        emit(ADD, { at: tmpV.set(p.x + rnd(-0.35, 0.35) * k, rnd(0.05, 1.7) * k + p.y, p.z + rnd(-0.35, 0.35) * k), n: 1, speed: [0.4, 1.4], dir: UPV, cone: 0.4, color: this.aura.color, size: [0.12, 0.3], life: [0.5, 1.0], grav: -0.6, drag: 1 });
      }
    }
  }
}
