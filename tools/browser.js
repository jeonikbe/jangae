// the browser for the screen tools: playwright's own Chromium if it is installed, else the Chrome or Edge already on this computer
const { chromium } = require('playwright');
// software drawing (the same picture on every computer); GPU=1 draws on the graphics card instead, many times faster (V7.2, ui_models.js)
const ARGS = process.env.GPU ? ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
exports.launch = async () => {
  let last;
  for (const channel of [undefined, 'chrome', 'msedge']) { try { return await chromium.launch({ channel, args: ARGS }); } catch (err) { last = err; } }
  throw last;
};
