(function(){
  var d = document;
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
