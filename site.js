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

  // Contact form: send to Formspree in the background and show the thank-you
  // here, instead of leaving the site. Without fetch it posts the normal way.
  var form = document.querySelector('form.form');
  var sent = document.getElementById('sent');
  if (form && sent && window.fetch && window.FormData) {
    var err = document.getElementById('form-err');
    var btn = form.querySelector('button[type="submit"]');
    var lbl = btn.querySelector('.lbl');
    var fail = function (msg) {
      err.textContent = (msg || 'Something went wrong and your message wasn’t sent.') +
        ' Please try again, or email gait@gwnventures.com.';
      err.hidden = false;
      btn.disabled = false;
      lbl.textContent = 'Send';
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;
      btn.disabled = true;
      lbl.textContent = 'Sending…';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) {
            form.hidden = true;
            sent.hidden = false;
            sent.focus();
            return;
          }
          return r.json().then(function (d) {
            fail(d && d.errors && d.errors.length ? 'Your message wasn\u2019t sent (' + d.errors.map(function (x) { return (x.field ? x.field + ' ' : '') + x.message; }).join('; ') + ').' : '');
          }, function () { fail(); });
        })
        .catch(function () { fail(); });
    });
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
