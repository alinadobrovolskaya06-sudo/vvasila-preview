(function(){
  var dock=document.getElementById('dock');
  if(dock){
    function onScroll(){dock.classList.toggle('show',window.scrollY>window.innerHeight*.58)}
    window.addEventListener('scroll',onScroll,{passive:true});
    onScroll();
  }

  var menu=document.getElementById('menu'),burger=document.getElementById('burger');
  if(menu&&burger){
    burger.addEventListener('click',function(){menu.classList.toggle('open')});
    menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('open')})});
  }

  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.documentElement.classList.add('js-rv');
    els.forEach(function(el){if(el.getBoundingClientRect().top>window.innerHeight)el.classList.add('below')});
    var reveal=function(el){el.classList.remove('below');el.classList.add('in')};
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){reveal(e.target);io.unobserve(e.target)}})},{threshold:.01,rootMargin:'0px 0px 220px 0px'});
    els.forEach(function(el){io.observe(el)});
    window.addEventListener('scroll',function(){
      els.forEach(function(el){if(el.classList.contains('below')&&el.getBoundingClientRect().top<window.innerHeight+80){reveal(el);io.unobserve(el)}});
    },{passive:true});
  } else els.forEach(function(el){el.classList.add('in')});

  var modal=document.getElementById('tmodal'),frame=document.getElementById('tmodal-frame'),load=document.getElementById('tmodal-load'),mTitle=document.getElementById('tmodal-title'),mExt=document.getElementById('tmodal-ext');
  function openTicket(url,title){
    if(!modal)return;
    mTitle.textContent=title||'Оформление участия';
    mExt.href=url;
    load.classList.remove('hide');
    frame.src=url;
    modal.hidden=false;
    requestAnimationFrame(function(){modal.classList.add('open')});
    document.body.classList.add('modal-open');
  }
  function closeTicket(){
    if(!modal)return;
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
    setTimeout(function(){if(!modal.classList.contains('open')){modal.hidden=true;frame.src='about:blank';}},260);
  }
  if(modal&&frame){
    frame.addEventListener('load',function(){if(frame.src&&frame.src!=='about:blank')load.classList.add('hide')});
    document.getElementById('tmodal-close').addEventListener('click',closeTicket);
    modal.addEventListener('click',function(e){if(e.target===modal)closeTicket()});
  }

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

  var track=document.getElementById('shot-track');
  if(track){
    var slides=Array.prototype.slice.call(track.querySelectorAll('.shot-slide'));
    var prevBtn=document.getElementById('car-prev'),nextBtn=document.getElementById('car-next'),countEl=document.getElementById('car-count'),dotsEl=document.getElementById('car-dots');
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
})();
