  // Révélation au défilement
  (function(){
    var els = document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
    },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(e){io.observe(e)});
  })();

  // Avant/après glissants (épicerie + petites cartes)
  document.querySelectorAll('.ba-slider').forEach(function(s){
    var before=s.querySelector('.ba-img-before'), handle=s.querySelector('.ba-handle'), drag=false, sx=0, sy=0, mode=null;
    if(!before||!handle) return;
    var small=s.classList.contains('bam-s');
    function setPos(x){ var r=s.getBoundingClientRect(); var p=Math.max(0,Math.min(100,(x-r.left)/r.width*100)); before.style.clipPath='inset(0 '+(100-p)+'% 0 0)'; handle.style.left=p+'%'; s.classList.add('ba-touched'); }
    s.addEventListener('pointerdown',function(e){ drag=true; sx=e.clientX; sy=e.clientY; mode=(small&&e.pointerType==='touch')?null:'x'; if(mode==='x'){ s.setPointerCapture&&s.setPointerCapture(e.pointerId); setPos(e.clientX);} });
    s.addEventListener('pointermove',function(e){ if(!drag) return; if(mode===null){ var dx=Math.abs(e.clientX-sx), dy=Math.abs(e.clientY-sy); if(dx<6&&dy<6) return; mode=dx>dy?'x':'y'; } if(mode==='x') setPos(e.clientX); });
    window.addEventListener('pointerup',function(){drag=false;});
    s.addEventListener('pointercancel',function(){drag=false;});
  });

  // Provenance de la visite (23/12) : étiquette utm_source / utm_campaign des liens des vidéos, gardée pendant la visite.
  // Le mail de demande affiche « Provenance : Facebook (vidéo : cuisine v8) », ou « non précisée » sans étiquette.
  window.gbProvenance = function(){
    var q = location.search, src = (q.match(/[?&]utm_source=([^&#]+)/)||[])[1], camp = (q.match(/[?&]utm_campaign=([^&#]+)/)||[])[1];
    try{ if(src){ sessionStorage.setItem('gb_src', src); sessionStorage.setItem('gb_camp', camp||''); } else { src = sessionStorage.getItem('gb_src'); camp = sessionStorage.getItem('gb_camp'); } }catch(_){}
    if(!src) return 'non précisée';
    var dec = function(x){ try{ return decodeURIComponent(x.replace(/\+/g,' ')); }catch(_){ return x; } };
    src = dec(src).toLowerCase().trim();
    var nom = {facebook:'Facebook', fb:'Facebook', instagram:'Instagram', ig:'Instagram'}[src] || (src.charAt(0).toUpperCase() + src.slice(1));
    return nom + (camp ? ' (vidéo : ' + dec(camp).replace(/[-_]+/g,' ').trim() + ')' : '');
  };
  window.gbProvenance();

  // Envoi du formulaire vers Web3Forms (e-mail à Garegin) (message de succès sans quitter la page)
  var form = document.getElementById('devisForm');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var data = new FormData(form);
      data.append('Provenance', window.gbProvenance());
      fetch('https://api.web3forms.com/submit', {method:'POST', headers:{'Accept':'application/json'}, body:data})
        .then(function(r){ return r.json(); })
        .then(function(j){ if(!j.success){ throw new Error(j.message); } form.style.display='none'; var t=document.querySelector('.fs-top'); if(t) t.style.display='none'; document.getElementById('formOk').style.display='flex'; if(typeof gtag==='function'){ gtag('event','generate_lead'); } })
        .catch(function(){ alert("L'envoi n'a pas fonctionné. Appelez ou envoyez un SMS au 07 44 97 85 95, réponse en moins de 4 h."); });
    });
  }

  // Copier (presse-papiers) + petit message "toast" + boutons Appeler utiles sur ordinateur
  (function(){
    var toast;
    function showToast(msg){
      if(!toast){toast=document.createElement('div');toast.className='toast';document.body.appendChild(toast);}
      toast.innerHTML='<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><path d="M5 10l3.5 3.5L15 6" stroke="#7BD79A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'+msg;
      toast.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){toast.classList.remove('show');},2200);
    }
    function copyText(t){
      if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(t);}
      return new Promise(function(res,rej){try{var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.focus();a.select();document.execCommand('copy');document.body.removeChild(a);res();}catch(e){rej(e);}});
    }
    document.addEventListener('click',function(e){
      var b=e.target.closest('.copy-btn');
      if(b){
        e.preventDefault();e.stopPropagation();
        var v=b.getAttribute('data-copy');var lab=b.querySelector('.cl-txt');
        copyText(v).then(function(){b.classList.add('copied');if(lab)lab.textContent='Copié';showToast('Copié : '+v);setTimeout(function(){b.classList.remove('copied');if(lab)lab.textContent='Copier';},1600);}).catch(function(){});
        return;
      }
      var c=e.target.closest('.call-btn');
      if(c){var n=c.getAttribute('data-copy');copyText(n).then(function(){showToast('Numéro copié : '+n);}).catch(function(){});}
    });
  })();

  // Bande de confiance + stats de l'artisan : apparition + compteurs animés
  (function(){
    var targets=document.querySelectorAll('.trustbar, .stats, .ar2-stats');if(!targets.length)return;
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    function counts(scope){
      var els=scope.querySelectorAll('.count');
      if(reduce){els.forEach(function(el){el.textContent=el.getAttribute('data-to');});scope.classList.add('done');return;}
      var dur=1700,t0=null;
      els.forEach(function(el){el.textContent='0';});
      function step(t){
        if(!t0)t0=t;
        var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(2,-10*p);
        els.forEach(function(el){var to=parseInt(el.getAttribute('data-to'),10)||0;el.textContent=Math.round(to*(p<1?e:1));});
        if(p<1)requestAnimationFrame(step);else scope.classList.add('done');
      }
      setTimeout(function(){requestAnimationFrame(step);},250);
    }
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');counts(x.target);io.unobserve(x.target);}});},{threshold:.3});
      targets.forEach(function(t){io.observe(t);});
    }else{targets.forEach(function(t){t.classList.add('in');counts(t);});}
  })();

  // Agrandissement des photos d'avis (lightbox)
  (function(){
    var lb=document.getElementById('lightbox');if(!lb)return;
    var img=lb.querySelector('img');
    document.addEventListener('click',function(e){
      var p=e.target.closest('.avis-photo');
      if(p){img.src=p.getAttribute('data-full');lb.classList.add('show');document.body.style.overflow='hidden';return;}
      if(e.target===lb||e.target.closest('.lb-close')){lb.classList.remove('show');document.body.style.overflow='';setTimeout(function(){img.src='';},250);}
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('show')){lb.classList.remove('show');document.body.style.overflow='';}});
  })();

  // Haut de page : les photos de chantiers changent toutes les 6 s
  (function(){
    var sl=document.querySelectorAll('.hx-slide'), k=0, t;
    if(sl.length<2) return;
    // Téléphone : copie des flèches + barre de progression posée sur la photo (sur ordinateur elles sont à droite du texte)
    var ctrl=document.querySelector('.hx-ctrl'), media=document.querySelector('.hx-media');
    if(ctrl&&media&&!media.querySelector('.hx-ctrl')){ var c2=ctrl.cloneNode(true); c2.classList.add('hx-ctrl-m'); c2.removeAttribute('id'); media.appendChild(c2); }
    var groups=[].slice.call(document.querySelectorAll('.hx-dots')).map(function(g){return g.querySelectorAll('button');}), dots=groups[0]||[];
    function setDot(i,on){ groups.forEach(function(g){ g[i]&&g[i].classList.toggle('on',on); }); }
    // les photos 2-4 ne se téléchargent qu'après l'affichage complet de la page (accueil plus rapide sur téléphone)
    function charge(){ document.querySelectorAll('.hx-slide img[data-src]').forEach(function(i){ i.src=i.getAttribute('data-src'); i.removeAttribute('data-src'); }); }
    if(document.readyState==='complete') setTimeout(charge,1500); else addEventListener('load',function(){ setTimeout(charge,1500); });
    function go(n){ charge(); sl[k].classList.remove('on'); setDot(k,false); k=(n+sl.length)%sl.length; sl[k].classList.add('on'); setDot(k,true); }
    function run(){ clearInterval(t); if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){ t=setInterval(function(){go(k+1);},6000); } }
    groups.forEach(function(g){ [].forEach.call(g,function(d,i){ d.addEventListener('click',function(){ go(i); run(); }); }); });
    document.querySelectorAll('.hx-arr').forEach(function(a){ a.addEventListener('click',function(){ go(k+(+a.getAttribute('data-d'))); run(); }); });
    run();
  })();
  // Prestations : la grande photo suit la ligne survolée
  (function(){
    var ph=document.querySelector('.pl-photo'); if(!ph) return;
    var im=ph.querySelector('img'), cap=ph.querySelector('figcaption'), rows=document.querySelectorAll('.pl-rows li');
    rows.forEach(function(li,i){
      function show(){ rows.forEach(function(r){r.classList.remove('on');}); li.classList.add('on');
        if(im.getAttribute('src')===li.dataset.img) return;
        im.style.opacity=0; setTimeout(function(){ im.src=li.dataset.img; im.alt=li.dataset.alt; cap.innerHTML='<span>'+('0'+(i+1)).slice(-2)+'</span>'+li.querySelector('h3').innerHTML; im.style.opacity=1; },180); }
      li.addEventListener('mouseenter',show); li.addEventListener('focus',show); li.addEventListener('click',show);
    });
  })();
  // Carte des communes : cadrage plus serré sur téléphone
  (function(){ var m=document.querySelector('.zm'); if(!m) return; var mq=window.matchMedia('(max-width:860px)');
    function f(){ m.setAttribute('viewBox', mq.matches ? '38 -72 584 580' : '0 0 640 500'); } f(); mq.addEventListener('change',f); })();
  // Réalisations : visionneuse photo (bouton sur ordinateur, appui sur la ligne au téléphone, glisser pour changer)
  (function(){
    var lb=document.getElementById('lb'); if(!lb) return; var rows=[].slice.call(document.querySelectorAll('.pl-rows li')), im=lb.querySelector('.lb-img img'), cur=0, x0=null;
    function show(i){ cur=(i+rows.length)%rows.length; var li=rows[cur]; im.style.opacity=0;
      setTimeout(function(){ im.src=li.dataset.full; im.alt=li.dataset.alt; im.style.opacity=1; },120);
      lb.querySelector('.lb-num').textContent=('0'+(cur+1)).slice(-2); lb.querySelector('figcaption b').textContent=li.querySelector('h3').textContent; lb.querySelector('figcaption p').textContent=li.querySelector('.pl-t p').textContent;
      lb.querySelector('.lb-c').innerHTML='<b>'+('0'+(cur+1)).slice(-2)+'</b> / '+('0'+rows.length).slice(-2); }
    function open(i){ show(i); lb.hidden=false; document.body.style.overflow='hidden'; }
    function close(){ lb.hidden=true; document.body.style.overflow=''; }
    var z=document.querySelector('.pl-zoom'); if(z) z.addEventListener('click',function(e){ e.stopPropagation(); var i=rows.findIndex(function(r){return r.classList.contains('on');}); open(i<0?0:i); });
    var mq=window.matchMedia('(max-width:860px)');
    rows.forEach(function(li,i){ li.addEventListener('click',function(e){ if(e.target.closest('a')) return; if(mq.matches) open(i); }); });
    lb.querySelector('.lb-x').onclick=close; lb.querySelector('.lb-p').onclick=function(){show(cur-1);}; lb.querySelector('.lb-n').onclick=function(){show(cur+1);};
    lb.addEventListener('click',function(e){ if(e.target===lb||e.target.classList.contains('lb-fig')) close(); });
    lb.addEventListener('touchstart',function(e){ x0=e.touches[0].clientX; },{passive:true});
    lb.addEventListener('touchend',function(e){ if(x0===null) return; var d=e.changedTouches[0].clientX-x0; if(Math.abs(d)>50) show(cur+(d<0?1:-1)); x0=null; });
    document.addEventListener('keydown',function(e){ if(lb.hidden) return; if(e.key==='Escape') close(); if(e.key==='ArrowRight') show(cur+1); if(e.key==='ArrowLeft') show(cur-1); });
  })();
  // Avant/après (téléphone) : défilement automatique toutes les 4 s + flèches ‹ › + points
  (function(){
    var row=document.querySelector('.ba2-row'); if(!row) return;
    var c=row.children, dots=document.querySelectorAll('.ba2-dots i'), mq=window.matchMedia('(max-width:860px)'),
        calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches, cur=0, timer=null, pauseUntil=0, visible=false;
    function step(){ return c.length>1 ? c[1].offsetLeft-c[0].offsetLeft : row.clientWidth; }
    function mark(i){ cur=i; dots.forEach(function(o,k){ o.classList.toggle('on',k===i); }); }
    function go(i){ i=(i+c.length)%c.length; row.scrollTo({left:c[i].offsetLeft-c[0].offsetLeft,behavior:'smooth'}); mark(i); }
    row.addEventListener('scroll',function(){ var i=Math.round(row.scrollLeft/step()); if(row.scrollLeft+row.clientWidth>=row.scrollWidth-4) i=c.length-1; mark(Math.min(i,c.length-1)); },{passive:true});
    function hold(){ pauseUntil=Date.now()+9000; }
    document.querySelector('.ba2-prev').addEventListener('click',function(){ hold(); go(cur-1); });
    document.querySelector('.ba2-next').addEventListener('click',function(){ hold(); go(cur+1); });
    row.addEventListener('touchstart',hold,{passive:true});
    if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible=e[0].isIntersecting; }).observe(row); else visible=true;
    if(!calm) timer=setInterval(function(){ if(mq.matches && visible && !document.hidden && Date.now()>pauseUntil) go(cur+1); },4000);
  })();
  // Engagements (téléphone) : défilement automatique 5 s + flèches + points
  (function(){
    var row=document.querySelector('.egc-row'); if(!row) return;
    var c=row.children, dots=document.querySelectorAll('.egc-dots i'), mq=window.matchMedia('(max-width:860px)'),
        calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches, cur=0, pauseUntil=0, visible=false;
    function step(){ return c.length>1 ? c[1].offsetLeft-c[0].offsetLeft : row.clientWidth; }
    function mark(i){ cur=i; dots.forEach(function(o,k){ o.classList.toggle('on',k===i); }); }
    function go(i){ i=(i+c.length)%c.length; row.scrollTo({left:c[i].offsetLeft-c[0].offsetLeft,behavior:'smooth'}); mark(i); }
    row.addEventListener('scroll',function(){ var i=Math.round(row.scrollLeft/step()); if(row.scrollLeft+row.clientWidth>=row.scrollWidth-4) i=c.length-1; mark(Math.min(i,c.length-1)); },{passive:true});
    function hold(){ pauseUntil=Date.now()+9000; }
    document.querySelector('.egc-prev').addEventListener('click',function(){ hold(); go(cur-1); });
    document.querySelector('.egc-next').addEventListener('click',function(){ hold(); go(cur+1); });
    row.addEventListener('touchstart',hold,{passive:true});
    if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible=e[0].isIntersecting; }).observe(row); else visible=true;
    if(!calm) setInterval(function(){ if(mq.matches && visible && !document.hidden && Date.now()>pauseUntil) go(cur+1); },5000);
  })();
  // Avis : « Lire la suite » + défilement automatique sur téléphone (6 s, flèches, points)
  (function(){
    var row=document.querySelector('.rv-row'); if(!row) return;
    var c=row.children, dots=document.querySelectorAll('.rv-dots i'), mq=window.matchMedia('(max-width:860px)'),
        calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches, cur=0, pauseUntil=0, visible=false;
    function hold(ms){ pauseUntil=Date.now()+(ms||9000); }
    row.querySelectorAll('.rv-more').forEach(function(b){ b.addEventListener('click',function(){ var card=b.closest('.rv'), o=card.classList.toggle('open'); b.textContent=o?'Réduire':'Lire la suite'; hold(20000); }); });
    function step(){ return c.length>1 ? c[1].offsetLeft-c[0].offsetLeft : row.clientWidth; }
    function mark(i){ cur=i; dots.forEach(function(o,k){ o.classList.toggle('on',k===i); }); }
    function go(i){ i=(i+c.length)%c.length; row.scrollTo({left:c[i].offsetLeft-c[0].offsetLeft,behavior:'smooth'}); mark(i); }
    row.addEventListener('scroll',function(){ var i=Math.round(row.scrollLeft/step()); if(row.scrollLeft+row.clientWidth>=row.scrollWidth-4) i=c.length-1; mark(Math.min(i,c.length-1)); },{passive:true});
    document.querySelector('.rv-prev').addEventListener('click',function(){ hold(); go(cur-1); });
    document.querySelector('.rv-next').addEventListener('click',function(){ hold(); go(cur+1); });
    row.addEventListener('touchstart',function(){ hold(); },{passive:true});
    if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible=e[0].isIntersecting; },{threshold:.4}).observe(row); else visible=true;
    if(!calm) setInterval(function(){ if(mq.matches && visible && !document.hidden && Date.now()>pauseUntil) go(cur+1); },6000);
  })();
  // FAQ : une seule réponse ouverte à la fois
  (function(){
    var ds=document.querySelectorAll('.fq2-list details');
    ds.forEach(function(d){ d.addEventListener('toggle',function(){ if(d.open) ds.forEach(function(o){ if(o!==d) o.open=false; }); }); });
  })();

  // Pages intérieures : carrousels photos sur téléphone (auto toutes les 5 s, flèches, points, pause au toucher)
  (function(){
    document.querySelectorAll('.ip-car').forEach(function(car){
      var row=car.querySelector('.ip-car-row'), c=row.children, dots=car.querySelectorAll('.ip-car-dots i'),
          mq=window.matchMedia('(max-width:860px)'), calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches,
          cur=0, pauseUntil=0, visible=false;
      function step(){ return c.length>1 ? c[1].offsetLeft-c[0].offsetLeft : row.clientWidth; }
      function mark(i){ cur=i; dots.forEach(function(o,k){ o.classList.toggle('on',k===i); }); }
      function go(i){ i=(i+c.length)%c.length; row.scrollTo({left:c[i].offsetLeft-c[0].offsetLeft,behavior:'smooth'}); mark(i); }
      function hold(){ pauseUntil=Date.now()+9000; }
      row.addEventListener('scroll',function(){ var i=Math.round(row.scrollLeft/step()); if(row.scrollLeft+row.clientWidth>=row.scrollWidth-4) i=c.length-1; mark(Math.min(i,c.length-1)); },{passive:true});
      var p=car.querySelector('.ip-car-p'), n=car.querySelector('.ip-car-n');
      if(p) p.addEventListener('click',function(){ hold(); go(cur-1); });
      if(n) n.addEventListener('click',function(){ hold(); go(cur+1); });
      row.addEventListener('touchstart',hold,{passive:true});
      if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible=e[0].isIntersecting; },{threshold:.4}).observe(row); else visible=true;
      if(!calm) setInterval(function(){ if(mq.matches && visible && !document.hidden && Date.now()>pauseUntil) go(cur+1); },5000);
    });
  })();
  // Menu « Nos travaux » : ouverture au clic (écrans tactiles), fermeture en cliquant ailleurs
  (function(){
    var dd=document.querySelector('.nav-dd'); if(!dd) return;
    dd.querySelector('.nav-dd-b').addEventListener('click',function(e){ e.stopPropagation(); dd.classList.toggle('open'); });
    document.addEventListener('click',function(e){ if(!dd.contains(e.target)) dd.classList.remove('open'); });
  })();

// Formulaire de devis en 3 étapes (sans JavaScript : tout s'affiche d'un coup)
(function(){
  var f=document.getElementById('devisForm'); if(!f||!f.querySelector('.fs-step')) return;
  var card=f.closest('.form-card'); card.classList.add('js-steps');
  var steps=[].slice.call(f.querySelectorAll('.fs-step')), cnt=document.getElementById('fsCount'), bar=document.getElementById('fsBar');
  function go(n,init){
    steps.forEach(function(s){s.classList.toggle('on',+s.dataset.step===n);});
    if(cnt) cnt.textContent='Étape '+n+' sur 3';
    if(bar) bar.style.width=(n/3*100)+'%';
    var top=card.getBoundingClientRect().top; if(!init && (top<0||top>window.innerHeight*.6)) card.scrollIntoView({behavior:'smooth',block:'start'});
    if(n===3){var nom=document.getElementById('nom'); if(nom&&window.innerWidth>860) setTimeout(function(){nom.focus({preventScroll:true});},320);}
  }
  go(1,true); /* au chargement : NE PAS faire défiler la page jusqu'au formulaire */
  f.querySelectorAll('input[name=type_projet]').forEach(function(r){r.addEventListener('change',function(){setTimeout(function(){go(2);},220);});});
  f.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.go);});});
  f.addEventListener('invalid',function(e){var s=e.target.closest('.fs-step'); if(s&&!s.classList.contains('on')) go(+s.dataset.step);},true);
  // les liens « Devis gratuit » qui indiquent un type de travaux le cochent directement
  document.addEventListener('click',function(e){var a=e.target.closest('a[data-type]'); if(!a) return; var r=f.querySelector('input[name=type_projet][value="'+a.dataset.type+'"]'); if(r){r.checked=true; go(2);}});
})();

/* ===== Cookies (CNIL) : Google Analytics chargé SEULEMENT après « Accepter » ===== */
(function(){
  var K='gb-consent', ID='G-QQ0844TGDP', SIX_MOIS=182*24*3600*1000;
  var CLARITY='zxl2h2gi2e'; /* identifiant du projet Microsoft Clarity (donné par Tsolak) */
  function lire(){ try{ var o=JSON.parse(localStorage.getItem(K)||'null'); if(o && Date.now()-o.t<SIX_MOIS) return o.v; }catch(e){} return null; }
  function ecrire(v){ try{ localStorage.setItem(K, JSON.stringify({v:v,t:Date.now()})); }catch(e){} }
  function charger(){
    if(window.__gbGA) return; window.__gbGA=1;
    window.dataLayer=window.dataLayer||[]; window.gtag=function(){ dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', ID);
    var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+ID; document.head.appendChild(s);
    /* Microsoft Clarity : chargé seulement ici (après « Accepter »), avec le signal de consentement (Consent API v2) */
    if(CLARITY && CLARITY.indexOf('A_METTRE')<0){
      (function(c,l,a,r,i,t,y){ c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)}; t=l.createElement(r); t.async=1; t.src='https://www.clarity.ms/tag/'+i; y=l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t,y); })(window,document,'clarity','script',CLARITY);
      window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});
    }
  }
  function bandeau(){
    if(document.querySelector('.ck')) return;
    var d=document.createElement('div'); d.className='ck'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Choix des cookies');
    d.innerHTML='<div class="ck-h"><img src="/assets/emblem.png" alt="" width="34" height="40"><b>Votre vie privée</b></div><p>Nous utilisons des cookies pour améliorer notre site et aider notre entreprise. Détails dans les <a href="#legal" data-ck-legal>mentions légales</a>.</p><div class="ck-b"><button type="button" data-ck="non">Refuser</button><button type="button" data-ck="oui">Accepter</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click',function(e){ var l=e.target.closest('[data-ck-legal]'); if(l){ e.preventDefault(); var g=document.getElementById('legal'); if(g){ g.open=true; g.scrollIntoView({behavior:'smooth',block:'start'}); } return; } var b=e.target.closest('[data-ck]'); if(!b) return; var v=b.getAttribute('data-ck'); ecrire(v); d.remove(); if(v==='oui') charger(); });
  }
  var v=lire(); if(v==='oui') charger(); else if(v===null){ var go=function(){ ['scroll','pointerdown','keydown','touchstart'].forEach(function(e){ removeEventListener(e,go); }); setTimeout(bandeau, 600); }; ['scroll','pointerdown','keydown','touchstart'].forEach(function(e){ addEventListener(e,go,{passive:true,once:true}); }); }
  document.addEventListener('click',function(e){ if(e.target.closest('[data-cookies]')){ e.preventDefault(); try{localStorage.removeItem(K);}catch(_){} bandeau(); } });
})();
/* « À vous de jouer ! » disparaît dès que le visiteur a choisi ses travaux */
document.addEventListener('change',function(e){ if(e.target.closest && e.target.closest('#devisForm')){ var g=document.querySelector('.ct-go'); if(g) g.style.display='none'; } });

// Téléphone : la pilule « Appeler / Devis » apparaît après la photo du haut, et se cache quand le formulaire ou le bas de page est à l'écran
(function(){
  var bar=document.querySelector('.mobile-cta'); if(!bar) return;
  var hide=0, zones=document.querySelectorAll('#contact .ct-form-wrap, footer');
  if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(es){ es.forEach(function(e){ e.target._v=e.isIntersecting; }); hide=[].some.call(zones,function(z){return z._v;}); upd(); },{threshold:0.05}); zones.forEach(function(z){io.observe(z);}); }
  function upd(){ bar.classList.toggle('on', window.scrollY>Math.min(420,window.innerHeight*.5) && !hide); }
  addEventListener('scroll',upd,{passive:true}); upd();
})();

// Menu sur téléphone (bouton « Menu », 14/12) : construit à partir des liens du menu ordinateur
(function(){
  var head=document.querySelector('header.nav'), links=head&&head.querySelector('.nav-links'), cta=head&&head.querySelector('.nav-cta');
  if(!links||!cta) return;
  var here=location.pathname.replace(/\/index\.html$/,'/');
  function item(a,cls){ var h=a.getAttribute('href'), cur=(h===here||h===location.pathname)?' aria-current="page"':''; return '<a href="'+h+'" class="'+(cls||'')+'"'+cur+'>'+a.innerHTML+'</a>'; }
  var trades=[].map.call(links.querySelectorAll('.nav-dd-m a'),function(a){return item(a,'mnav-t');}).join('');
  var others=[].filter.call(links.children,function(n){return n.tagName==='A';}).map(function(a){return item(a);}).join('');
  var devis=document.getElementById('contact')?'#contact':'/#contact';
  var b=document.createElement('button');
  b.type='button'; b.className='nav-burger'; b.setAttribute('aria-expanded','false'); b.setAttribute('aria-controls','mnav'); b.setAttribute('aria-label','Ouvrir le menu');
  b.innerHTML='<span class="nb-ic" aria-hidden="true"><i></i><i></i><i></i></span><span class="nb-tx">Menu</span>';
  cta.appendChild(b);
  var p=document.createElement('nav');
  p.id='mnav'; p.className='mnav'; p.hidden=true; p.setAttribute('aria-label','Menu');
  p.innerHTML='<p class="mnav-h">Nos travaux</p><div class="mnav-trades">'+trades+'</div>'+
    '<div class="mnav-list">'+others+'</div>'+
    '<div class="mnav-cta"><a class="btn btn-ghost-n" href="tel:+33744978595">Appeler Garegin</a><a class="btn btn-brass" href="'+devis+'">Devis gratuit</a></div>';
  head.appendChild(p);
  function set(open){ p.hidden=!open; b.setAttribute('aria-expanded',open?'true':'false'); b.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu'); b.querySelector('.nb-tx').textContent=open?'Fermer':'Menu'; document.documentElement.classList.toggle('mnav-open',open); }
  b.addEventListener('click',function(){ set(p.hidden); });
  p.addEventListener('click',function(e){ if(e.target.closest('a')) set(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!p.hidden){ set(false); b.focus(); } });
  addEventListener('resize',function(){ if(innerWidth>1024&&!p.hidden) set(false); });
})();
