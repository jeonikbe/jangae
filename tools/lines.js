// node lines.js <site> <fights> [part parts]: every line of narration and every chip of random fights, read for what must not be there: a hole (undefined, NaN, {A}), a wrong particle,
// a zero that says nothing (−0, +0%), a name twice running (규언의 규언의), a move with no name of its own at the end, and a fighter's old name after a rename (the 도감 lets you
// rename anyone: the text has to use the new name). Prints each kind once, with how often it came
const fs = require('fs'), vm = require('vm'), path = require('path'), site = path.resolve(process.argv[2]), N = +process.argv[3] || 2000, part = +process.argv[4] || 0, parts = +process.argv[5] || 1;
const store = {}, box = { console, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } } }; vm.createContext(box);
const src = ['js/engine.js', 'js/words.js', 'js/chips.js'].map(f => fs.readFileSync(path.join(site, f), 'utf8')).join('\n;\n') + '\n;Object.assign(globalThis, { simulate, IDS, names, describe, chipsFor, FX, FIN, LINES, META, SLOTS, BASIC });';
vm.runInContext(src, box); const { simulate, IDS, names, describe, chipsFor, FX, FIN, META, SLOTS } = box, bad = new Map(), note = (k, t) => { const o = bad.get(k) || { n: 0, t }; o.n++; bad.set(k, o); };
const real = {}; for (const id of IDS) real[id] = FX[id].name; let lines = 0, chips = 0;
const batchim = c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? n % 28 > 0 : null; };
const read = (t, at, renamed) => {
  if (/undefined|NaN|null|\{[A-Z]|\[object/.test(t)) note('hole: ' + at, t); if (/[−+]0(?![.\d~])(%|\b)/.test(t) && !/±0/.test(t)) note('says nothing: ' + at, t); if (/(\S+의) \1/.test(t)) note('twice: ' + at, t);
  for (const m of t.matchAll(/([가-힣])(이|가|은|는|을|를|과|와|으로|로)(?=[ .,!?]|$)/g)) { const w = t.slice(0, m.index + 1).match(/[가-힣]+$/); const own = Object.values(renamed ? names : real).find(n => w && w[0].endsWith(n) && w[0].length === n.length); if (!own) continue; const b = batchim(m[1]), j = m[2]; if (('이은을과'.includes(j) && !b) || (['가', '는', '를', '와'].includes(j) && b)) note('particle: ' + own + j, t); }
  if (renamed) t = t.replace(/람자홈자홈자홈|예성이 리즈시절/g, ''); // (what the technique and the passive are called)
  if (renamed) for (const id of IDS) if (t.includes(real[id]) && !(id === 'yuta' && /최홍림/.test(t) && !/(^|[^최])홍림/.test(t))) note('old name ' + real[id] + ': ' + at, t);
};
for (const id of IDS) for (const mv of (SLOTS[id] || []).filter(Boolean)) { if (!META[mv]) note('no name: ' + mv, ''); if (!FIN[mv] && !['copy', 'gaslight', 'mirror', 'gorilla', 'spray'].includes(mv)) note('no name at the end: ' + mv, ''); }
for (let k = part; k < N; k += parts) {
  let s = k * 7 + 5; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, q = IDS.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
  const a = 1 + Math.floor(r() * 3), b = 1 + Math.floor(r() * 3), L = [q.slice(0, a), q.slice(a, a + b)], renamed = k % 2 === 1; for (const id of IDS) names[id] = renamed ? '별' + IDS.indexOf(id) + '나비' : real[id];
  for (const e of simulate((k * 2654435761) >>> 0, false, L, r() < 0.2 ? { awaken: Object.fromEntries(q.slice(0, a + b).map(x => [x, true])) } : {}).ev) {
    const d = describe(e), at = e.t + (e.mv ? ':' + e.mv : ''); if (!d) { note('nothing said: ' + at, ''); continue; } for (const t of [d.title, d.line, d.amt]) if (t) { lines++; read(String(t), at, renamed); }
    if (!d.line && !['goalEnd'].includes(e.t)) note('no line: ' + at, ''); if (e.s) for (const id of L.flat()) for (const c of chipsFor(id, e.s[id], e.s)) { chips++; read(c[0], 'chip ' + id, renamed); }
  }
}
console.log(lines + ' lines, ' + chips + ' chips read'); for (const [k, v] of [...bad].sort((x, y) => y[1].n - x[1].n)) console.log(String(v.n).padStart(6) + ' ' + k + ' | ' + v.t.slice(0, 170));
