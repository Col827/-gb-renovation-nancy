/* =====================================================================
   GB Rénovation · ajouts décembre 2026 (refonte partielle)
   ===================================================================== */
(function(){
'use strict';
var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE = window.matchMedia && matchMedia('(pointer: fine)').matches;
function $(s,c){return (c||document).querySelector(s);}
function $$(s,c){return [].slice.call((c||document).querySelectorAll(s));}
function fmt(n){return Math.round(n).toLocaleString('fr-FR').replace(/ | /g,' ');}
function fmtQ(n){return (Math.round(n*10)/10).toLocaleString('fr-FR');}
var WA_NUM='33744978595', ACCESS_KEY='dd0d3661-e66c-4d28-8860-23d9da11fe93';

/* ---------- 0 · pastille : verte de 7 h 30 à 23 h 30, rouge la nuit (heure de Paris, tous les jours) ---------- */
function liveState(){
  var h=0, m=0;
  try{
    new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date()).forEach(function(x){ if(x.type==='hour') h=(+x.value)%24; if(x.type==='minute') m=+x.value; });
  }catch(e){ var d=new Date(); h=d.getHours(); m=d.getMinutes(); }
  var t=h*60+m, open=t>=450 && t<1410;
  return open ? {open:true,txt:'Garegin répond en ce moment'} : {open:false,txt:'Garegin répond dès 7 h 30'};
}
function paintLive(){
  var s=liveState();
  $$('[data-live]').forEach(function(el){
    var pill=el.closest('.live-pill,.pg-live,.ph-live'); if(pill) pill.classList.toggle('off',!s.open);
    el.textContent = el.hasAttribute('data-live-short') ? (s.open?'Répond en ce moment':'Répond dès 7 h 30') : s.txt;
  });
}
paintLive(); setInterval(paintLive,60000);
/* pastille dans le menu + bulle Garegin flottante (comme la V1) */
(function(){
  var cta=$('.nav-cta');
  if(cta && !$('.nav-live',cta)){ var s=document.createElement('a'); s.href='#contact'; s.className='live-pill light sm nav-live'; s.innerHTML='<i></i><span data-live>Garegin répond en ce moment</span>'; cta.insertBefore(s,cta.firstChild); }
  /* bulle flottante retirée le 17/12 (demande de Tsolak) : la pastille du menu suffit */
})();


/* écran du téléphone : date et heure de Paris */
(function(){
  var d=$('.ph-date'), h=$('.ph-time'); if(!d||!h) return;
  function upd(){ try{ var n=new Date();
    d.textContent=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Paris'}).format(n);
    h.textContent=new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}).format(n); var sb=$('.ph-sbt'); if(sb) sb.textContent=h.textContent; }catch(e){} }
  upd(); setInterval(upd,30000);
})();
/* ---------- 1 · Section douleur : le scroll raconte l'histoire ---------- */
(function(){
  var pain=$('.pain'); if(!pain) return;
  if(REDUCE){ pain.dataset.s='4'; return; }
  pain.classList.remove('static');
  var turn=$('.pain-turn',pain); function th(){ if(turn) pain.style.setProperty('--turn-h',turn.offsetHeight+'px'); } th(); addEventListener('resize',th);
  var tick=false;
  function upd(){
    tick=false;
    var r=pain.getBoundingClientRect(), total=r.height-innerHeight;
    if(total<=0){ pain.dataset.s='4'; return; }
    var p=Math.min(1,Math.max(0,-r.top/total));
    var s = p<.03?0 : p<.17?1 : p<.32?2 : p<.5?3 : 4;
    if(pain.dataset.s!==String(s)) pain.dataset.s=s;
  }
  addEventListener('scroll',function(){ if(!tick){ tick=true; requestAnimationFrame(upd);} },{passive:true});
  addEventListener('resize',upd); upd();
})();

/* ---------- 2 · Radar qui balaie les communes ---------- */
(function(){
  var svg=$('.zone-map svg.zm'); if(!svg) return;
  var NS='http://www.w3.org/2000/svg', CX=330, CY=215, R=300;
  function el(n,a){ var e=document.createElementNS(NS,n); for(var k in a) e.setAttribute(k,a[k]); return e; }
  function pt(deg,r){ var a=deg*Math.PI/180; return [CX+r*Math.cos(a), CY+r*Math.sin(a)]; }
  // centre qui pulse
  var zc=$('.zc',svg);
  if(zc){ zc.insertBefore(el('circle',{cx:CX,cy:CY,r:10,'class':'zc-p'}),zc.firstChild); zc.insertBefore(el('circle',{cx:CX,cy:CY,r:10,'class':'zc-p b'}),zc.firstChild); }
  // faisceau : un dégradé fait de fines tranches
  var g=el('g',{'class':'zs','aria-hidden':'true'}), SPAN=48;
  var defs=el('defs',{}), lg=el('linearGradient',{id:'zsg',gradientUnits:'userSpaceOnUse',x1:CX+R*.55,y1:CY+4,x2:pt(-SPAN,R*.55)[0],y2:pt(-SPAN,R*.55)[1]});
  lg.appendChild(el('stop',{offset:'0','stop-color':'#D8BE86','stop-opacity':'.34'}));
  lg.appendChild(el('stop',{offset:'.45','stop-color':'#D8BE86','stop-opacity':'.10'}));
  lg.appendChild(el('stop',{offset:'1','stop-color':'#D8BE86','stop-opacity':'0'}));
  defs.appendChild(lg); svg.insertBefore(defs,svg.firstChild);
  var w0=pt(0,R), w1=pt(-SPAN,R);
  g.appendChild(el('path',{d:'M'+CX+' '+CY+' L'+w0[0].toFixed(1)+' '+w0[1].toFixed(1)+' A'+R+' '+R+' 0 0 0 '+w1[0].toFixed(1)+' '+w1[1].toFixed(1)+' Z','class':'zs-w'}));
  var e0=pt(0,R); g.appendChild(el('line',{x1:CX,y1:CY,x2:e0[0],y2:e0[1],'class':'zs-l'}));
  var firstCity=$('a.zp',svg); svg.insertBefore(g, firstCity || zc);
  // communes : angle + petite onde
  var km={}; $$('.zone-list a').forEach(function(a){ var s=a.querySelector('small'); var n=a.querySelector('.lg')||a.querySelector('span'); km[a.getAttribute('href')]={k:s?s.textContent:'',n:n?n.textContent.trim():''}; });
  var cities=$$('a.zp',svg).map(function(a){
    var c=a.querySelector('circle'), x=+c.getAttribute('cx'), y=+c.getAttribute('cy');
    var ring=el('circle',{cx:x,cy:y,r:6,'class':'zping'}); a.insertBefore(ring,a.firstChild);
    var ang=(Math.atan2(y-CY,x-CX)*180/Math.PI+360)%360;
    return {a:a,ring:ring,ang:ang,href:a.getAttribute('href')};
  });
  // lecture sous la carte
  var read=document.createElement('p'); read.className='zr-read'; read.setAttribute('aria-hidden','true');
  read.innerHTML='<i></i><b>Nancy</b><span>et 15 km autour</span>';
  svg.parentNode.appendChild(read);
  // survol de la liste = la commune s'allume sur la carte
  $$('.zone-list a').forEach(function(a){
    var c=cities.filter(function(x){return x.href===a.getAttribute('href');})[0]; if(!c) return;
    a.addEventListener('mouseenter',function(){ c.a.classList.add('hot'); });
    a.addEventListener('mouseleave',function(){ c.a.classList.remove('hot'); });
    a.addEventListener('focus',function(){ c.a.classList.add('hot'); });
    a.addEventListener('blur',function(){ c.a.classList.remove('hot'); });
  });
  if(REDUCE){ g.style.display='none'; return; }
  var ang=-90, last=0, vis=false, raf=0, PERIOD=6500;
  function ping(c){
    c.ring.classList.remove('go'); void c.ring.getBBox(); c.ring.classList.add('go');
    c.a.classList.add('lit'); clearTimeout(c.t); c.t=setTimeout(function(){ c.a.classList.remove('lit'); },1400);
    var info=km[c.href]; if(info&&info.n){ read.innerHTML='<i></i><b>'+info.n+'</b><span>'+info.k+' de Nancy</span>'; }
  }
  function frame(t){
    raf=0; if(!vis) return;
    var dt=last?Math.min(64,t-last):16; last=t;
    var prev=ang; ang=ang+dt/PERIOD*360;
    var p=(prev%360+360)%360, n=(ang%360+360)%360;
    cities.forEach(function(c){ var hit = p<=n ? (c.ang>p && c.ang<=n) : (c.ang>p || c.ang<=n); if(hit) ping(c); });
    g.setAttribute('transform','rotate('+n.toFixed(2)+' '+CX+' '+CY+')');
    raf=requestAnimationFrame(frame);
  }
  function start(){ if(!raf){ last=0; raf=requestAnimationFrame(frame);} }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ vis=es[0].isIntersecting && !document.hidden; if(vis) start(); },{threshold:.15}).observe(svg);
  } else { vis=true; start(); }
  document.addEventListener('visibilitychange',function(){ if(document.hidden) vis=false; else { var r=svg.getBoundingClientRect(); vis=r.bottom>0&&r.top<innerHeight; if(vis) start(); } });
})();

/* ---------- 3 · La lumière qui suit la souris + bouton aimanté ---------- */
function spotlight(sec, opts){
  if(!sec) return;
  var tx=68, ty=46, x=tx, y=ty, raf=0, lastMove=0, t0=performance.now();
  function loop(t){
    raf=requestAnimationFrame(loop);
    if(!FINE || t-lastMove>2600){ var k=(t-t0)/1000; tx=58+20*Math.sin(k*.42); ty=48+22*Math.sin(k*.67+1); }
    x+=(tx-x)*.09; y+=(ty-y)*.09;
    sec.style.setProperty('--mx',x.toFixed(2)+'%'); sec.style.setProperty('--my',y.toFixed(2)+'%');
  }
  function move(e){ var r=sec.getBoundingClientRect(); var p=e.touches?e.touches[0]:e; tx=(p.clientX-r.left)/r.width*100; ty=(p.clientY-r.top)/r.height*100; lastMove=performance.now(); }
  sec.addEventListener('pointermove',move,{passive:true});
  sec.addEventListener('touchmove',move,{passive:true});
  if(REDUCE) return;
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ if(es[0].isIntersecting){ if(!raf) raf=requestAnimationFrame(loop);} else if(raf){ cancelAnimationFrame(raf); raf=0; } }).observe(sec);
  } else raf=requestAnimationFrame(loop);
}
spotlight($('.fin')); spotlight($('.pg-cta'));
(function(){
  if(!FINE || REDUCE) return;
  $$('[data-magnet]').forEach(function(b){
    var zone=b.closest('section')||document.body;
    zone.addEventListener('pointermove',function(e){
      var r=b.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, dx=e.clientX-cx, dy=e.clientY-cy, d=Math.hypot(dx,dy);
      if(d<170){ b.style.transform='translate('+(dx*.22).toFixed(1)+'px,'+(dy*.3).toFixed(1)+'px)'; } else b.style.transform='';
    });
    zone.addEventListener('pointerleave',function(){ b.style.transform=''; });
    b.style.transition='transform .35s cubic-bezier(.2,.8,.2,1),background .18s,box-shadow .18s';
  });
})();

/* ---------- épicerie : curseur avant / après ---------- */
(function(){
  $$('.epi').forEach(function(e){
    var r=$('input',e);
    function set(v){ e.style.setProperty('--x',v+'%'); }
    r.addEventListener('input',function(){ set(r.value); e.classList.add('touched'); });
    if(REDUCE||!('IntersectionObserver' in window)) return;
    var io=new IntersectionObserver(function(es){ if(!es[0].isIntersecting) return; io.disconnect();
      var t0=performance.now(); (function f(t){ var k=Math.min(1,(t-t0)/1800), v; if(e.classList.contains('touched')) return;
        v = k<.5 ? 50+38*Math.sin(k*2*Math.PI) : 50-22*Math.sin((k-.5)*2*Math.PI); set(v.toFixed(1)); r.value=v; if(k<1) requestAnimationFrame(f); else set(50); })(t0);
    },{threshold:.5}); io.observe(e);
  });
})();

/* ---------- déroulé : le film suit les étapes ---------- */
(function(){
  var fig=$('.flow-film'); if(!fig) return;
  var v=$('video',fig), lis=$$('.flow-duo .flow li'), STEP=3, last=-1;
  function mark(){ var t=v.currentTime||0, i=Math.min(lis.length-1,Math.floor(t/STEP));
    if(i!==last){ lis.forEach(function(l,k){ l.classList.toggle('on',k===i); }); last=i; }
    if(lis[i]) lis[i].style.setProperty('--p',((t%STEP)/STEP).toFixed(3)); }
  v.addEventListener('timeupdate',mark);
  (function loop(){ if(!v.paused) mark(); requestAnimationFrame(loop); })();
  lis.forEach(function(l,k){ l.addEventListener('click',function(){ v.currentTime=k*STEP+.05; mark(); if(v.paused&&!REDUCE) v.play().catch(function(){}); }); });
  $('.ff-play',fig).addEventListener('click',function(){ if(v.paused){ v.play().catch(function(){}); } else v.pause(); });
  v.addEventListener('play',function(){ fig.classList.remove('paused'); });
  v.addEventListener('pause',function(){ fig.classList.add('paused'); });
  if(REDUCE){ fig.classList.add('paused'); lis[0]&&lis[0].classList.add('on'); return; }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ if(es[0].isIntersecting){ v.play().catch(function(){ fig.classList.add('paused'); }); } else v.pause(); },{threshold:.35}).observe(fig);
  }
  lis[0]&&lis[0].classList.add('on');
})();

/* ---------- 4 · Pages : ticket, schémas, révélations ---------- */
(function(){
  var els=$$('.tk, .vs-svg'); if(!els.length) return;
  els.forEach(function(s){ if(s.classList.contains('vs-svg')) $$('.ln',s).forEach(function(p){ var L=Math.ceil(p.getTotalLength()); p.style.setProperty('--len',L); }); });
  $$('.tk .tk-l').forEach(function(l,i){ l.style.transitionDelay=(i*.14)+'s'; });
  if(!('IntersectionObserver' in window) || REDUCE){ els.forEach(function(e){e.classList.add('in');}); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }); },{threshold:.3});
  els.forEach(function(e){io.observe(e);});
})();

/* =====================================================================
   5 · COMPOSEUR DE DEVIS (remplace le formulaire « Devis gratuit »)
   Prix = ceux affichés sur le site (main-d'œuvre, TVA non applicable).
   ===================================================================== */
var IC={
  tools:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.8.8.8-2.7-.2-.3A8 8 0 1112 20zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 01-1.9-1.2 7.3 7.3 0 01-1.3-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4a.5.5 0 000-.4l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3A2.8 2.8 0 007 9.2a4.9 4.9 0 001 2.6 11.2 11.2 0 004.3 3.8c.6.3 1.1.4 1.5.5a3.6 3.6 0 001.6.1c.5-.1 1.4-.6 1.6-1.1a2 2 0 00.1-1.1c0-.1-.2-.2-.4-.3z"/></svg>'
};
var PIECE_ITEMS=[
      {id:'murs',b:'Peinture des murs',s:'Sous-couche et 2 couches',u:'m²',p:10,d:31,hint:'Repère : une chambre de 12 m² ≈ 31 m² de murs.'},
      {id:'plafond',b:'Peinture du plafond',u:'m²',p:12,d:12},
      {id:'reprise',b:'Mur abîmé à reprendre',s:'Trous, fissures : bandes et enduit',u:'m²',p:15,d:5},
      {id:'parquet',b:'Parquet ou stratifié flottant',u:'m²',p:15,d:12},
      {id:'carrelage',b:'Carrelage au sol',u:'m²',p:25,d:12},
      {id:'placo',b:'Placo posé contre un mur',u:'m²',p:20,d:10},
      {id:'cloison',b:'Cloison neuve en placo',s:'Les deux faces',u:'m²',p:35,d:10},
      {id:'prise',b:'Prise ou interrupteur à changer ou ajouter',u:'point',p:50,d:2}];
var ROOMS=[
  {id:'salon',name:'Salon',img:'/assets/pl-salon-mini.jpg',items:PIECE_ITEMS},
  {id:'cuisine',name:'Cuisine',img:'/assets/pl-cuisine-mini.jpg',
    items:[
      {id:'pose',b:'Monter et poser la cuisine',s:'Meubles déjà achetés',u:'ml',p:100,d:4,st:.5,hint:'Mesurez la longueur des meubles bas, en mètres.'},
      {id:'credence',b:'Crédence en faïence',u:'m²',p:30,d:2},
      {id:'eau',b:'Arrivée d\'eau ou évacuation à créer ou déplacer',u:'point',p:125,d:1},
      {id:'prise',b:'Prise ou point électrique',s:'Plaque, four, lave-vaisselle',u:'point',p:50,d:1},
      {id:'sol',b:'Carrelage au sol',u:'m²',p:25,d:10},
      {id:'murs',b:'Peinture des murs',s:'Sous-couche et 2 couches',u:'m²',p:10,d:20},
      {id:'tout',b:'Cuisine entièrement refaite',s:'Dépose, eau, électricité, sols : chiffré après la visite',u:'devis'}]},
  {id:'sdb',name:'Salle de bain',img:'/assets/pl-sdb-mini.jpg',
    modes:[
      {id:'rafr',b:'Un rafraîchissement',s:'Joints, peinture, meuble vasque ou robinetterie',p:1100},
      {id:'compl',b:'La refaire entièrement',s:'Petite salle de bain d\'environ 4 à 5 m² : dépose, plomberie, faïence, sol, pose',p:2200},
      {id:'carte',b:'Seulement certains travaux',s:'Par exemple remplacer la baignoire par une douche',p:null}],
    items:[
      {id:'depose',b:'Enlever la baignoire et l\'ancienne faïence',u:'forfait',p:300},
      {id:'receveur',b:'Poser un receveur de douche',u:'forfait',p:250},
      {id:'etanch',b:'Étanchéité des murs de la douche',s:'Sous la faïence',u:'m²',p:25,d:6},
      {id:'faience',b:'Faïence sur les murs',u:'m²',p:30,d:6},
      {id:'paroi',b:'Poser la paroi et la colonne de douche',u:'forfait',p:200},
      {id:'eau',b:'Arrivée d\'eau ou évacuation à créer ou déplacer',u:'point',p:125,d:1},
      {id:'sol',b:'Carrelage au sol',u:'m²',p:25,d:5}]},
  {id:'entree',name:'Entrée et couloir',img:'/assets/pl-peinture-mini.jpg',
    items:[
      {id:'murs',b:'Peinture des murs',s:'Sous-couche et 2 couches',u:'m²',p:10,d:20},
      {id:'plafond',b:'Peinture du plafond',u:'m²',p:12,d:5},
      {id:'reprise',b:'Mur abîmé à reprendre',s:'Trous, fissures : bandes et enduit',u:'m²',p:15,d:3},
      {id:'parquet',b:'Parquet ou stratifié flottant',u:'m²',p:15,d:6},
      {id:'carrelage',b:'Carrelage au sol',u:'m²',p:25,d:6},
      {id:'prise',b:'Prise ou interrupteur à changer ou ajouter',u:'point',p:50,d:1}]},
  {id:'chambre',name:'Chambre',img:'/assets/pl-peinture-mini.jpg',items:PIECE_ITEMS},
  {id:'combles',name:'Combles',img:'/assets/pl-combles-mini.jpg',
    items:[
      {id:'isol',b:'Isolation des murs (pose)',u:'m²',p:10,d:25},
      {id:'placo',b:'Placo sur les murs ou sous la pente',u:'m²',p:20,d:30},
      {id:'parquet',b:'Parquet ou stratifié flottant',u:'m²',p:15,d:15},
      {id:'murs',b:'Peinture des murs',u:'m²',p:10,d:30},
      {id:'pente',b:'Isolation sous la pente du toit',u:'devis'},
      {id:'complet',b:'Aménagement complet',s:'Une vraie pièce, de A à Z',u:'devis'}]},
  {id:'logement',name:'Tout le logement',img:'/assets/reno-appart-tuile.jpg',surf:true,
    items:[
      {id:'peint',b:'Tout repeindre et poser un sol neuf',s:'Murs, plafonds et sols de tout le logement',u:'m²log',p:50,hint:'Repère : un appartement de 45 m², à partir de 2 250 € environ.'},
      {id:'elec',b:'Rénovation électrique complète',u:'m²log',p:55},
      {id:'demol',b:'Démolir une cloison',s:'Chiffré à part, après la visite',u:'devis'}],
    note:'Vous refaites aussi la salle de bain ou la cuisine ? Touchez-les sur le plan.'},
  {id:'autre',name:'Petits travaux',img:null,note:'Intervention à partir de 300 € au total.',
    items:[
      {id:'prise',b:'Prise ou interrupteur à changer ou ajouter',u:'point',p:50,d:1},
      {id:'eau',b:'Arrivée d\'eau ou évacuation à créer ou déplacer',u:'point',p:125,d:1},
      {id:'reprise',b:'Mur abîmé à reprendre',s:'Trous, fissures : bandes et enduit',u:'m²',p:15,d:3},
      {id:'repar',b:'Petites réparations',s:'Porte qui frotte, joint de baignoire…',u:'devis'}]}
];
var UNIT={'m²':'m²','ml':'m','point':'point','forfait':'','m²log':'m²','devis':''};
function unitPrice(it){
  if(it.u==='devis') return 'Sur devis';
  if(it.u==='forfait') return 'dès '+fmt(it.p)+' €';
  if(it.u==='ml') return 'dès '+fmt(it.p)+' € le mètre';
  if(it.u==='point') return 'dès '+fmt(it.p)+' € le point';
  if(it.u==='m²log') return 'dès '+fmt(it.p)+' € par m² de logement';
  return 'dès '+fmt(it.p)+' €/m²';
}
var DELAIS=['Dès que possible','Dans 1 à 3 mois','Dans 3 à 6 mois','Je me renseigne'];
var BUDGETS=['Moins de 1 500 €','1 500 à 5 000 €','5 000 à 15 000 €','Plus de 15 000 €','Je ne sais pas encore'];
var LEGACY={'Salle de bain':'sdb','Cuisine':'cuisine','Peinture / plâtrerie':'salon','Sols (carrelage, parquet)':'salon','Combles':'combles','Rénovation complète':'logement','Autre':'autre','piece':'salon'};

var PLAN_SVG='<svg class="fp" viewBox="0 0 820 560" role="group" aria-label="Plan d\'appartement : touchez une pièce">'+
 '<defs><pattern id="fpHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="rgba(216,190,134,.16)"/><line x1="0" y1="0" x2="0" y2="9" stroke="#D8BE86" stroke-width="1.6"/></pattern>'+
 '<pattern id="fpGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="1"/></pattern></defs>'+
 '<rect x="0" y="0" width="820" height="560" fill="url(#fpGrid)"/>'+
 '<g class="fp-rooms">'+
  [['salon',40,40,430,290,'Salon','murs · plafond · sol'],['cuisine',470,40,310,200,'Cuisine','pose · crédence · sol'],['sdb',600,240,180,170,'Salle de bain','douche · faïence'],['entree',470,240,130,280,'Entrée','murs · sol'],['chambre',40,330,430,190,'Chambre','murs · plafond · sol'],['combles',600,410,180,110,'Combles','isolation · placo']]
  .map(function(r){ var cx=r[1]+r[3]/2, cy=r[2]+r[4]/2, two=r[0]==='sdb';
    return '<g class="room" data-room="'+r[0]+'" tabindex="0" role="button" aria-label="'+r[5]+'"><rect x="'+r[1]+'" y="'+r[2]+'" width="'+r[3]+'" height="'+r[4]+'"/>'+
      (two?'<text x="'+cx+'" y="'+(cy-14)+'">Salle</text><text x="'+cx+'" y="'+(cy+12)+'">de bain</text>':'<text x="'+cx+'" y="'+(cy-4)+'">'+r[5]+'</text>')+
      '<text class="room__sub" x="'+cx+'" y="'+(cy+(two?36:22))+'">'+r[6]+'</text><text class="room__p" x="'+cx+'" y="'+(cy+(two?40:26))+'"></text><circle class="room__ok" cx="'+(r[1]+r[3]-22)+'" cy="'+(r[2]+22)+'" r="10"/></g>'; }).join('')+
 '</g>'+
 '<g class="fp-walls" aria-hidden="true">'+
  ['M40 40 H780 V520 H40 Z','M470 40 V180 M470 228 V520','M470 240 H560 M590 240 H780','M600 240 V300 M600 340 V520','M40 330 H200 M250 330 H470','M600 410 H660 M700 410 H780']
  .map(function(d){return '<path pathLength="1" d="'+d+'"/>';}).join('')+
  '<path pathLength="1" class="fp-door" d="M200 330 A50 50 0 0 1 250 380"/><path pathLength="1" class="fp-door" d="M470 180 A48 48 0 0 0 518 228"/><path pathLength="1" class="fp-door" d="M560 240 A30 30 0 0 0 590 270"/><path pathLength="1" class="fp-door" d="M600 300 A40 40 0 0 1 640 340"/>'+
  '<path pathLength="1" class="fp-win" d="M120 40 H260 M330 40 H420 M600 40 H720 M40 400 V470"/>'+
 '</g>'+
 '<g class="fp-cotes" aria-hidden="true"><path pathLength="1" d="M40 18 H780 M40 12 V24 M780 12 V24 M470 12 V24"/><path pathLength="1" d="M802 40 V520 M796 40 H808 M796 520 H808 M796 240 H808"/></g>'+
'</svg>';

(function(){
  var card=$('.contact .form-card'); var old=$('#devisForm');
  if(!card||!old) return;
  var KEY='gb-devis-v2';
  var S={active:'',it:{},mode:{},unsure:{},extra:{},surf:50,delai:'',budget:'',step:1};
  try{ var sv=JSON.parse(localStorage.getItem(KEY)||'null'); if(sv&&sv.it) { S=Object.assign(S,sv); S.step=1; S.active=''; } }catch(e){}
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify({it:S.it,mode:S.mode,unsure:S.unsure,extra:S.extra,surf:S.surf,delai:S.delai,budget:S.budget})); }catch(e){} }
  var NOMULTI={logement:1,autre:1}, ORD={1:'1re',2:'2e',3:'3e',4:'4e',5:'5e',6:'6e'};
  var INST={};
  function inst(r,k){ var id=r.id+'~'+k; if(!INST[id]) INST[id]={id:id,base:r.id,k:k,name:r.name+' '+k,img:r.img,items:r.items,modes:r.modes,surf:r.surf,note:r.note}; return INST[id]; }
  function allRooms(){ var out=[]; ROOMS.forEach(function(r){ out.push(r); var n=(S.extra&&S.extra[r.id])||0; for(var k=2;k<=n+1;k++) out.push(inst(r,k)); }); return out; }
  function family(base){ return allRooms().filter(function(x){ return (x.base||x.id)===base; }); }
  function room(id){ return allRooms().filter(function(r){return r.id===id;})[0] || ROOMS.filter(function(r){return r.id===String(id).split('~')[0];})[0]; }
  function baseOf(id){ return String(id).split('~')[0]; }
  function moveState(from,to){ // déplace l'état d'une pièce (it, mode, unsure)
    Object.keys(S.it).forEach(function(k){ if(k.indexOf(from+'.')===0){ if(to) S.it[to+k.slice(from.length)]=S.it[k]; delete S.it[k]; } });
    if(S.mode[from]!=null){ if(to) S.mode[to]=S.mode[from]; delete S.mode[from]; }
    if(S.unsure[from]!=null){ if(to) S.unsure[to]=S.unsure[from]; delete S.unsure[from]; }
  }
  function addInst(base){ S.extra=S.extra||{}; S.extra[base]=(S.extra[base]||0)+1; return base+'~'+(S.extra[base]+1); }
  function removeInst(id){ var b=baseOf(id), k=+String(id).split('~')[1], n=(S.extra[b]||0)+1; if(!k) return;
    moveState(id,null); for(var j=k+1;j<=n;j++){ moveState(b+'~'+j,b+'~'+(j-1)); } S.extra[b]=Math.max(0,(S.extra[b]||0)-1); }
  function getIt(r,it){ var k=r+'.'+it.id; if(!S.it[k]) S.it[k]={on:false,q:it.d||1}; return S.it[k]; }
  function visibleItems(r){ if(r.modes){ return S.mode[r.id]==='carte' ? r.items : []; } return r.items; }
  function qtyOf(r,it,st){ return it.u==='m²log' ? S.surf : (it.u==='forfait' ? 1 : st.q); }
  function lineVal(r,it){ var st=getIt(r.id,it); if(!st.on||it.u==='devis') return 0; return it.p*qtyOf(r,it,st); }
  var MINI={autre:300};
  function rawTotal(r){ var t=0; if(r.modes){ var m=r.modes.filter(function(x){return x.id===S.mode[r.id];})[0]; if(m&&m.p) t+=m.p; } visibleItems(r).forEach(function(it){ t+=lineVal(r,it); }); return t; }
  function roomTotal(r){ var t=rawTotal(r), mn=MINI[r.base||r.id]; return (mn && t>0 && t<mn) ? mn : t; }
  function roomHasChoice(r){ if(S.unsure[r.id]) return true; if(r.modes && S.mode[r.id] && S.mode[r.id]!=='carte') return true; return visibleItems(r).some(function(it){ return getIt(r.id,it).on; }); }
  function chosen(){ return allRooms().filter(roomHasChoice); }
  function total(){ return chosen().reduce(function(a,r){ return a+roomTotal(r); },0); }
  function lines(){
    var out=[];
    chosen().forEach(function(r){ var id=r.id;
      if(r.modes&&S.mode[id]){ var m=r.modes.filter(function(x){return x.id===S.mode[id];})[0]; if(m&&m.p) out.push({r:r.name,b:m.b,v:m.p,q:''}); }
      visibleItems(r).forEach(function(it){ var st=getIt(id,it); if(!st.on) return;
        var q=it.u==='forfait'||it.u==='devis'?'':(fmtQ(qtyOf(r,it,st))+' '+(UNIT[it.u]||'')+(it.u==='point'&&qtyOf(r,it,st)>1?'s':'')).trim();
        out.push({r:r.name,b:it.b,q:q,v:it.u==='devis'?null:lineVal(r,it)}); });
      var rt0=rawTotal(r), mn0=MINI[r.base||r.id]; if(mn0 && rt0>0 && rt0<mn0) out.push({r:r.name,b:'Complément : intervention à partir de '+fmt(mn0)+' €',q:'',v:mn0-rt0});
      if(S.unsure[id]) out.push({r:r.name,b:'À voir avec Garegin pendant la visite',q:'',v:null});
    });
    return out;
  }

  /* --- construction --- */
  card.classList.add('has-dv','has-plan');
  var sec=card.closest('.contact'); if(sec) sec.classList.add('has-plan');
  var dv=document.createElement('div'); dv.className='dv dvp'; dv.id='composer';
  function chips(name,arr){ return arr.map(function(v){ return '<label class="chip"><input type="radio" name="'+name+'" value="'+v+'"><span>'+v+'</span></label>'; }).join(''); }
  var TODAY=(function(){ try{ return new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'}).format(new Date()); }catch(e){ return ''; } })();
  var TICKET='<div class="dvt-w"><aside class="dvt"><div class="dvt-perf" aria-hidden="true"></div><div class="dvt-h"><img src="/assets/emblem.png" alt="" width="30" height="37"><div><b>Bon de projet</b><span>GB Rénovation · Nancy</span></div><time>'+TODAY+'</time></div><ul class="dvt-l"></ul><div class="dvt-t"><span>Main-d\'œuvre<br><small>à partir de</small></span><b></b></div><p class="dvt-n">Matériaux en plus : achetés par vous, ou fournis par Garegin chez ses fournisseurs pros. TVA non applicable (art. 293 B du CGI). Prix exact après la visite.</p><span class="dvt-stamp" aria-hidden="true">Devis<br>gratuit</span></aside></div>';
  dv.innerHTML=
   '<div class="dv-head"><ol class="dv-steps"><li><span>Votre projet</span></li><li><span>Quand</span></li><li><span>Vos coordonnées</span></li></ol><span class="dv-head-r"><button type="button" class="dv-reset" title="Effacer tout le projet et recommencer"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Recommencer</span></button><span class="live-pill light sm"><i></i><span data-live data-live-short></span></span></span></div>'+
   '<form class="dv-body" id="devisPlus" novalidate data-clarity-mask="true">'+
    '<section class="dv-step" data-s="1"><div class="pl-grid">'+
      '<div class="pl-board"><p class="pl-touch"><span class="pl-hand" aria-hidden="true"></span>Touchez une pièce du plan</p>'+PLAN_SVG+
        '<div class="pl-extra"><button type="button" class="pl-x" data-room="logement"><b>Tout le logement</b><small>peinture, sols, électricité</small><em></em></button><button type="button" class="pl-x" data-room="autre"><b>Petits travaux</b><small>prise, fuite, mur abîmé</small><em></em></button></div>'+
        '<p class="pl-hint">Plan type, pour choisir. Garegin mesure chez vous, à la visite.</p></div>'+
      '<div class="pl-side"><div class="pl-panel" aria-live="polite"></div></div>'+
    '</div></section>'+
    '<section class="dv-step" data-s="2"><div class="dv-two"><div><h3 class="dv-t">Quand voulez-vous commencer&nbsp;?</h3><p class="dv-sub">Pour que Garegin vous propose une date qui vous va.</p><div class="dv-chips" data-n="delai">'+chips('dv_delai',DELAIS)+'</div><div class="dv-note">'+IC.info+'<span class="dv-note-t"></span></div><p class="dv-q">Votre budget total, matériaux compris&nbsp;? <small>(facultatif)</small></p><div class="dv-chips" data-n="budget">'+chips('dv_budget',BUDGETS)+'</div></div>'+TICKET+'</div></section>'+
    '<section class="dv-step" data-s="3"><div class="dv-two"><div><h3 class="dv-t">Où Garegin peut-il vous rappeler&nbsp;?</h3><p class="dv-sub">C\'est lui qui vous rappelle, en moins de 4&nbsp;h, tous les jours.</p>'+
      '<div class="fgrid">'+
        '<div class="field full"><label for="dv-nom">Votre nom</label><input id="dv-nom" name="nom" type="text" required autocomplete="name" placeholder="Votre nom"></div>'+
        '<div class="field"><label for="dv-tel">Téléphone</label><input id="dv-tel" name="telephone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="06 ..."></div>'+
        '<div class="field"><label for="dv-ville">Ville</label><input id="dv-ville" name="ville" type="text" required autocomplete="address-level2" placeholder="Nancy, Laxou..."></div>'+
        '<div class="field full"><label for="dv-mail">E-mail</label><input id="dv-mail" name="email" type="email" required autocomplete="email" placeholder="votre@email.fr"></div>'+
        '<div class="field full"><label for="dv-msg">Autre chose à dire&nbsp;? <small style="font-weight:500;color:var(--muted)">(facultatif)</small></label><textarea id="dv-msg" name="message" rows="2" placeholder="Votre projet n\'était pas dans la liste ? Décrivez-le ici. Étage, accès, contraintes…"></textarea></div>'+
      '</div>'+
      '<input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">'+
      '<div class="dv-send"><button type="submit" class="btn btn-navy dv-submit">Envoyer mon projet à Garegin <i class="arr">→</i></button><div class="dv-err" role="alert"></div><div class="dv-or">ou</div><a class="dv-wa" target="_blank" rel="noopener" href="#">'+IC.wa+'Envoyer mon projet sur WhatsApp</a></div>'+
      '<ul class="dv-trust"><li>Visite et devis gratuits</li><li>Rien à payer avant d\'avoir signé</li><li>Assurance décennale</li></ul>'+
    '</div>'+TICKET+'</div></section>'+
   '</form>'+
   '<div class="dv-bar"><div class="dv-est"><small>Prix de départ (main-d\'œuvre)</small><b class="wait">Touchez une pièce</b><i>Prix minimum : il peut être plus élevé selon votre chantier · matériaux en plus · TVA non applicable</i></div><div class="dv-nav"><button type="button" class="dv-back" aria-label="Étape précédente" hidden>←</button><button type="button" class="btn btn-brass dv-next">Continuer</button></div></div>'+
   '<div class="dv-ok" role="status"><div class="dv-ok-ic"><svg viewBox="0 0 24 24" fill="none"><path d="M6 12.5l4 4L18 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h3>C\'est envoyé, merci&nbsp;!</h3><p>Votre projet est entre les mains de Garegin. Voici la suite&nbsp;:</p><ol><li><span><b>Garegin vous rappelle</b>En moins de 4&nbsp;h, tous les jours, de 7 h 30 à 23 h 30.</span></li><li><span><b>Il vient voir chez vous</b>Gratuitement : il mesure, regarde et vous conseille.</span></li><li><span><b>Vous recevez un devis clair, poste par poste</b>Rien à payer tant que vous n\'avez pas signé.</span></li></ol></div>';
  card.appendChild(dv);
  paintLive();

  var form=$('#devisPlus',dv), steps=$$('.dv-step',dv), dots=$$('.dv-steps li',dv), bar=$('.dv-bar',dv), next=$('.dv-next',dv), back=$('.dv-back',dv), estB=$('.dv-est b',dv), panel=$('.pl-panel',dv), wa=$('.dv-wa',dv), svg=$('.fp',dv);

  /* les murs se dessinent quand le plan arrive à l'écran */
  if('IntersectionObserver' in window && !REDUCE){ var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ dv.classList.add('drawn'); io.disconnect(); } },{threshold:.25}); io.observe(svg); } else dv.classList.add('drawn');

  /* --- panneau de la pièce choisie --- */
  function itemHTML(r,it){
    var st=getIt(r.id,it), q=qtyOf(r,it,st);
    var qty = (it.u==='devis'||it.u==='forfait'||it.u==='m²log') ? (it.hint?'<div class="dv-qty"><span class="dv-hint">'+it.hint+'</span></div>':'') :
      '<div class="dv-qty"><span class="dv-st"><button type="button" data-d="-1" aria-label="Moins">−</button><input type="number" inputmode="decimal" min="'+(it.st||1)+'" step="'+(it.st||1)+'" value="'+q+'" aria-label="Quantité pour '+it.b+'"><button type="button" data-d="1" aria-label="Plus">+</button></span><span class="dv-u">'+UNIT[it.u]+(it.u==='point'?'(s)':'')+'</span>'+(it.hint?'<span class="dv-hint">'+it.hint+'</span>':'')+'</div>';
    return '<div class="dv-it'+(st.on?' on':'')+'" data-r="'+r.id+'" data-i="'+it.id+'"><button type="button" class="dv-tg" aria-pressed="'+st.on+'"><span class="dv-ck" aria-hidden="true"></span><span class="dv-il"><b>'+it.b+'</b><small>'+(it.s?it.s+' · ':'')+unitPrice(it)+'</small></span><span class="dv-ip">'+(it.u==='devis'?'':fmt(it.p*q)+' €')+'</span></button>'+qty+'</div>';
  }
  function renderPanel(){
    var r=room(S.active);
    if(!r){
      var ch=chosen();
      panel.innerHTML='<div class="pl-empty"><span class="pl-empty-i" aria-hidden="true">'+IC.home+'</span><h3 class="dv-t">Touchez une pièce&nbsp;: le bon se remplit.</h3><p class="dv-sub">Choisissez vos travaux pièce par pièce et réglez les m². Vous pouvez en faire plusieurs&nbsp;: le prix s\'additionne tout seul.</p>'+
        (ch.length?'<ul class="pl-done">'+ch.map(function(x){ var t=roomTotal(x); return '<li><button type="button" data-room="'+x.id+'"><b>'+x.name+'</b><span>'+(t>0?'dès '+fmt(t)+' €':'à voir à la visite')+'</span><i>Modifier</i></button></li>'; }).join('')+'</ul>':'<ul class="pl-steps"><li><b>1</b>Touchez la pièce à refaire</li><li><b>2</b>Cochez les travaux, réglez les m²</li><li><b>3</b>Envoyez votre bon à Garegin</li></ul>')+'</div>';
      return;
    }
    var h='<div class="dv-g" data-room="'+r.id+'"><div class="dv-gh">'+(r.img?'<img src="'+r.img+'" alt="">':'<span class="dv-gi">'+IC.tools+'</span>')+'<b>'+r.name+'</b><span class="dv-gsum"></span><button type="button" class="pl-close" aria-label="Fermer">✕</button></div>';
    if(r.surf) h+='<div class="dv-surf"><label for="dv-surf">Surface du logement</label><input id="dv-surf" type="range" min="15" max="200" step="5" value="'+S.surf+'"><output>'+S.surf+' m²</output></div>';
    if(r.modes) h+='<div class="dv-modes">'+r.modes.map(function(m){ return '<label class="dv-mode"><input type="radio" name="mode-'+r.id+'" value="'+m.id+'"'+(S.mode[r.id]===m.id?' checked':'')+'><span class="dv-rd" aria-hidden="true"></span><span><b>'+m.b+'</b><small>'+m.s+'</small></span><em>'+(m.p?'dès '+fmt(m.p)+' €':'')+'</em></label>'; }).join('')+'</div>';
    h+='<div class="dv-items">'+visibleItems(r).map(function(it){ return itemHTML(r,it); }).join('')+'</div>';
    if(r.note) h+='<p class="dv-hint" style="margin:4px 14px 10px">'+r.note+'</p>';
    if(!NOMULTI[baseOf(r.id)]){ var fam=family(baseOf(r.id)), nx=fam.length+1, bn=ROOMS.filter(function(x){return x.id===baseOf(r.id);})[0].name.toLowerCase();
      h+='<div class="dv-multi">'+(r.k?'<button type="button" class="dv-del" data-del="'+r.id+'">Retirer cette pièce</button>':'')+(nx<=6?'<button type="button" class="dv-add" data-add="'+baseOf(r.id)+'"><span aria-hidden="true">+</span> Ajouter une '+(ORD[nx]||nx+'e')+' '+bn+'</button>':'')+'</div>'; }
    h+='<label class="dv-unsure"><input type="checkbox"'+(S.unsure[r.id]?' checked':'')+' data-unsure="'+r.id+'">Je ne sais pas encore : Garegin me conseille pendant la visite</label>';
    h+='<div class="pl-ok"><button type="button" class="pl-done-btn">Valider cette pièce</button><span>puis touchez une autre pièce, ou continuez</span></div></div>';
    panel.innerHTML=h;
  }
  function select(id,scroll){
    S.active = (S.active===id && !scroll) ? '' : id;
    renderPanel(); refresh();
    if(S.active && scroll!==false && innerWidth<900){ setTimeout(function(){ panel.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'}); },60); }
  }
  dv.addEventListener('click',function(e){
    var ad=e.target.closest('.dv-add'); if(ad){ var nid=addInst(ad.dataset.add); save(); S.active=''; select(nid,false); return; }
    var dl=e.target.closest('.dv-del'); if(dl){ removeInst(dl.dataset.del); save(); S.active=''; renderPanel(); refresh(); return; }
    var rs=e.target.closest('.dv-reset'); if(rs){
      if(!rs.classList.contains('arm')){ rs.classList.add('arm'); $('span',rs).textContent='Tout effacer ? Cliquez encore'; clearTimeout(rs._t); rs._t=setTimeout(function(){ rs.classList.remove('arm'); $('span',rs).textContent='Recommencer'; },4000); return; }
      clearTimeout(rs._t); rs.classList.remove('arm'); $('span',rs).textContent='Recommencer';
      S.it={}; S.mode={}; S.unsure={}; S.extra={}; S.surf=50; S.delai=''; S.budget=''; S.active='';
      try{ localStorage.removeItem(KEY); }catch(err){}
      $$('.dv-chips input',dv).forEach(function(i){ i.checked=false; });
      renderPanel(); go(1,true); return; }
    var rm=e.target.closest('[data-room]');
    if(rm && dv.contains(rm) && !rm.closest('.dv-g')){ e.preventDefault(); select(rm.dataset.room); return; }
    if(e.target.closest('.pl-close')||e.target.closest('.pl-done-btn')){ S.active=''; renderPanel(); refresh(); if(innerWidth<900) svg.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'center'}); return; }
    var tg=e.target.closest('.dv-tg');
    if(tg){ var row=tg.closest('.dv-it'), r=room(row.dataset.r), it=r.items.filter(function(x){return x.id===row.dataset.i;})[0], st=getIt(r.id,it);
      st.on=!st.on; row.classList.toggle('on',st.on); tg.setAttribute('aria-pressed',st.on); refresh(); save(); return; }
    var b=e.target.closest('.dv-st button');
    if(b){ var row2=b.closest('.dv-it'), r2=room(row2.dataset.r), it2=r2.items.filter(function(x){return x.id===row2.dataset.i;})[0], st2=getIt(r2.id,it2), stp=it2.st||1;
      st2.q=Math.max(stp,Math.round((st2.q+(+b.dataset.d)*stp)*10)/10); $('input',row2).value=st2.q; refresh(); save(); }
  });
  svg.addEventListener('keydown',function(e){ var g=e.target.closest('.room'); if(g&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); select(g.dataset.room); } });
  panel.addEventListener('input',function(e){
    var t=e.target;
    if(t.matches('.dv-st input')){ var row=t.closest('.dv-it'), r=room(row.dataset.r), it=r.items.filter(function(x){return x.id===row.dataset.i;})[0], v=parseFloat(String(t.value).replace(',','.')); if(v>0){ getIt(r.id,it).q=Math.min(9999,v); refresh(); save(); } }
    if(t.id==='dv-surf'){ S.surf=+t.value; t.nextElementSibling.textContent=S.surf+' m²'; refresh(); save(); }
  });
  panel.addEventListener('change',function(e){
    var t=e.target;
    if(t.name&&t.name.indexOf('mode-')===0){ var id=t.name.slice(5); S.mode[id]=t.value; var r=room(id); $('.dv-items',panel).innerHTML=visibleItems(r).map(function(it){return itemHTML(r,it);}).join(''); refresh(); save(); }
    if(t.dataset.unsure){ S.unsure[t.dataset.unsure]=t.checked; refresh(); save(); }
  });

  /* --- délai / budget --- */
  $$('.dv-chips',dv).forEach(function(c){
    var n=c.dataset.n; $$('input',c).forEach(function(i){ i.checked=(S[n]===i.value); i.addEventListener('change',function(){ S[n]=i.value; save(); refresh(); if(n==='delai'){ next.classList.remove('dv-bump'); void next.offsetWidth; next.classList.add('dv-bump'); } }); });
  });

  /* --- calcul, plan, bon, barre --- */
  var shown=0, anim=0;
  function animateTo(v){
    cancelAnimationFrame(anim); var from=shown, t0=performance.now(), D=REDUCE?0:520;
    (function f(t){ var k=D?Math.min(1,(t-t0)/D):1; k=1-Math.pow(1-k,3); shown=from+(v-from)*k; estB.textContent='dès '+fmt(shown)+' €'; if(k<1) anim=requestAnimationFrame(f); })(t0);
  }
  function refresh(){
    var t=total(), ch=chosen();
    if(t>0){ if(estB.classList.contains('wait')){ estB.classList.remove('wait'); shown=0; } animateTo(t); }
    else { estB.classList.add('wait'); shown=0; estB.textContent = ch.length ? 'Sur devis, après la visite' : (S.active?'Cochez vos travaux':'Touchez une pièce'); }
    // plan
    $$('.room',svg).forEach(function(g){ var fam=family(g.dataset.room), hs=fam.filter(roomHasChoice), has=hs.length>0, rt=fam.reduce(function(a,x){return a+roomTotal(x);},0);
      g.classList.toggle('is-sel',baseOf(S.active)===g.dataset.room); g.classList.toggle('is-has',has);
      $('.room__p',g).textContent = has ? (hs.length>1 ? '×'+hs.length+(rt>0?' · '+fmt(rt)+' €':'') : (rt>0?'dès '+fmt(rt)+' €':'à voir')) : ''; });
    $$('.pl-x',dv).forEach(function(b){ var r=room(b.dataset.room), rt=roomTotal(r), has=roomHasChoice(r); b.classList.toggle('is-sel',S.active===r.id); b.classList.toggle('is-has',has); $('em',b).textContent=has?(rt>0?'dès '+fmt(rt)+' €':'à voir'):''; });
    // panneau
    var g=$('.dv-g',panel); if(g){ var r=room(g.dataset.room), rt=roomTotal(r), s=$('.dv-gsum',g);
      if(rt>0){ s.textContent='dès '+fmt(rt)+' €'; s.classList.remove('z'); } else { s.textContent=roomHasChoice(r)?'à voir à la visite':''; s.classList.add('z'); }
      $$('.dv-it',g).forEach(function(row){ var it=r.items.filter(function(x){return x.id===row.dataset.i;})[0]; if(!it||it.u==='devis') return; $('.dv-ip',row).textContent=fmt(it.p*qtyOf(r,it,getIt(r.id,it)))+' €'; }); }
    // bouton
    var ok = S.step===1 ? ch.length>0 : true;
    next.disabled=!ok; next.textContent = S.step===2 ? 'Dernière étape' : 'Continuer';
    var nt=$('.dv-note-t',dv); if(nt) nt.innerHTML = t>0 ? 'Votre main-d\'œuvre est estimée <b>dès '+fmt(t)+' €</b>. Les matériaux (carrelage, meubles, peinture…) sont en plus de ce prix.' : 'Garegin chiffre votre projet après la visite, gratuitement. Les matériaux sont en plus.';
    // bons de projet
    var ls=lines(), html=ls.length?ls.map(function(l){ return '<li><span><small>'+l.r+'</small>'+l.b+(l.q?' · '+l.q:'')+'</span><b>'+(l.v==null?'sur devis':fmt(l.v)+' €')+'</b></li>'; }).join(''):'<li class="dvt-e">Aucun travail pour l\'instant.</li>';
    $$('.dvt',dv).forEach(function(tk){ $('.dvt-l',tk).innerHTML=html; $('.dvt-t b',tk).textContent = t>0?fmt(t)+' €':'sur devis'; });
    wa.href='https://wa.me/'+WA_NUM+'?text='+encodeURIComponent(waText());
  }
  function waText(){
    var t=total(), ls=lines(), v=function(id){ var e=$('#'+id,dv); return e?e.value.trim():''; };
    var s='Bonjour Garegin, voici mon projet (fait sur votre site) :\n';
    ls.forEach(function(l){ s+='• '+l.r+' : '+l.b+(l.q?' ('+l.q+')':'')+(l.v==null?'':' – dès '+fmt(l.v)+' €')+'\n'; });
    if(t>0) s+='Estimation main-d\'œuvre : dès '+fmt(t)+' €\n';
    if(S.delai) s+='Début souhaité : '+S.delai+'\n';
    if(S.budget) s+='Budget : '+S.budget+'\n';
    if(v('dv-ville')) s+='Ville : '+v('dv-ville')+'\n';
    if(v('dv-nom')) s+='Nom : '+v('dv-nom')+'\n';
    return s;
  }
  form.addEventListener('input',function(e){ if(e.target.closest('.fgrid')) wa.href='https://wa.me/'+WA_NUM+'?text='+encodeURIComponent(waText()); });

  /* --- navigation --- */
  function go(n,scroll){
    S.step=n;
    steps.forEach(function(s){ s.classList.toggle('on',+s.dataset.s===n); });
    dots.forEach(function(d,i){ d.classList.toggle('on',i+1===n); d.classList.toggle('done',i+1<n); });
    back.hidden = n===1; bar.classList.toggle('hide-next', n===3);
    refresh();
    if(scroll){ var top=card.getBoundingClientRect().top; if(top<0||top>innerHeight*.5) card.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'}); }
    if(n===3 && FINE) setTimeout(function(){ var i=$('#dv-nom',dv); if(i) i.focus({preventScroll:true}); },350);
  }
  next.addEventListener('click',function(){ if(!next.disabled && S.step<3) go(S.step+1,true); });
  back.addEventListener('click',function(){ if(S.step>1) go(S.step-1,true); });

  /* --- envoi --- */
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var err=$('.dv-err',dv); err.classList.remove('on');
    var bad=$$('[required]',form).filter(function(i){ return !i.value.trim() || (i.type==='email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim())); });
    if(bad.length){ bad[0].focus(); err.textContent='Il manque votre '+({'dv-nom':'nom','dv-tel':'numéro de téléphone','dv-ville':'ville','dv-mail':'adresse e-mail'}[bad[0].id]||'réponse')+'.'; err.classList.add('on'); return; }
    var t=total(), ls=lines(), fd=new FormData(), names=chosen().map(function(r){return r.name;}).join(', ');
    fd.append('access_key',ACCESS_KEY);
    fd.append('subject','Nouveau projet composé sur le site - '+names+(t>0?' - dès '+fmt(t)+' €':''));
    fd.append('from_name','Site gbrenovation-nancy.fr');
    fd.append('botcheck',form.botcheck.checked?'on':'');
    fd.append('type_projet',names);
    fd.append('detail_projet',ls.map(function(l){ return '- '+l.r+' : '+l.b+(l.q?' ('+l.q+')':'')+' : '+(l.v==null?'sur devis':'dès '+fmt(l.v)+' €'); }).join('\n'));
    fd.append('estimation_main_oeuvre',t>0?'dès '+fmt(t)+' € (matériaux en plus)':'sur devis');
    fd.append('delai_demarrage',S.delai||'non précisé');
    fd.append('budget',S.budget||'non précisé');
    ['nom','telephone','ville','email','message'].forEach(function(n){ fd.append(n,(form[n].value||'').trim()); });
    fd.append('page',location.pathname);
    fd.append('Provenance', window.gbProvenance ? window.gbProvenance() : 'non précisée');
    var btn=$('.dv-send .btn',dv); btn.disabled=true; btn.textContent='Envoi en cours…';
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Accept':'application/json'},body:fd})
      .then(function(r){ return r.json(); })
      .then(function(j){ if(!j.success) throw new Error(j.message);
        dv.classList.add('sent'); try{ localStorage.removeItem(KEY); }catch(_){}
        var p=(form.nom.value||'').trim().split(' ')[0]; if(p) $('.dv-ok h3',dv).innerHTML='C\'est envoyé, merci '+p.replace(/</g,'')+'&nbsp;!';
        card.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'});
        if(typeof gtag==='function') gtag('event','generate_lead',{value:t,currency:'EUR'}); })
      .catch(function(){ btn.disabled=false; btn.innerHTML='Envoyer mon projet à Garegin <i class="arr">→</i>'; err.innerHTML='L\'envoi n\'a pas marché. Utilisez WhatsApp juste en dessous, ou appelez le <a href="tel:+33744978595" style="font-weight:700;color:inherit">07 44 97 85 95</a>.'; err.classList.add('on'); });
  });

  /* --- ouvrir le composeur sur une pièce (« quelle pièce ? », ?piece=sdb) --- */
  function openRoom(id){ id=LEGACY[id]||id; if(!room(id)) return; go(1,false); S.active=''; select(id,false); }
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-piece], a[data-type]'); if(!a||dv.contains(a)) return;
    var id=a.dataset.piece || LEGACY[a.dataset.type]; if(!id) return;
    e.preventDefault(); openRoom(id);
    var c=$('#contact'); if(c) c.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'});
  });
  var qp=(location.search.match(/[?&]piece=([a-z]+)/)||[])[1];
  renderPanel(); go(1,false);
  if(qp){ openRoom(qp);
    /* 23/12 : le lien ?piece=… descend tout seul jusqu'à la pièce choisie (sous la barre du haut ; le bandeau des cookies reste en bas, inchangé) */
    var allerPiece=function(){ var t=(innerWidth<900 && room(LEGACY[qp]||qp)) ? panel : card; if(!t) return;
      var nav=$('.nav'), h=nav ? nav.getBoundingClientRect().height : 0;
      window.scrollTo({top:Math.max(0, t.getBoundingClientRect().top + pageYOffset - h - 12), behavior:'auto'}); };
    if(document.readyState==='complete') setTimeout(allerPiece,80); else window.addEventListener('load',function(){ setTimeout(allerPiece,80); }); }
})();

})();

/* Métiers : liste empilée, la photo suit le métier survolé (design Subframe 12/2026) */
(function(){
  var box=document.querySelector('.mt'); if(!box) return;
  var lis=box.querySelectorAll('.mt-list li'), imgs=box.querySelectorAll('.mt-ph img');
  function set(i){ for(var k=0;k<lis.length;k++){ lis[k].classList.toggle('on',k==i); if(imgs[k]) imgs[k].classList.toggle('on',k==i); } }
  Array.prototype.forEach.call(lis,function(li,i){
    li.addEventListener('mouseenter',function(){set(i);});
    li.addEventListener('focus',function(){set(i);});
    li.addEventListener('click',function(){set(i);});
  });
})();

/* D'autres transformations (ordinateur) : 2 chantiers visibles, défilement auto 5 s, flèches, glisser à la souris */
(function(){
  var row=document.querySelector('.bam-grid'); if(!row) return;
  var mq=window.matchMedia('(min-width:861px)'), calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches,
      next=document.querySelector('.bam-wrap .ba2-next'), pauseUntil=0, visible=false, over=false;
  function hold(){ pauseUntil=Date.now()+9000; }
  row.addEventListener('mouseenter',function(){over=true;}); row.addEventListener('mouseleave',function(){over=false;});
  /* glisser à la souris */
  var down=false,x0=0,s0=0,moved=false;
  row.addEventListener('mousedown',function(e){ if(!mq.matches) return; down=true; moved=false; x0=e.clientX; s0=row.scrollLeft; hold(); });
  window.addEventListener('mousemove',function(e){ if(!down) return; var d=e.clientX-x0; if(Math.abs(d)>4){ moved=true; row.classList.add('drag'); } row.scrollLeft=s0-d; });
  window.addEventListener('mouseup',function(){ if(!down) return; down=false; if(!row.classList.contains('drag')) return; row.classList.remove('drag');
    var c=row.children, w=c.length>1?c[1].offsetLeft-c[0].offsetLeft:row.clientWidth, i=Math.round(row.scrollLeft/w); row.scrollTo({left:i*w,behavior:'smooth'}); });
  row.addEventListener('click',function(e){ if(moved){ e.preventDefault(); e.stopPropagation(); moved=false; } },true);
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible=e[0].isIntersecting; }).observe(row); else visible=true;
  if(!calm && next) setInterval(function(){ if(mq.matches && visible && !over && !document.hidden && Date.now()>pauseUntil){
    if(row.scrollLeft+row.clientWidth>=row.scrollWidth-6) row.scrollTo({left:0,behavior:'smooth'}); else next.click(); } },5000);
  document.querySelectorAll('.bam-wrap .ba2-ar').forEach(function(b){ b.addEventListener('click',function(e){ if(e.isTrusted) hold(); }); });
})();

/* D'autres transformations : liste de chantiers, l'image change (auto 6 s, pause au survol) */
(function(){
  var box=document.querySelector('.tfx'); if(!box) return;
  var tabs=box.querySelectorAll('.tfx-t'), imgs=box.querySelectorAll('.tfx-fig img'), cap=box.querySelector('.tfx-cap'),
      calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches, cur=0, over=false, visible=false, t0=Date.now(), held=0, acc=0, last=Date.now();
  function set(i,user){ cur=i; acc=0; for(var k=0;k<tabs.length;k++){ var on=k===i; tabs[k].classList.toggle('on',on); tabs[k].classList.remove('run'); tabs[k].setAttribute('aria-pressed',on?'true':'false'); if(imgs[k]) imgs[k].classList.toggle('on',on); }
    if(cap&&imgs[i]) cap.textContent=imgs[i].getAttribute('data-cap')||'';
    if(user) held=Date.now()+12000;
    void tabs[i].offsetWidth; if(!calm && Date.now()>held) tabs[i].classList.add('run'); t0=Date.now();
    if(user && window.matchMedia('(max-width:860px)').matches){ var fg=box.querySelector('.tfx-fig'); if(fg) fg.scrollIntoView({block:'center',behavior:'smooth'}); } }
  Array.prototype.forEach.call(tabs,function(b,i){ b.addEventListener('click',function(){ set(i,true); }); });
  box.addEventListener('mouseenter',function(){over=true;}); box.addEventListener('mouseleave',function(){over=false; t0=Date.now()-0;});
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible=e[0].isIntersecting; if(visible) set(cur); }).observe(box); else visible=true;
  if(!calm) setInterval(function(){ var now=Date.now(), dt=now-last; last=now; if(!visible||over||document.hidden) return; if(now<held){ acc=0; if(!tabs[cur].classList.contains('run') && now+50>=held){ set(cur); } return; }
    acc+=dt; if(acc>=6000){ acc=0; set((cur+1)%tabs.length); } },100);
})();

/* Menu du haut façon Tekt : au survol, la case s'agrandit vers le bas en panneau (ordinateur) */
(function(){
  if(!window.matchMedia || !matchMedia('(min-width:1025px)').matches) return;
  var links=document.querySelector('header.nav .nav-links'); if(!links) return;
  function esc(t){ return t; }
  function box(href,title,sub,extra){ return '<a class="mg-b'+(extra?' '+extra:'')+'" href="'+href+'"><b>'+title+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</a>'; }
  var P={
    "L'artisan":function(h){ return '<div class="mg-ph"><img src="assets/garegin-artisan-gb.jpg" alt="" loading="lazy"></div>'+
      '<div class="mg-tx"><b>Garegin Barseghyan</b><span>17 ans de métier, plus de 100 chantiers. C\'est lui qui fait vos travaux, et lui qui vous rappelle.</span></div>'+
      box(h,'Découvrir l\'artisan')+box('garegin-artisan-renovation-nancy.html','Tout savoir sur Garegin, et le vérifier'); },
    "Avant / après":function(h){ return '<div class="mg-ph sq"><img src="assets/aa-salle-de-bain.jpg" alt="" loading="lazy"><em>Avant en haut, après en bas</em></div>'+
      box(h,'Voir les avant / après','Les mêmes pièces, avant et après Garegin')+box('realisations.html','Toutes nos réalisations'); },
    "Réalisations":function(h){ return box('chantier-epicerie-place-saint-epvre-nancy.html','Épicerie, place Saint-Epvre','Environ 4 semaines · local commercial')+
      box('chantier-cuisine-bleu-nuit-saint-max.html','Cuisine bleu nuit et îlot bois','Environ 2 semaines · Saint-Max')+
      box('chantier-salle-de-bain-baignoire-ilot-laxou.html','Salle de bain avec baignoire îlot','Environ 2 semaines · Laxou')+
      box('chantier-salle-d-eau-sous-combles-tomblaine.html','Salle d\'eau sous les combles','Environ 3 semaines · Tomblaine')+
      box(h,'Toutes nos réalisations','','mg-all'); },
    "Prix":function(h){ return box(h,'Peinture des murs','dès 10 € le m²')+box(h,'Parquet flottant','dès 15 € le m²')+box(h,'Carrelage','dès 25 € le m²')+
      box(h,'Pose de cuisine','dès 100 € le mètre linéaire')+box(h,'Salle de bain refaite entièrement','dès 2 200 €')+
      '<p class="mg-n">Main-d\'œuvre, TVA non applicable, matériaux en plus.</p>'+box(h,'Tous nos prix, métier par métier','','mg-all'); },
    "Conseils":function(h){ return box('remplacer-baignoire-par-douche-prix.html','Remplacer une baignoire par une douche','Quel prix, poste par poste ?')+
      box('poser-cuisine-achetee-en-magasin-prix.html','Faire poser une cuisine achetée en magasin','Quel prix ?')+
      box('quel-sol-appartement-en-location.html','Quel sol pour un appartement en location ?','Stratifié, vinyle ou carrelage')+
      box('amenager-combles-autorisation-prix.html','Aménager ses combles','Est-ce possible chez moi, et à quel prix ?')+
      box(h,'Tous les conseils','','mg-all'); },
    "Avis":function(h){ return '<div class="mg-tx"><b class="mg-big">5,0 <i>★★★★★</i></b><span>Note Google · avis Google et autres</span></div>'+
      '<div class="mg-q">« Garegin a refait mon salon : pose du carrelage, bandes à joints sur le placo, enduit de finition et ponçage, puis la… »<small>Julien Sanselme · Avis Google</small></div>'+
      box(h,'Lire les avis'); }
  };
  [].slice.call(links.children).forEach(function(a){
    if(a.tagName!=='A') return;
    var k=a.textContent.trim(), f=P[k]; if(!f) return;
    var w=document.createElement('div'); w.className='nav-mg';
    a.parentNode.insertBefore(w,a); w.appendChild(a);
    var p=document.createElement('div'); p.className='mg-p'; p.innerHTML=f(a.getAttribute('href')); w.appendChild(p);
  });
  /* « Nos travaux » : même panneau */
  var dd=links.querySelector('.nav-dd-m');
  if(dd){ var S={'Salle de bain':'dès 1 100 € pour un rafraîchissement','Cuisine':'Pose dès 100 € le mètre','Rénovation complète':'De A à Z, sur devis','Peinture & plâtrerie':'dès 10 € le m²','Carrelage & parquet':'Parquet dès 15 € le m²','Combles':'Isolation, placo, salle d\'eau'};
    [].forEach.call(dd.querySelectorAll('a'),function(a){ var t=a.textContent.trim(); a.className='mg-b'; a.innerHTML='<b>'+t+'</b>'+(S[t]?'<span>'+S[t]+'</span>':''); });
    dd.classList.add('mg-p'); }
  /* panneaux de droite : alignés sur le bord droit de la case */
  function side(){ [].forEach.call(links.querySelectorAll('.nav-mg,.nav-dd'),function(c){ var r=c.getBoundingClientRect(); c.classList.toggle('mg-r', r.left+r.width/2 > innerWidth*0.55); }); }
  side(); addEventListener('resize',side);
})();

/* ---------- « Quel est votre projet ? » : liste + fiche, défilement auto (12/2026) ---------- */
(function(){
  var g=document.querySelector('.pj-g'); if(!g) return;
  var rows=[].slice.call(g.querySelectorAll('.pj-r')), cs=[].slice.call(g.querySelectorAll('.pj-c'));
  var cur=0, D=8000, t=null, holdT=null, start=0, left=D, RED=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(i){
    cur=(i+cs.length)%cs.length;
    rows.forEach(function(b,k){ var on=k===cur; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
      if(on){ var bar=b.querySelector('.pj-bar'); if(bar){ bar.style.display='none'; void bar.offsetWidth; bar.style.display=''; } } });
    cs.forEach(function(c,k){ var on=k===cur; c.hidden=!on; c.classList.toggle('on',on); });
    if(innerWidth<980){ var r=rows[cur]; var l=r.closest('.pj-list'); if(l) l.scrollTo({left:r.parentNode.offsetLeft-12,behavior:RED?'auto':'smooth'}); }
  }
  function tick(ms){ clearTimeout(t); left=ms; start=Date.now(); t=setTimeout(function(){ show(cur+1); tick(D); }, ms); }
  function hold(){ g.classList.add('hold'); clearTimeout(t); clearTimeout(holdT); holdT=setTimeout(function(){ g.classList.remove('hold'); show(cur); tick(D); },20000); }
  rows.forEach(function(b,k){ b.addEventListener('click',function(){ show(k); hold(); }); });
  g.addEventListener('mouseenter',function(){ if(g.classList.contains('hold')) return; g.classList.add('paused'); clearTimeout(t); left=Math.max(400,left-(Date.now()-start)); });
  g.addEventListener('mouseleave',function(){ if(g.classList.contains('hold')) return; g.classList.remove('paused'); tick(left); });
  if(RED) return;
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ show(cur); tick(D); io.disconnect(); } }); },{threshold:.3});
  io.observe(g);
})();

/* ---------- Curseur liquide : l'avant apparaît sous la souris (12/2026) ---------- */
(function(){
  [].forEach.call(document.querySelectorAll('.pj-liquid'),function(fig){
    var av=fig.querySelector('.pj-av'); if(!av) return;
    var tag=document.createElement('span'); tag.className='pj-tag'; tag.textContent='AVANT'; fig.appendChild(tag);
    var m={x:-999,y:-999}, P=[{x:-999,y:-999,k:.3,r:150},{x:-999,y:-999,k:.14,r:118},{x:-999,y:-999,k:.07,r:90}], R=0, RT=0, raf=0, on=false;
    function loop(){
      R+=(RT-R)*.14;
      P.forEach(function(p){ p.x+=(m.x-p.x)*p.k; p.y+=(m.y-p.y)*p.k; });
      var g=P.map(function(p){ var r=Math.max(0,p.r*R/100); return 'radial-gradient(circle '+r.toFixed(1)+'px at '+p.x.toFixed(1)+'px '+p.y.toFixed(1)+'px,#000 0,#000 78%,transparent 100%)'; }).join(',');
      fig.style.setProperty('--m',g);
      tag.style.left=P[0].x+'px'; tag.style.top=(P[0].y-P[0].r*R/100-14)+'px';
      if(on||R>1){ raf=requestAnimationFrame(loop); } else { raf=0; }
    }
    function pos(e){ var b=fig.getBoundingClientRect(), z=b.width/fig.offsetWidth||1; m.x=(e.clientX-b.left)/z; m.y=(e.clientY-b.top)/z; }
    fig.addEventListener('pointerenter',function(e){ pos(e); P.forEach(function(p){ p.x=m.x; p.y=m.y; }); on=true; RT=100; fig.classList.add('hov','used'); if(!raf) raf=requestAnimationFrame(loop); });
    fig.addEventListener('pointermove',function(e){ pos(e); });
    fig.addEventListener('pointerleave',function(){ on=false; RT=0; fig.classList.remove('hov'); if(!raf) raf=requestAnimationFrame(loop); });
  });
})();

/* ---------- Phrase qui s'allume mot par mot au défilement (12/2026) ---------- */
(function(){
  var els=document.querySelectorAll('[data-words]'); if(!els.length) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].forEach.call(els,function(el){ el.innerHTML=el.textContent.trim().split(/\s+/).map(function(w){ return '<span class="w">'+w+'</span>'; }).join(' '); });
  function upd(){ [].forEach.call(els,function(el){ var b=el.getBoundingClientRect(), vh=innerHeight, ws=el.querySelectorAll('.w');
    var p=Math.min(1,Math.max(0,(vh*.88-b.top)/(vh*.5))), n=Math.round(p*ws.length);
    [].forEach.call(ws,function(w,i){ w.classList.toggle('in',i<n); }); }); }
  addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd); upd();
})();

/* ---------- Cartes en 3D au survol (12/2026) ---------- */
(function(){
  if(!window.matchMedia('(hover:hover) and (pointer:fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].forEach.call(document.querySelectorAll('.egc, .pj-stage'),function(c){
    c.classList.add('tilt'); var MAX=c.classList.contains('pj-stage')?3.5:7;
    c.addEventListener('pointermove',function(e){ var b=c.getBoundingClientRect(), x=(e.clientX-b.left)/b.width-.5, y=(e.clientY-b.top)/b.height-.5;
      c.classList.add('tilting'); c.style.transform='perspective(1100px) rotateX('+(-y*MAX).toFixed(2)+'deg) rotateY('+(x*MAX).toFixed(2)+'deg)'; });
    c.addEventListener('pointerleave',function(){ c.classList.remove('tilting'); c.style.transform=''; });
  });
})();

/* ---------- Menu téléphone, style « cases » (12/2026) : remplace le contenu de l'ancien menu ---------- */
(function(){
  var p=document.getElementById('mnav'), head=document.querySelector('header.nav'); if(!p||!head) return;
  var dd=[].map.call(p.querySelectorAll('.mnav-trades a'),function(a){ return '<a class="mn-s" href="'+a.getAttribute('href')+'">'+a.textContent.trim()+'<span aria-hidden="true">→</span></a>'; }).join('');
  var lst=[].map.call(p.querySelectorAll('.mnav-list a'),function(a){ return '<a class="mn-c" href="'+a.getAttribute('href')+'"'+(a.getAttribute('aria-current')?' aria-current="page"':'')+'>'+a.textContent.trim()+'</a>'; }).join('');
  var devis=document.getElementById('contact')?'#contact':'/#contact';
  p.classList.add('mn');
  p.innerHTML='<div class="mn-box">'+
    '<button type="button" class="mn-c mn-dd" aria-expanded="false">Nos travaux<i aria-hidden="true"></i></button><div class="mn-sub" hidden>'+dd+'</div>'+
    lst+
    '<a class="mn-c mn-go" href="'+devis+'">Devis gratuit<span aria-hidden="true">→</span></a>'+
    '<a class="mn-c mn-tel" href="tel:+33744978595"><small>Appeler Garegin</small>07 44 97 85 95</a>'+
  '</div>';
  var b=p.querySelector('.mn-dd'), sub=p.querySelector('.mn-sub');
  b.addEventListener('click',function(e){ e.stopPropagation(); var o=sub.hidden; sub.hidden=!o; b.setAttribute('aria-expanded',o?'true':'false'); });
  var bg=document.createElement('div'); bg.className='mn-bg'; document.body.appendChild(bg);
  bg.addEventListener('click',function(){ var bt=head.querySelector('.nav-burger'); if(bt&&bt.getAttribute('aria-expanded')==='true') bt.click(); });
})();

/* ---------- Téléphone : pendant la section « Vous connaissez la chanson », on libère l'écran ---------- */
(function(){
  var pin=document.querySelector('.pain'); if(!pin||!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ document.documentElement.classList.toggle('in-pain', e.isIntersecting && e.intersectionRatio>0.02 && e.boundingClientRect.top<innerHeight*.3); }); },{threshold:[0,0.02,0.1,0.3,0.6,0.9,1]});
  io.observe(pin);
  addEventListener('scroll',function(){ var r=pin.getBoundingClientRect(); document.documentElement.classList.toggle('in-pain', r.top<innerHeight*.25 && r.bottom>innerHeight*.75); },{passive:true});
})();

/* ---------- Téléphone : « Ce sur quoi vous pouvez compter » défile tout seul, 1,5 s par carte ---------- */
(function(){
  var row=document.querySelector('.egc-row'); if(!row) return;
  var mq=window.matchMedia('(max-width:860px)'), t=null, hold=0, vis=false;
  function cards(){ return row.querySelectorAll('.egc'); }
  function glide(el,to,dur){
    var from=el.scrollLeft, d=to-from, t0=null; if(!d) return;
    el.style.scrollSnapType='none';
    function ease(x){ return x<.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2; }
    function f(ts){ if(t0===null) t0=ts; var k=Math.min(1,(ts-t0)/dur); el.scrollLeft=from+d*ease(k);
      if(k<1) requestAnimationFrame(f); else el.style.scrollSnapType=''; }
    requestAnimationFrame(f);
  }
  function step(){
    if(!mq.matches || !vis || Date.now()<hold) return;
    var c=cards(); if(c.length<2) return;
    var w=c[1].offsetLeft-c[0].offsetLeft, i=Math.round(row.scrollLeft/w), n=(i+1)%c.length;
    glide(row,n*w,n===0?1300:950);
  }
  ['touchstart','pointerdown','wheel'].forEach(function(ev){ row.addEventListener(ev,function(){ hold=Date.now()+6000; },{passive:true}); });
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ vis=es[0].isIntersecting; },{threshold:.5}).observe(row); }
  t=setInterval(step,2000);
})();

/* ---------- Téléphone : boutons « voir plus » (projets, FAQ) ---------- */
(function(){
  function tog(btn,host,cls,lessTxt,moreTxt){ if(!btn||!host) return;
    btn.addEventListener('click',function(){ var o=!host.classList.contains(cls); host.classList.toggle(cls,o); btn.setAttribute('aria-expanded',o?'true':'false'); btn.firstChild.nodeValue=o?lessTxt:moreTxt; }); }
  var pm=document.querySelector('.pj-more'); tog(pm,document.querySelector('.pj-g'),'all','Voir moins de projets ','Voir les 5 autres projets ');
  document.querySelectorAll('.fq-more').forEach(function(fm){ tog(fm,fm.parentNode,'fq-all','Voir moins de questions ',fm.firstChild.nodeValue); });
})();


/* videos metiers 18-12 v2 */
(function(){var v=document.querySelector("video.pv[data-src]");if(!v)return;var pain=v.closest(".pain");var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;function load(){if(!v.getAttribute("src")){v.preload="auto";v.src=v.dataset.src;}}if(reduce||!("IntersectionObserver" in window)||!pain){v.controls=true;v.preload="metadata";load();return;}var vis=false,timer=null;function maj(){var pret=vis&&pain.dataset.s==="4";if(pret){if(v.paused&&!timer){timer=setTimeout(function(){timer=null;if(vis&&pain.dataset.s==="4"){var p=v.play();if(p&&p.catch)p.catch(function(){v.controls=true;});}},1100);}}else{if(timer){clearTimeout(timer);timer=null;}if(!v.paused)v.pause();if(pain.dataset.s!=="4"&&v.currentTime>0){v.currentTime=0;}}}new IntersectionObserver(function(es){es.forEach(function(e){vis=e.isIntersecting;if(vis)load();maj();});},{rootMargin:"300px 0px",threshold:0}).observe(v);new MutationObserver(maj).observe(pain,{attributes:true,attributeFilter:["data-s"]});})();
