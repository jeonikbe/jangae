// the browser for the screen tools: playwright's own Chromium if it is installed, else the Chrome or Edge already on this computer
const { chromium } = require('playwright');
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
exports.launch = async () => {
  let last;
  for (const channel of [undefined, 'chrome', 'msedge']) { try { return await chromium.launch({ channel, args: ARGS }); } catch (err) { last = err; } }
  throw last;
};
