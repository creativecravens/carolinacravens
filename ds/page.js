/* Design systems page: theme switches and demo states. State lives in aria-pressed. */
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-set-theme]');
  if (t) {
    t.closest('.dsp').dataset.theme = t.dataset.setTheme;
    t.parentNode.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
    return;
  }
  var live = e.target.closest('.dsp__live');
  if (!live) return;
  if (e.target.closest('a[href^="#"]')) e.preventDefault();
  var b = e.target.closest('button[aria-pressed]'), one = b && b.closest('[data-single]');
  if (one) one.querySelectorAll('button[aria-pressed]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  else if (b && b.closest('[data-toggle]')) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
});
