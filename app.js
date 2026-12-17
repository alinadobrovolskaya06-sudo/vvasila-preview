(function(){
  /* SMART MOBILE DOCK: SHOW AFTER HERO, AUTO-HIDE ON PRICES/CONTACTS */
  var dock=document.getElementById('dock');
  if(dock){
    var hideTargets=[document.getElementById('prices'),document.getElementById('contacts')].filter(Boolean);
    function onScroll(){
      var pastHero=window.scrollY>window.innerHeight*0.72;
      var overTarget=hideTargets.some(function(el){
        var r=el.getBoundingClientRect();
        return r.top<window.innerHeight*0.82 && r.bottom>60;
      });
      dock.classList.toggle('show',pastHero && !overTarget);
    }
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll,{passive:true});
    onScroll();
  }

  /* BURGER MENU */
  var menu=document.getElementById('menu'),burger=document.getElementById('burger');
  if(menu&&burger){
    burger.addEventListener('click',function(){menu.classList.toggle('open')});
    menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('open')})});
  }

  /* SAFE SCROLL REVEAL (NEVER TRAPS CONTENT INVISIBLE) */
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.documentElement.classList.add('js-rv');
    var reveal=function(el){el.classList.remove('below');el.classList.add('in')};
    els.forEach(function(el){
      if(el.getBoundingClientRect().top>window.innerHeight+40)el.classList.add('below');
      else el.classList.add('in');
    });
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){reveal(e.target);io.unobserve(e.target)}});
    },{threshold:0.01,rootMargin:'0px 0px 180px 0px'});
    els.forEach(function(el){if(el.classList.contains('below'))io.observe(el)});
    window.addEventListener('scroll',function(){
      els.forEach(function(el){
        if(el.classList.contains('below')&&el.getBoundingClientRect().top<window.innerHeight+100){
          reveal(el);io.unobserve(el);
        }
      });
    },{passive:true});
    setTimeout(function(){els.forEach(reveal)},2500);
  } else {
    els.forEach(function(el){el.classList.add('in')});
  }

  /* MOBILE TARIFF TABS (1 SCREEN ON MOBILE, 3 COLUMNS ON DESKTOP) */
  var pTabs=document.getElementById('p-tabs'),pGrid=document.getElementById('p-grid');
  if(pTabs&&pGrid){
    pGrid.classList.add('js-tabs');
    var tabs=pTabs.querySelectorAll('.p-tab');
    var panels=pGrid.querySelectorAll('[data-tier-panel]');
    tabs.forEach(function(tab){
      tab.addEventListener('click',function(){
        var idx=tab.getAttribute('data-tier');
        tabs.forEach(function(t){
          var active=t.getAttribute('data-tier')===idx;
          t.classList.toggle('active',active);
          t.setAttribute('aria-selected',active?'true':'false');
        });
        panels.forEach(function(p){
          p.classList.toggle('active',p.getAttribute('data-tier-panel')===idx);
        });
      });
    });
  }

  /* REUSABLE CAROUSEL CONTROLLER */
  function initCarousel(opts){
    var track=document.getElementById(opts.trackId);
    if(!track)return;
    var slides=Array.prototype.slice.call(track.querySelectorAll(opts.slideSel));
    if(!slides.length)return;
    var prevBtn=document.getElementById(opts.prevId);
    var nextBtn=document.getElementById(opts.nextId);
    var countEl=document.getElementById(opts.countId);
    var dotsEl=opts.dotsId?document.getElementById(opts.dotsId):null;
    var cur=0;
    function stepSize(){return slides.length>1?(slides[1].offsetLeft-slides[0].offsetLeft):track.clientWidth}
    function updateUI(idx){
      cur=Math.max(0,Math.min(slides.length-1,idx));
      if(countEl)countEl.textContent=(cur+1)+' / '+slides.length;
      if(dotsEl)dotsEl.querySelectorAll('.car-dot').forEach(function(d,i){d.classList.toggle('active',i===cur)});
    }
    function goTo(idx){
      var t=(idx+slides.length)%slides.length;
      track.scrollTo({left:t*stepSize(),behavior:'smooth'});
      updateUI(t);
    }
    if(dotsEl){
      slides.forEach(function(_,i){
        var b=document.createElement('button');
        b.type='button';
        b.className='car-dot'+(i===0?' active':'');
        b.setAttribute('aria-label','Отзыв '+(i+1));
        b.addEventListener('click',function(){goTo(i)});
        dotsEl.appendChild(b);
      });
    }
    if(prevBtn)prevBtn.addEventListener('click',function(){goTo(cur-1)});
    if(nextBtn)nextBtn.addEventListener('click',function(){goTo(cur+1)});
    var st;
    track.addEventListener('scroll',function(){
      clearTimeout(st);
      st=setTimeout(function(){
        var s=stepSize();
        if(s>0)updateUI(Math.round(track.scrollLeft/s));
      },70);
    },{passive:true});
  }

  initCarousel({trackId:'q-track',slideSel:'.q-card',prevId:'q-prev',nextId:'q-next',countId:'q-count'});
  initCarousel({trackId:'shot-track',slideSel:'.shot-slide',prevId:'car-prev',nextId:'car-next',countId:'car-count',dotsId:'car-dots'});

  /* TICKET MODAL WITH VPN TIMEOUT FALLBACK */
  var modal=document.getElementById('tmodal'),frame=document.getElementById('tmodal-frame'),load=document.getElementById('tmodal-load'),mTitle=document.getElementById('tmodal-title'),mExt=document.getElementById('tmodal-ext'),mExtBtn=document.getElementById('tmodal-ext-btn'),vpnHint=document.getElementById('tmodal-vpn-hint');
  var loadTimer=null;
  function openTicket(url,title){
    if(!modal)return;
    clearTimeout(loadTimer);
    mTitle.textContent=title||'Оформление участия';
    mExt.href=url;
    if(mExtBtn)mExtBtn.href=url;
    if(vpnHint)vpnHint.classList.remove('show');
    load.classList.remove('hide');
    frame.src=url;
    modal.hidden=false;
    requestAnimationFrame(function(){modal.classList.add('open')});
    document.body.classList.add('modal-open');
    loadTimer=setTimeout(function(){
      if(!load.classList.contains('hide')&&vpnHint)vpnHint.classList.add('show');
    },5500);
  }
  function closeTicket(){
    if(!modal)return;
    clearTimeout(loadTimer);
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
    setTimeout(function(){if(!modal.classList.contains('open')){modal.hidden=true;frame.src='about:blank';}},260);
  }
  if(modal&&frame){
    frame.addEventListener('load',function(){
      if(frame.src&&frame.src!=='about:blank'){
        clearTimeout(loadTimer);
        load.classList.add('hide');
      }
    });
    document.getElementById('tmodal-close').addEventListener('click',closeTicket);
    modal.addEventListener('click',function(e){if(e.target===modal)closeTicket()});
  }

  /* POLICY MODAL */
  var pModal=document.getElementById('pmodal');
  function openPolicy(){if(!pModal)return;pModal.hidden=false;requestAnimationFrame(function(){pModal.classList.add('open')});document.body.classList.add('modal-open')}
  function closePolicy(){if(!pModal)return;pModal.classList.remove('open');if(!modal||!modal.classList.contains('open'))document.body.classList.remove('modal-open');setTimeout(function(){if(!pModal.classList.contains('open'))pModal.hidden=true},260)}
  var openPolicyBtn=document.getElementById('open-policy');
  if(openPolicyBtn&&pModal){
    openPolicyBtn.addEventListener('click',openPolicy);
    document.getElementById('pmodal-close').addEventListener('click',closePolicy);
    pModal.addEventListener('click',function(e){if(e.target===pModal)closePolicy()});
  }

  window.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      if(modal&&modal.classList.contains('open'))closeTicket();
      if(pModal&&pModal.classList.contains('open'))closePolicy();
    }
  });
  window.addEventListener('message',function(e){
    if(!e.data||typeof e.data!=='object')return;
    if(e.origin&&e.origin.indexOf('cbiletom.ru')===-1)return;
    if(e.data.op==='close')closeTicket();
    if(e.data.op==='redirect'&&e.data.url)location.href=e.data.url;
  });
  document.querySelectorAll('[data-ticket]').forEach(function(btn){
    btn.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      openTicket(btn.getAttribute('href'),btn.getAttribute('data-ticket'));
    });
  });
})();
