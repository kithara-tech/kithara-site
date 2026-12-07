/* Kithara · comportamento comum.
   1. Índice interno (.ktabs[data-spy]): acende a seção que está na tela.
   2. Navegação lateral: deslizar o dedo para os lados troca de página na ordem
      do menu (Início · Cases · Tecnologia · Sobre · Pablo), com transição e,
      no fim de cada página, os atalhos "anterior / próxima".
   3. Fluidez: blocos que surgem ao rolar, barra de progresso de leitura e um
      leve parallax nas musas e numerais.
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

  function go(i,dir,url){
    if(i<0||i>=pages.length||i===here) return;
    try{sessionStorage.setItem("kth-dir",dir>0?"next":"prev");}catch(e){}
    var dest=url||pages[i].url;
    if(calm||!main){location.href=dest;return;}
    root.classList.add(dir>0?"kth-leave-next":"kth-leave-prev");
    setTimeout(function(){location.href=dest;},170);
  }

  // Volta pelo botão do navegador (bfcache): desfaz a saída.
  window.addEventListener("pageshow",function(e){
    root.classList.remove("kth-leave-next","kth-leave-prev");
    if(main){main.style.transform="";main.style.opacity="";}
  });

  if(here>=0&&main){
    // Cliques no menu entre as páginas principais também ganham a transição lateral.
    [].forEach.call(document.querySelectorAll(".kbar .brandlink,.knav a"),function(a){
      a.addEventListener("click",function(e){
        if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
        var k=clean(a.href);
        for(var i=0;i<pages.length;i++){
          if(pages[i].key===k&&i!==here){e.preventDefault();go(i,i>here?1:-1,a.href);return;}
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

    // Rótulo que aparece na borda enquanto a pessoa arrasta.
    var edge=document.createElement("div");
    edge.className="kedge";edge.setAttribute("aria-hidden","true");
    document.body.appendChild(edge);

    function scrollsSideways(el){
      for(;el&&el!==document.body;el=el.parentElement){
        if(el.scrollWidth>el.clientWidth+2){
          var ox=getComputedStyle(el).overflowX;
          if(ox==="auto"||ox==="scroll") return true;
        }
      }
      return false;
    }
    var t=null;
    document.addEventListener("touchstart",function(e){
      t=null;
      if(e.touches.length!==1) return;
      var p=e.touches[0], w=window.innerWidth;
      if(p.clientX<18||p.clientX>w-18) return;               // bordas: gesto de voltar do próprio navegador
      var tg=e.target;
      if(tg.closest&&tg.closest("input,textarea,select,video,audio,iframe,[data-noswipe],.math-wrap")) return;
      if(scrollsSideways(tg)) return;                         // menus e carrosséis que já rolam na horizontal
      t={x:p.clientX,y:p.clientY,at:Date.now(),lock:0,dx:0};
    },{passive:true});
    document.addEventListener("touchmove",function(e){
      if(!t) return;
      var p=e.touches[0], dx=p.clientX-t.x, dy=p.clientY-t.y;
      if(!t.lock){
        if(Math.abs(dx)<10&&Math.abs(dy)<10) return;
        t.lock=Math.abs(dx)>Math.abs(dy)*1.3?1:-1;
      }
      if(t.lock!==1) return;
      e.preventDefault();
      t.dx=dx;
      var dest=pages[here+(dx<0?1:-1)];
      var pull=dest?dx*.35:dx*.08;                            // sem página daquele lado: só um "elástico"
      if(!calm){main.style.transition="none";main.style.transform="translateX("+pull+"px)";main.style.opacity=String(1-Math.min(Math.abs(pull)/400,.35));}
      if(dest){
        edge.textContent=dx<0?dest.label+" →":"← "+dest.label;
        edge.className="kedge on "+(dx<0?"r":"l")+(Math.abs(dx)>window.innerWidth*.22?" go":"");
      }
    },{passive:false});
    function end(){
      if(!t||t.lock!==1){t=null;return;}
      var dx=t.dx, v=Math.abs(dx)/Math.max(1,Date.now()-t.at), dir=dx<0?1:-1;
      t=null;
      edge.className="kedge";
      var ok=pages[here+dir]&&(Math.abs(dx)>window.innerWidth*.22||(Math.abs(dx)>50&&v>.45));
      if(ok){main.style.transition="";main.style.transform="";main.style.opacity="";go(here+dir,dir);return;}
      main.style.transition="transform .3s cubic-bezier(.2,.8,.2,1),opacity .3s";
      main.style.transform="";main.style.opacity="";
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
        setTimeout(function(){h.classList.remove("on");},4400);
        setTimeout(function(){h.remove();},5200);
      }
    }catch(e){}
  }

  /* ---------- 3. Fluidez ---------- */
  if(calm||!main||!("IntersectionObserver" in window)) return;

  // 3a. Barra de progresso de leitura no topo.
  var bar=document.querySelector(".kbar"), prog=null;
  if(bar){prog=document.createElement("div");prog.className="kprog";prog.setAttribute("aria-hidden","true");bar.appendChild(prog);}

  // 3b. Blocos surgem ao entrar na tela (os que já estão visíveis ficam como estão).
  var SEL=".sechead,.panel,.phead .wrap > *,.offers > *,.reels > *,.facts > *,.rows > a,figure,.kpromo,.matlist > *,dl.kv,.sec .body > :not(.offers):not(.reels):not(.facts):not(.rows):not(.matlist),.kpager .wrap";
  var vh=window.innerHeight, list=[];
  [].forEach.call(main.querySelectorAll(SEL),function(el){
    if(el.closest(".hero")) return;
    if(el.parentElement&&el.parentElement.closest(".rv")) return;
    if(el.getBoundingClientRect().top<vh*.92) return;
    el.classList.add("rv");list.push(el);
  });
  list.forEach(function(el){
    var sib=0,s=el.previousElementSibling;
    while(s&&sib<5){if(s.classList.contains("rv")) sib++; else break; s=s.previousElementSibling;}
    if(sib) el.style.setProperty("--rvd",(sib*.07)+"s");
  });
  var rio=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");rio.unobserve(e.target);}});
  },{rootMargin:"0px 0px -8% 0px",threshold:.08});
  list.forEach(function(el){rio.observe(el);});
  // Se a pessoa pular direto para uma âncora, nada fica escondido acima dela.
  window.addEventListener("hashchange",function(){setTimeout(function(){
    list.forEach(function(el){if(el.getBoundingClientRect().top<window.innerHeight) el.classList.add("in");});
  },400);});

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
