/* Little Loud movement (14 Dec 2026): smooth scrolling, the Work menu showreel, and the concept film strip.
   Everything here is switched off for anyone who has asked their device to reduce motion. */
(function(){
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. smooth scrolling */
  var lenis=null;
  if(!RM&&window.Lenis){
    lenis=new Lenis({lerp:.09,smoothWheel:true});
    (function raf(ts){lenis.raf(ts);requestAnimationFrame(raf)})(performance.now());
    window.__lenis=lenis;
    document.querySelectorAll('.mnav,.mm,dialog').forEach(function(m){m.setAttribute('data-lenis-prevent','')});
  }

  /* 2. the Work menu as a showreel: hover a name and its picture rises in; left alone, it runs through the brands */
  (function(){
    var root=document.querySelector('#mm-work .wk');if(!root)return;
    var menu=document.getElementById('mm-work'),links=[].slice.call(root.querySelectorAll('.wk-l a[data-i]')),
        frames=root.querySelector('.wk-frames'),imgs=frames.querySelectorAll('img'),stage=root.querySelector('.wk-stage'),
        tag=root.querySelector('.wk-tag'),see=root.querySelector('.wk-see'),cur=-1,z=1,timer=null,hov=false,loaded=false;
    function show(i,instant){
      if(i===cur)return;cur=i;var a=links[i],im=imgs[i];
      im.style.zIndex=++z;im.classList.remove('in','now');if(instant||RM)im.classList.add('now');void im.offsetWidth;im.classList.add('in');
      links.forEach(function(l){l.classList.toggle('on',l===a)});
      stage.href=a.getAttribute('href');
      var concept=a.dataset.k==='c';tag.hidden=!concept;see.firstChild.nodeValue=concept?'See the whole brand ':'Read the story ';
    }
    links.forEach(function(a,i){
      a.addEventListener('mouseenter',function(){hov=true;root.classList.add('dim');show(i)});
      a.addEventListener('focus',function(){root.classList.add('dim');show(i)});
      a.addEventListener('blur',function(){root.classList.remove('dim')});
    });
    root.querySelector('.wk-lists').addEventListener('mouseleave',function(){hov=false;root.classList.remove('dim')});
    stage.addEventListener('mouseenter',function(){hov=true});stage.addEventListener('mouseleave',function(){hov=false});
    function tick(){if(!menu.hidden&&!hov)show((cur+1)%links.length)}
    new MutationObserver(function(){
      if(menu.hidden){clearInterval(timer);timer=null;return}
      if(!loaded){loaded=true;imgs.forEach(function(im){im.loading='eager'})}
      if(!timer&&!RM)timer=setInterval(tick,2600);
    }).observe(menu,{attributes:true,attributeFilter:['hidden']});
    show(0,true);
    if(RM)return;
    var tx=0,ty=0,cx=0,cy=0,raf=0;
    function loop(){cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;frames.style.transform='translate3d('+cx.toFixed(2)+'px,'+cy.toFixed(2)+'px,0)';
      raf=(Math.abs(tx-cx)>.05||Math.abs(ty-cy)>.05)?requestAnimationFrame(loop):0}
    root.addEventListener('mousemove',function(e){var r=stage.getBoundingClientRect();
      tx=Math.max(-12,Math.min(12,(r.left+r.width/2-e.clientX)/40));ty=Math.max(-12,Math.min(12,(r.top+r.height/2-e.clientY)/40));if(!raf)raf=requestAnimationFrame(loop)});
  })();

  /* 3. the concept film strip: the section holds while the brands glide past (big screens only) */
  (function(){
    var sec=document.querySelector('[data-strip]');if(!sec||RM)return;
    var wrap=sec.querySelector(':scope>.wrap'),intro=wrap.querySelector('.intro'),track=wrap.querySelector('.brands');
    if(!intro||!track)return;
    var K=.66; /* how much page scroll the strip takes: two thirds of its width */
    var mq=matchMedia('(min-width:1000px) and (min-height:620px)');
    var bar,hint,on=false,dist=0,top=0,cards=[];
    function enable(){
      if(on)return;on=true;sec.classList.add('strip');
      intro.classList.add('strip-intro');track.insertBefore(intro,track.firstChild);
      bar=document.createElement('div');bar.className='strip-bar';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';wrap.appendChild(bar);
      hint=document.createElement('p');hint.className='strip-hint';hint.setAttribute('aria-hidden','true');hint.textContent='Keep scrolling';wrap.appendChild(hint);
      cards=[].slice.call(track.querySelectorAll('.bcard'));
      measure();update();
    }
    function disable(){
      if(!on)return;on=false;sec.classList.remove('strip');wrap.insertBefore(intro,track);intro.classList.remove('strip-intro');
      bar.remove();hint.remove();sec.style.height='';track.style.transform='';
      cards.forEach(function(c){var im=c.querySelector('.art img');if(im)im.style.transform=''});
    }
    function measure(){
      wrap.style.setProperty('--ch',Math.min(innerHeight*.6,600)+'px');
      dist=Math.max(0,track.scrollWidth-innerWidth);sec.style.height=(innerHeight+dist*K)+'px';
      top=sec.getBoundingClientRect().top+scrollY;
    }
    function update(){
      if(!on)return;
      var p=dist?Math.min(1,Math.max(0,(scrollY-top)/(dist*K))):0;
      track.style.transform='translate3d('+(-p*dist).toFixed(1)+'px,0,0)';
      bar.firstChild.style.transform='scaleX('+p.toFixed(4)+')';hint.style.opacity=p>.02?0:1;
      var mid=innerWidth/2;
      cards.forEach(function(c){var r=c.getBoundingClientRect();if(r.right<-200||r.left>innerWidth+200)return;
        var im=c.querySelector('.art img');if(im)im.style.transform='translate3d('+(-(r.left+r.width/2-mid)/innerWidth*5).toFixed(2)+'%,0,0)'});
    }
    function check(){mq.matches?enable():disable()}
    check();(mq.addEventListener?mq.addEventListener('change',check):mq.addListener(check));
    addEventListener('resize',function(){if(on){measure();update()}});
    addEventListener('scroll',update,{passive:true});
    if(lenis)lenis.on('scroll',update);
    addEventListener('load',function(){if(on){measure();update()}});
  })();
  /* 4. links to a place on the same page glide there and stop clear of the sticky top bar */
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||a.classList.contains('skip'))return;
    var id=decodeURIComponent(a.getAttribute('href').slice(1));if(!id)return;
    var t=document.getElementById(id);if(!t)return;
    var nav=document.querySelector('.nav'),off=(nav?nav.offsetHeight:0)+16;
    e.preventDefault();
    if(lenis)lenis.scrollTo(t,{offset:-off});
    else scrollTo({top:t.getBoundingClientRect().top+scrollY-off,behavior:RM?'auto':'smooth'});
    if(history.replaceState)history.replaceState(null,'','#'+id);
  });
})();
