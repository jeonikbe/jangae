// node ai_roll.js <site> <id,id,…|all> <seconds> <K>: how good the AI's choices are. In 1:1 fights against the released below 특급 it stops at every turn of a fighter,
// plays each option open to him out to the end K times (the same dice for every option), and prints what the AI's own pick gives away against the best one:
// per move how often the AI takes it, how often it was the best, and the dearest mix-ups. This is what engine.js PLAN was written from (V7.4)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), os = require('os'), path = require('path');
// a copy of the engine that can be forked: new dice after the given picks, and what the AI would have done first
function lab(site) {
  let s = fs.readFileSync(path.resolve(site, 'js/engine.js'), 'utf8'); const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('engine.js has changed: ' + n + ' × ' + a.slice(0, 70)); s = s.replace(a, () => b); };
  rep('  const rng = mulberry32(seed >>> 0);', '  let rng = mulberry32(seed >>> 0);');
  for (const c of ['ch', 'ch2']) { const pad = c === 'ch' ? '        ' : '            '; rep(pad + 'if (pi < ctl.picks.length) ' + c + ' = resolvePick(me, ctl.picks[pi++]);\n' + pad + 'else if (ctl.auto) ' + c + ' = chooseAI(me);', pad + 'if (pi < ctl.picks.length) { ' + c + ' = resolvePick(me, ctl.picks[pi++]); if (O.re !== undefined && pi === ctl.picks.length) rng = mulberry32(O.re); }\n' + pad + 'else if (ctl.auto) { ' + c + ' = chooseAI(me); if (ctl.log && !ctl.log.length) ctl.log.push({ mv: ' + c + '.mv, op: ' + c + '.op && ' + c + '.op.id }); }'); }
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ai_roll-')), 'engine.js'); fs.writeFileSync(f, s); return f;
}
if (!isMainThread) {
  const { file, ids, foes, sec, K, w, W } = workerData, E = require(file), T1 = Date.now() + sec * 1000, rows = []; let k = w;
  while (Date.now() < T1) {
    const id = ids[k % ids.length], F = foes.filter(f => f !== id), foe = F[Math.floor(k / ids.length) % F.length], seed = (k * 2654435761 + 17) >>> 0, L = [[id], [foe]], picks = [], O = { first: (k >> 3) & 1, noDomain: true }; k += W;
    const run = (ctl, o) => E.simulate(seed, true, L, Object.assign({ ctl: Object.assign({ teams: [0] }, ctl) }, O, o));
    for (let n = 0; n < 60 && Date.now() < T1; n++) {
      const g = run({ picks: picks.slice(), auto: false }); if (!g.pending) break; const on = g.pending.opts.filter(o => o.on), log = []; run({ picks: picks.slice(), auto: true, log }); const ai = log[0] || { mv: on[0].mv };
      if (on.length > 1) { const Q = {}; for (const o of on) { let win = 0; for (let j = 0; j < K; j++) if (run({ picks: picks.concat([{ mv: o.mv, op: foe }]), auto: true }, { re: (j * 7919 + picks.length * 104729 + 5) >>> 0 }).winner === 0) win++; Q[o.mv] = win / K; } rows.push({ id, ai: ai.mv, Q }); }
      picks.push({ mv: ai.mv, op: ai.op || foe });
    }
  }
  parentPort.postMessage(rows);
} else {
  const [, , site, who, sec, K] = process.argv, file = lab(site), E = require(file), foes = E.CHAR_IDS.filter(x => !E.UNRELEASED.includes(x) && E.GRADE_N[x] > 0), ids = who === 'all' ? foes : who.split(','), W = Math.max(1, Math.min(14, os.cpus().length - 2)), by = {}; let left = W;
  for (let w = 0; w < W; w++) new Worker(__filename, { workerData: { file, ids, foes, sec: +sec || 50, K: +K || 16, w, W } }).on('message', L => { for (const r of L) (by[r.id] = by[r.id] || []).push(r); }).on('exit', () => { if (--left) return; fs.rmSync(path.dirname(file), { recursive: true, force: true });
    for (const id of ids) { const L = by[id] || []; let lost = 0; const M = {}, X = {}; for (const r of L) { const [best, top] = Object.entries(r.Q).sort((a, b) => b[1] - a[1])[0], d = top - r.Q[r.ai]; lost += d; for (const mv in r.Q) { const m = M[mv] || (M[mv] = { n: 0, ai: 0, best: 0 }); m.n++; if (mv === r.ai) m.ai++; if (mv === best) m.best++; } if (d > 0) { const x = X[r.ai + '→' + best] || (X[r.ai + '→' + best] = { n: 0, d: 0 }); x.n++; x.d += d; } }
      console.log(id + ': ' + L.length + ' decisions, ' + (100 * lost / Math.max(1, L.length)).toFixed(1) + '%p given away each (part of it is the dice of K plays)'); console.log('   AI / best when open: ' + Object.entries(M).sort((a, b) => b[1].n - a[1].n).map(([mv, m]) => mv + ' ' + Math.round(100 * m.ai / m.n) + '/' + Math.round(100 * m.best / m.n)).join(' · ')); console.log('   dearest: ' + Object.entries(X).sort((a, b) => b[1].d - a[1].d).slice(0, 5).map(([q, x]) => q + ' ×' + x.n + ' (' + (100 * x.d / L.length).toFixed(2) + ')').join(' · ')); } });
}
