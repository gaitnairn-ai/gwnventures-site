/* gwnventures.com: scroll reveal and the before/after switch. No dependencies. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal sections as they scroll in. Without IntersectionObserver, show everything.
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('on'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
  }

  // Before / after switch: plays on its own until someone clicks it.
  var ba = document.getElementById('ba');
  if (!ba) return;
  var btns = ba.querySelectorAll('.toggle button');
  var auto = !reduce;
  function set(v) {
    ba.classList.toggle('after', v === 'after');
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () { auto = false; set(b.dataset.v); });
  });
  if (auto) {
    setTimeout(function () { if (auto) set('after'); }, 1800);
    // Flip a few times, then settle on "after" so nothing keeps moving.
    var flips = 0;
    var timer = setInterval(function () {
      if (!auto || ++flips > 5) { clearInterval(timer); if (auto) set('after'); return; }
      set(ba.classList.contains('after') ? 'before' : 'after');
    }, 4500);
  }
})();
