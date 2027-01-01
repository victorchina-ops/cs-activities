/* Workshop 4 (while): score panel, optional badge, typical loop mistakes end cleanly, layout on desktop and phone.
 * Run: node tests/ui_w4.js   (never posts to the live sheet) */
const fs = require('fs'), path = require('path'), http = require('http');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require('/tmp/pt/node_modules/puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..'), SHOTS = path.join(__dirname, 'screens');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (n, ok, x) => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  -> ' + (x || ''))); };
(async () => {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (/js\/config\.js$/.test(p)) { res.writeHead(200, { 'Content-Type': MIME['.js'] }); return res.end(fs.readFileSync(f, 'utf8').replace(/ENDPOINT:\s*"[^"]*"/, 'ENDPOINT: ""')); }
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  }).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + '/index.html'); await page.waitForSelector('#f-name');
  await page.evaluate(() => localStorage.setItem('cw:student', JSON.stringify({ name: 'בודק', phone: '0500000001' })));
  const seed = (id, score) => page.evaluate((id, score) => { const done = {}; ['understand', 'plan', 'tests', 'skeleton', 'code', 'reflect'].forEach(k => done[k] = score !== null || ['code', 'reflect'].indexOf(k) < 0);
    localStorage.setItem('cw:t:0500000001:' + id, JSON.stringify({ v: 1, done, a: { understand: {}, plan: {}, tests: {}, skeleton: { correct: true, firstTry: true }, code: {}, reflect: {} }, hints: 0, runs: 0, testRuns: 0, best: 0, total: 0, activeSec: 0, submitted: score !== null, score: score === null ? null : { total: score }, forced: false, started: Date.now() })); }, id, score);
  const open = async h => { await page.goto(base + '/index.html?n=' + Math.random() + '#' + h); await sleep(700); };
  const panel = () => page.evaluate(() => document.querySelector('.score-panel').innerText.replace(/\s+/g, ' '));
  const shot = f => page.screenshot({ path: path.join(SHOTS, f), fullPage: true });
  await open('home'); check('home shows four workshops', await page.evaluate(() => document.querySelectorAll('.ws-card').length === 4)); await shot('w4-home.png');
  await open('w4'); check('no score before submitting', /נשארו להגשה: 2/.test(await panel()), await panel()); await shot('w4-page.png');
  const viz = await page.evaluate(() => { const q = s => document.querySelector(s), b = [...document.querySelectorAll('.lv-ctl .btn')]; const seen = []; while (!b[1].disabled) { b[1].click(); seen.push([...document.querySelectorAll('.lv-vars b')].map(x => x.textContent).join()); } return { last: seen[seen.length - 1], n: seen.length, say: q('.lv-say').textContent }; });
  check('loop picture runs to the end: 750 ml, 3 cups, 3 rounds', viz.last === '750,3,3' && viz.n === 11 && /3 כוסות/.test(viz.say), JSON.stringify(viz));
  await page.evaluate(() => { const b = [...document.querySelectorAll('.lv-ctl .btn')]; b[2].click(); for (let i = 0; i < 5; i++) b[1].click(); }); await sleep(900); await shot('w4-viz.png');
  check('only task 3 is optional', await page.evaluate(() => [...document.querySelectorAll('.task-card')].map(c => !!c.querySelector('.opt-badge')).join()) === 'false,false,true');
  await seed('w4t1', 90); await seed('w4t2', 80); await open('w4'); check('average of required tasks = 85', (await panel()).startsWith('85 '), await panel());
  await seed('w4t3', 70); await open('w4'); check('optional task adds 7', (await panel()).startsWith('92 ') && /בונוס של 7/.test(await panel()), await panel());
  await seed('w4t1', 100); await seed('w4t2', 100); await open('w4'); check('capped at 100', (await panel()).startsWith('100 '));
  await sleep(400); check('finish picture is shown with the score', await page.evaluate(() => { const i = document.querySelector('.score-panel .sp-media img'); i.scrollIntoView(); return new Promise(r => setTimeout(() => r(i.naturalWidth > 600), 500)); })); await shot('w4-done.png');
  await open('w3'); check('older workshops have no score panel', await page.evaluate(() => !document.querySelector('.score-panel')));
  // typical mistakes in the optional task must end with a clear failure, not a frozen page
  const sol = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/w4.json'), 'utf8')).tasks[2].solution;
  const cases = { 'missing read in the loop': sol.replace('                temp = int.Parse(Console.ReadLine());\n', ''), 'max starts at 0': sol.replace('int max = temp;', 'int max = 0;'), 'condition never false': sol.replace('while (temp != 999)', 'while (true)') };
  for (const k of Object.keys(cases)) {
    await seed('w4t3', null); await open('w4t3/code'); await page.waitForSelector('.CodeMirror');
    await page.evaluate(c => document.querySelector('.CodeMirror').CodeMirror.setValue(c), cases[k]);
    const t0 = Date.now(); await page.evaluate(() => [...document.querySelectorAll('.toolbar .btn')].find(e => e.textContent.includes('הרץ בדיקות')).click());
    await page.waitForSelector('.tsum', { timeout: 30000 });
    const txt = await page.evaluate(() => document.querySelector('.tsum strong').textContent);
    check(k + ': fails some tests within 10 s (' + txt + ', ' + (Date.now() - t0) + ' ms)', !/עברו 7 מתוך 7/.test(txt) && Date.now() - t0 < 10000);
    if (k === 'missing read in the loop') await shot('w4-mistake.png');
  }
  for (const [id, st] of [['w4t2', 'understand'], ['w4t2', 'tests'], ['w4t3', 'skeleton'], ['w4t1', 'code'], ['w4t2', 'code']]) { await seed(id, null); await open(id + '/' + st); await shot('w4-' + id + '-' + st + '.png'); }
  await page.setViewport({ width: 390, height: 844 });
  for (const h of ['home', 'w4', 'w4t2/code']) { await open(h); check('no sideways scroll on a phone: ' + h, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); if (h === 'w4') await shot('w4-phone.png'); }
  check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
  console.log(fails ? `\n${fails} FAILED` : '\nALL OK');
  await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
