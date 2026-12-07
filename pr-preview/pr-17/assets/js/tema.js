/* Kithara · tema claro (Musageta) e escuro (Bronze).
   - O claro é sempre o padrão: toda visita nova abre no claro, mesmo com o sistema no escuro.
   - O botão #mode (ícone + "Escuro"/"Claro") alterna e guarda a escolha só nesta visita (sessionStorage).
   Carregado no <head>, sem defer, para aplicar o tema antes da pintura. */
(function(){
  var KEY="kth-mode", root=document.documentElement, m=null;
  try{localStorage.removeItem(KEY)}catch(e){}
  try{m=sessionStorage.getItem(KEY)}catch(e){}
  if(m!=="dark") m="light";
  root.setAttribute("data-mode",m);

  // Proposta de visual (só para comparar no preview): ?visual=palco|editorial|atual, guardada na visita.
  // O /pablo/ fica de fora: é outro público e outro visual.
  try{
    var q=(location.search.match(/[?&]visual=(\w+)/)||[])[1], L=q||sessionStorage.getItem("kth-look");
    if(q) sessionStorage.setItem("kth-look",q);
    if(L&&L!=="atual"&&!/\/pablo\//.test(location.pathname)) root.setAttribute("data-look",L);
  }catch(e){}

  // Chegada por troca lateral de página (site.js grava a direção antes de sair).
  try{
    var d=sessionStorage.getItem("kth-dir");
    if(d){sessionStorage.removeItem("kth-dir");root.classList.add(d==="prev"?"kth-enter-prev":"kth-enter-next");}
  }catch(e){}

  var SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  function wire(){
    var b=document.getElementById("mode");
    if(!b) return;
    function paint(){
      var d=root.getAttribute("data-mode")==="dark";
      b.innerHTML=(d?SUN:MOON)+'<span class="ml">'+(d?"Claro":"Escuro")+'</span>';
      b.setAttribute("aria-label",d?"Mudar para o tema claro (Musageta)":"Mudar para o tema escuro (Bronze)");
    }
    paint();
    b.addEventListener("click",function(){
      var n=root.getAttribute("data-mode")==="dark"?"light":"dark";
      root.setAttribute("data-mode",n);
      try{sessionStorage.setItem(KEY,n)}catch(e){}
      paint();
      try{document.dispatchEvent(new CustomEvent("kth-mode",{detail:n}))}catch(e){}
    });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",wire);
  else wire();
})();
