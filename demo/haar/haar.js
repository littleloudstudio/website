(function(){
  var d = document, w = window, root = d.documentElement;
  var motion = root.classList.contains('mo');

  // things drift up into view as you scroll. Scroll fast and they just appear, so there are never blank gaps.
  var items = d.querySelectorAll('[data-rv]');
  var lastY = w.scrollY, lastT = Date.now(), vel = 0;
  w.addEventListener('scroll', function(){
    var now = Date.now(), dt = Math.max(1, now - lastT);
    vel = Math.abs(w.scrollY - lastY) / dt; lastY = w.scrollY; lastT = now;
  }, {passive: true});
  function quick(){ return vel > 1.8 && Date.now() - lastT < 150; }
  if (!motion || !('IntersectionObserver' in w)) {
    items.forEach(function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting || e.boundingClientRect.top < 0) { if (quick()) e.target.classList.add('fast'); e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px 10% 0px', threshold: 0});
    items.forEach(function(el){ io.observe(el); });
  }
  // gentle parallax on the big photo
  var pxs = motion ? Array.prototype.slice.call(d.querySelectorAll('[data-px]')) : [];
  var tick = false;
  function frame(){
    tick = false;
    var vh = w.innerHeight;
    pxs.forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var lim = r.height * .06, f = parseFloat(el.getAttribute('data-px')) || 0;
      var off = Math.max(-lim, Math.min(lim, (r.top + r.height / 2 - vh / 2) * f));
      var im = el.querySelector('img'); if (im) im.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0) scale(1.13)';
    });
  }
  if (pxs.length) { w.addEventListener('scroll', function(){ if (!tick) { tick = true; w.requestAnimationFrame(frame); } }, {passive: true}); frame(); }
  // menu on phones
  var burger = d.querySelector('.burger'), menu = d.getElementById('menu');
  if (burger && menu) burger.addEventListener('click', function(){
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.textContent = open ? 'Close' : 'Menu';
  });

  // the bag: kept for this visit only
  var KEY = 'haar-demo-bag', bag = [];
  try { bag = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch (e) { bag = []; }
  function save(){ try { sessionStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} }
  var drawer = d.getElementById('bag'), scrim = d.getElementById('scrim'), lastFocus = null;
  function money(n){ return '£' + n.toFixed(2).replace(/\.00$/, ''); }
  function render(){
    d.querySelectorAll('.bagcount').forEach(function(el){ el.textContent = bag.length; });
    if (!drawer) return;
    var list = drawer.querySelector('ul'), tot = drawer.querySelector('.tot span:last-child'), empty = drawer.querySelector('.empty');
    list.innerHTML = '';
    var sum = 0;
    bag.forEach(function(it, i){
      sum += it.price;
      var li = d.createElement('li'), name = d.createElement('span'), right = d.createElement('span'), rm = d.createElement('button');
      name.textContent = it.name; right.textContent = money(it.price);
      rm.type = 'button'; rm.textContent = 'Remove'; rm.setAttribute('aria-label', 'Remove ' + it.name);
      rm.addEventListener('click', function(){ bag.splice(i, 1); save(); render(); });
      right.appendChild(rm); li.appendChild(name); li.appendChild(right); list.appendChild(li);
    });
    tot.textContent = money(sum);
    empty.hidden = bag.length > 0;
  }
  function openBag(){
    if (!drawer) return;
    lastFocus = d.activeElement;
    drawer.hidden = false; scrim.hidden = false;
    drawer.querySelector('.close').focus();
  }
  function closeBag(){
    if (!drawer) return;
    drawer.hidden = true; scrim.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  d.querySelectorAll('.bagbtn').forEach(function(b){ b.addEventListener('click', openBag); });
  if (drawer){
    drawer.querySelector('.close').addEventListener('click', closeBag);
    scrim.addEventListener('click', closeBag);
    d.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !drawer.hidden) closeBag(); });
  }
  d.querySelectorAll('.add').forEach(function(b){
    b.addEventListener('click', function(){
      bag.push({ name: b.getAttribute('data-name'), price: parseFloat(b.getAttribute('data-price')) });
      save(); render(); openBag();
    });
  });
  render();

  // shop filters
  var fbtns = d.querySelectorAll('.filters button');
  function filter(cat){
    fbtns.forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-f') === cat ? 'true' : 'false'); });
    d.querySelectorAll('.prod').forEach(function(p){ p.hidden = !(cat === 'all' || p.getAttribute('data-cat') === cat); });
    var c = d.getElementById('count');
    if (c) c.textContent = d.querySelectorAll('.prod:not([hidden])').length + ' things';
  }
  if (fbtns.length){
    fbtns.forEach(function(b){ b.addEventListener('click', function(){
      var f = b.getAttribute('data-f'); filter(f);
      try { history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f); } catch (e) {}
    }); });
    var h = (location.hash || '').slice(1);
    filter(['surf', 'swim', 'layers'].indexOf(h) > -1 ? h : 'all');
  }

  // every form here is pretend
  d.querySelectorAll('form[data-demo]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var n = f.querySelector('.note') || f.parentNode.querySelector('.note');
      if (n) n.textContent = f.getAttribute('data-demo');
    });
  });
})();
