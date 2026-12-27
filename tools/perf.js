// node perf.js <site> [normal|lite|admin] [boot,screens,fight,sim] [WxH] : how long things take (V8.2), one line of JSON: for comparing two copies of the game, run turn about.
//   boot: from the first byte to the menu; screens: opening each screen (the first time, then the middle of the later ones) and what a tap on it costs, laid out too;
//   fight: the work of one frame (the page's own, then with the drawing calls), draw calls, triangles, what is thrown away; sim: 1:1 and 3:3 fights a second in the page
// All in milliseconds. The page runs on page.js's clock, so the times are read from the real one (Performance.prototype.now)
const { open } = require('./page.js');
(async () => {
  const [, , ROOT, MODE = 'normal', WHAT = 'boot,screens,fight,sim', WH = '390x844'] = process.argv, [w, h] = WH.split('x').map(Number), want = new Set(WHAT.split(','));
  const { page, errs, close } = await open(ROOT, { w, h, lite: MODE === 'lite' }), out = { mode: MODE };
  await page.evaluate(() => {
    window.__rt = () => Performance.prototype.now.call(performance);
    window.__mid = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? +b[b.length >> 1].toFixed(2) : null; };
    // f, its layout and the paint's style work: what a tap keeps the page busy with
    window.__cost = f => { const t = __rt(); f(); void document.body.offsetHeight; document.querySelectorAll('.view:not([hidden]) *').length; return __rt() - t; };
  });
  if (want.has('boot')) out.boot = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dom: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), nodes: document.querySelectorAll('*').length }; });
  if (MODE === 'admin') out.admin = await page.evaluate(() => ({ on: +__cost(() => setAdmin(true)).toFixed(1) }));
  if (want.has('screens')) out.screens = await page.evaluate(async () => {
    const R = {}, step = n => { for (let i = 0; i < n; i++) __step(1, 16); }, tick = () => new Promise(r => setTimeout(r, 0));
    const go = async (key, name, before) => { const a = []; for (let i = 0; i < 7; i++) { showScreen('home'); step(3); await tick(); if (before) before(); a.push(__cost(() => showScreen(name))); step(3); await tick(); } R[key] = [+a[0].toFixed(1), __mid(a.slice(1))]; };
    await go('play', 'play'); await go('ai', 'ai'); await go('tour', 'tour'); await go('upd', 'upd');
    for (const t of ['char', 'rate', 'rec']) await go('dex ' + t, 'dex', () => { dexTab = t; });
    // taps: a fighter's tab in the 도감, a fighter in the picker, a keyword of the update list
    const taps = async (key, sel, n) => { const a = []; for (let i = 0; i < n; i++) { const l = document.querySelectorAll(sel); if (!l.length) break; const b = l[(i * 5 + 1) % l.length]; a.push(__cost(() => b.click())); step(2); await tick(); } if (a.length) R[key] = [+Math.max(...a).toFixed(1), __mid(a)]; };
    dexTab = 'char'; showScreen('dex'); step(3); await taps('tap dex', '#chTabs .ct', 20); await taps('tap dex again', '#chTabs .ct', 20);
    showScreen('play'); step(3); await taps('tap pick', '#pGrid .pick', 14); showScreen('ai'); step(3); await taps('tap pick ai', '#aGrid .pick', 14);
    showScreen('upd'); step(3); await taps('tap keyword', '#uKeys button', 14); showScreen('home'); step(3); return R;
  });
  if (want.has('fight')) await page.evaluate(async () => { for (let i = 0; i < 480; i++) { __step(1, 16.7); if (i % 8 === 0) await new Promise(r => setTimeout(r, 0)); } }); // the menu makes the shaders of a fight first (boot.js WARM)
  if (want.has('fight')) for (const [key, L] of [['1:1', [['gojo'], ['jaegyu']]], ['3:3', [['yuta', 'kashimo', 'hochang'], ['nanami', 'jahom', 'panda']]]]) {
    out['fight ' + key] = await page.evaluate(async ([L, rep]) => {
      const tick = () => new Promise(r => setTimeout(r, 0)), realR = renderer.render; let tl = __cost(() => launch(L, null, { kind: 'ai', title: 't', back: 'home', env: 'school', tags: [], seed: 11 }));
      clock.speed = 1; const js = [], all = [], calls = [], tris = []; let draw = 0, heap = 0, up = 0, frames = 0;
      renderer.info.autoReset = false; const r0 = composer ? composer.render.bind(composer) : null;
      if (composer) composer.render = d => { const t = __rt(); r0(d); draw = __rt() - t; }; else renderer.render = (s, c) => { const t = __rt(); realR.call(renderer, s, c); draw += __rt() - t; };
      const m = () => (performance.memory ? performance.memory.usedJSHeapSize : 0);
      for (let i = 0; i < 900 && battle && !battle.done; i++) {
        renderer.info.reset(); draw = 0; const h0 = m(), t = __rt(); __step(1, 16.7); const T = __rt() - t, d = m() - h0;
        if (i > 40) { all.push(T); js.push(T - draw); calls.push(renderer.info.render.calls); tris.push(renderer.info.render.triangles); if (d >= 0) { heap += d; up++; } frames++; }
        await null; if (i % 6 === 0) await tick();
      }
      if (composer) composer.render = r0; else renderer.render = realR; renderer.info.autoReset = true;
      const s = all.slice().sort((a, b) => a - b), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
      showScreen('home'); __step(3, 16); return { launch: +tl.toFixed(1), js: +avg(js).toFixed(2), all: +avg(all).toFixed(2), p99: +s[Math.floor(s.length * 0.99)].toFixed(1), calls: Math.round(avg(calls)), tris: Math.round(avg(tris)), kbFrame: +(heap / Math.max(1, up) / 1024).toFixed(1), frames };
    }, [L]);
  }
  if (want.has('sim')) out.sim = await page.evaluate(() => { const run = (L, n) => { for (let i = 0; i < 40; i++) simulate(i * 7, true, L); const t = __rt(); for (let i = 0; i < n; i++) simulate(i * 7919 + 3, true, L); return +((__rt() - t) / n).toFixed(3); };
    const full = L => { const t = __rt(); for (let i = 0; i < 40; i++) simulate(i * 7919 + 3, false, L); return +((__rt() - t) / 40).toFixed(2); };
    return { '1:1': run([['yuta'], ['hochang']], 400), '3:3': run([['toji', 'hochang', 'wonjai'], ['jahom', 'gwanhyun', 'jungmin']], 120), 'shown 1:1': full([['yuta'], ['hochang']]), 'shown 3:3': full([['toji', 'hochang', 'wonjai'], ['jahom', 'gwanhyun', 'jungmin']]) }; });
  console.log(JSON.stringify(out)); if (errs.length) console.log('ERRORS ' + errs.slice(0, 5).join(' | '));
  await close();
})();
