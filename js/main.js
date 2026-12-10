(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero entrance */
  document.querySelector('.hero').classList.add('is-in');

  /* ---------- Hero: one business at a time ----------
     Headline word, phone screen, address and tab stay in sync. Pauses while the
     pointer or focus is on the hero visual, never auto-plays with reduced motion,
     and a tab click pins that business until "Nastavi prikaz". ?ekran=0..4 opens one. */
  var urls = ['salon-lana.ndesign.hr', 'vila-maslina.ndesign.hr', 'konoba-skoj.ndesign.hr', 'kamen-gradnja.ndesign.hr', 'osmijeh-rijeka.ndesign.hr'];
  var words = document.querySelectorAll('.rot__w'), screens = document.querySelectorAll('.pscr');
  var tabs = document.querySelectorAll('.biz__tabs button'), bizBox = document.querySelector('.biz');
  var rotUrl = document.getElementById('rotUrl'), now = document.getElementById('bizNow'), play = document.getElementById('bizPlay');
  var art = document.querySelector('.hero__art');
  var msg = document.querySelector('.msg'), msgUrl = document.getElementById('msgUrl');
  var STEP = 4200, ri = 0, pinned = false, paused = false;
  var timer = null, startedAt = 0, remaining = STEP, swapTimer = null;
  bizBox.style.setProperty('--step', STEP + 'ms');

  /* preload every screenshot once the page is idle, so a switch never shows a blank screen */
  function loadScreen(i) {
    var img = screens[i].querySelector('img[data-src]');
    if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
    return screens[i].querySelector('img');
  }
  addEventListener('load', function () {
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 600); };
    idle(function () { for (var i = 1; i < screens.length; i++) loadScreen(i); });
  });

  function restart(el) { el.classList.remove('is-on'); void el.offsetWidth; el.classList.add('is-on'); }

  function goBiz(n) {
    if (n === ri) return;
    loadScreen(n);
    words.forEach(function (w, i) { w.classList.toggle('is-out', i === ri); w.classList.toggle('is-on', i === n); });
    screens.forEach(function (s, i) { s.classList.toggle('is-on', i === n); });
    tabs.forEach(function (t, i) { t.classList.toggle('is-on', i === n); t.setAttribute('aria-pressed', String(i === n)); });
    var prev = words[ri];
    setTimeout(function () { if (!prev.classList.contains('is-on')) prev.classList.remove('is-out'); }, 600);
    ri = n;
    clearTimeout(swapTimer);
    now.classList.add('is-swap'); rotUrl.parentNode.style.opacity = 0;
    swapTimer = setTimeout(function () {
      now.innerHTML = '<b>' + tabs[ri].querySelector('b').textContent + '</b> ' + tabs[ri].querySelector('small').textContent;
      now.classList.remove('is-swap');
      rotUrl.textContent = urls[ri]; rotUrl.parentNode.style.opacity = 1;
      msgUrl.textContent = urls[ri]; msg.classList.remove('is-pop'); void msg.offsetWidth; msg.classList.add('is-pop');
    }, 250);
  }

  /* one timer drives the rotation; the progress bar and the switch always agree */
  function schedule(ms) {
    clearTimeout(timer);
    if (pinned || paused) return;
    remaining = ms; startedAt = Date.now();
    timer = setTimeout(function () {
      if (document.hidden) { schedule(STEP); return; }
      goBiz((ri + 1) % screens.length);
      schedule(STEP);
    }, ms);
  }
  function setPinned(p) {
    pinned = p;
    bizBox.classList.toggle('is-pinned', p);
    play.hidden = !p;
    if (p) clearTimeout(timer);
  }
  function setPaused(p) {
    if (p === paused) return;
    paused = p;
    bizBox.classList.toggle('is-paused', p);
    if (p) { clearTimeout(timer); remaining = Math.max(0, remaining - (Date.now() - startedAt)); }
    else schedule(remaining);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setPinned(true); goBiz(i); });
  });
  play.addEventListener('click', function () {
    setPinned(false);
    goBiz((ri + 1) % screens.length);
    restart(tabs[ri]);
    schedule(STEP);
  });
  /* tapping the phone shows the next example (and pins it), like the tabs */
  document.querySelector('.phone').addEventListener('click', function () { setPinned(true); goBiz((ri + 1) % screens.length); });
  art.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setPaused(true); });
  art.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') setPaused(false); });
  art.addEventListener('focusin', function () { setPaused(true); });
  art.addEventListener('focusout', function (e) { if (!art.contains(e.relatedTarget)) setPaused(false); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !pinned && !paused) { restart(tabs[ri]); schedule(STEP); } });

  var fixScr = parseInt(new URLSearchParams(location.search).get('ekran'), 10);
  if (fixScr >= 0 && fixScr < screens.length) { setPinned(true); goBiz(fixScr); }
  else if (reduceMotion) setPinned(true);
  else schedule(STEP);

  /* ---------- Package buttons preselect the form ---------- */
  var form = document.getElementById('form');
  document.querySelectorAll('[data-pkg]').forEach(function (a) {
    a.addEventListener('click', function () { form.paket.value = a.getAttribute('data-pkg'); });
  });

  /* ---------- Contact form ----------
     With a Web3Forms key in data-key it posts directly and shows a confirmation.
     Without one (development), it opens the visitor's mail app with the message
     prepared and still shows what happens next plus WhatsApp/phone alternatives. */
  var err = document.getElementById('formErr'), btn = document.getElementById('formBtn');
  var done = document.getElementById('formDone');
  function showDone(name, viaMail) {
    done.classList.toggle('is-pending', viaMail);
    document.getElementById('doneTitle').textContent = viaMail ? 'Još samo jedan korak, ' + name : 'Hvala, ' + name + '!';
    document.getElementById('doneText').textContent = viaMail
      ? 'Otvorili smo vašu email aplikaciju s pripremljenom porukom, samo je pošaljite. Ako se ništa nije otvorilo, javite nam se na WhatsApp ili telefon.'
      : 'Upit je poslan. Javljamo se unutar 24 sata s prijedlogom i rokom za vaš demo.';
    form.hidden = true; done.hidden = false; done.focus();
  }
  document.getElementById('doneAgain').addEventListener('click', function () {
    form.reset(); done.hidden = true; form.hidden = false; form.ime.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    if (!form.ime.value.trim()) bad.push(form.ime);
    var contactVal = form.kontakt.value.trim();
    var isEmail = /^\S+@\S+\.\S+$/.test(contactVal), isPhone = (contactVal.replace(/\D/g, '').length >= 8) && /^[+\d\s()\/-]+$/.test(contactVal);
    if (!isEmail && !isPhone) bad.push(form.kontakt);
    [form.ime, form.kontakt].forEach(function (f) { f.removeAttribute('aria-invalid'); });
    if (bad.length) {
      bad.forEach(function (f) { f.setAttribute('aria-invalid', 'true'); });
      var msgs = [];
      if (bad.indexOf(form.ime) > -1) msgs.push('upišite ime ili naziv tvrtke');
      if (bad.indexOf(form.kontakt) > -1) msgs.push('upišite email (ime@domena.hr) ili broj mobitela (091 234 5678)');
      err.textContent = 'Još samo: ' + msgs.join(' i ') + '.';
      err.hidden = false; bad[0].focus(); return;
    }
    err.hidden = true;
    var name = form.ime.value.trim();
    var body = 'Ime: ' + name + '\nKontakt: ' + contactVal + '\nPaket: ' + form.paket.value + '\n\n' + form.poruka.value;
    var key = form.getAttribute('data-key');
    if (!key) {
      location.href = 'mailto:info@ndesign.hr?subject=' + encodeURIComponent('Zahtjev za besplatni demo: ' + form.paket.value) + '&body=' + encodeURIComponent(body);
      showDone(name, true); return;
    }
    btn.disabled = true; btn.classList.add('is-loading'); btn.querySelector('span').textContent = 'Šaljemo…';
    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject: 'Zahtjev za besplatni demo: ' + form.paket.value, name: name, kontakt: contactVal, email: isEmail ? contactVal : undefined, telefon: isPhone ? contactVal : undefined, paket: form.paket.value, message: form.poruka.value })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.success) throw new Error('send failed');
      showDone(name, false);
    }).catch(function () {
      err.textContent = 'Upit se nije poslao, vjerojatno zbog veze. Pokušajte ponovno ili nam se javite na WhatsApp ili telefon.';
      err.hidden = false;
    }).then(function () {
      btn.disabled = false; btn.classList.remove('is-loading'); btn.querySelector('span').textContent = 'Zatražite besplatni demo';
    });
  });

  /* ---------- Mobile sticky CTA: after the hero, away while the form is on screen ---------- */
  var mcta = document.getElementById('mcta'), heroCtas = document.querySelector('.hero__ctas'), contact = document.getElementById('kontakt');
  var foot = document.querySelector('.foot');
  function syncCta() {
    var c = contact.getBoundingClientRect(), atContact = c.top < innerHeight && c.bottom > 0;
    var atFoot = foot.getBoundingClientRect().top < innerHeight;
    mcta.classList.toggle('is-hidden', atContact || atFoot);
  }
  addEventListener('scroll', syncCta, { passive: true }); addEventListener('resize', syncCta); syncCta();

  /* Nav marks the section in view */
  var navLinks = document.querySelectorAll('.nav__links a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t) spy.observe(t); });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
