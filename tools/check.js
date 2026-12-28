// Runs the real page headlessly and prints today's sunset forecast as JSON,
// so an alert always uses exactly the same scoring as the app.
// Usage: npm i jsdom@24 && NODE_USE_ENV_PROXY=1 node tools/check.js <lat> <lon> "<name>"
const { JSDOM } = require('jsdom'), fs = require('fs'), path = require('path');
const [lat, lon, name = 'Place'] = process.argv.slice(2);
if (!isFinite(lat) || !isFinite(lon)) { console.error('Usage: check.js <lat> <lon> "<name>"'); process.exit(2); }
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), {
  runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost/',
  beforeParse(w) {
    w.fetch = fetch; w.ResizeObserver = class { observe() {} }; w.matchMedia = () => ({ matches: false });
    w.localStorage.setItem('ag-loc', JSON.stringify({ name, sub: '', lat: +lat, lon: +lon }));
  },
});
const $ = id => dom.window.document.getElementById(id).textContent, t0 = Date.now();
(function poll() {
  const err = $('err');
  if (err || Date.now() - t0 > 90000) { console.error(err || 'Timed out'); process.exit(1); }
  if (!/^\d+$/.test($('score'))) return setTimeout(poll, 500);
  console.log(JSON.stringify({ place: name, event: $('place'), score: +$('score'), verdict: $('word'), note: $('verdict'), models: $('range'), time: $('evTime'), best: $('best'), look: $('az'), summary: $('story') }, null, 1));
  process.exit(0);
})();
