// node ui_shaders.js <site> <lite 0|1> [seconds]: is every shader a fight needs made ahead of time (app/boot.js WARM)? Fights with everyone in them, played fast; prints
// each shader made in the middle of one, with the event it was made for and what sets it apart from the others of its type. One made as a fight is set up (intro) is no hitch.
// (V8.2) perf.slow = 0: steps of 50 ms looked like a slow device, the glow was dropped after a second and a half and its passes were never looked at
const path = require('path'), site = path.resolve(process.argv[2]), lite = +process.argv[3], T = 1000 * (+process.argv[4] || 60), { open } = require('./page.js');
(async () => {
  const { page, errs, close } = await open(site, { w: 390, h: 844, lite: !!lite }), t0 = Date.now();
  const run = n => page.evaluate(async n => { for (let k = 0; k < n && !(battle && battle.done); k++) { perf.slow = 0; __step(1, 50); for (let q = 0; q < 12; q++) await null; } return !!battle && battle.done; }, n);
  const N0 = await page.evaluate(() => { window.__log = []; const P = renderer.info.programs, push = P.push; P.push = function (p) { const e = battle && battle.at ? battle.ev[battle.at - 1] : null; __log.push({ at: e ? e.t + ' ' + (e.mv || '') + ' ' + (e.a || '') : curView, key: p.cacheKey }); return push.apply(this, arguments); }; return P.length; });
  await run(120); const ahead = await page.evaluate(() => { const n = __log.length; __log.length = 0; setAdmin(true); return n; });
  const ids = await page.evaluate(() => IDS.slice()), L = []; for (let i = 0; i < ids.length; i += 4) { const q = ids.slice(i, i + 4); while (q.length < 4) q.push(ids.find(x => !q.includes(x))); L.push([q.slice(0, 2), q.slice(2)]); }
  let n = 0; for (const l of L) { if (Date.now() - t0 > T) break; await page.evaluate(([l, k]) => { clock.speed = 3; launch(l, null, { kind: 'ai', title: 'AI', back: 'home', env: ['school', 'rooftop', 'torii', 'colony', 'shinjuku', 'random'][k % 6], seed: 11 + k }); }, [l, n]); while (Date.now() - t0 < T) { if (await run(30)) { n++; break; } await page.waitForTimeout(5); } }
  const log = await page.evaluate(() => __log), mid = log.filter(x => !/^intro/.test(x.at));
  console.log((lite ? '최적화 모드' : '보통 모드') + ': ' + N0 + ' at the start, ' + ahead + ' made ahead on the menu, ' + n + '/' + L.length + ' fights, ' + (log.length - mid.length) + ' as a fight was set up, ' + mid.length + ' in the middle of one');
  for (const x of log) { const p = x.key.split(','), i = p.indexOf('highp'); console.log('  ' + x.at.padEnd(28) + (i > 0 && p[0].length < 12 ? p[0] + ' instanced ' + p[i + 4] + ', picture ' + p[i + 6] + ', vertex colours ' + p[i + 33] + ', skin ' + p[i + 44] + ', two sides ' + p[i + 63] + ', back ' + p[i + 64] + ', ' + p[i + 73] : x.key.replace(/\s+/g, ' ').slice(0, 150))); }
  console.log('errors:', errs.slice(0, 3).join(' | ') || 'none'); await close();
})();
