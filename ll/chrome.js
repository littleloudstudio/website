/* Little Loud header: menus, the Work showreel, the Gateshead clock, and notes that retire themselves. */
(function () {
  var d = document;
  d.querySelectorAll('[data-until]').forEach(function (e) { if (Date.now() >= Date.parse(e.getAttribute('data-until'))) e.remove(); });


  var hd = d.querySelector('header.x-hd');
  if (!hd) return;
  var veil = d.querySelector('.x-veil'), menubtn = hd.querySelector('.x-menubtn'), cur = null, last = null;
  var KEYS = ['design', 'work', 'studio', 'mobile'];
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function set(k) {
    cur = k;
    KEYS.forEach(function (n) { var p = d.getElementById('p-' + n); if (p) p.hidden = n !== k; });
    hd.querySelectorAll('[data-menu]').forEach(function (b) { b.setAttribute('aria-expanded', b.getAttribute('data-menu') === k ? 'true' : 'false'); });
    veil.hidden = !k;
    menubtn.setAttribute('aria-label', k === 'mobile' ? 'Close menu' : 'Open menu');
    menubtn.querySelector('.ic-x').hidden = k !== 'mobile';
    menubtn.querySelector('.ic-b').hidden = k === 'mobile';
    if (k === 'work') startReel(); else stopReel();
  }
  hd.addEventListener('click', function (e) {
    var b = e.target.closest('[data-menu]');
    if (b) { last = b; var k = b.getAttribute('data-menu'); set(cur === k ? null : k); return; }
    var a = e.target.closest('[data-acc]');
    if (a) {
      var open = a.getAttribute('aria-expanded') !== 'true';
      hd.querySelectorAll('[data-acc]').forEach(function (x) {
        var on = x === a && open;
        x.setAttribute('aria-expanded', on ? 'true' : 'false');
        x.querySelector('i').textContent = on ? '\u2212' : '+';
        d.getElementById('a-' + x.getAttribute('data-acc')).hidden = !on;
      });
      return;
    }
    if (e.target.closest('.x-panel a, .x-logo')) set(null);
  });
  veil.addEventListener('click', function () { set(null); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) { set(null); if (last) last.focus(); } });
  addEventListener('resize', function () {
    if (cur === 'mobile' && innerWidth > 939) set(null);
    else if (cur && cur !== 'mobile' && innerWidth <= 939) set(null);
  });
  addEventListener('pageshow', function () { set(null); });

  /* the Work menu: point at a name and its picture rises in; left alone it runs through them */
  var wp = d.getElementById('p-work'), links = wp ? [].slice.call(wp.querySelectorAll('a.x-wkl')) : [], imgs = wp ? wp.querySelectorAll('.x-shot') : [];
  var frames = wp && wp.querySelector('.x-frames'), tag = wp && wp.querySelector('[data-cur-tag]'), see = wp && wp.querySelector('[data-cur-see]');
  var at = 0, hov = false, timer = null;
  function show(i) {
    if (i === at) return;
    [].forEach.call(imgs, function (im, n) { im.className = 'x-shot' + (n === i ? ' x-on' : n === at ? ' x-was' : ''); });
    links.forEach(function (l, n) { l.classList.toggle('x-on', n === i); });
    at = i;
    var real = links[i].hasAttribute('data-real');
    tag.textContent = real ? 'A real client' : 'A Little Loud brand concept';
    see.textContent = real ? 'Read the story' : 'See the whole brand';
    see.href = links[i].getAttribute('href');
  }
  function startReel() {
    [].forEach.call(imgs, function (im) { im.loading = 'eager'; });
    if (!timer && !RM) timer = setInterval(function () { if (!hov) show((at + 1) % links.length); }, 2600);
  }
  function stopReel() { clearInterval(timer); timer = null; hov = false; }
  if (links.length) {
    links.forEach(function (l, i) {
      l.addEventListener('mouseenter', function () { hov = true; show(i); });
      l.addEventListener('focus', function () { hov = true; show(i); });
      l.addEventListener('mouseleave', function () { hov = false; });
    });
    var stage = frames.parentNode.parentNode;
    stage.addEventListener('mouseenter', function () { hov = true; });
    stage.addEventListener('mouseleave', function () { hov = false; });
    stage.addEventListener('mousemove', function (e) {
      if (RM) return;
      var r = stage.getBoundingClientRect();
      var x = Math.max(-12, Math.min(12, (r.left + r.width / 2 - e.clientX) / 14)), y = Math.max(-12, Math.min(12, (r.top + r.height / 2 - e.clientY) / 14));
      frames.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    });
  }

  var clock = d.querySelector('[data-clock]');
  function time() { try { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' }); } catch (e) {} }
  if (clock) { time(); setInterval(time, 15000); }
})();

/* round four: Work menu pictures load when the menu is first used; films play only when you can see them */
(function () {
  var d = document, wp = d.getElementById('p-work');
  function load() { if (!wp) return; [].forEach.call(wp.querySelectorAll('img[data-src]'), function (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); }); }
  if (wp) {
    try { new MutationObserver(function () { if (!wp.hidden) load(); }).observe(wp, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) { load(); }
    var hd = d.querySelector('header');
    if (hd) ['pointerenter', 'focusin', 'touchstart'].forEach(function (ev) { hd.addEventListener(ev, load, { once: true, passive: true }); });
  }
  var vids = d.querySelectorAll('video[data-auto]');
  if (vids.length) {
    if ('IntersectionObserver' in window && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); } else { e.target.pause(); } }); }, { threshold: 0.25 });
      [].forEach.call(vids, function (v) { io.observe(v); });
    }
  }
})();

/* round six: menus open when the mouse is over them (they still open on a click or a tap), and the footer lists are open on a computer */
(function () {
  var d = document, hd = d.querySelector('header.x-hd');
  if (hd && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var t = null;
    [].forEach.call(hd.querySelectorAll('[data-menu]'), function (b) {
      if (b.getAttribute('data-menu') === 'mobile') return;
      b.addEventListener('pointerenter', function () { clearTimeout(t); if (innerWidth > 939 && b.getAttribute('aria-expanded') !== 'true') b.click(); });
    });
    hd.addEventListener('pointerenter', function () { clearTimeout(t); });
    hd.addEventListener('pointerleave', function () {
      clearTimeout(t);
      t = setTimeout(function () { var o = hd.querySelector('[data-menu][aria-expanded="true"]'); if (o && o.getAttribute('data-menu') !== 'mobile') o.click(); }, 350);
    });
  }
  if (innerWidth >= 700) [].forEach.call(d.querySelectorAll('details.ft-d'), function (x) { x.open = true; });
})();
