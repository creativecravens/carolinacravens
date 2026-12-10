/* Mirador Usuales. No libraries.
   1. Language: every bilingual node carries data-es and data-en.
   2. Menu tabs. 3. Club leaf card. 4. Phone bar highlight. 5. Checklists. */
(function () {
  'use strict';

  /* ---------- 1. Language ---------- */
  var KEY = 'usuales-lang';
  function stored() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function remember(lang) {
    try { window.localStorage.setItem(KEY, lang); } catch (e) { /* private mode, ignore */ }
  }

  function apply(lang) {
    var other = lang === 'es' ? 'en' : 'es';
    document.documentElement.setAttribute('lang', lang);
    document.querySelectorAll('[data-es]').forEach(function (el) {
      var next = el.getAttribute('data-' + lang);
      if (next === null) return;
      el.textContent = next;
      /* The second line of a stacked pair carries the OTHER language, so its marker flips too.
         Without this a screen reader reads English words with Spanish phonics. */
      el.setAttribute('lang', el.hasAttribute('data-alt') ? other : lang);
    });
    document.querySelectorAll('[data-es-label]').forEach(function (el) {
      var next = el.getAttribute('data-' + lang + '-label');
      if (next !== null) el.setAttribute('aria-label', next);
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
  }

  /* Spanish on first visit, whatever the browser reports. This is a Costa Rican place. */
  var lang = stored() === 'en' ? 'en' : 'es';
  apply(lang);

  document.querySelectorAll('.lang').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var hit = e.target.closest('button');
      if (!hit) return;
      lang = hit.getAttribute('data-lang');
      remember(lang);
      apply(lang);
    });
  });

  /* ---------- 2. Menu tabs ---------- */
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = list.querySelectorAll('[role="tab"]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
      });
    });
  });

  /* ---------- 3. Club leaf card ---------- */
  var card = document.getElementById('club-card');
  if (card) {
    var leaves = card.querySelectorAll('.leaf');
    var count = card.querySelector('.count');
    var help = card.querySelector('.help');
    var btn = card.querySelector('button');
    var tree = card.querySelector('.leaves');
    var words = {
      es: ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'],
      en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven']
    };
    var n = card.querySelectorAll('.leaf.on').length;

    function draw() {
      var left = 7 - n;
      leaves.forEach(function (l, i) { l.classList.toggle('on', i < n); });

      count.setAttribute('data-es', n < 7 ? n + ' de 7 hojas' : 'Árbol completo');
      count.setAttribute('data-en', n < 7 ? n + ' of 7 leaves' : 'Tree complete');

      help.setAttribute('data-es', n < 7
        ? 'Te faltan ' + words.es[left] + (left === 1 ? ' visita' : ' visitas') + ' para tu bebida usual por la casa.'
        : 'Tu bebida usual va por la casa hoy.');
      help.setAttribute('data-en', n < 7
        ? (left === 1 ? 'One more visit' : words.en[left].charAt(0).toUpperCase() + words.en[left].slice(1) + ' more visits') + ' and your usual is on the house.'
        : 'Your usual is on the house today.');

      btn.setAttribute('data-es', n < 7 ? 'Sellar mi visita' : 'Empezar otro árbol');
      btn.setAttribute('data-en', n < 7 ? 'Stamp my visit' : 'Start another tree');

      tree.setAttribute('data-es-label', words.es[n] + ' de siete hojas');
      tree.setAttribute('data-en-label', words.en[n] + ' of seven leaves');

      apply(lang);
    }
    btn.addEventListener('click', function () { n = n < 7 ? n + 1 : 0; draw(); });
    draw();
  }

  /* ---------- 4. Phone bar: mark the section on screen ---------- */
  var bar = document.querySelectorAll('.tabbar a[href^="#"]');
  if (bar.length) {
    var items = [];
    bar.forEach(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) items.push({ a: a, el: el });
    });
    var ticking = false;
    function mark() {
      ticking = false;
      var line = window.innerHeight * 0.4, cur = items[0];
      items.forEach(function (it) {
        if (it.el.getBoundingClientRect().top <= line) cur = it;
      });
      bar.forEach(function (a) { a.removeAttribute('aria-current'); });
      if (cur) cur.a.setAttribute('aria-current', 'true');
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(mark); }
    }, { passive: true });
    mark();
  }

  /* ---------- 5. Checklists: stamp the time a task closed ---------- */
  document.querySelectorAll('.check input[type="checkbox"]').forEach(function (box) {
    box.addEventListener('change', function () {
      var row = box.closest('li');
      var when = row && row.querySelector('.by');
      if (!when) return;
      if (box.checked) {
        var d = new Date();
        var h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
        var suffix = h < 12 ? 'a.m.' : 'p.m.';
        var h12 = h % 12 === 0 ? 12 : h % 12;
        when.textContent = h12 + ':' + m + ' ' + suffix;
      } else {
        when.textContent = '';
      }
    });
  });
})();
