(function () {
  'use strict';

  /* Hero entrance */
  document.querySelector('.hero').classList.add('is-in');

  /* Package buttons preselect the form */
  var form = document.getElementById('form');
  document.querySelectorAll('[data-pkg]').forEach(function (a) {
    a.addEventListener('click', function () { form.paket.value = a.getAttribute('data-pkg'); });
  });

  /* Contact form → opens mail client (no backend yet) */
  var err = document.getElementById('formErr');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    if (!form.ime.value.trim()) bad.push(form.ime);
    if (!/^\S+@\S+\.\S+$/.test(form.email.value.trim())) bad.push(form.email);
    [form.ime, form.email].forEach(function (f) { f.removeAttribute('aria-invalid'); });
    if (bad.length) {
      bad.forEach(function (f) { f.setAttribute('aria-invalid', 'true'); });
      err.textContent = bad[0] === form.ime
        ? 'Upišite ime ili naziv tvrtke kako bismo znali kome šaljemo demo.'
        : 'Email adresa nije ispravna. Provjerite je li upisana u obliku ime@domena.hr.';
      err.hidden = false; bad[0].focus(); return;
    }
    err.hidden = true;
    var body = 'Ime: ' + form.ime.value + '\nEmail: ' + form.email.value + '\nPaket: ' + form.paket.value + '\n\n' + form.poruka.value;
    location.href = 'mailto:info@ndesign.hr?subject=' + encodeURIComponent('Zahtjev za besplatni demo: ' + form.paket.value) + '&body=' + encodeURIComponent(body);
  });

  /* Hero: one business at a time. Headline word, phone screen, address and tab stay in sync.
     ~4.2 s each so all five show within ~20 s; a click on a tab pins that business.
     ?ekran=0..4 opens a specific one (handy for screenshots). */
  var urls = ['salon-lana.ndesign.hr', 'vila-maslina.ndesign.hr', 'konoba-skoj.ndesign.hr', 'kamen-gradnja.ndesign.hr', 'osmijeh-rijeka.ndesign.hr'];
  var words = document.querySelectorAll('.rot__w'), screens = document.querySelectorAll('.pscr');
  var tabs = document.querySelectorAll('.biz button'), bizBox = document.querySelector('.biz');
  var rotUrl = document.getElementById('rotUrl');
  var STEP = 4200, ri = 0, pinned = false;

  function goBiz(n) {
    if (n === ri) return;
    var prev = words[ri];
    prev.classList.remove('is-on'); prev.classList.add('is-out');
    setTimeout(function () { prev.classList.remove('is-out'); }, 600);
    screens[ri].classList.remove('is-on');
    tabs[ri].classList.remove('is-on'); tabs[ri].setAttribute('aria-pressed', 'false');
    ri = n;
    words[ri].classList.add('is-on'); screens[ri].classList.add('is-on');
    tabs[ri].classList.add('is-on'); tabs[ri].setAttribute('aria-pressed', 'true');
    var now = document.getElementById('bizNow');
    now.classList.add('is-swap');
    setTimeout(function () { now.innerHTML = '<b>' + tabs[ri].querySelector('b').textContent + '</b> ' + tabs[ri].querySelector('small').textContent; now.classList.remove('is-swap'); }, 250);
    rotUrl.parentNode.style.opacity = 0;
    setTimeout(function () { rotUrl.textContent = urls[ri]; rotUrl.parentNode.style.opacity = 1; }, 250);
  }
  function pin() { pinned = true; bizBox.classList.add('is-pinned'); }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pin(); goBiz(i); });
  });
  var fixScr = parseInt(new URLSearchParams(location.search).get('ekran'), 10);
  if (fixScr >= 0 && fixScr < screens.length) { pin(); goBiz(fixScr); }
  setInterval(function () {
    if (pinned || document.hidden) return;
    goBiz((ri + 1) % screens.length);
  }, STEP);

  /* Mobile: sticky CTA appears only once the hero buttons have scrolled away,
     and steps aside again while the contact form is on screen */
  var mcta = document.getElementById('mcta'), heroCtas = document.querySelector('.hero__ctas'), contact = document.getElementById('kontakt');
  function syncCta() {
    var past = heroCtas.getBoundingClientRect().bottom < 0;
    var c = contact.getBoundingClientRect(), atContact = c.top < innerHeight && c.bottom > 0;
    mcta.classList.toggle('is-hidden', !past || atContact);
  }
  addEventListener('scroll', syncCta, { passive: true }); addEventListener('resize', syncCta); syncCta();

  document.getElementById('year').textContent = new Date().getFullYear();
})();
