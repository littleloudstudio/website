(function(){
  var d = document, w = window, root = d.documentElement;
  var motion = root.classList.contains('mo');

  // header settles into a frosted bar once you scroll
  var top = d.getElementById('top');
  function onHead(){ if (top) top.classList.toggle('scrolled', w.scrollY > 12); }
  onHead();

  // menu on phones
  var burger = d.querySelector('.burger'), menu = d.getElementById('menu');
  if (burger && menu) burger.addEventListener('click', function(){
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.firstChild.textContent = open ? 'Close' : 'Menu';
  });

  // every newsletter form here is pretend
  d.querySelectorAll('form[data-demo]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var n = f.querySelector('.note'); if (n) n.textContent = f.getAttribute('data-demo');
      var i = f.querySelector('input'); if (i) i.value = '';
    });
  });

  // ---------------------------------------------------------------- reveals
  // headings rise word by word; everything else drifts up. Scroll fast and it just appears, no blank gaps.
  d.querySelectorAll('[data-split]').forEach(function(el){
    if (!motion) return;
    var k = 0;
    (function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(c){
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(part){
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
            var o = d.createElement('span'); o.className = 'w';
            var i = d.createElement('span'); i.className = 'wi'; i.style.setProperty('--wd', (k++ * 70) + 'ms');
            i.textContent = part; o.appendChild(i); frag.appendChild(o);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
  });
  var items = d.querySelectorAll('[data-rv],[data-split]');
  var lastY = w.scrollY, lastT = Date.now(), vel = 0;
  w.addEventListener('scroll', function(){
    var now = Date.now(), dt = Math.max(1, now - lastT);
    vel = Math.abs(w.scrollY - lastY) / dt; lastY = w.scrollY; lastT = now;
  }, {passive: true});
  function quick(){ return vel > 1.8 && Date.now() - lastT < 150; }
  function show(el){ if (quick()) el.classList.add('fast'); el.classList.add('in'); }
  if (!motion || !('IntersectionObserver' in w)) {
    items.forEach(function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting || e.boundingClientRect.top < 0) { show(e.target); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px 10% 0px', threshold: 0});
    items.forEach(function(el){ io.observe(el); });
  }

  // ---------------------------------------------------------------- parallax and the tide going out
  var pxs = motion ? Array.prototype.slice.call(d.querySelectorAll('[data-px]')) : [];
  var wine = d.getElementById('wine'), hero = d.querySelector('.hero');
  var ticking = false;
  function frame(){
    ticking = false;
    var vh = w.innerHeight;
    pxs.forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var f = parseFloat(el.getAttribute('data-px')) || 0;
      var lim = r.height * .065;
      var off = Math.max(-lim, Math.min(lim, (r.top + r.height / 2 - vh / 2) * f));
      var img = el.querySelector('.stack') || el.querySelector('img') || el;
      img.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0) scale(1.14)';
    });
    if (wine && hero && motion) {
      var p = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / (hero.offsetHeight * .8)));
      wine.style.transform = 'translateY(' + (p * 26).toFixed(1) + 'px)';
    }
  }
  function req(){ onHead(); if (!ticking) { ticking = true; w.requestAnimationFrame(frame); } }
  w.addEventListener('scroll', req, {passive: true});
  w.addEventListener('resize', req);
  frame();

  // ---------------------------------------------------------------- the sea outside the window
  // a slow, blurred loop of real water, only behind the glass of the window. Loads late, only plays on screen, never with reduced motion.
  var sea = d.querySelector('video.sea');
  if (sea && motion && 'IntersectionObserver' in w) {
    var seaIO = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting) {
          if (!sea.src) { sea.src = sea.getAttribute('data-src'); sea.load(); }
          sea.playbackRate = .8;
          var pr = sea.play(); if (pr && pr.catch) pr.catch(function(){});
        } else if (sea.src) { sea.pause(); }
      });
    }, {rootMargin: '200px 0px'});
    seaIO.observe(sea);
    sea.addEventListener('playing', function(){ sea.playbackRate = .8; sea.classList.add('on'); });
  } else if (sea) { sea.remove(); }

  // ---------------------------------------------------------------- booking (pretend)
  var form = d.getElementById('booking');
  if (!form) return;
  var MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var EVENTS = {
    orange: ['Orange wine, explained', 'Thursday 14 January, 7pm'],
    records: ['Records and reds', 'Sunday 24 January, from 5pm'],
    seaglass: ['Sea glass at low tide', 'Saturday 30 January, morning (we\'ll text you the time)'],
    supper: ['Winemaker supper', 'Friday 12 February, 7pm'],
    quiz: ['The blind tasting quiz', 'Thursday 25 February, 7.30pm']
  };
  var sel = d.getElementById('for'), days = d.getElementById('days'), times = d.getElementById('times');
  var timeNote = d.getElementById('timenote'), guestsOut = d.getElementById('guests'), err = d.getElementById('err');
  var result = d.getElementById('result'), sum = d.getElementById('sum');
  var guests = 2;

  // the next ten days we're open: Thursday to Sunday
  var t = new Date(); t.setHours(12, 0, 0, 0);
  var picked = 0, today = new Date().toDateString();
  while (picked < 10) {
    var dow = t.getDay();
    if (dow === 0 || dow >= 4) {
      var lab = d.createElement('label'); lab.className = 'chip day';
      var inp = d.createElement('input'); inp.type = 'radio'; inp.name = 'day';
      inp.value = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate();
      inp.setAttribute('data-dow', dow); inp.setAttribute('data-long', DAY[dow] + ' ' + t.getDate() + ' ' + MON[t.getMonth()]);
      var sp = d.createElement('span');
      sp.innerHTML = '<small>' + (t.toDateString() === today ? 'Today' : DAY[dow].slice(0, 3)) + '</small>' + t.getDate() + ' ' + MON[t.getMonth()].slice(0, 3);
      lab.appendChild(inp); lab.appendChild(sp); days.appendChild(lab);
      picked++;
    }
    t.setDate(t.getDate() + 1);
  }

  // made-up availability: the same day always shows the same gaps
  function seed(s){ var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function refreshTimes(){
    var day = form.querySelector('input[name=day]:checked');
    var boxes = times.querySelectorAll('input');
    if (!day) return;
    var h = seed(day.value), dow = +day.getAttribute('data-dow'), full = 0;
    boxes.forEach(function(b, i){
      var closed = dow === 0 && i > 6;            // Sundays: last table at 8
      var busy = ((h >> i) & 3) === 0 && i > 2;   // the later slots go first
      b.disabled = closed || busy;
      if (b.disabled) { full++; if (b.checked) b.checked = false; }
      b.parentNode.title = closed ? 'We close at 10 on Sundays' : (busy ? 'Fully booked' : '');
    });
    timeNote.textContent = full ? 'Crossed out means full, but we keep half the seats for walk-ins.' : 'Plenty of room that day.';
  }
  days.addEventListener('change', refreshTimes);

  form.querySelectorAll('.step').forEach(function(b){
    b.addEventListener('click', function(){
      guests = Math.max(1, Math.min(8, guests + (+b.getAttribute('data-d'))));
      guestsOut.textContent = guests;
    });
  });

  function fieldsFor(v){
    var ev = EVENTS[v];
    d.getElementById('f-day').hidden = !!ev;
    d.getElementById('f-time').hidden = !!ev || v === 'hire';
    d.getElementById('f-where').hidden = !!ev || v === 'hire';
  }
  try {
    var want = new URLSearchParams(location.search).get('for');
    if (want && sel.querySelector('option[value="' + want + '"]')) sel.value = want;
  } catch (e) {}
  fieldsFor(sel.value);
  sel.addEventListener('change', function(){ fieldsFor(sel.value); result.hidden = true; });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    err.textContent = '';
    var v = sel.value, ev = EVENTS[v], people = guests + (guests === 1 ? ' person' : ' people');
    var day = form.querySelector('input[name=day]:checked'), time = form.querySelector('input[name=time]:checked');
    var where = form.querySelector('input[name=where]:checked');
    var text;
    if (ev) text = ev[0] + ' · ' + ev[1] + ' · ' + people;
    else if (v === 'hire') {
      if (!day) { err.textContent = 'Pick a day first.'; return; }
      text = 'Hiring the whole bar · ' + day.getAttribute('data-long') + ' · about ' + people;
    } else {
      if (!day || !time) { err.textContent = !day ? 'Pick a day first.' : 'Pick a time that\'s free.'; return; }
      text = 'Table for ' + guests + ' · ' + day.getAttribute('data-long') + ' · ' + time.value + 'pm · ' + where.value.toLowerCase();
    }
    sum.textContent = text;
    result.hidden = false;
    result.focus();
  });
})();
