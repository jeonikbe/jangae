// node sweep.js <site> <N> <configs.json | inline [{ name, TUNE, MOVES: { mv: [min, max, cost] }, AI, only: [ids], pairs: ['a-b'], opt, brief }]>: 1:1 win rates of the released for many tries at once, one pool of workers
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), path = require('path'), fs = require('fs');
const NM = { gojo: '한길', yuta: '홍림', nanami: '야동', nobara: '제웅', toji: '대도', panda: '조바오', kashimo: '예성', jaegyu: '규언', jaegyuJ: '재원', jahom: '자홈', eunwoo: '은우', megumi: '익배', hochang: '호창', jogo: '주환', geto: '동연', koyun: '코윤', chaeho: '채호', hongchan: '홍찬', hyungjin: '앤드류', gwanhyun: '관현', jungmin: '중민', yongmin: '용민', wonjai: '원자이' };
if (!isMainThread) {
  const E = require(path.resolve(workerData.site) + '/js/engine.js'), T0 = JSON.parse(JSON.stringify(E.TUNE)), M0 = JSON.parse(JSON.stringify(E.MOVES)), A0 = JSON.parse(JSON.stringify(E.AI)); let last = -1;
  parentPort.on('message', j => { if (!j) return process.exit(0); const c = workerData.cfg[j.c];
    if (last !== j.c) { Object.assign(E.TUNE, JSON.parse(JSON.stringify(T0)), c.TUNE || {}); for (const k in M0) Object.assign(E.MOVES[k], M0[k]); for (const [k, v] of Object.entries(c.MOVES || {})) { E.MOVES[k].min = v[0]; E.MOVES[k].max = v[1]; if (v[2] !== undefined) E.MOVES[k].cost = v[2]; } for (const k in A0) Object.assign(E.AI[k], A0[k], (c.AI || {})[k] || {}); last = j.c; }
    const [a, b] = j.p; let w = 0, t = 0, cap = 0; for (let k = 0; k < workerData.N; k++) { const sw = k & 1, r = E.simulate((k * 2654435761 + a.charCodeAt(0) * 977 + b.charCodeAt(1) * 131 + a.length * 7) >>> 0, true, sw ? [[b], [a]] : [[a], [b]], Object.assign({ first: (k >> 1) & 1 }, c.opt)); if ((r.winner === 0) !== !!sw) w++; t += r.turns; if (r.fin === 'decision') cap++; }
    parentPort.postMessage({ c: j.c, a, b, v: 100 * w / workerData.N, t: t / workerData.N, cap: 100 * cap / workerData.N }); });
} else {
  const site = process.argv[2], N = +process.argv[3], raw = process.argv[4], cfg = JSON.parse(raw.trim()[0] === '[' ? raw : fs.readFileSync(raw, 'utf8')), E = require(path.resolve(site) + '/js/engine.js');
  const R = E.CHAR_IDS.filter(x => !E.UNRELEASED.includes(x)), jobs = []; const M = cfg.map(() => { const m = {}; for (const r of R) m[r] = {}; return m; }), CP = cfg.map(() => ({}));
  cfg.forEach((c, i) => { for (let x = 0; x < R.length; x++) for (let y = x + 1; y < R.length; y++) if (c.pairs ? c.pairs.some(p => p.split('-').sort().join() === [R[x], R[y]].sort().join()) : !c.only || c.only.includes(R[x]) || c.only.includes(R[y])) jobs.push({ c: i, p: [R[x], R[y]] }); });
  const total = jobs.length; let done = 0, q = 0; const K = Math.min(14, total);
  for (let i = 0; i < K; i++) { const w = new Worker(__filename, { workerData: { site, N, cfg } }); const next = () => w.postMessage(q < total ? jobs[q++] : null); w.on('message', r => { M[r.c][r.a][r.b] = r.v; M[r.c][r.b][r.a] = 100 - r.v; CP[r.c][r.a + r.b] = r.cap; next(); if (++done === total) print(); }); next(); }
  const avg = (m, id) => { const v = Object.values(m[id]); return v.reduce((s, x) => s + x, 0) / v.length; };
  function print() { cfg.forEach((c, i) => { console.log('## ' + (c.name || JSON.stringify(c.TUNE || c.MOVES || {})) ); if (c.pairs) { console.log('  ' + c.pairs.map(p => { const [a, b] = p.split('-'); return NM[a] + '–' + NM[b] + ' ' + M[i][a][b].toFixed(1); }).join(' · ')); return; }
    const L = R.filter(id => !c.only || c.only.includes(id)).sort((a, b) => E.GRADE_N[a] - E.GRADE_N[b] || avg(M[i], b) - avg(M[i], a)); if (c.brief) return console.log('  ' + L.map(id => NM[id] + ' ' + avg(M[i], id).toFixed(1)).join(' · '));
    for (const id of L) console.log('  ' + E.GRADE_N[id] + ' ' + NM[id].padEnd(4) + avg(M[i], id).toFixed(1).padStart(5) + ' | ' + R.filter(x => x !== id).map(x => NM[x] + Math.round(M[i][id][x])).join(' ')); }); }
}
