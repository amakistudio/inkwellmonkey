(function(){

/* ========= 商店链接：全站只在这里写一次 =========
   不带 /us/，苹果会把访客送到他自己国家的商店。
   ?ct= 是 App Analytics 的来源标记，能看出有多少下载来自官网。 */
var STORE = "https://apps.apple.com/app/id6833280641?ct=website";
document.querySelectorAll("[data-store]").forEach(function(a){
  a.href = STORE; a.rel = "noopener";
});

"use strict";

/* ========= 版面顺序：改这个数组就能调顺序 =========
   （目前各段直接写在 HTML 里，这里留着给以后做成数据驱动用） */
var SECTIONS = ["hero","claim","library","spotlight","files","formats","pricing","faq"];

/* ========= 价格：只在这里写一次 ========= */
var PRICE = { early:"$9.99", full:"$14.99" };

/* ========= 封面：50 本，各不相同 ========= */
var SRC=[
  "img/covers/cover_art_01.jpg", "img/covers/cover_art_02.jpg", "img/covers/cover_art_03.jpg",
  "img/covers/cover_art_04.jpg", "img/covers/cover_art_05.jpg", "img/covers/cover_art_06.jpg",
  "img/covers/cover_art_07.jpg", "img/covers/cover_art_08.jpg", "img/covers/cover_art_09.jpg",
  "img/covers/cover_art_10.jpg", "img/covers/cover_eu_01.jpg", "img/covers/cover_eu_02.jpg",
  "img/covers/cover_eu_03.jpg", "img/covers/cover_eu_04.jpg", "img/covers/cover_eu_05.jpg",
  "img/covers/cover_eu_06.jpg", "img/covers/cover_eu_07.jpg", "img/covers/cover_eu_08.jpg",
  "img/covers/cover_eu_09.jpg", "img/covers/cover_eu_10.jpg", "img/covers/cover_jp_01.jpg",
  "img/covers/cover_jp_02.jpg", "img/covers/cover_jp_03.jpg", "img/covers/cover_jp_04.jpg",
  "img/covers/cover_jp_05.jpg", "img/covers/cover_jp_06.jpg", "img/covers/cover_jp_07.jpg",
  "img/covers/cover_jp_08.jpg", "img/covers/cover_jp_09.jpg", "img/covers/cover_jp_10.jpg",
  "img/covers/cover_jp_11.jpg", "img/covers/cover_jp_12.jpg", "img/covers/cover_jp_13.jpg",
  "img/covers/cover_jp_14.jpg", "img/covers/cover_jp_15.jpg", "img/covers/cover_me_01.jpg",
  "img/covers/cover_me_02.jpg", "img/covers/cover_me_03.jpg", "img/covers/cover_me_04.jpg",
  "img/covers/cover_me_05.jpg", "img/covers/cover_me_06.jpg", "img/covers/cover_me_07.jpg",
  "img/covers/cover_me_08.jpg", "img/covers/cover_me_09.jpg", "img/covers/cover_me_10.jpg",
  "img/covers/cover_me_11.jpg", "img/covers/cover_me_12.jpg", "img/covers/cover_me_13.jpg",
  "img/covers/cover_me_14.jpg", "img/covers/cover_me_15.jpg"
];

/* 真实漫画的开本：日漫单行本矮、美漫薄本标准、合订本高、画集偏宽 */
var FORMAT=[{h:.80,ar:.70},{h:.82,ar:.68},{h:.93,ar:.66},{h:.95,ar:.65},{h:.97,ar:.67},
            {h:1.00,ar:.66},{h:1.00,ar:.72},{h:1.06,ar:.70},{h:1.04,ar:.78},{h:.88,ar:.74}];
function rnd(s){var t=s+0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
  return ((t^t>>>14)>>>0)/4294967296;}
function shelfWall(el,rows,seed,lazy){
  el.innerHTML="";
  var W=el.clientWidth||1000, gap=parseFloat(getComputedStyle(el).rowGap||"12");
  var sh=(el.clientHeight-(rows-1)*gap)/rows;
  for(var r=0;r<rows;r++){
    var row=document.createElement("div");row.className="shelf";el.appendChild(row);
    var bag=SRC.slice(),order=[];
    while(bag.length)order.push(bag.splice(Math.floor(rnd(seed++)*bag.length),1)[0]);
    var used=0,i=0;
    while(used<W+90 && i<44){
      var f=FORMAT[Math.floor(rnd(seed++)*FORMAT.length)], h=sh*f.h, w=h*f.ar;
      var b=document.createElement("div");b.className="bk";
      b.style.height=h.toFixed(1)+"px";b.style.width=w.toFixed(1)+"px";
      b.style.transform="rotate("+((rnd(seed++)-.5)*.8).toFixed(2)+"deg)";
      b.style.zIndex=String(10+Math.floor(rnd(seed++)*6));
      b.style.setProperty("--bri",(.86+rnd(seed++)*.26).toFixed(3));
      var im=document.createElement("img");
      im.src=order[i++%order.length];im.alt="";im.decoding="async";if(lazy)im.loading="lazy";
      im.style.objectPosition=(15+rnd(seed++)*70).toFixed(0)+"% "+(25+rnd(seed++)*50).toFixed(0)+"%";
      b.appendChild(im);row.appendChild(b);used+=w+1.5;
    }
  }
  return seed;
}

/* ========= 文案 ========= */
function dig(o,p){return p.split(".").reduce(function(a,k){return a&&a[k];},o);}
function paint(lang){
  var C=window.CONTENT[lang]; if(!C)return;
  document.documentElement.lang=lang;
  document.documentElement.setAttribute("data-lang",lang);
  document.querySelectorAll("[data-t]").forEach(function(el){
    var v=dig(C,el.getAttribute("data-t")); if(typeof v==="string")el.textContent=v;
  });
  document.querySelectorAll("[data-list]").forEach(function(el){
    var v=dig(C,el.getAttribute("data-list")); if(!Array.isArray(v))return;
    el.innerHTML=""; v.forEach(function(t){var li=document.createElement("li");li.textContent=t;el.appendChild(li);});
  });
  var faq=document.getElementById("faq");
  if(faq&&C.faq&&C.faq.items){
    faq.innerHTML="";
    C.faq.items.forEach(function(qa){
      var d=document.createElement("details");
      var s=document.createElement("summary");s.textContent=qa[0];
      var p=document.createElement("p");p.className="ans";p.textContent=qa[1];
      d.appendChild(s);d.appendChild(p);faq.appendChild(d);
    });
  }
  document.getElementById("priceNum").textContent=PRICE.early;
  document.getElementById("lang").textContent = lang==="en" ? "中文" : "EN";
  document.title = lang==="en" ? "Inkwell Monkey — comic reader for Mac" : "墨水猴 · Mac 漫画阅读器";
}
var lang = (navigator.language||"en").toLowerCase().indexOf("zh")===0 ? "zh-Hans" : "en";
paint(lang);
document.getElementById("lang").addEventListener("click",function(){
  lang = lang==="en" ? "zh-Hans" : "en"; paint(lang); buildFolder(); window.__libRedraw&&window.__libRedraw();
});

/* ========= 文件夹小图：书被读取但纹丝不动 ========= */
function buildFolder(){
  var el=document.getElementById("folder"); if(!el)return;
  var names=["American Century v01.cbz","北斎漫画 初編.cbz","Little Nemo 1905.pdf",
             "Saga of the Swamp 01.cbr","画集 — 山海百景.cb7"];
  el.innerHTML="";
  names.forEach(function(n,i){
    var r=document.createElement("div");r.className="row"+(i===1?" on":"");
    r.innerHTML='<i></i><span></span><b></b>';
    r.children[1].textContent=n;
    r.children[2].textContent=["48.2 MB","121 MB","9.4 MB","63.7 MB","204 MB"][i];
    el.appendChild(r);
  });
}
buildFolder();
setInterval(function(){
  var rows=document.querySelectorAll("#folder .row"); if(!rows.length)return;
  var cur=[].findIndex.call(rows,function(r){return r.classList.contains("on");});
  rows.forEach(function(r){r.classList.remove("on");});
  rows[(cur+1)%rows.length].classList.add("on");
},2200);

/* 首屏已移到 assets/hero-ink.js（着色器版）。这里不再管首屏。 */

/* ========= 聚光灯演示 ========= */
(function(){
  var stage=document.getElementById("stage"), w2=document.getElementById("wall2"),
      glow=document.getElementById("glow"), cells=[], raf=0, mx=0, my=0, R=175;
  function build(){ shelfWall(w2,3,31,true); measure(); }
  function measure(){
    var sr=stage.getBoundingClientRect();
    cells=[].map.call(w2.querySelectorAll(".bk"),function(b){
      var r=b.getBoundingClientRect();
      return {el:b,x:r.left-sr.left+r.width/2,y:r.top-sr.top+r.height/2};
    });
  }
  function paintLight(){
    raf=0; glow.style.transform="translate("+mx+"px,"+my+"px)";
    for(var i=0;i<cells.length;i++){
      var c=cells[i],dx=c.x-mx,dy=c.y-my,d=Math.sqrt(dx*dx+dy*dy);
      if(d<R){var t=1-d/R;
        c.el.style.filter="brightness("+((.26+t*t*.92)*parseFloat(c.el.style.getPropertyValue("--bri")||1)).toFixed(3)+") grayscale("+(.72-t*.72).toFixed(2)+")";
        c.el.style.transform="translateY("+(-t*t*5).toFixed(1)+"px)";
      }else if(c.el.style.filter!==""){c.el.style.filter="";c.el.style.transform="";}
    }
  }
  stage.addEventListener("pointermove",function(e){
    var sr=stage.getBoundingClientRect();mx=e.clientX-sr.left;my=e.clientY-sr.top;
    stage.classList.add("live");if(!raf)raf=requestAnimationFrame(paintLight);
  });
  stage.addEventListener("pointerleave",function(){
    stage.classList.remove("live");
    cells.forEach(function(c){c.el.style.filter="";c.el.style.transform="";});
  });
  requestAnimationFrame(build);
  window.__spotRebuild=build;
})();

/* ========= 入场：只淡入。先给 <html> 加 anim，没有 JS 时内容照常可见 ========= */
document.documentElement.classList.add("anim");
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);} });
  },{rootMargin:"0px 0px -12% 0px"});
  document.querySelectorAll(".rv").forEach(function(el){io.observe(el);});
}else document.querySelectorAll(".rv").forEach(function(el){el.classList.add("in");});

/* ========= 重算 ========= */
var rt;addEventListener("resize",function(){
  clearTimeout(rt);rt=setTimeout(function(){ buildHero(); window.__spotRebuild&&window.__spotRebuild(); },220);
});
/* ========= 书库演示：四个看法 ========= */
(function(){
  var rail=document.getElementById("rail"), grid=document.getElementById("libgrid");
  if(!rail||!grid)return;
  var cur=0, timer=null;
  function covers(n,seed){
    var bag=SRC.slice(),out=[];
    while(bag.length&&out.length<n)out.push(bag.splice(Math.floor(rnd(seed++)*bag.length),1)[0]);
    return out;
  }
  var VIEWS=[
    {n:18,seed:3,  kind:"all"},
    {n:5, seed:41, kind:"reading"},
    {n:8, seed:77, kind:"new"},
    {n:11,seed:19, kind:"done"}
  ];
  function labels(){
    var C=window.CONTENT[document.documentElement.getAttribute("data-lang")];
    return (C&&C.lib&&C.lib.usList)||["All","Reading","New","Finished"];
  }
  function drawRail(){
    var L=labels(); rail.innerHTML="";
    L.forEach(function(t,i){
      var b=document.createElement("button");b.type="button";
      b.setAttribute("aria-selected",String(i===cur));
      b.innerHTML='<span></span><em></em>';
      b.children[0].textContent=t; b.children[1].textContent=VIEWS[i].n;
      b.addEventListener("click",function(){cur=i;stop();draw();});
      rail.appendChild(b);
    });
  }
  function draw(){
    drawRail();
    var v=VIEWS[cur], list=covers(v.n,v.seed);
    grid.innerHTML="";
    list.forEach(function(src,i){
      var d=document.createElement("div");d.className="cel";
      d.style.animationDelay=(i*22)+"ms";
      var im=document.createElement("img");im.src=src;im.alt="";im.loading="lazy";im.decoding="async";
      d.appendChild(im);
      if(v.kind==="reading"){
        var pr=document.createElement("span");pr.className="pr";
        var fi=document.createElement("i");fi.style.width=(18+rnd(i*7+v.seed)*70).toFixed(0)+"%";
        pr.appendChild(fi);d.appendChild(pr);
      }
      if(v.kind==="done")d.classList.add("done");
      if(v.kind==="new")d.classList.add("nw");
      grid.appendChild(d);
    });
  }
  function tick(){ cur=(cur+1)%VIEWS.length; draw(); }
  function start(){ if(!timer)timer=setInterval(tick,3400); }
  function stop(){ clearInterval(timer); timer=null; }
  draw();
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(es){
      es.forEach(function(e){ e.isIntersecting?start():stop(); });
    },{threshold:.3}).observe(document.getElementById("libdemo"));
  }else start();
  window.__libRedraw=draw;
})();

})();
