/* Microinteraction studies: original implementations of the 14 patterns catalogued at microinteractions.dev
   (Juan Di Nella, MIT licence). Elements opt in with data-mi="<pattern>". No dependencies. */
(function(){
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function(s,r){return (r||document).querySelector(s)}, $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var clamp = function(v,a,b){return Math.max(a,Math.min(b,v))};
  var el = function(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e};
  var I = {};

  // 1. Text swap button: label changes, width never does (both labels share one grid cell)
  I["text-swap"] = function(b){
    b.classList.add("mi-swap");
    b.innerHTML = "<span>"+b.dataset.a+"</span><span aria-hidden='true'>"+b.dataset.b+"</span>";
    var t;
    b.addEventListener("click", function(){
      b.classList.add("on"); b.setAttribute("aria-label", b.dataset.b);
      clearTimeout(t); t = setTimeout(function(){ b.classList.remove("on"); b.removeAttribute("aria-label"); }, 1600);
    });
  };

  // 2. Hold to confirm: 1,200 ms press-and-hold, release early cancels
  I["hold-confirm"] = function(b){
    var label = b.dataset.label, done = b.dataset.done, t = null, ok = false;
    b.classList.add("mi-hold");
    b.innerHTML = "<i></i><span>"+label+"</span>";
    var txt = $("span",b);
    function start(){ if(ok) return; b.classList.add("holding"); t = setTimeout(function(){
      ok = true; b.classList.remove("holding"); b.classList.add("done"); txt.textContent = done;
      b.dispatchEvent(new CustomEvent("mi:confirm",{bubbles:true}));
      setTimeout(function(){ ok=false; b.classList.remove("done"); txt.textContent = label; }, 2200);
    }, RM ? 400 : 1200); }
    function cancel(){ clearTimeout(t); if(!ok) b.classList.remove("holding"); }
    b.addEventListener("pointerdown", function(e){ b.setPointerCapture(e.pointerId); start(); });
    ["pointerup","pointercancel","pointerleave"].forEach(function(n){ b.addEventListener(n, cancel); });
    b.addEventListener("keydown", function(e){ if((e.key===" "||e.key==="Enter") && !e.repeat){ e.preventDefault(); start(); } });
    b.addEventListener("keyup", function(e){ if(e.key===" "||e.key==="Enter") cancel(); });
  };

  // 3. Chevron morph: chevron extends into an arrow on hover
  I["chevron"] = function(a){
    a.classList.add("mi-chev");
    a.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 22 14" aria-hidden="true"><path class="sh" d="M1 7h16"/><path class="hd" d="M12 2l5 5-5 5"/></svg>');
  };

  // 4. Plucked underline: vibrates like a string; duration scales with link length
  I["pluck"] = function(a){
    a.classList.add("mi-pluck");
    var ns="http://www.w3.org/2000/svg", s=document.createElementNS(ns,"svg"), p=document.createElementNS(ns,"path");
    s.setAttribute("preserveAspectRatio","none"); s.appendChild(p); a.appendChild(s);
    var raf, W=1, N=24;
    function draw(amp,ph,k){ var d="M0 4"; for(var i=1;i<=N;i++){ var x=i/N; d+=" L"+(x*W).toFixed(1)+" "+(4+amp*Math.sin(Math.PI*x*k)*Math.cos(ph)).toFixed(2); } p.setAttribute("d",d); }
    function rest(){ W=a.offsetWidth; s.setAttribute("viewBox","0 0 "+W+" 8"); p.setAttribute("d","M0 4 L"+W+" 4"); }
    function pluck(){
      if(RM) return; cancelAnimationFrame(raf); W=a.offsetWidth; s.setAttribute("viewBox","0 0 "+W+" 8");
      var dur=clamp(W*6,400,1200), t0=performance.now(), freq=clamp(W/30,3,9);
      (function f(now){ var t=(now-t0)/dur; if(t>=1){ rest(); return; }
        draw(3.2*Math.pow(1-t,2), t*freq*Math.PI*2, 1); raf=requestAnimationFrame(f); })(t0);
    }
    rest(); a.addEventListener("mouseenter",pluck); a.addEventListener("focus",pluck);
  };

  // 5. Tab indicator: underline slides, labels stay put
  I["tabs"] = function(root){
    root.classList.add("mi-tabs"); root.setAttribute("role","tablist");
    var tabs=$$("button",root), ind=el("span","mi-ind"); root.appendChild(ind);
    tabs.forEach(function(t){ t.classList.add("mi-tab"); t.setAttribute("role","tab"); });
    function place(i,instant){ var t=tabs[i]; if(instant) ind.style.transition="none";
      ind.style.width=t.offsetWidth+"px"; ind.style.transform="translateX("+t.offsetLeft+"px)";
      if(instant){ ind.offsetWidth; ind.style.transition=""; } }
    function select(i,emit){ tabs.forEach(function(t,j){ t.setAttribute("aria-selected",j===i); t.tabIndex=j===i?0:-1; });
      place(i); if(emit) root.dispatchEvent(new CustomEvent("mi:tab",{detail:{index:i,value:tabs[i].dataset.value||tabs[i].textContent}})); }
    tabs.forEach(function(t,i){ t.addEventListener("click",function(){select(i,true)});
      t.addEventListener("keydown",function(e){ var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0; if(d){ var n=(i+d+tabs.length)%tabs.length; select(n,true); tabs[n].focus(); } }); });
    select(0); place(0,true);
    addEventListener("resize",function(){ place(tabs.findIndex(function(t){return t.getAttribute("aria-selected")==="true"}),true); });
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ place(tabs.findIndex(function(t){return t.getAttribute("aria-selected")==="true"}),true); });
  };

  // 6. Worm dots: drag across dots to scrub slides; the indicator stretches like a worm
  I["worm"] = function(root){
    root.classList.add("mi-worm");
    var sl=$(".slides",root), slides=$$(".slide",root), dots=el("div","dots"), worm=el("span","worm"), items=[];
    slides.forEach(function(){ var d=el("i"); dots.appendChild(d); items.push(d); }); dots.appendChild(worm); root.appendChild(dots);
    var cur=0;
    function setWorm(i){ var a=items[cur], b=items[i], from=Math.min(a.offsetLeft,b.offsetLeft), to=Math.max(a.offsetLeft,b.offsetLeft)+9;
      var fwd=i>=cur; worm.style.transitionDelay=RM?"0s":(fwd?"0s,60ms":"60ms,0s");
      worm.style.left=from+"px"; worm.style.right=(dots.offsetWidth-to)+"px";
      setTimeout(function(){ var x=b.offsetLeft; worm.style.left=x+"px"; worm.style.right=(dots.offsetWidth-x-9)+"px"; }, RM?0:60); cur=i; }
    function go(i,smooth){ i=clamp(i,0,slides.length-1); sl.scrollTo({left:i*sl.clientWidth,behavior:smooth?"smooth":"auto"}); }
    function init(){ var x=items[0].offsetLeft; worm.style.transition="none"; worm.style.left=x+"px"; worm.style.right=(dots.offsetWidth-x-9)+"px"; worm.offsetWidth; worm.style.transition=""; }
    init(); var tm; sl.addEventListener("scroll",function(){ clearTimeout(tm); tm=setTimeout(function(){ var i=Math.round(sl.scrollLeft/sl.clientWidth); if(i!==cur) setWorm(i); },RM?0:40); });
    function scrub(e){ var r=dots.getBoundingClientRect(), i=clamp(Math.floor((e.clientX-r.left-6)/(19)),0,slides.length-1); if(i!==cur){ setWorm(i); go(i,true); } }
    dots.addEventListener("pointerdown",function(e){ dots.setPointerCapture(e.pointerId); dots.style.cursor="grabbing"; scrub(e); dots.onpointermove=scrub; });
    dots.addEventListener("pointerup",function(){ dots.onpointermove=null; dots.style.cursor=""; });
    dots.tabIndex=0; dots.setAttribute("role","slider"); dots.setAttribute("aria-label","Slides");
    dots.addEventListener("keydown",function(e){ var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0; if(d){ e.preventDefault(); var i=clamp(cur+d,0,slides.length-1); if(i!==cur){ setWorm(i); go(i,true);} } });
  };

  // 7. Tick rail: ticks grow around the pointer, a preview shows the section beneath it
  I["rail"] = function(root){
    var secs=JSON.parse(root.dataset.sections), per=5, n=secs.length*per, ticks=el("div","ticks"), pv=el("div","preview",""), ts=[];
    for(var i=0;i<n;i++){ var t=el("i"); ticks.appendChild(t); ts.push(t); }
    root.appendChild(ticks); root.appendChild(pv);
    function show(i){ var s=secs[Math.floor(i/per)]; pv.innerHTML="<b>"+s[0]+"</b>"+s[1]; }
    var active=0; show(0); ts[0].style.background="var(--mi-accent)";
    function move(e){ var r=ticks.getBoundingClientRect(), y=e.clientY-r.top-8, step=(r.height-16)/(n-1), pos=y/step;
      ts.forEach(function(t,i){ var d=Math.abs(i-pos), g=Math.exp(-d*d/4.5); t.style.transform="scaleX("+(1+g*2.4).toFixed(2)+") scaleY("+(1+g*.6).toFixed(2)+")"; t.style.background=g>.5?"var(--mi-accent)":""; });
      active=clamp(Math.round(pos),0,n-1); show(active); }
    function leave(){ ts.forEach(function(t){ t.style.transform=""; t.style.background=""; }); }
    ticks.addEventListener("pointermove",move); ticks.addEventListener("pointerleave",leave);
    ticks.tabIndex=0; ticks.setAttribute("role","slider"); ticks.setAttribute("aria-label","Section");
    ticks.addEventListener("keydown",function(e){ var d=e.key==="ArrowDown"?per:e.key==="ArrowUp"?-per:0; if(d){ e.preventDefault(); active=clamp(active+d,0,n-1); show(active); } });
  };

  // 8. Gooey radio group: the selection pours from one option to the next
  I["goo"] = function(root){
    if(!$("#mi-goo")){ document.body.insertAdjacentHTML("beforeend",'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="mi-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"/></filter></svg>'); }
    var opts=root.dataset.options.split(","), name=root.dataset.name||"goo"+Math.random().toString(36).slice(2), pool=el("div","pool"), blob=el("span","blob"), labels=[];
    pool.appendChild(blob); root.appendChild(pool); root.setAttribute("role","radiogroup");
    opts.forEach(function(o,i){ var l=el("label"), r=el("input"); r.type="radio"; r.name=name; r.value=o; l.appendChild(r); l.appendChild(document.createTextNode(o)); root.appendChild(l); labels.push(l);
      r.addEventListener("change",function(){ move(i); root.dispatchEvent(new CustomEvent("mi:change",{detail:o})); }); });
    var cur=0, ratio=1;
    function move(i){ labels.forEach(function(l,j){ l.classList.toggle("sel",j===i); });
      var l=labels[i], pad=4, x=l.offsetLeft-pad; blob.style.width=l.offsetWidth+"px"; blob.style.transform="translateX("+x+"px)";
      if(!RM && i!==cur){ var a=labels[cur], span=Math.abs(l.offsetLeft-a.offsetLeft)+Math.max(l.offsetWidth,a.offsetWidth); blob.style.width=Math.max(l.offsetWidth,span*.55)+"px"; setTimeout(function(){ blob.style.width=l.offsetWidth+"px"; },170); }
      cur=i; }
    labels[0].firstChild.checked=true; blob.style.transition="none"; move(0); blob.offsetWidth; blob.style.transition="";
  };

  // 9. Aligned select: the list opens with the current option sitting over the trigger
  I["select"] = function(root){
    root.classList.add("mi-sel"); var opts=root.dataset.options.split(","), cur=0, hi=0;
    var btn=el("button","", "<span></span><span aria-hidden='true'>▾</span>"), ul=el("ul"); btn.type="button"; btn.setAttribute("aria-haspopup","listbox"); ul.setAttribute("role","listbox");
    var lis=opts.map(function(o,i){ var li=el("li","",o); li.setAttribute("role","option"); li.addEventListener("click",function(){ choose(i); }); ul.appendChild(li); return li; });
    root.appendChild(btn); root.appendChild(ul);
    function label(){ btn.firstChild.textContent=opts[cur]; lis.forEach(function(l,i){ l.setAttribute("aria-selected",i===cur); }); }
    function mark(i){ hi=clamp(i,0,opts.length-1); lis.forEach(function(l,j){ l.classList.toggle("act",j===hi); }); }
    function open(){ var top=-cur*42-1; ul.style.top=top+"px";
      var r=root.getBoundingClientRect(), viewTop=r.top+top, viewBot=r.top+top+opts.length*42;
      if(viewTop<4) ul.style.top=(-1+(4-viewTop)*0-(r.top-4))+"px"; else if(viewBot>innerHeight-4) ul.style.top=(top-(viewBot-innerHeight+4))+"px";
      root.classList.add("open"); btn.setAttribute("aria-expanded","true"); mark(cur); }
    function close(){ root.classList.remove("open"); btn.setAttribute("aria-expanded","false"); }
    function choose(i){ cur=i; label(); close(); btn.focus(); root.dispatchEvent(new CustomEvent("mi:change",{detail:opts[i]})); }
    btn.addEventListener("click",function(){ root.classList.contains("open")?close():open(); });
    btn.addEventListener("keydown",function(e){ var o=root.classList.contains("open");
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); if(!o) open(); else mark(hi+(e.key==="ArrowDown"?1:-1)); }
      else if((e.key==="Enter"||e.key===" ")&&o){ e.preventDefault(); choose(hi); } else if(e.key==="Escape") close(); });
    document.addEventListener("pointerdown",function(e){ if(!root.contains(e.target)) close(); });
    label();
  };

  // 10. Edge-aware tooltip: the value label follows the thumb but never leaves its container
  I["range"] = function(root){
    var inp=el("input"), out=el("output"); inp.type="range"; inp.min=root.dataset.min||0; inp.max=root.dataset.max||100; inp.value=root.dataset.value||50;
    inp.setAttribute("aria-label",root.dataset.label||"Value"); root.appendChild(out); root.appendChild(inp);
    function upd(){ var pct=(inp.value-inp.min)/(inp.max-inp.min), thumb=16, x=thumb/2+pct*(inp.offsetWidth-thumb);
      out.textContent=inp.value+(root.dataset.suffix||""); var w=out.offsetWidth; out.style.transform="translateX("+clamp(x-w/2,0,root.offsetWidth-w)+"px)"; }
    inp.addEventListener("input",upd); addEventListener("resize",upd); upd();
  };

  // 11. FAQ panel: one highlight slides to the open question and fits the answer
  I["faq"] = function(root){
    root.classList.add("mi-faq"); var items=$$(".item",root), panel=el("div","panel"); root.insertBefore(panel,root.firstChild); var open=-1, H=52;
    function set(i){ open=i===open?-1:i; items.forEach(function(it,j){ it.classList.toggle("open",j===open); $(".q",it).setAttribute("aria-expanded",j===open); });
      var idx=open<0?0:open, h=H+(open<0?0:$(".a p",items[open]).offsetHeight+14);
      panel.style.transform="translateY("+(idx*H)+"px)"; panel.style.height=h+"px"; panel.style.opacity=open<0?0:1; }
    items.forEach(function(it,i){ var q=$(".q",it); q.setAttribute("aria-expanded","false"); q.addEventListener("click",function(){ set(i); }); });
    panel.style.opacity=0; panel.style.transition="none"; panel.offsetWidth; panel.style.transition="";
  };

  // 12. Drag to select: one drag down the checkbox column checks (or clears) a run of rows
  I["drag-select"] = function(root){
    var rows=$$("tbody tr",root), mode=null, last=-1;
    function rowAt(x,y){ var e=document.elementFromPoint(x,y), tr=e&&e.closest&&e.closest("tbody tr"); return tr&&root.contains(tr)?rows.indexOf(tr):-1; }
    function setRow(i,v){ var c=$("input",rows[i]); c.checked=v; rows[i].classList.toggle("sel",v); }
    function apply(i){ if(i<0||i===last) return; var a=Math.min(i,last<0?i:last), b=Math.max(i,last<0?i:last); for(var k=a;k<=b;k++) setRow(k,mode); last=i; }
    rows.forEach(function(tr,i){ var cb=$(".cb",tr); cb.tabIndex=0; cb.setAttribute("role","checkbox"); cb.setAttribute("aria-checked","false");
      cb.addEventListener("pointerdown",function(e){ e.preventDefault(); cb.releasePointerCapture&&cb.hasPointerCapture&&cb.hasPointerCapture(e.pointerId)&&cb.releasePointerCapture(e.pointerId); mode=!$("input",tr).checked; last=-1; apply(i);
        var mv=function(ev){ apply(rowAt(ev.clientX,ev.clientY)); }, up=function(){ removeEventListener("pointermove",mv); removeEventListener("pointerup",up); sync(); };
        addEventListener("pointermove",mv); addEventListener("pointerup",up); });
      cb.addEventListener("keydown",function(e){ if(e.key===" "||e.key==="Enter"){ e.preventDefault(); setRow(i,!$("input",tr).checked); sync(); } }); });
    function sync(){ rows.forEach(function(tr){ $(".cb",tr).setAttribute("aria-checked",$("input",tr).checked); }); }
  };

  // 13. Resize handle: the grip appears where the pointer meets the divider
  I["resize"] = function(root){
    var a=$(".a",root), div=$(".div",root), grip=$(".grip",div); div.tabIndex=0; div.setAttribute("role","separator"); div.setAttribute("aria-orientation","vertical");
    div.addEventListener("pointermove",function(e){ var r=div.getBoundingClientRect(); grip.style.top=clamp(e.clientY-r.top,15,r.height-15)+"px"; });
    div.addEventListener("pointerdown",function(e){ div.setPointerCapture(e.pointerId); div.classList.add("drag"); div.onpointermove=function(ev){
      var r=root.getBoundingClientRect(), pct=clamp((ev.clientX-r.left)/r.width*100,15,85); a.style.flexBasis=pct+"%"; var dr=div.getBoundingClientRect(); grip.style.top=clamp(ev.clientY-dr.top,15,dr.height-15)+"px"; }; });
    div.addEventListener("pointerup",function(){ div.classList.remove("drag"); div.onpointermove=null; });
    div.addEventListener("keydown",function(e){ var d=e.key==="ArrowRight"?3:e.key==="ArrowLeft"?-3:0; if(d){ e.preventDefault(); var cur=a.getBoundingClientRect().width/root.getBoundingClientRect().width*100; a.style.flexBasis=clamp(cur+d,15,85)+"%"; grip.style.top="50%"; } });
  };

  // 14. Drag to reorder: a gap opens in the list to follow the dragged item (Shift+arrows from the keyboard)
  I["reorder"] = function(ul){
    ul.classList.add("mi-list");
    function items(){ return $$("li",ul); }
    function num(){ items().forEach(function(l,i){ var s=$("span",l)||l.insertBefore(el("span"),l.firstChild); s.textContent=i+1; }); }
    num();
    items().forEach(function(li){ li.tabIndex=0;
      li.addEventListener("pointerdown",function(e){ if(e.button) return; var all=items(), from=all.indexOf(li), H=li.offsetHeight+6, y0=e.clientY, to=from; li.setPointerCapture(e.pointerId); li.classList.add("drag");
        li.onpointermove=function(ev){ var dy=clamp(ev.clientY-y0,-from*H,(all.length-1-from)*H); li.style.transform="translateY("+dy+"px)"; to=clamp(Math.round(from+dy/H),0,all.length-1);
          all.forEach(function(o,i){ if(o===li) return; var sh=0; if(from<to&&i>from&&i<=to) sh=-H; if(from>to&&i<from&&i>=to) sh=H; o.style.transform=sh?"translateY("+sh+"px)":""; }); };
        li.onpointerup=li.onpointercancel=function(){ li.onpointermove=li.onpointerup=li.onpointercancel=null; li.classList.remove("drag");
          all.forEach(function(o){ o.style.transition="none"; o.style.transform=""; });
          var ref=all.filter(function(o){return o!==li}); ul.insertBefore(li, ref[to]||null); void ul.offsetWidth; all.forEach(function(o){ o.style.transition=""; }); li.style.transform=""; num(); ul.dispatchEvent(new CustomEvent("mi:reorder")); }; });
      li.addEventListener("keydown",function(e){ if(!e.shiftKey||(e.key!=="ArrowUp"&&e.key!=="ArrowDown")) return; e.preventDefault(); var all=items(), i=all.indexOf(li);
        if(e.key==="ArrowUp"&&i>0) ul.insertBefore(li,all[i-1]); if(e.key==="ArrowDown"&&i<all.length-1) ul.insertBefore(all[i+1],li); num(); li.focus(); }); });
  };

  window.MI = { init: function(root){ $$("[data-mi]",root).forEach(function(n){ var f=I[n.dataset.mi]; if(f&&!n.__mi){ n.__mi=1; f(n); } }); }, patterns: Object.keys(I) };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ MI.init(document); }); else MI.init(document);
})();
