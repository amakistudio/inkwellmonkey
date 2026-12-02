/* ============================================================
   首屏：一滴墨落下 → 化开 → 印出整面书墙 → 书从墨里升起来
   墨不是光，墨是「印」：灰版先显形，彩版滞后压上，灯光最后单独罩。
   想调手感只动下面这个 TUNE，别进着色器。
   ============================================================ */
(function(){
"use strict";

var TUNE = {
  inkMs:      1500,   // 墨铺完用多久
  inkMax:     0.72,   // 铺到多大（1.0 ≈ 铺满整屏，留着干的暗部当画框）
  lampDelay:  700,    // 灯比墨晚多久亮
  lampMs:     1300,
  bookDelay:  700,    // 书什么时候开始升
  hoverR:     0.1275, // 指针光点半径
  hoverLift:  1.04,   // 指针照到的封面提到多亮（相对灰版）
  lampAt:     [0.50, 0.52],  // 灯一直照着书，不跟着鼠标跑
  wall:       "img/wall.jpg",
  wallW:      2880, wallH: 1800
};

var cv = document.getElementById("inkwall");
if (!cv) return;
var gl = cv.getContext("webgl", {antialias:false, alpha:false, powerPreference:"high-performance"});
var book = document.getElementById("heroBook");
var cta  = document.getElementById("heroCta");
var RM   = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!gl) { document.getElementById("top").classList.add("no-gl"); return; }

var VS = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
var FS = [
"precision highp float;varying vec2 v;",
"uniform sampler2D tex;uniform vec2 res,texRes,ip,lampAt,hov;uniform float p,lp,seed,hovA,hovR,hovL;",
"float hs(vec2 q){return fract(sin(dot(q+seed,vec2(127.1,311.7)))*43758.5453);}",
"float nz(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);",
" return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}",
"float fbm(vec2 q){float s=0.,a=.5;for(int k=0;k<5;k++){s+=a*nz(q);q*=2.03;a*=.5;}return s;}",
"void main(){",
" float ar=res.x/res.y, tar=texRes.x/texRes.y;",
" vec2 tuv=v;",                                   // cover-fit，换屏幕比例只裁不拉
" if(ar>tar) tuv.y=(v.y-.5)*(tar/ar)+.5; else tuv.x=(v.x-.5)*(ar/tar)+.5;",
" vec2 d=(v-ip)*vec2(ar,1.); float r=length(d);",
" vec2 ld=(v-lampAt)*vec2(ar,1.); float lr=length(ld);",
    /* 到达时间场：低频决定往哪边多铺、中频做舌状推进、高频做纤维毛刺。
       墨沿纸纤维走，所以边界必须是毛的——软edge会读成灯，不是墨。 */
" float warp=fbm(v*1.9+fbm(v*.85)*2.8);",
" float mid =fbm(v*7.5)*.085;",
" float fib =fbm(v*26.)*.030;",
" float T=r*(.50+warp*1.30)+mid+fib;",
" float w=.008;",
" float g=smoothstep(p+w,p-w,T);",                // 第一道：灰版显形
" float c=smoothstep(p-.09+w,p-.09-w,T);",        // 第二道：彩版压上（滞后）
" float rim=exp(-pow((T-p)/.022,2.))*(1.-smoothstep(.56,.74,p));", // 湿边暗带
" vec3 col=texture2D(tex,tuv).rgb;",
" float l=dot(col,vec3(.299,.587,.114));",
" vec3 dry =vec3(l)*.078+vec3(.012,.012,.014);",
" vec3 grey=vec3(l)*.70 +vec3(.028,.026,.021);",
" vec3 o=mix(dry,grey,g); o=mix(o,col,c); o*=1.-rim*.74;",
    /* 灯：单独一层，更慢更软，最后才罩上来 */
" float fall=1.-smoothstep(0.,.58,lr);",
" o+=vec3(.135,.100,.055)*fall*lp;",
" o*=1.-.50*smoothstep(.26,.92,lr)*lp;",
    /* 指针 = 蘸了墨的笔尖：hover 就有回报，不必等点击 */
" vec2 hd=(v-hov)*vec2(ar,1.);",
" float hw=fbm(v*9.5+41.)*.042;",
" float hm=smoothstep(hovR+hw,hovR*.165,length(hd))*hovA;",
" o=mix(o,max(o,grey*hovL),hm*(1.-g));",
" o+=vec3(.092,.068,.036)*hm*(.26+.74*g);",
" float gr=hs(floor(gl_FragCoord.xy))-.5; o+=gr*.016;",
" gl_FragColor=vec4(o,1.);}"
].join("\n");

function mk(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o;}
var prog=gl.createProgram();
gl.attachShader(prog,mk(gl.VERTEX_SHADER,VS));
gl.attachShader(prog,mk(gl.FRAGMENT_SHADER,FS));
gl.linkProgram(prog);gl.useProgram(prog);
var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
var la=gl.getAttribLocation(prog,"a");
gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
var U={};["tex","res","texRes","ip","lampAt","hov","p","lp","seed","hovA","hovR","hovL"]
  .forEach(function(n){U[n]=gl.getUniformLocation(prog,n);});

var t0=0, ix=.5, iy=.40, seed=0, raf=0, vis=true, ready=false;
var hx=.5, hy=-1, ha=0, haT=0, last=0, hIdle;

function drop(x,y,first){
  ix=x; iy=1-y; seed=Math.random()*97; t0=0;
  if(first){                       // 书是主角，只升这一次；后面再落墨它不动
    book.classList.remove("up"); cta.classList.remove("up");
    void book.offsetWidth; void cta.offsetWidth;
    setTimeout(function(){book.classList.add("up");cta.classList.add("up");}, RM?0:TUNE.bookDelay);
  }
  if(!raf) raf=requestAnimationFrame(frame);
}

function frame(now){
  raf=requestAnimationFrame(frame);
  if(!vis) return;
  if(!t0) t0=now;
  var e=now-t0;

  var dpr=Math.min(window.devicePixelRatio||1,2);
  var w=Math.round(cv.clientWidth*dpr), h=Math.round(cv.clientHeight*dpr);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);}

  // 毛细作用：铺开速度是 √t，先快后慢。这是它不像「动画」的关键。
  var ink  = RM ? TUNE.inkMax : Math.sqrt(Math.min(e/TUNE.inkMs,1))*TUNE.inkMax;
  var u    = Math.min(Math.max((e-TUNE.lampDelay)/TUNE.lampMs,0),1);
  var lamp = RM ? 1 : 1-Math.pow(1-u,3);

  var dt=Math.min((now-(last||now))/16.7,3); last=now;
  ha+=(haT-ha)*Math.min(.14*dt,1);

  gl.uniform1i(U.tex,0);
  gl.uniform2f(U.res,w,h);
  gl.uniform2f(U.texRes,TUNE.wallW,TUNE.wallH);
  gl.uniform2f(U.ip,ix,iy);
  gl.uniform2f(U.lampAt,TUNE.lampAt[0],TUNE.lampAt[1]);
  gl.uniform2f(U.hov,hx,hy);
  gl.uniform1f(U.p,ink); gl.uniform1f(U.lp,lamp);
  gl.uniform1f(U.seed,seed); gl.uniform1f(U.hovA,ha);
  gl.uniform1f(U.hovR,TUNE.hoverR); gl.uniform1f(U.hovL,TUNE.hoverLift);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);

  if(e>TUNE.inkMs+TUNE.lampMs && ha<.004 && haT===0){   // 画完就停，不空转
    cancelAnimationFrame(raf); raf=0; last=0;
  }
}

var im=new Image();
im.onload=function(){
  var t=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
  ready=true; document.getElementById("top").classList.add("lit");
  drop(.5,.60,true);
  window.__heroReady=1;
};
im.onerror=function(){ document.getElementById("top").classList.add("no-gl"); };
im.src=TUNE.wall;

cv.addEventListener("pointerdown",function(ev){
  if(!ready)return;
  var b=cv.getBoundingClientRect();
  drop((ev.clientX-b.left)/b.width,(ev.clientY-b.top)/b.height);
});
cv.addEventListener("pointermove",function(ev){
  if(!ready||ev.pointerType==="touch")return;
  var b=cv.getBoundingClientRect();
  hx=(ev.clientX-b.left)/b.width; hy=1-(ev.clientY-b.top)/b.height; haT=1;
  if(!raf) raf=requestAnimationFrame(frame);
  clearTimeout(hIdle); hIdle=setTimeout(function(){haT=0;},2200);
});
cv.addEventListener("pointerleave",function(){haT=0;});
addEventListener("resize",function(){ if(ready&&!raf) raf=requestAnimationFrame(frame); });
document.addEventListener("visibilitychange",function(){vis=!document.hidden;});
})();
