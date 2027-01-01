/* Animated picture of a while loop (workshop page). A light travels: start -> condition -> body steps -> back to the
 * condition, and leaves the loop when the condition is false. The code line that runs now is lit, and the boxes show the variables.
 * The example (filling a water bottle) is deliberately not one of the workshop tasks, so it gives no answer away.
 * window.CWLoopViz.create() -> { el, dispose }. No dependencies. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var FULL = 750, CUP = 250;
  var CODE = ['int water = 0;', 'int cups = 0;', 'while (water < 750)', '{', '    water = water + 250;', '    cups = cups + 1;', '}', 'Console.WriteLine(cups);'];

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function sv(tag, attrs, kids) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /* Every step of the run, computed by really running the example once. */
  function buildSteps() {
    var s = [], w = 0, c = 0, round = 0;
    var add = function (node, line, say, extra) { s.push(Object.assign({ node: node, line: line, water: w, cups: c, round: round, say: say }, extra || {})); };
    add('start', 0, 'לפני הלולאה: הבקבוק ריק, והמונה מתחיל ב-0.');
    for (;;) {
      var ok = w < FULL;
      add('cond', 2, ok ? 'בודקים את התנאי: יש פחות מ-750? כן, ולכן נכנסים לגוף.' : 'בודקים את התנאי: יש פחות מ-750? לא, ולכן יוצאים מהלולאה.', { ok: ok });
      if (!ok) break;
      round++; w += CUP; add('b1', 4, 'מוסיפים כוס מים. זה מה שמקרב את התנאי לעצירה.');
      c++; add('b2', 5, 'המונה גדל ב-1, וחוזרים לבדוק את התנאי.');
    }
    add('end', 7, 'אחרי הלולאה מדפיסים: ' + c + ' כוסות.');
    return s;
  }

  var POS = { start: [330, 52], cond: [330, 150], b1: [452, 262], b2: [208, 262], end: [75, 150] };
  function node(key, label, cls) {
    var p = POS[key];
    var shape = key === 'cond' ? sv('path', { d: 'M0 -44 L92 0 L0 44 L-92 0 Z', class: 'lv-shape' }) : sv('rect', { x: -72, y: -25, width: 144, height: 50, rx: 25, class: 'lv-shape' });
    return sv('g', { class: 'lv-node ' + (cls || ''), 'data-n': key, transform: 'translate(' + p[0] + ' ' + p[1] + ')' }, [shape, sv('text', { 'text-anchor': 'middle', y: 6 }, [label])]);
  }

  function create() {
    var steps = buildSteps(), i = 0, timer = null;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var water = sv('rect', { x: 2, width: 76, y: 170, height: 0, class: 'lv-water' });
    var spark = sv('circle', { r: 11, class: 'lv-spark', cx: 0, cy: 0 });
    var svg = sv('svg', { viewBox: '0 0 720 320', role: 'img', 'aria-label': 'תרשים של לולאת while: בודקים תנאי, מבצעים את הגוף, וחוזרים לבדוק את התנאי. כשהתנאי לא מתקיים יוצאים מהלולאה.' }, [
      sv('path', { class: 'lv-path', d: 'M330 77 V104' }),
      sv('path', { class: 'lv-path loop', d: 'M420 150 Q500 156 470 234' }), sv('path', { class: 'lv-path loop', d: 'M378 268 Q330 300 284 268' }), sv('path', { class: 'lv-path loop', d: 'M190 234 Q176 172 262 168' }),
      sv('path', { class: 'lv-path', d: 'M236 150 H152' }),
      sv('text', { x: 486, y: 150, class: 'lv-lbl yes' }, ['כן']), sv('text', { x: 196, y: 138, class: 'lv-lbl no', 'text-anchor': 'middle' }, ['לא']),
      node('start', 'התחלה'), node('cond', 'יש פחות מ-750?', 'cond'), node('b1', 'מוסיפים כוס'), node('b2', 'סופרים'), node('end', 'מדפיסים'),
      // the bottle
      sv('g', { transform: 'translate(606 80)' }, [
        sv('clipPath', { id: 'lv-clip' }, [sv('rect', { x: 2, y: 2, width: 76, height: 168, rx: 16 })]),
        sv('rect', { x: 24, y: -24, width: 32, height: 22, rx: 5, class: 'lv-cap' }),
        sv('g', { 'clip-path': 'url(#lv-clip)' }, [water]), sv('rect', { x: 1, y: 1, width: 78, height: 170, rx: 17, class: 'lv-bottle' }),
        sv('path', { class: 'lv-marks', d: 'M60 58 H78 M60 114 H78' })]),
      spark]);
    var codeEl = el('ol', { class: 'lv-code', dir: 'ltr', 'aria-label': 'הקוד של הדוגמה' }, CODE.map(function (l) { return el('li', {}, [l]); }));
    var vW = el('b', { dir: 'ltr' }), vC = el('b', { dir: 'ltr' }), vR = el('b', { dir: 'ltr' });
    var say = el('p', { class: 'lv-say', 'aria-live': 'off' });
    var play = el('button', { type: 'button', class: 'btn primary' }), next = el('button', { type: 'button', class: 'btn ghost' }, ['צעד הבא']), reset = el('button', { type: 'button', class: 'btn ghost' }, ['מההתחלה']);
    var box = el('section', { class: 'loopviz', 'aria-label': 'איך לולאת while עובדת' }, [
      el('div', { class: 'lv-head' }, [el('h2', {}, ['כך נראית לולאת while מבפנים']), el('p', {}, ['ממלאים בקבוק של 750 מ"ל בכוסות של 250. עקבו אחרי האור ואחרי הקוד.'])]),
      el('div', { class: 'lv-stage' }, [el('div', { class: 'lv-pic' }, [svg]), codeEl]),
      el('div', { class: 'lv-vars' }, [el('span', {}, ['water ', vW]), el('span', {}, ['cups ', vC]), el('span', {}, ['סיבוב ', vR])]),
      say, el('div', { class: 'row lv-ctl' }, [play, next, reset])]);

    function show() {
      var s = steps[i], p = POS[s.node];
      spark.style.transform = 'translate(' + p[0] + 'px,' + (p[1] - (s.node === 'cond' ? 44 : 25)) + 'px)';
      Array.prototype.forEach.call(svg.querySelectorAll('.lv-node'), function (g) { g.classList.toggle('on', g.getAttribute('data-n') === s.node); });
      svg.querySelector('.yes').classList.toggle('lit', s.ok === true); svg.querySelector('.no').classList.toggle('lit', s.ok === false);
      var h = 168 * s.water / FULL; water.style.transform = 'translateY(' + (-h) + 'px)'; water.setAttribute('height', 170);
      Array.prototype.forEach.call(codeEl.children, function (li, k) { li.classList.toggle('on', k === s.line || (s.node === 'start' && k === 1)); });
      vW.textContent = String(s.water); vC.textContent = String(s.cups); vR.textContent = String(s.round); say.textContent = s.say;
      next.disabled = i >= steps.length - 1;
    }
    function label() { play.textContent = timer ? 'עצירה' : 'הפעלה'; }
    function stop() { if (timer) { clearInterval(timer); timer = null; } label(); }
    function start() {
      if (i >= steps.length - 1) i = 0;
      show(); timer = setInterval(function () { if (i >= steps.length - 1) { stop(); return; } i++; show(); }, 1500); label();
    }
    play.addEventListener('click', function () { say.setAttribute('aria-live', 'off'); if (timer) stop(); else start(); });
    next.addEventListener('click', function () { stop(); say.setAttribute('aria-live', 'polite'); if (i < steps.length - 1) { i++; show(); } });
    reset.addEventListener('click', function () { stop(); i = 0; show(); });
    if (still) box.classList.add('still');
    show(); label();
    return { el: box, dispose: stop, steps: steps };
  }
  window.CWLoopViz = { create: create };
})();
