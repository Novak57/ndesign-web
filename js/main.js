(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Version switcher (development preview only) ---------- */
  var THEME_COLOR = { 1: '#f3f3f1', 2: '#f6f0e7', 3: '#ece5d8' };
  var vButtons = document.querySelectorAll('.vswitch [data-v]');
  function setVersion(v) {
    if (!THEME_COLOR[v]) v = '1';
    root.setAttribute('data-v', v);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', THEME_COLOR[v]);
    vButtons.forEach(function (b) {
      var on = b.getAttribute('data-v') === v;
      b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1;
    });
    try { localStorage.setItem('ndesign-v', v); } catch (e) {}
  }
  vButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-v');
      history.replaceState(null, '', '?v=' + v + location.hash);
      if (document.startViewTransition && !reduceMotion) document.startViewTransition(function () { setVersion(v); });
      else setVersion(v);
    });
  });
  var qv = new URLSearchParams(location.search).get('v');
  if (!THEME_COLOR[qv]) { try { qv = localStorage.getItem('ndesign-v'); } catch (e) {} }
  setVersion(THEME_COLOR[qv] ? qv : '1');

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
  var STEP = 4200, ri = 0, pinned = false, hovering = false;

  function loadScreen(i) {
    var img = screens[i].querySelector('img[data-src]');
    if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
  }
  function goBiz(n) {
    if (n === ri) return;
    loadScreen(n); loadScreen((n + 1) % screens.length);
    var prev = words[ri];
    prev.classList.remove('is-on'); prev.classList.add('is-out');
    setTimeout(function () { prev.classList.remove('is-out'); }, 600);
    screens[ri].classList.remove('is-on');
    tabs[ri].classList.remove('is-on'); tabs[ri].setAttribute('aria-pressed', 'false');
    ri = n;
    words[ri].classList.add('is-on'); screens[ri].classList.add('is-on');
    tabs[ri].classList.add('is-on'); tabs[ri].setAttribute('aria-pressed', 'true');
    now.classList.add('is-swap'); rotUrl.parentNode.style.opacity = 0;
    setTimeout(function () {
      now.innerHTML = '<b>' + tabs[ri].querySelector('b').textContent + '</b> ' + tabs[ri].querySelector('small').textContent;
      now.classList.remove('is-swap');
      rotUrl.textContent = urls[ri]; rotUrl.parentNode.style.opacity = 1;
    }, 250);
  }
  function setPinned(p) {
    pinned = p;
    bizBox.classList.toggle('is-pinned', p);
    play.hidden = !p;
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setPinned(true); goBiz(i); });
  });
  play.addEventListener('click', function () { setPinned(false); goBiz((ri + 1) % screens.length); });
  function pause(p) { hovering = p; bizBox.classList.toggle('is-paused', p); }
  art.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pause(true); });
  art.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') pause(false); });
  art.addEventListener('focusin', function () { pause(true); });
  art.addEventListener('focusout', function () { pause(false); });

  var fixScr = parseInt(new URLSearchParams(location.search).get('ekran'), 10);
  if (fixScr >= 0 && fixScr < screens.length) { setPinned(true); goBiz(fixScr); }
  else if (reduceMotion) setPinned(true);
  loadScreen(1);
  setInterval(function () {
    if (pinned || hovering || document.hidden) return;
    goBiz((ri + 1) % screens.length);
  }, STEP);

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
    document.getElementById('doneTitle').textContent = 'Hvala, ' + name + '!';
    document.getElementById('doneText').textContent = viaMail
      ? 'Otvorili smo vašu email aplikaciju s pripremljenom porukom, samo je pošaljite. Ako se ništa nije otvorilo, javite nam se na WhatsApp ili telefon.'
      : 'Upit je poslan. Javljamo se unutar 24 sata s prijedlogom i rokom za vaš demo.';
    form.hidden = true; done.hidden = false; done.focus();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    if (!form.ime.value.trim()) bad.push(form.ime);
    if (!/^\S+@\S+\.\S+$/.test(form.email.value.trim())) bad.push(form.email);
    [form.ime, form.email].forEach(function (f) { f.removeAttribute('aria-invalid'); });
    if (bad.length) {
      bad.forEach(function (f) { f.setAttribute('aria-invalid', 'true'); });
      var msgs = [];
      if (bad.indexOf(form.ime) > -1) msgs.push('upišite ime ili naziv tvrtke');
      if (bad.indexOf(form.email) > -1) msgs.push('provjerite email adresu (npr. ime@domena.hr)');
      err.textContent = 'Još samo: ' + msgs.join(' i ') + '.';
      err.hidden = false; bad[0].focus(); return;
    }
    err.hidden = true;
    var name = form.ime.value.trim();
    var body = 'Ime: ' + name + '\nEmail: ' + form.email.value + '\nPaket: ' + form.paket.value + '\n\n' + form.poruka.value;
    var key = form.getAttribute('data-key');
    if (!key) {
      location.href = 'mailto:info@ndesign.hr?subject=' + encodeURIComponent('Zahtjev za besplatni demo: ' + form.paket.value) + '&body=' + encodeURIComponent(body);
      showDone(name, true); return;
    }
    btn.disabled = true; btn.classList.add('is-loading'); btn.querySelector('span').textContent = 'Šaljemo…';
    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject: 'Zahtjev za besplatni demo: ' + form.paket.value, name: name, email: form.email.value, paket: form.paket.value, message: form.poruka.value })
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
  function syncCta() {
    var past = heroCtas.getBoundingClientRect().bottom < 0;
    var c = contact.getBoundingClientRect(), atContact = c.top < innerHeight && c.bottom > 0;
    mcta.classList.toggle('is-hidden', !past || atContact);
  }
  addEventListener('scroll', syncCta, { passive: true }); addEventListener('resize', syncCta); syncCta();

  document.getElementById('year').textContent = new Date().getFullYear();
})();
