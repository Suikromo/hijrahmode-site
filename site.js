(function(){
var d=document,root=d.documentElement,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=matchMedia('(pointer: fine)').matches;

function video(){return $('.lang-'+root.dataset.l+' video')}
function sync(v){
  var f=v.closest('figure');
  if(!f)return;
  var big=$('.big',f);if(big)big.hidden=!v.paused;
  var p=$('.vp',f),s=$('.vs',f);
  if(p)p.textContent=v.paused?p.dataset.a:p.dataset.b;
  if(s)s.textContent=v.muted?s.dataset.a:s.dataset.b;
}
function start(v){if(!v)return;var r=v.play();if(r)r.catch(function(){})}
function set(l){
  root.lang=l;root.dataset.l=l;
  $$('nav button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===l)});
  $$('video').forEach(function(v){v.pause();v.muted=true});
  if(!calm)start(video());
}

$$('video').forEach(function(v){v.onplay=v.onpause=v.onvolumechange=function(){sync(v)}});
$$('.vp').forEach(function(b){b.onclick=function(){var v=$('video',b.closest('figure'));v.paused?start(v):v.pause()}});
$$('.big').forEach(function(b){b.onclick=function(){start($('video',b.closest('figure')))}});
$$('.vs').forEach(function(b){b.onclick=function(){var v=$('video',b.closest('figure'));v.muted=!v.muted;if(!v.muted){v.currentTime=0;start(v)}}});
$$('nav button').forEach(function(b){b.onclick=function(){set(b.dataset.l)}});

var held=new WeakSet();
if('IntersectionObserver' in window){
  var vio=new IntersectionObserver(function(es){
    es.forEach(function(e){
      var v=e.target;if(v!==video())return;
      if(!e.isIntersecting){if(!v.paused){held.add(v);v.pause()}}
      else if(held.has(v)){held.delete(v);start(v)}
    });
  },{threshold:.25});
  $$('video').forEach(function(v){vio.observe(v)});
  $$('div[lang]').forEach(function(wrap){
    var dk=$('.dock',wrap);if(!dk)return;
    var seen=new Set();
    var dio=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting)seen.add(e.target);else seen.delete(e.target)});
      dk.classList.toggle('off',seen.size>0);
    });
    $$('.actions,.end,footer',wrap).forEach(function(el){dio.observe(el)});
  });
}

/* Interactive 10-second verse gate demo */
$$('.device').forEach(function(x){
  var home=$('.home',x),gate=$('.gate',x),done=$('.done',x),go=$('.go',x),timer,app='';
  function show(el){[home,gate,done].forEach(function(e){e.hidden=e!==el})}
  function fill(s){return s.replace('{app}',app)}
  function end(msg){clearInterval(timer);show(done);$('p',done).textContent=fill(msg);$('.re',done).focus()}
  $$('.app',x).forEach(function(b){
    b.onclick=function(){
      app=b.dataset.app;var n=4;show(gate);$('.pill',gate).textContent=fill(x.dataset.gate);$('.pill',gate).focus();
      go.disabled=true;go.textContent=x.dataset.wait+' '+n;clearInterval(timer);
      timer=setInterval(function(){
        n--;
        if(n>0){go.textContent=x.dataset.wait+' '+n}
        else{clearInterval(timer);go.disabled=false;go.textContent=fill(x.dataset.open)}
      },1000);
    };
  });
  go.onclick=function(){end(x.dataset.opened)};
  $('.no',x).onclick=function(){end(x.dataset.closed)};
  $('.re',x).onclick=function(){show(home);$('.app',x).focus()};
});

/* Screenshot horizontal nav */
$$('.nav').forEach(function(b){
  b.onclick=function(){
    var s=$('.shots',b.closest('section'));
    s.scrollBy({left:(b.classList.contains('next')?1:-1)*270,behavior:calm?'auto':'smooth'});
  };
});

/* Scroll reveal */
if(!calm&&'IntersectionObserver' in window){
  root.classList.add('anim');
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{threshold:.12});
  $$('.rv').forEach(function(e){io.observe(e)});
}

/* ==================== 3D INTERACTIVE TILT (ZERO CDN) ==================== */
if(!calm&&finePointer){
  function bindTilt(el,targetSel,maxDeg,baseRx,baseRy){
    var target=targetSel?$(targetSel,el):el;
    if(!target)return;
    var raf=0,rx=baseRx,ry=baseRy,mx=50,my=50;
    function apply(){
      raf=0;
      target.style.transform='rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg)';
      el.style.setProperty('--mx',mx.toFixed(1)+'%');
      el.style.setProperty('--my',my.toFixed(1)+'%');
    }
    el.addEventListener('pointermove',function(ev){
      var r=el.getBoundingClientRect();
      var px=(ev.clientX-r.left)/r.width;
      var py=(ev.clientY-r.top)/r.height;
      mx=px*100;my=py*100;
      ry=(px-0.5)*2*maxDeg;
      rx=(0.5-py)*2*maxDeg;
      if(!raf)raf=requestAnimationFrame(apply);
    });
    el.addEventListener('pointerleave',function(){
      rx=baseRx;ry=baseRy;mx=35;my=20;
      if(!raf)raf=requestAnimationFrame(apply);
    });
  }
  $$('[data-tilt="hero"]').forEach(function(s){bindTilt(s,'.phone3d',12,4,-10)});
  $$('[data-tilt="demo"]').forEach(function(s){bindTilt(s,'.device',10,2,6)});
  $$('[data-tilt="card"]').forEach(function(c){bindTilt(c,null,6,0,0)});
}

/* ==================== 3D AMBIENT GOLDEN GEOMETRIC CANVAS ==================== */
var cv=$('#bg3d');
if(cv&&!calm&&cv.getContext){
  var ctx=cv.getContext('2d'),w=0,h=0,pts=[],scrollY=0,mouseX=0,mouseY=0;
  var N=42;
  function resize(){
    var dpr=Math.min(window.devicePixelRatio||1,1.6);
    w=window.innerWidth;h=window.innerHeight;
    cv.width=Math.floor(w*dpr);cv.height=Math.floor(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function init(){
    pts=[];
    for(var i=0;i<N;i++){
      pts.push({
        x:(Math.random()-0.5)*2,
        y:(Math.random()-0.5)*2,
        z:Math.random()*1.6+0.3,
        r:Math.random()*3.2+1.2,
        s:Math.random()*0.0007+0.0002,
        a:Math.random()*Math.PI*2,
        oct:i%5===0
      });
    }
  }
  function star8(x,y,r,rot){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);
    ctx.strokeRect(-r,-r,r*2,r*2);
    ctx.rotate(Math.PI/4);
    ctx.strokeRect(-r,-r,r*2,r*2);
    ctx.restore();
  }
  function frame(t){
    ctx.clearRect(0,0,w,h);
    var cx=w*0.5,cy=h*0.5;
    for(var i=0;i<pts.length;i++){
      var p=pts[i];
      p.a+=p.s*12;
      var z=p.z;
      var px=cx+(p.x*w*0.52+mouseX*28)/z;
      var py=cy+(p.y*h*0.52+((scrollY*0.18)%h)-h*0.1+mouseY*22)/z;
      if(py<-40)py+=h+80;
      if(py>h+40)py-=h+80;
      var alpha=Math.max(0.08,Math.min(0.45,(1.8-z)*0.26));
      if(p.oct){
        ctx.strokeStyle='rgba(233,196,106,'+alpha.toFixed(3)+')';
        ctx.lineWidth=1;
        star8(px,py,(p.r*4.2)/z,p.a*0.25);
      }else{
        ctx.fillStyle='rgba(233,196,106,'+alpha.toFixed(3)+')';
        ctx.beginPath();
        ctx.arc(px,py,p.r/z,0,Math.PI*2);
        ctx.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('scroll',function(){scrollY=window.scrollY||0},{passive:true});
  if(finePointer){
    window.addEventListener('pointermove',function(e){
      mouseX=(e.clientX/w-0.5)*2;
      mouseY=(e.clientY/h-0.5)*2;
    },{passive:true});
  }
  resize();init();requestAnimationFrame(frame);
}

var q=new URLSearchParams(location.search).get('lang');
set(q==='id'||q==='en'?q:((navigator.language||'id').slice(0,2)==='id'?'id':'en'));
})();
