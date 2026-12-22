// node ui_models.js <site> <outDir> <what> [ids,…] [LITE] : the bodies up close (V7.2), a row per fighter, one picture per run, drawn without the glow pass
//   what: 'body' (front, three quarters, side, back, and the head) | 'poses:stance,win,show,…' (P names, or stance / win / show) |
//   'walk' / 'run' (a stride in six frames) | 'move:<poseA>,<poseB>,…:<ms>' (the way between poses, eight frames)
//   split the ids over several runs side by side: software drawing is slow
const http = require('http'), fs = require('fs'), path = require('path'); process.env.GPU = process.env.GPU === undefined ? '1' : process.env.GPU; const { launch } = require('./browser.js');
const [ROOT, OUT, WHAT, IDSARG, LITEARG] = process.argv.slice(2), NPM = path.join(__dirname, '..', 'lib', 'three') + '/';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await launch(), p = await b.newPage({ viewport: { width: 1500, height: 460 } });
  await p.route(/three(\.js\/r128|@0\.128\.0)/, r => { const u = r.request().url(); r.fulfill({ path: u.includes('three.min') ? NPM + 'build/three.min.js' : NPM + 'examples/js/' + u.split('/examples/js/')[1], contentType: 'text/javascript' }); });
  await p.route(/fonts\.g/, r => r.abort());
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 300)));
  await p.addInitScript(() => { try { localStorage.clear(); } catch (e) {} window.requestAnimationFrame = () => 1; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(500);
  const ids = IDSARG && IDSARG !== 'all' ? IDSARG.split(',') : await p.evaluate(() => IDS.concat(['maho']));
  await p.evaluate(lite => { if (lite) setLite(true); hideCast(); document.querySelectorAll('body > *:not(canvas)').forEach(e => { e.style.display = 'none'; }); document.body.classList.remove('enter');
    canvas.style.cssText = 'position:fixed;inset:0;width:1500px;height:460px;z-index:99;display:block'; renderer.setPixelRatio(1); renderer.setSize(1500, 460, false); ADD.update(0); }, LITEARG === 'LITE');
  const stats = {}, pics = [];
  for (const id of ids) {
    stats[id] = await p.evaluate(async ([id, WHAT]) => {
      const t0 = Date.now(), f = id === 'maho' ? bodyOf('maho') : F[id], built = Date.now() - t0; hideCast(); f.show(new V3(0, 0, 0), 0); f.hold = true; f.face = null;
      await new Promise(r => setTimeout(r, 120)); // the photo face's picture
      const C = new THREE.PerspectiveCamera(30, 1, 0.1, 200), H = f.height, W = 1500, HH = 460;
      renderer.setScissorTest(true); renderer.autoClear = true; let calls = 0, tris = 0;
      const shot = (i, n, yaw, o) => {
        o = o || {}; const w = W / n, asp = w / HH, look = new V3(0, (o.y === undefined ? 0.5 : o.y) * H, 0), sp = (o.h || 1.22) * H, r = Math.max(sp, (o.wide || 0) / asp) / 2 / Math.tan(15 * Math.PI / 180);
        C.aspect = asp; C.updateProjectionMatrix(); C.position.set(Math.sin(yaw) * r, look.y + 0.09 * r, Math.cos(yaw) * r); if (o.at) { look.add(o.at); C.position.add(o.at); } C.lookAt(look);
        renderer.setViewport(i * w, 0, w, HH); renderer.setScissor(i * w, 0, w, HH); renderer.render(scene, C); calls = renderer.info.render.calls; tris = renderer.info.render.triangles;
      };
      let rt = 1; const step = (n, dt) => { for (let k = 0; k < n; k++) { rt += dt; f.update(dt, rt); } };
      step(30, 0.033);
      const poseOf = n => P[n === 'stance' ? f.s.stance : n === 'win' ? WIN_POSE[id] || f.s.win : n === 'show' ? SHOW_POSE[id] || 'jabR' : n] || P[f.s.stance];
      const [kind, a1, a2] = WHAT.split(':');
      if (kind === 'body') { shot(0, 6, 0); shot(1, 6, 0.7); shot(2, 6, Math.PI / 2); shot(3, 6, Math.PI); shot(4, 6, 0.35, { y: 0.8, h: 0.55 }); shot(5, 6, Math.PI - 0.6, { y: 0.8, h: 0.55 }); }
      else if (kind === 'poses') { const L = a1.split(','); for (let i = 0; i < L.length; i++) { f.to(poseOf(L[i]), 1); step(40, 0.033); shot(i, L.length, 0.5, { h: 1.45, wide: 1.5 }); } }
      else if (kind === 'walk' || kind === 'run') { const v = kind === 'run' ? 9 : 2.6; const go2 = n => { for (let k = 0; k < n; k++) { f.pos.z += v * 0.0166 * f.B.h; step(1, 0.0166); } }; go2(40); for (let i = 0; i < 6; i++) { go2(kind === 'run' ? 3 : 5); shot(i, 6, 1.2, { h: 1.35, at: new V3(0, 0, f.pos.z) }); } }
      else if (kind === 'move') { const L = a1.split(','), ms = +(a2 || 120), n = 8; f.to(poseOf(L[0]), 1); step(40, 0.033); const total = ms * (L.length - 1) * 1.6; let next = 1, t = 0; for (let i = 0; i < n; i++) { const until = total * (i + 1) / n; while (t < until) { if (next < L.length && t >= ms * (next - 1)) { f.to(poseOf(L[next]), ms, next === L.length - 1 ? EASE.back : EASE.out); next++; } step(1, 0.008); t += 8; } shot(i, n, 0.9, { h: 1.45, wide: 1.4 }); } }
      return { ms: built, calls, tris, png: canvas.toDataURL('image/jpeg', 0.9) }; // (in the same task as the drawing: the buffer is empty after it)
    }, [id, WHAT]);
    pics.push(stats[id].png); delete stats[id].png;
  }
  // the whole part in one picture, a row each
  const sheet = await p.evaluate(async pics => { const c = document.createElement('canvas'); c.width = 1500; c.height = 460 * pics.length; const g = c.getContext('2d');
    for (let i = 0; i < pics.length; i++) { const im = new Image(); im.src = pics[i]; await im.decode(); g.drawImage(im, 0, i * 460); } return c.toDataURL('image/jpeg', 0.88); }, pics);
  fs.writeFileSync(path.join(OUT, WHAT.split(':')[0] + '_' + ids[0] + '.jpg'), Buffer.from(sheet.split(',')[1], 'base64'));
  console.log(Object.entries(stats).map(([k, v]) => k + ' ' + v.calls + '/' + Math.round(v.tris / 1000) + 'k').join('  ')); console.log(await p.evaluate(() => { const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?'; }), 'errors', errs.length ? [...new Set(errs)].slice(0, 6) : 'none');
  await b.close(); srv.close();
});
