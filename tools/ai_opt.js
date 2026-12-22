// node ai_opt.js <site> <seconds> <fights a pair> <spec.json | '{"id":{"weight":[values]}}'> [seed set] [points a turn costs]: each fighter's AI weights (engine.js AI, PLAN),
// one at a time: what every value gives in 1:1 against the released below 특급, next to today's. Longer fights are marked down, so nobody learns to sit it out
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), path = require('path'), fs = require('fs'), os = require('os');
if (!isMainThread) {
  const E = require(path.resolve(workerData.site) + '/js/engine.js'), A0 = JSON.parse(JSON.stringify(E.AI)), foes = E.CHAR_IDS.filter(x => !E.UNRELEASED.includes(x) && E.GRADE_N[x] > 0);
  parentPort.on('message', j => { if (!j) return process.exit(0); Object.assign(E.AI[j.id], A0[j.id], j.set); let w = 0, n = 0, t = 0, rest = 0, act = 0;
    for (const f of foes) if (f !== j.id) for (let k = 0; k < workerData.N; k++) { const sw = k & 1, g = E.simulate((k * 2654435761 + f.charCodeAt(0) * 977 + f.length * 31 + workerData.ss * 7919 + 3) >>> 0, true, sw ? [[f], [j.id]] : [[j.id], [f]], { first: (k >> 1) & 1, noDomain: true });
      if ((g.winner === 0) !== !!sw) w++; n++; t += g.turns; for (const e of g.ev) if (e.a === j.id) { if (e.t === 'rest') rest++; if (['rest', 'act', 'aoe', 'spray', 'rct'].includes(e.t)) act++; } }
    parentPort.postMessage({ i: j.i, w: 100 * w / n, t: t / n, r: 100 * rest / act }); });
} else {
  const [, , site, sec, N, spec, ss, pen] = process.argv, SP = JSON.parse(spec.trim()[0] === '{' ? spec : fs.readFileSync(spec, 'utf8')), E = require(path.resolve(site) + '/js/engine.js'), jobs = [];
  for (const id in SP) { jobs.push({ id, set: {} }); for (const p in SP[id]) for (const v of SP[id][p]) if (E.AI[id][p] !== v) jobs.push({ id, p, v, set: { [p]: v } }); } jobs.forEach((j, i) => { j.i = i; });
  const W = Math.max(1, Math.min(14, os.cpus().length - 2)), T1 = Date.now() + sec * 1000; let q = 0, live = W;
  for (let i = 0; i < W; i++) { const w = new Worker(__filename, { workerData: { site, N: +N, ss: +(ss || 0) } }), next = () => w.postMessage(q < jobs.length && Date.now() < T1 ? jobs[q++] : null); w.on('message', r => { Object.assign(jobs[r.i], r); next(); }); w.on('exit', () => { if (!--live) print(); }); next(); }
  const sg = v => (v >= 0 ? '+' : '') + v.toFixed(1);
  function print() { const P = +(pen || 0.3); for (const id in SP) { const L = jobs.filter(j => j.id === id && j.w !== undefined), b = L.find(j => !j.p); if (!b) continue; console.log(id + ' now ' + b.w.toFixed(1) + ' (' + b.t.toFixed(0) + ' turns, rests ' + b.r.toFixed(0) + '%)');
      for (const p in SP[id]) { const X = L.filter(j => j.p === p); if (X.length) console.log('   ' + p.padEnd(9) + '(' + E.AI[id][p] + ') ' + X.map(j => j.v + ': ' + sg(j.w - P * (j.t - b.t) - b.w) + (Math.abs(j.t - b.t) > 1 ? ' [' + sg(j.t - b.t) + ' turns]' : '')).join('  ')); } }
    const left = jobs.filter(j => j.w === undefined).length; if (left) console.log(left + ' not done in time'); }
}
