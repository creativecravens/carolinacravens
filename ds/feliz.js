/* Feliz 2027: the countdown clock and the language switch, as small samples of the full card. */
(function () {
  var es = document.documentElement.lang === 'es';
  var T = es ? { d0: '31 · dic · 2026', d1: '1 · ene · 2027', pm: ' p. m.', am: ' a. m.', a0: 'Año 2026. Presione para empezar la cuenta regresiva.', a1: 'Año 2027. Presione para verlo otra vez.' }
             : { d0: 'Dec 31 · 2026', d1: 'Jan 1 · 2027', pm: ' PM', am: ' AM', a0: 'Year 2026. Press to start the countdown.', a1: 'Year 2027. Press to see it again.' };
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  function face(k, isNew, left) {
    k.querySelector('.date').textContent = isNew ? T.d1 : T.d0;
    k.querySelector('.time').textContent = isNew ? '12:00:00' + T.am : '11:59:' + (60 - left) + T.pm;
    k.setAttribute('aria-label', isNew ? T.a1 : T.a0);
  }
  function midnight(k) {
    k.classList.remove('hot'); k.classList.add('is-new'); k.style.setProperty('--c', 1); face(k, true);
    if (!calm.matches) { k.classList.add('boom'); setTimeout(function () { k.classList.remove('boom'); }, 1700); }
    k._run = false;
  }
  function start(k) {
    if (k._run) return;
    k._run = true; k.classList.remove('is-new', 'boom');
    if (calm.matches) return midnight(k);
    var from = 5, t0 = performance.now();
    (function step(now) {
      var r = from - Math.max(0, now - t0) / 1000;
      if (r <= 0) return midnight(k);
      k.style.setProperty('--c', (1 - r / from).toFixed(4)); k.classList.toggle('hot', r < 3); face(k, false, Math.ceil(r));
      requestAnimationFrame(step);
    })(t0);
  }
  document.querySelectorAll('.fn-clock').forEach(function (k) { face(k, false, 10); });
  document.addEventListener('click', function (e) {
    var k = e.target.closest('.fn-clock'), b = e.target.closest('.fn-lang button');
    if (k) start(k);
    if (!b) return;
    b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    var words = b.closest('.fn-sample') && b.closest('.fn-sample').querySelector('[data-en]');
    if (words) { words.textContent = b.lang === 'en' ? words.dataset.en : words.dataset.es; words.lang = b.lang; }
  });
})();
