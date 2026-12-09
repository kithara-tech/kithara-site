/* Kithara · comportamento comum.
   1. Índice interno (.ktabs[data-spy]): acende a seção que está na tela.
   2. Navegação lateral: deslizar o dedo para os lados troca de página na ordem
      do menu (Início · Cases · Tecnologia · Sobre · Pablo), com transição e,
      no fim de cada página, os atalhos "anterior / próxima".
   3. Fluidez: barra de progresso de leitura e um leve parallax nas musas e
      numerais. O conteúdo não "surge" ao rolar: está sempre na tela.
   Todo o conteúdo funciona sem este script, e com "reduzir movimento" ligado
   nada se mexe (a navegação lateral continua, sem animação). */
(function(){
  var root=document.documentElement;
  var calm=!window.matchMedia||window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Índice interno ---------- */
  (function(){
    var nav=document.querySelector(".ktabs[data-spy]");
    if(!nav||!("IntersectionObserver" in window)) return;
    var links=[].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var secs=links.map(function(a){return document.getElementById(a.getAttribute("href").slice(1));});
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        var i=secs.indexOf(e.target);
        links.forEach(function(l,j){l.classList.toggle("on",j===i);});
        var a=links[i];
        if(a) nav.scrollTo({left:a.offsetLeft-nav.clientWidth/2+a.clientWidth/2,behavior:"smooth"});
      });
    },{rootMargin:"-40% 0px -55% 0px"});
    secs.forEach(function(s){if(s)io.observe(s);});
  })();

  // Menu do /pablo/ (âncoras): acende a seção que está na tela.
  (function(){
    var nav=document.querySelector(".kbar-pablo .knav");
    if(!nav||!("IntersectionObserver" in window)) return;
    var links=[].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var secs=links.map(function(a){return document.getElementById(a.getAttribute("href").slice(1));});
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        var i=secs.indexOf(e.target);
        links.forEach(function(l,j){l.classList.toggle("on",j===i);});
      });
    },{rootMargin:"-40% 0px -55% 0px"});
    secs.forEach(function(s){if(s)io.observe(s);});
  })();

  /* ---------- 2. Navegação lateral (swipe) ---------- */
  var main=document.getElementById("conteudo");
  // A animação de chegada sai de cena ao terminar, para não brigar com o arrasto.
  if(main) main.addEventListener("animationend",function(e){
    if(e.target===main) root.classList.remove("kth-enter-next","kth-enter-prev");
  });
  var pages=[], here=-1;
  function clean(u){
    try{var x=new URL(u,location.href);return x.origin+x.pathname.replace(/index\.html$/,"");}catch(e){return "";}
  }
  (function(){
    var brand=document.querySelector(".kbar .brandlink");
    var seen={};
    function add(a,label){
      var k=clean(a.href);
      if(!k||seen[k]) return;
      seen[k]=1;
      pages.push({key:k,url:a.href.split("#")[0],label:label});
    }
    // /pablo/ é um mini-site à parte: sem swipe nem atalhos entre páginas.
    if(document.querySelector(".kbar-pablo")) return;
    if(brand) add(brand,"Início");
    [].forEach.call(document.querySelectorAll(".knav a"),function(a){add(a,a.textContent.trim());});
    var me=clean(location.href);
    for(var i=0;i<pages.length;i++) if(pages[i].key===me) here=i;
  })();

  /* Troca de página "de verdade fluida":
     - as páginas vizinhas são pré-carregadas (prerender no Chrome, prefetch nos outros), então a troca é instantânea;
     - o conteúdo acompanha o dedo 1:1 e a próxima página entra pela borda como uma folha;
     - ao soltar, decide pela distância OU pela velocidade do gesto e termina o movimento a partir de onde o dedo parou. */
  var W=function(){return window.innerWidth||document.documentElement.clientWidth;};
  var movers=[main,document.querySelector(".kfoot")].filter(Boolean);
  var peek=null, busy=false;

  function prefetch(){
    var urls=[pages[here-1],pages[here+1]].filter(Boolean).map(function(p){return p.url;});
    if(!urls.length) return;
    try{
      if(window.HTMLScriptElement&&HTMLScriptElement.supports&&HTMLScriptElement.supports("speculationrules")){
        var sr=document.createElement("script");sr.type="speculationrules";
        sr.textContent=JSON.stringify({prerender:[{source:"list",urls:urls}]});
        document.head.appendChild(sr);return;
      }
    }catch(e){}
    urls.forEach(function(u){var l=document.createElement("link");l.rel="prefetch";l.href=u;document.head.appendChild(l);});
  }
  if(here>=0){
    if("requestIdleCallback" in window) requestIdleCallback(prefetch,{timeout:1500}); else setTimeout(prefetch,600);
  }

  function makePeek(dir){
    var dest=pages[here+dir];
    if(!peek){peek=document.createElement("div");peek.className="kpeek";peek.setAttribute("aria-hidden","true");document.body.appendChild(peek);}
    peek.innerHTML=dest?'<div><small>'+(dir>0?"Próxima":"Anterior")+'</small><b>'+dest.label+'</b></div>':"";
    peek.dataset.dir=dir;
    return dest;
  }
  function paint(dx,dir,anim){
    var t=anim?"transform "+anim+"ms cubic-bezier(.22,.8,.24,1)":"none";
    movers.forEach(function(m){m.style.transition=t;m.style.transform=dx?"translate3d("+dx+"px,0,0)":"";});
    if(peek){peek.style.transition=t;peek.style.transform="translate3d("+(dir>0?W()+dx:-W()+dx)+"px,0,0)";peek.classList.toggle("on",!!dx||!!anim);}
  }
  function reset(){
    movers.forEach(function(m){m.style.transition="";m.style.transform="";});
    if(peek){peek.classList.remove("on");peek.style.transition="none";peek.style.transform="";}
    root.classList.remove("kth-leave-next","kth-leave-prev");
    busy=false;
  }

  function go(i,dir,url,fromDx,speed){
    if(busy||i<0||i>=pages.length||i===here) return;
    busy=true;
    try{sessionStorage.setItem("kth-dir",dir>0?"next":"prev");}catch(e){}
    var dest=url||pages[i].url;
    if(calm||!main){location.href=dest;return;}
    if(Math.abs(i-here)!==1){root.classList.add(dir>0?"kth-leave-next":"kth-leave-prev");setTimeout(function(){location.href=dest;},140);return;}
    makePeek(dir);
    var start=fromDx||0, end=-dir*W();
    // duração proporcional ao que falta, mais curta quando o gesto foi rápido
    var left=Math.abs(end-start)/W(), ms=Math.max(140,Math.min(300,(speed>0.6?200:280)*left));
    paint(start,dir,0);
    requestAnimationFrame(function(){requestAnimationFrame(function(){paint(end,dir,ms);});});
    setTimeout(function(){location.href=dest;},ms+10);
  }

  // Volta pelo botão do navegador (bfcache): desfaz a saída.
  window.addEventListener("pageshow",reset);

  if(here>=0&&main){
    // Cliques no menu entre as páginas principais também ganham a transição lateral.
    [].forEach.call(document.querySelectorAll(".kbar .brandlink,.knav a"),function(a){
      a.addEventListener("click",function(e){
        if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
        var k=clean(a.href);
        for(var i=0;i<pages.length;i++){
          if(pages[i].key===k&&i!==here){e.preventDefault();go(i,i>here?1:-1,a.href.split("#")[0]);return;}
        }
      });
    });

    // Atalhos no fim da página: anterior / próxima + pontos.
    var pager=document.createElement("nav");
    pager.className="kpager";
    pager.setAttribute("aria-label","Navegar entre as páginas");
    var prev=pages[here-1], next=pages[here+1];
    var dots=pages.map(function(p,i){return '<i'+(i===here?' class="on"':'')+'></i>';}).join("");
    pager.innerHTML='<div class="wrap">'+
      (prev?'<a class="pg prev" href="'+prev.url+'" data-i="'+(here-1)+'"><small>← Anterior</small><b>'+prev.label+'</b></a>':'<span></span>')+
      (next?'<a class="pg next" href="'+next.url+'" data-i="'+(here+1)+'"><small>Próxima →</small><b>'+next.label+'</b></a>':'<span></span>')+
      '<p class="pdots" aria-hidden="true">'+dots+'<span class="hint">deslize para os lados</span></p></div>';
    main.appendChild(pager);
    [].forEach.call(pager.querySelectorAll("a.pg"),function(a){
      a.addEventListener("click",function(e){
        if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
        e.preventDefault();var i=+a.getAttribute("data-i");go(i,i>here?1:-1);
      });
    });

    function scrollsSideways(el){
      for(;el&&el!==document.body;el=el.parentElement){
        if(el.scrollWidth>el.clientWidth+2){
          var ox=getComputedStyle(el).overflowX;
          if(ox==="auto"||ox==="scroll") return true;
        }
      }
      return false;
    }
    var t=null, raf=0;
    document.addEventListener("touchstart",function(e){
      t=null;
      if(busy||e.touches.length!==1) return;
      var p=e.touches[0], w=W();
      if(p.clientX<16||p.clientX>w-16) return;               // bordas: gesto de voltar do próprio navegador
      var tg=e.target;
      if(tg.closest&&tg.closest("input,textarea,select,video,audio,iframe,[data-noswipe],.math-wrap,.modal")) return;
      if(scrollsSideways(tg)) return;                         // menus e abas que já rolam na horizontal
      t={x:p.clientX,y:p.clientY,lock:0,dx:0,dir:0,hist:[[p.clientX,e.timeStamp]]};
    },{passive:true});
    document.addEventListener("touchmove",function(e){
      if(!t) return;
      var p=e.touches[0], dx=p.clientX-t.x, dy=p.clientY-t.y;
      if(!t.lock){
        if(Math.abs(dx)<8&&Math.abs(dy)<8) return;
        t.lock=Math.abs(dx)>Math.abs(dy)*1.2?1:-1;
        if(t.lock===1) t.x=p.clientX, dx=0;                   // começa do ponto em que o gesto foi reconhecido: sem pulo
      }
      if(t.lock!==1) return;
      e.preventDefault();
      t.hist.push([p.clientX,e.timeStamp]); if(t.hist.length>6) t.hist.shift();
      var dir=dx<0?1:-1;
      if(dir!==t.dir){t.dir=dir;t.has=!!makePeek(dir);}
      t.dx=t.has?dx:dx*.18;                                   // sem página daquele lado: só um elástico
      if(calm) return;
      if(!raf) raf=requestAnimationFrame(function(){raf=0;if(t)paint(t.dx,t.dir,0);});
    },{passive:false});
    function end(){
      if(!t||t.lock!==1){t=null;return;}
      var h=t.hist, a=h[0], z=h[h.length-1];
      var v=(z[0]-a[0])/Math.max(1,z[1]-a[1]);                // px/ms, com sinal
      var dx=t.dx, dir=t.dir, has=t.has; t=null;
      if(raf){cancelAnimationFrame(raf);raf=0;}
      var fast=Math.abs(v)>.35&&(v<0?1:-1)===dir;
      if(has&&(Math.abs(dx)>W()*.3||(fast&&Math.abs(dx)>24))){go(here+dir,dir,null,dx,Math.abs(v));return;}
      if(calm){reset();return;}
      paint(0,dir,240);
      setTimeout(function(){if(!busy)reset();},260);
    }
    document.addEventListener("touchend",end,{passive:true});
    document.addEventListener("touchcancel",end,{passive:true});

    // Dica, uma vez por visita, em telas de toque.
    try{
      if(window.matchMedia("(pointer:coarse)").matches&&!sessionStorage.getItem("kth-hint")){
        sessionStorage.setItem("kth-hint","1");
        var h=document.createElement("div");
        h.className="kswipe-hint";h.setAttribute("aria-hidden","true");
        h.innerHTML="<span>←</span> deslize para trocar de página <span>→</span>";
        document.body.appendChild(h);
        setTimeout(function(){h.classList.add("on");},900);
        setTimeout(function(){h.classList.remove("on");},4000);
        setTimeout(function(){h.remove();},4800);
      }
    }catch(e){}
  }

  /* ---------- 3. Fluidez ---------- */
  if(calm||!main||!("IntersectionObserver" in window)) return;

  // 3a. Barra de progresso de leitura no topo.
  var bar=document.querySelector(".kbar"), prog=null;
  if(bar){prog=document.createElement("div");prog.className="kprog";prog.setAttribute("aria-hidden","true");bar.appendChild(prog);}

  // 3c. Parallax leve: lira do topo, musas e numerais.
  var px=[].slice.call(document.querySelectorAll(".hero .lyre,.sechead .muse-img,.sechead .numeral"));
  var live=new Set();
  var pio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting) live.add(e.target); else live.delete(e.target);});});
  px.forEach(function(el){pio.observe(el);});

  var ticking=false;
  function frame(){
    ticking=false;
    var h=window.innerHeight, doc=document.documentElement;
    if(prog){var max=doc.scrollHeight-h;prog.style.transform="scaleX("+(max>0?Math.min(1,window.scrollY/max):0)+")";}
    live.forEach(function(el){
      var r=el.getBoundingClientRect(), c=(r.top+r.height/2-h/2)/h; // -0.5 .. 0.5 no centro da tela
      var k=el.classList.contains("lyre")?-28:el.classList.contains("numeral")?-14:-22;
      el.style.translate="0 "+(c*k).toFixed(1)+"px";
    });
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(frame);}}
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onScroll,{passive:true});
  frame();
})();

/* Abas (.ptabs): troca o painel visível; setas do teclado andam entre as abas. */
(function(){
  [].forEach.call(document.querySelectorAll(".ptabs"),function(list){
    var tabs=[].slice.call(list.querySelectorAll("[role=tab]"));
    function pick(t,focus){
      tabs.forEach(function(o){
        var on=o===t, p=document.getElementById(o.getAttribute("aria-controls"));
        o.setAttribute("aria-selected",on?"true":"false"); o.tabIndex=on?0:-1;
        if(p) p.hidden=!on;
      });
      if(focus) t.focus();
    }
    tabs.forEach(function(t,i){
      t.addEventListener("click",function(){pick(t);});
      t.addEventListener("keydown",function(e){
        var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;
        if(d){e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],true);}
      });
    });
  });
})();
