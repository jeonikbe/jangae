// node ui_arenas.js <site> <outDir> [ids,…|-] [WxH] : every arena (V8.3), one sheet of pictures each (a fight from four sides, from high up and as the menus see it, on the arena's own clock), and what it costs:
//   made: building it and its floor, the first time (ms); calls / tris: drawn by the dressing alone, over the four sides; parts: objects; tex: pictures of its own (MB on the card, with their small copies);
//   frame: a whole frame with the graphics card waited for (ms, the middle of 40)
const fs = require('fs'), path = require('path'), { open } = require('./page.js');
(async () => {
  const [, , ROOT, OUT, IDS = '-', WH = '390x844'] = process.argv, [w, h] = WH.split('x').map(Number); fs.mkdirSync(OUT, { recursive: true });
  const { page, errs, close } = await open(ROOT, { w, h });
  await page.addStyleTag({ content: '#game>*:not(canvas){visibility:hidden!important}' });
  const ids = IDS === '-' ? await page.evaluate(() => ENVS.map(e => e.id)) : IDS.split(',');
  await page.evaluate(() => { window.__rt = () => Performance.prototype.now.call(performance); for (let i = 0; i < 60; i++) { perf.slow = 0; __step(1, 33); } });
  for (const id of ids) {
    const r = await page.evaluate(async id => {
      const go2 = async n => { for (let i = 0; i < n; i++) { perf.slow = 0; __step(1, 33); for (let q = 0; q < 6; q++) await null; } }, g = renderer.getContext(), px = new Uint8Array(4), done = () => { g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); };
      dropArena(id); const t0 = __rt(); themeGroup(id); groundTexFor(id); const made = __rt() - t0;
      launch([['gojo', 'nobara'], ['yuta', 'hochang']], null, { kind: 'ai', title: 't', back: 'home', env: id, tags: [], seed: 5 }); await go2(130); clock.paused = true;
      const G = themeObj[id], shots = [], sides = [[0, 2.2, 12], [12, 2.2, 0], [0, 2.2, -12], [-12, 2.2, 0], [0, 11, 21], [6, 3, 24]];
      let calls = 0, tris = 0; const upd = updateCam, info = renderer.info;
      const at = p => { camera.position.set(...p); camera.lookAt(0, p[1] > 9 ? 0.5 : 1.5, 0); camera.fov = 52; camera.updateProjectionMatrix(); };
      const draw = () => (composer ? composer.render() : renderer.render(scene, camera));
      info.autoReset = false;
      for (let i = 0; i < 6; i++) {
        at(sides[i]); if (i < 4) { const n = []; for (const on of [true, false]) { G.visible = on; info.reset(); renderer.render(scene, camera); n.push(info.render.calls, info.render.triangles); } G.visible = true; calls += n[0] - n[2]; tris += n[1] - n[3]; }
        draw(); shots.push(renderer.domElement.toDataURL('image/jpeg', 0.86));
      }
      info.autoReset = true; const T = []; for (let i = 0; i < 48; i++) { at(sides[i % 4]); const t = __rt(); draw(); done(); if (i > 7) T.push(__rt() - t); } T.sort((a, b) => a - b);
      const tex = new Set(), mats = new Set(); let parts = 0; G.traverse(o => { if (o.isMesh || o.isSprite) { parts++; for (const m of [].concat(o.material)) { mats.add(m); if (m.map && !Object.values(TEX).includes(m.map) && m.map !== GROUND[id]) tex.add(m.map); } } });
      let mb = 0; for (const t of tex) mb += t.image.width * t.image.height * 4 * 1.33 / 1048576;
      clock.paused = false; leaveBattle(); await go2(4);
      return { name: envOf(id).name, made: +made.toFixed(1), calls: Math.round(calls / 4), tris: Math.round(tris / 4), parts, tex: tex.size + ' (' + mb.toFixed(1) + ' MB)', frame: +T[T.length >> 1].toFixed(1), shots };
    }, id);
    const shots = r.shots; delete r.shots; console.log(id.padEnd(9), JSON.stringify(r));
    const sheet = await page.context().browser().newPage(), cols = w > h ? 2 : 3; // the six pictures on one page
    await sheet.setViewportSize({ width: cols * Math.round(w * (w > h ? 0.6 : 1)), height: Math.round(6 / cols) * Math.round(h * (w > h ? 0.6 : 1)) });
    await sheet.setContent('<style>*{margin:0}body{display:grid;grid-template-columns:repeat(' + cols + ',1fr);background:#000}img{width:100%;display:block}</style>' + shots.map(s => '<img src="' + s + '">').join('')); await sheet.waitForTimeout(150);
    await sheet.screenshot({ path: path.join(OUT, id + '_' + WH + '.jpg'), type: 'jpeg', quality: 82 }); await sheet.close();
  }
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none'); await close();
})();
