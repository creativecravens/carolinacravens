/* shared/behaviors.js */
/* Optional demo behaviour. State lives in aria-pressed, so a framework can replace this file.
   data-toggle on a container: each button flips on and off.
   data-single on a container: exactly one button is on. */
document.addEventListener('click', function (event) {
  var button = event.target.closest('button[aria-pressed]');
  if (!button) return;
  var single = button.closest('[data-single]');
  if (single) {
    single.querySelectorAll('button[aria-pressed]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
  } else if (button.closest('[data-toggle]')) {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  }
});
/* shared/site.js */
/* Library page behaviour: which view shows, section jumps, theme switches, copy buttons,
   and the Usuals gallery. Plain script, no build step. */
(function () {
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var navLinks = document.querySelectorAll('.top nav a');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Shown inside another page's frame, a jump must move this page only, never the page around it.
  var es = document.documentElement.lang === 'es';
  var framed = window.self !== window.top;

  function reach(el, smooth) {
    var how = smooth && !calm.matches ? 'smooth' : 'auto';
    if (!framed) return el.scrollIntoView({ behavior: how, block: 'start' });
    var gap = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - gap, behavior: how });
  }

  function fitAll() {
    document.querySelectorAll('[data-fit]').forEach(function (box) {
      var inner = box.firstElementChild, w = Number(box.dataset.fit), k = Math.min(1, box.clientWidth / w);
      if (!box.clientWidth) return;
      inner.style.transform = 'scale(' + k + ')';
      box.style.height = Math.round(inner.offsetHeight * k) + 'px';
      box.style.overflow = 'hidden';
    });
  }

  function show(id, target) {
    var view = document.getElementById(id);
    if (!view || !view.classList.contains('view')) { view = views[0]; id = view.id; }
    views.forEach(function (v) { v.classList.toggle('is-on', v === view); });
    navLinks.forEach(function (a) { if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var here = document.querySelector('.top nav a[aria-current]');
    if (here) here.parentNode.scrollLeft = here.offsetLeft - here.parentNode.offsetLeft;
    fitAll();
    var el = target && document.getElementById(target);
    if (el) reach(el); else window.scrollTo(0, 0);
  }

  // The hash names a view (#inkbit) or something inside one (#inkbit-appbar).
  function route(want) {
    var id = typeof want === 'string' ? want : location.hash.slice(1), el = id && document.getElementById(id);
    if (el && el.classList.contains('view')) return show(id);
    var owner = el && el.closest('.view');
    if (owner) return show(owner.id, id);
    show(views[0].id);
  }

  // In a frame: change the address without the browser's own jump, then show the page.
  function open(id) {
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* the address stays as it was */ }
    route(id);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var theme = t.closest('[data-set-theme]'), copy = t.closest('.copy'), jump = t.closest('[data-jump]');
    var screen = t.closest('[data-screen]'), rail = t.closest('[data-rail]'), go = t.closest('[data-go]');
    if (theme) {
      theme.closest('.system').dataset.theme = theme.dataset.setTheme;
      theme.parentNode.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === theme)); });
    }
    if (copy) navigator.clipboard.writeText(copy.nextElementSibling.textContent).then(function () { copy.textContent = es ? 'Copiado' : 'Copied'; }, function () { copy.textContent = es ? 'Seleccione el código y cópielo' : 'Select the code and copy'; });
    if (jump) {
      var to = document.getElementById(jump.dataset.jump);
      if (to) reach(to, true);
    }
    if (screen) {
      e.preventDefault();
      var shot = document.getElementById(screen.dataset.screen);
      var row = shot && shot.closest('#usuals-screens');
      if (shot && framed && row) row.scrollBy({ left: shot.getBoundingClientRect().left - row.getBoundingClientRect().left, behavior: calm.matches ? 'auto' : 'smooth' });
      else if (shot) shot.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
      return;
    }
    if (rail) {
      var strip = document.getElementById('usuals-screens');
      strip.scrollBy({ left: Number(rail.dataset.rail) * 426, behavior: calm.matches ? 'auto' : 'smooth' });
    }
    if (go) { e.preventDefault(); if (framed) open(go.dataset.go); else location.hash = go.dataset.go; return; }
    // Sample links inside component demos and screens go nowhere.
    var a = t.closest('a[href^="#"]');
    if (a && a.closest('.demo, .us-screen, .us-cover')) { e.preventDefault(); return; }
    if (a && framed) { e.preventDefault(); open(a.getAttribute('href').slice(1)); }
  });

  // The page around the frame can ask for one page of the library by name.
  if (framed) window.addEventListener('message', function (e) {
    if (e.data && typeof e.data.openLibraryPage === 'string') open(e.data.openLibraryPage);
  });

  document.addEventListener('keydown', function (e) {
    var strip = e.target.closest && e.target.closest('#usuals-screens');
    if (!strip || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 426, behavior: calm.matches ? 'auto' : 'smooth' });
  });

  window.addEventListener('hashchange', route);
  window.addEventListener('resize', fitAll);
  route();

})();
