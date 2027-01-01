/* Little Loud homepage: the street of shopfronts, design pop-ups, stickers and the quick form. */
(function () {
  var d = document;

  d.querySelectorAll('[data-rail]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rail = d.querySelector('.rail'), card = rail.querySelector('.unit');
      var quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
      rail.scrollBy({ left: Number(b.getAttribute('data-rail')) * card.offsetWidth * (rail.clientWidth > 900 ? 2 : 1), behavior: quiet ? 'auto' : 'smooth' });
    });
  });

  var POPS = JSON.parse(d.getElementById('pops').textContent), pop = d.getElementById('pop');
  d.querySelectorAll('[data-pop]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = POPS[b.getAttribute('data-pop')];
      var img = pop.querySelector('img');
      img.src = p.img; img.alt = p.h;
      pop.querySelector('h3').textContent = p.h;
      pop.querySelector('[data-t]').textContent = p.t;
      pop.querySelector('[data-n]').textContent = p.n;
      pop.setAttribute('aria-label', p.h);
      pop.showModal();
      pop.scrollTop = 0;
    });
  });
  pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('[data-close]')) pop.close(); });

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.querySelectorAll('[data-drag]').forEach(function (el) {
    var from = null;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') { if (!reduce) { el.classList.remove('wig'); void el.offsetWidth; el.classList.add('wig'); } return; }
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      var t = (el.style.translate || '0px 0px').split(' ');
      var zoom = parseFloat(getComputedStyle(el.parentElement).zoom) || 1;
      from = { x: e.clientX, y: e.clientY, ox: parseFloat(t[0]) || 0, oy: parseFloat(t[1]) || 0, zoom: zoom };
      el.style.zIndex = 5;
    });
    el.addEventListener('pointermove', function (e) {
      if (from) el.style.translate = (from.ox + (e.clientX - from.x) / from.zoom) + 'px ' + (from.oy + (e.clientY - from.y) / from.zoom) + 'px';
    });
    function up() { from = null; }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('animationend', function () { el.classList.remove('wig'); });
  });

  /* the quick form goes to the same Google Form as before */
  var f = d.getElementById('quick');
  if (!f) return;
  var status = f.querySelector('[role="status"]');
  function say(text) { status.innerHTML = ''; var p = d.createElement('p'); p.className = 'note bad'; p.textContent = text; status.appendChild(p); }
  function thanks(n) {
    var box = d.createElement('div'); box.className = 'thanks'; box.tabIndex = -1;
    var h = d.createElement('h3'); h.textContent = 'Cheers' + (n ? ' ' + n : '') + '!';
    var p = d.createElement('p'); p.textContent = "That's come through to me. I'll have a look and get back to you within one working day.";
    var q = d.createElement('p'); q.innerHTML = 'Anything else in the meantime, email <a class="tl" href="mailto:hello@littleloud.studio">hello@littleloud.studio</a>';
    box.appendChild(h); box.appendChild(p); box.appendChild(q);
    f.innerHTML = ''; f.appendChild(box); box.focus();
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = f.elements['entry.42158495'], mail = f.elements['entry.569820088'], btn = f.querySelector('button[type="submit"]');
    if (!name.value.trim()) { say('Pop your name in the first gap.'); name.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { say("I need an email that works, or I can't write back."); mail.focus(); return; }
    var first = name.value.trim().split(' ')[0];
    if (f.elements.website.value) { thanks(first); return; }
    var data = new URLSearchParams();
    new FormData(f).forEach(function (v, k) { if (k.indexOf('entry.') === 0 && String(v).trim()) data.append(k, v); });
    btn.disabled = true; btn.textContent = 'Sending...'; status.innerHTML = '';
    fetch(f.action, { method: 'POST', mode: 'no-cors', body: data }).then(function () { thanks(first); }).catch(function () {
      btn.disabled = false; btn.textContent = 'Send it';
      say("Hmm, that didn't send. Your connection might have dropped. Try again, or email hello@littleloud.studio.");
    });
  });
})();
