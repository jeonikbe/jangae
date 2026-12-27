'use strict';
/* ---------- sound: everything is synthesised, nothing is downloaded ----------
   (V6.1) Three buses into one compressor: effects, music, and a shared room (a generated reverb) that both send a little to.
   The effects are layered (a body, a crack, a tail) and vary a little each time; the music is written here as patterns and played
   by a small look-ahead sequencer: a calm theme on the menus, a driving one in a fight. The 소리 switch turns all of it off. */
const AU = { on: true, ctx: null, master: null, sfx: null, mus: null, room: null, noise: null, bgm: null, song: null, rest: 0 };
try { if (localStorage.getItem('jjk3d:sound') === '0') AU.on = false; } catch (err) { /* storage unavailable */ }
/* (V8.2) Making all this takes 0.2 s on a computer (the sound device, the room's noise, the convolver's kernels), and the first tap of a visit stood still for it.
   It is made in steps while the page settles; a tap that comes sooner makes what is still missing at once, as before. */
function* auMake() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const a = new AC(); yield;
  const comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  AU.master = a.createGain(); AU.master.gain.value = 0.6; AU.master.connect(comp); comp.connect(a.destination);
  // the room: two seconds of decaying noise, a little different left and right
  const len = Math.floor(a.sampleRate * 2.2), ir = a.createBuffer(2, len, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6 + c * 0.3); yield; }
  AU.room = a.createConvolver(); AU.room.buffer = ir; yield;
  const roomOut = a.createGain(); roomOut.gain.value = 0.5; AU.room.connect(roomOut); roomOut.connect(AU.master);
  AU.sfx = a.createGain(); AU.sfx.gain.value = 1; AU.sfx.connect(AU.master);
  const sfxSend = a.createGain(); sfxSend.gain.value = 0.16; AU.sfx.connect(sfxSend); sfxSend.connect(AU.room);
  AU.mus = a.createGain(); AU.mus.gain.value = 0.0001; AU.mus.connect(AU.master);
  const musSend = a.createGain(); musSend.gain.value = 0.3; AU.mus.connect(musSend); musSend.connect(AU.room);
  const nl = a.sampleRate, buf = a.createBuffer(1, nl, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < nl; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = buf; AU.ctx = a; // (last: whoever finds it finds all of it)
}
let auGen = null;
// one step of it; true while there is more to do
function auStep() { try { auGen = auGen || auMake(); if (!auGen.next().done) return true; } catch (err) { /* audio unavailable */ } auGen = null; return false; }
document.addEventListener('DOMContentLoaded', () => { const step = () => { if (AU.on && !AU.ctx && auStep()) setTimeout(step, 60); }; setTimeout(step, 0); });
function au() {
  if (!AU.on) return null;
  if (!AU.ctx) { while (auStep()); if (!AU.ctx) return null; }
  if (AU.ctx.state === 'suspended' && !document.hidden) AU.ctx.resume();
  return AU.ctx;
}
const jit = (v, k) => v * (1 + (Math.random() * 2 - 1) * (k || 0.06)); // a little different every time
function envGain(a, t, peak, dur, out, atk) {
  const g = a.createGain(), at = atk || 0.005;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
  g.connect(out || AU.sfx); return g;
}
function tone(type, f0, f1, dur, vol, delay, out, atk) {
  const a = au(); if (!a) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  o.connect(envGain(a, t, vol, dur, out, atk)); o.start(t); o.stop(t + dur + 0.05);
}
function hiss(dur, vol, type, f0, f1, delay, q, out) {
  const a = au(); if (!a) return;
  const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter();
  s.buffer = AU.noise; s.loop = true; f.type = type; f.Q.value = q || 0.8;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  s.connect(f); f.connect(envGain(a, t, vol, dur, out)); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
const SND = {
  // a blow: the crack of it, a thump under it and a short smack of air
  hit() { hiss(0.05, 0.5, 'highpass', 2600, 1400); hiss(jit(0.14), 0.55, 'lowpass', jit(2000), 260); tone('sine', jit(160), 42, 0.18, 0.8); tone('triangle', jit(320), 120, 0.07, 0.2); },
  heavy() { hiss(0.06, 0.6, 'highpass', 3000, 1200); hiss(jit(0.4), 0.8, 'lowpass', jit(2600), 110); tone('sine', jit(100), 28, 0.5, 1.0); tone('square', jit(70), 35, 0.12, 0.12); },
  whoosh() { hiss(jit(0.24), 0.34, 'bandpass', jit(350), jit(4200), 0, 1.4); hiss(0.18, 0.12, 'highpass', 5000, 2500, 0.04); },
  slash() { hiss(0.13, 0.5, 'highpass', jit(2600), 7800); tone('sine', jit(3400), 1800, 0.09, 0.07); tone('triangle', 900, 420, 0.06, 0.08); },
  claw() { hiss(0.09, 0.42, 'bandpass', 3000, 1200, 0, 3); hiss(0.09, 0.36, 'bandpass', 3300, 1300, 0.05, 3); },
  charge(d) { const t = d || 0.5; tone('sawtooth', 150, 900, t, 0.08); tone('sine', 300, 1800, t, 0.1); hiss(t, 0.1, 'bandpass', 400, 4000, 0, 2); },
  boom() { hiss(0.08, 0.7, 'highpass', 2500, 900); hiss(1.2, 0.95, 'lowpass', 1500, 50); tone('sine', 78, 22, 1.1, 1.0); tone('sawtooth', 55, 30, 0.35, 0.15); },
  bf() { tone('square', 1900, 600, 0.05, 0.35); hiss(0.07, 0.65, 'highpass', 4000, 9000); tone('sine', 120, 32, 0.32, 0.95); tone('triangle', 1320, 1320, 0.35, 0.1, 0.05); },
  block() { tone('sine', 1400, 1350, 0.4, 0.22); tone('sine', 2110, 2050, 0.34, 0.14); tone('triangle', 700, 690, 0.25, 0.1); hiss(0.05, 0.3, 'highpass', 5000, 3000); },
  heal() { tone('sine', 660, 990, 0.5, 0.16); tone('sine', 990, 1480, 0.6, 0.12, 0.08); tone('triangle', 1320, 1980, 0.7, 0.07, 0.16); hiss(0.6, 0.05, 'highpass', 6000, 9000, 0.05); },
  domain() { tone('sawtooth', 55, 52, 2.6, 0.14); tone('sawtooth', 82.5, 80, 2.6, 0.09); tone('sine', 110, 108, 2.4, 0.1, 0, undefined, 0.6); hiss(2.4, 0.15, 'bandpass', 300, 2000, 0, 0.7); },
  fire() { hiss(1.0, 0.75, 'lowpass', 900, 200); hiss(0.5, 0.28, 'highpass', 3000, 1500); tone('sine', 90, 50, 0.6, 0.3); },
  world() { tone('sine', 2400, 2300, 0.45, 0.12); hiss(0.25, 0.65, 'highpass', 6000, 1500, 0.3); tone('sine', 80, 25, 0.9, 0.95, 0.3); },
  zap() { tone('square', jit(900), 120, 0.18, 0.12); hiss(0.18, 0.4, 'highpass', 3000, 6000); tone('sawtooth', 2400, 300, 0.1, 0.05); },
  land() { tone('sine', 110, 40, 0.2, 0.6); hiss(0.2, 0.32, 'lowpass', 900, 180); },
  cut() { hiss(0.3, 0.3, 'bandpass', 600, 5000, 0, 1.5); tone('triangle', 220, 880, 0.18, 0.12); },
  gavel() { hiss(0.04, 0.6, 'highpass', 3200, 1500); tone('triangle', jit(620), 210, 0.09, 0.55); tone('sine', jit(300), 120, 0.16, 0.75); hiss(jit(0.12), 0.35, 'bandpass', 900, 300, 0, 1.6); }, // (V7.4) wood on wood: 탕!
  cough() { hiss(jit(0.05), 0.5, 'bandpass', jit(900), 700, 0, 1.2); hiss(jit(0.12), 0.42, 'bandpass', jit(1500), 500, 0.03, 1.1); tone('sawtooth', jit(190), 110, 0.09, 0.16, 0.01); hiss(jit(0.1), 0.3, 'bandpass', jit(1300), 450, 0.17, 1.1); tone('sawtooth', jit(170), 100, 0.07, 0.1, 0.17); }, // (V7.5) 콜록
  // (V8) 용민: a metal bat, 깡!; the hum of a low-frequency pad; 관현: a beat, a ring's chime, a portal, the ship, the drop; 원자이: chalk on a board, an error
  bat() { tone('triangle', jit(1750), 1690, 0.42, 0.3); tone('sine', jit(3120), 3040, 0.3, 0.14); tone('sine', jit(4700), 4600, 0.16, 0.06); hiss(0.04, 0.55, 'highpass', 4200, 2200); tone('sine', 190, 60, 0.14, 0.6); },
  buzz() { for (let i = 0; i < 4; i++) tone('sawtooth', 62, 58, 0.09, 0.2, i * 0.11); tone('sine', 124, 118, 0.45, 0.16); },
  beat() { tone('square', jit(392), 388, 0.09, 0.1); tone('sine', 130, 48, 0.12, 0.5); },
  ring() { tone('triangle', 1046, 1568, 0.16, 0.2); tone('sine', 2093, 2093, 0.3, 0.09, 0.05); },
  portal() { tone('sine', 220, 880, 0.35, 0.18); tone('sawtooth', 110, 440, 0.35, 0.05); hiss(0.35, 0.16, 'bandpass', 500, 3200, 0, 1.6); },
  ship() { tone('sawtooth', 160, 420, 0.8, 0.09); hiss(0.85, 0.3, 'bandpass', 500, 1800, 0, 0.9); },
  drop() { tone('sine', 150, 34, 0.7, 1.0); tone('square', 98, 49, 0.34, 0.14); tone('sawtooth', 392, 196, 0.22, 0.09); hiss(0.1, 0.5, 'highpass', 3000, 1500); },
  chalk() { for (let i = 0; i < 4; i++) hiss(0.07, 0.3, 'bandpass', jit(3600), 2600, i * 0.095, 3); },
  error() { tone('square', 196, 194, 0.16, 0.16); tone('square', 147, 145, 0.3, 0.18, 0.17); hiss(0.2, 0.25, 'bandpass', 1800, 900, 0, 2); },
  cash() { for (let i = 0; i < 5; i++) hiss(0.05, 0.28, 'highpass', jit(4200), 3000, i * 0.06); tone('sine', 1760, 1760, 0.3, 0.12, 0.32); tone('sine', 2637, 2637, 0.45, 0.1, 0.4); },
  tick() { tone('triangle', 880, 1320, 0.08, 0.18); tone('sine', 1760, 1760, 0.05, 0.05, 0.02); },
  turn() { tone('sine', 523, 523, 0.22, 0.14); tone('sine', 784, 784, 0.34, 0.12, 0.09); tone('triangle', 1046, 1046, 0.3, 0.05, 0.16); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, 0.7 - i * 0.05, 0.2, i * 0.09)); tone('sine', 1568, 1568, 0.9, 0.06, 0.36); },
  lose() { tone('triangle', 392, 370, 0.5, 0.2); tone('triangle', 311, 290, 0.9, 0.18, 0.2); tone('sine', 196, 180, 1.1, 0.12, 0.4); }
};
function snd(k, arg) { if (!AU.on) return; try { SND[k](arg); } catch (err) { /* audio unavailable */ } }

/* ---------- music: two themes written as patterns, played a little ahead of time ---------- */
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI note → Hz
// a step is a sixteenth; each song: tempo, chords (root MIDI + intervals, one per bar), and parts that read the step and the bar
const SONGS = {
  // the menus: slow and warm, Fmaj7 – Em7 – Dm7 – Cmaj7 (two bars each), a soft arpeggio over a pad
  menu: { bpm: 84, bars: 8, vol: 0.32, chords: [[53, 4, 7, 11], [53, 4, 7, 11], [52, 3, 7, 10], [52, 3, 7, 10], [50, 3, 7, 10], [50, 3, 7, 10], [48, 4, 7, 11], [48, 4, 7, 11]],
    parts: { pad: true, arp: [0, 1, 2, 3, 2, 1, 2, 3], arpEvery: 2, bass: [0, -1, -1, -1, -1, -1, -1, -1, 0, -1, -1, -1, -1, -1, -1, -1], hat: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0] } },
  // a fight: A minor, Am – F – G – Em, kick and snare, a running bass, a lead line in the minor pentatonic
  battle: { bpm: 138, bars: 8, vol: 0.2, chords: [[57, 3, 7], [53, 4, 7], [55, 4, 7], [52, 3, 7], [57, 3, 7], [53, 4, 7], [55, 4, 7], [56, 4, 7]],
    parts: { pad: true, kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0], snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], hat: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1],
      bass: [0, -1, 0, 12, 0, -1, 0, 7, 0, -1, 0, 12, 7, -1, 5, -1],
      lead: [[12, 2], [15, 2], [17, 2], [19, 4], [17, 2], [15, 2], [12, 2], [10, 4], [12, 6], [-1, 2], [19, 2], [17, 2], [15, 2], [12, 2], [15, 4], [-1, 4], [12, 2], [15, 2], [17, 2], [22, 4], [19, 2], [17, 2], [15, 2], [17, 6], [-1, 2], [19, 3], [17, 1], [15, 2], [12, 2], [10, 2], [12, 6]] } }
};
function mVoice(type, f, t, dur, vol, cut, atk, rel) {
  const a = AU.ctx, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  let node = o;
  if (cut) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = 0.6; o.connect(lp); node = lp; }
  const at = atk || 0.01, r = rel || dur;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.setTargetAtTime(0.0001, t + Math.max(at, dur - r * 0.3), r * 0.35);
  node.connect(g); g.connect(AU.mus); o.start(t); o.stop(t + dur + r * 2 + 0.1);
}
function mNoise(t, dur, vol, type, f, q) {
  const a = AU.ctx, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = AU.noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q || 0.7;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(AU.mus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
function mKick(t) { const a = AU.ctx, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26); o.connect(g); g.connect(AU.mus); o.start(t); o.stop(t + 0.3); }
// one sixteenth of the song at time t
function playStep(S, bar, st, t, spb) {
  const P = S.parts, ch = S.chords[bar % S.chords.length], root = ch[0], lite = typeof LITE !== 'undefined' && LITE, fight = S === SONGS.battle;
  if (st === 0 && P.pad && !lite) for (const iv of ch.slice(1).concat([12])) { mVoice('sawtooth', NOTE(root + iv) * 1.003, t, spb * 16, 0.035, 900, spb * 3, spb * 4); mVoice('sawtooth', NOTE(root + iv) * 0.997, t, spb * 16, 0.035, 900, spb * 3, spb * 4); }
  if (st === 0 && P.pad && lite) for (const iv of ch.slice(1)) mVoice('triangle', NOTE(root + iv), t, spb * 16, 0.05, 0, spb * 2, spb * 4);
  if (P.kick && P.kick[st]) mKick(t);
  if (P.snare && P.snare[st]) { mNoise(t, 0.16, 0.5, 'bandpass', 1800, 0.9); mVoice('triangle', 190, t, 0.08, 0.25); }
  if (P.hat && P.hat[st]) mNoise(t, st % 4 === 2 ? 0.08 : 0.04, 0.16, 'highpass', 8000);
  if (P.bass && P.bass[st] >= 0) mVoice(fight ? 'sawtooth' : 'triangle', NOTE(root - 12 + P.bass[st]), t, spb * (fight ? 1.6 : 7), fight ? 0.16 : 0.12, fight ? 700 : 0, 0.005, spb);
  if (P.arp && st % P.arpEvery === 0) { const k = P.arp[(st / P.arpEvery) % P.arp.length], iv = (ch.slice(1).concat([12]))[k % ch.length] || 0; mVoice('triangle', NOTE(root + 12 + iv), t, spb * 2.5, 0.06, 0, 0.005, spb * 2); }
  if (P.lead && !lite) {
    // the lead line runs over four bars, then again an octave up
    const pos = (bar % 4) * 16 + st; let at = 0;
    for (const [n, len] of P.lead) {
      if (at === pos && n >= 0) { const f = NOTE(57 + n + (bar % 8 >= 4 ? 12 : 0)); mVoice('square', f, t, spb * len * 0.9, 0.045, 2600, 0.01, spb * 1.2); mVoice('triangle', f * 2, t, spb * len * 0.8, 0.02, 0, 0.01, spb); }
      at += len; if (at > pos) break;
    }
  }
}
// play a theme ('menu' or 'battle'); null fades it out. Steps are scheduled about 0.2 s ahead of the clock.
function music(kind) {
  const a = kind && AU.on ? au() : AU.ctx;
  if (AU.song && AU.song.kind === kind) return;
  if (AU.song) { clearInterval(AU.song.timer); AU.song = null; }
  if (!a || !AU.mus) return;
  const now = a.currentTime;
  AU.mus.gain.cancelScheduledValues(now); AU.mus.gain.setValueAtTime(Math.max(0.0001, AU.mus.gain.value), now);
  // (V8.2) switched off: once the last effect has died away the sound device rests too (it went on playing silence); au() wakes it
  if (!kind || !AU.on) { AU.mus.gain.setTargetAtTime(0.0001, now, 0.3); clearTimeout(AU.rest); AU.rest = setTimeout(() => { if (!AU.on) a.suspend(); }, 6000); return; }
  const S = SONGS[kind], spb = 60 / S.bpm / 4;
  AU.mus.gain.setTargetAtTime(S.vol, now + 0.05, 0.6);
  const song = { kind, next: now + 0.12, step: 0, timer: 0 };
  song.timer = setInterval(() => {
    if (!AU.ctx || AU.song !== song) return;
    if (song.next < AU.ctx.currentTime) song.next = AU.ctx.currentTime + 0.05; // (back from a hidden tab: no catching up)
    while (song.next < AU.ctx.currentTime + 0.22) {
      const bar = Math.floor(song.step / 16) % S.bars, st = song.step % 16;
      try { playStep(S, bar, st, song.next, spb); } catch (err) { /* audio unavailable */ }
      song.next += spb; song.step++;
    }
  }, 50);
  AU.song = song;
}
// (kept for the callers) the fight's music on, or back to the menus' theme
function bgm(on) { music(AU.on ? (on ? 'battle' : 'menu') : null); }
// the menus' theme starts with the first touch (a browser lets sound start only then); a hidden page goes quiet
document.addEventListener('pointerdown', () => { if (AU.on && !AU.song) { au(); music(typeof curView !== 'undefined' && curView === 'battle' ? 'battle' : 'menu'); } }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!AU.ctx) return; if (document.hidden) AU.ctx.suspend(); else if (AU.on) AU.ctx.resume(); });
