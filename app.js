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

  /* BURGER MENU + ACTIVE NAV SCROLL-SPY */
  var menu=document.getElementById('menu'),burger=document.getElementById('burger');
  if(menu&&burger){
    var mobileNav=window.matchMedia('(max-width:1100px)');
    function setMenuOpen(open){
      open=Boolean(open&&mobileNav.matches);
      menu.classList.toggle('open',open);
      burger.setAttribute('aria-expanded',open?'true':'false');
      burger.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    }
    setMenuOpen(false);
    burger.addEventListener('click',function(){setMenuOpen(!menu.classList.contains('open'))});
    menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setMenuOpen(false)})});
    document.addEventListener('click',function(e){
      if(menu.classList.contains('open')&&!menu.contains(e.target)&&!burger.contains(e.target))setMenuOpen(false);
    });
    window.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&menu.classList.contains('open')){
        setMenuOpen(false);
        burger.focus();
      }
    });
    window.addEventListener('resize',function(){if(!mobileNav.matches)setMenuOpen(false)});
    window.addEventListener('pageshow',function(){setMenuOpen(false)});
  }
  if(menu){
    var navLinks=Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));
    var navPairs=navLinks.map(function(a){
      var el=document.querySelector(a.getAttribute('href'));
      return el?{a:a,el:el}:null;
    }).filter(Boolean);
    function updateNavActive(){
      if(!navPairs.length)return;
      var y=window.scrollY+140,active=navPairs[0].a;
      navPairs.forEach(function(p){if(p.el.offsetTop<=y)active=p.a});
      navLinks.forEach(function(a){a.classList.toggle('active',a===active)});
    }
    window.addEventListener('scroll',updateNavActive,{passive:true});
    updateNavActive();
  }

  /* SAFE SCROLL REVEAL */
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

  /* URBANROCHA INTERACTIVE 01/07 PROGRAM SHOWCASE (NO DUPLICATE LIST) */
  var urPillsWrap=document.getElementById('ur-pills');
  if(urPillsWrap){
    var urPills=Array.prototype.slice.call(urPillsWrap.querySelectorAll('.ur-pill'));
    var urCur=document.getElementById('ur-cur');
    var urTitle=document.getElementById('ur-title');
    var urDesc=document.getElementById('ur-desc');
    var urPrev=document.getElementById('ur-prev');
    var urNext=document.getElementById('ur-next');
    var urIdx=0;
    function setTopic(idx){
      urIdx=(idx+urPills.length)%urPills.length;
      urPills.forEach(function(p,i){
        var act=i===urIdx;
        p.classList.toggle('active',act);
        p.setAttribute('aria-selected',act?'true':'false');
      });
      var pill=urPills[urIdx];
      if(urCur)urCur.textContent=String(urIdx+1).padStart(2,'0');
      if(urTitle)urTitle.textContent=pill.getAttribute('data-title')||'';
      if(urDesc)urDesc.textContent=pill.getAttribute('data-desc')||'';
    }
    urPills.forEach(function(p,i){p.addEventListener('click',function(){setTopic(i)})});
    if(urPrev)urPrev.addEventListener('click',function(){setTopic(urIdx-1)});
    if(urNext)urNext.addEventListener('click',function(){setTopic(urIdx+1)});
  }

  /* MOBILE TARIFF TABS */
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

  /* UNIFIED REVIEWS SLIDER */
  var track=document.getElementById('rev-track');
  if(track){
    var slides=Array.prototype.slice.call(track.querySelectorAll('.rev-slide'));
    var prevBtn=document.getElementById('rev-prev');
    var nextBtn=document.getElementById('rev-next');
    var countEl=document.getElementById('rev-count');
    var dotsEl=document.getElementById('rev-dots');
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
