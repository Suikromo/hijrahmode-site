(function(){
var d=document,root=d.documentElement,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function video(){return $('.lang-'+root.dataset.l+' video')}
function sync(v){var f=v.closest('figure');$('.big',f).hidden=!v.paused;var p=$('.vp',f),s=$('.vs',f);p.textContent=v.paused?p.dataset.a:p.dataset.b;s.textContent=v.muted?s.dataset.a:s.dataset.b}
function start(v){var r=v.play();if(r)r.catch(function(){})}
function set(l){root.lang=l;root.dataset.l=l;
 $$('nav button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===l)});
 $$('video').forEach(function(v){v.pause();v.muted=true});if(!calm)start(video())}
$$('video').forEach(function(v){v.onplay=v.onpause=v.onvolumechange=function(){sync(v)}});
$$('.vp').forEach(function(b){b.onclick=function(){var v=$('video',b.closest('figure'));v.paused?start(v):v.pause()}});
$$('.big').forEach(function(b){b.onclick=function(){start($('video',b.closest('figure')))}});
var held=new WeakSet();
if('IntersectionObserver' in window){
 var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(v!==video())return;if(!e.isIntersecting){if(!v.paused){held.add(v);v.pause()}}else if(held.has(v)){held.delete(v);start(v)}})},{threshold:.25});
 $$('video').forEach(function(v){vio.observe(v)});
 var dio=new IntersectionObserver(function(es){es.forEach(function(e){$('.dock',e.target.closest('div[lang]')).classList.toggle('off',e.isIntersecting)})});
 $$('.actions').forEach(function(a){dio.observe(a)});
}
$$('.vs').forEach(function(b){b.onclick=function(){var v=$('video',b.closest('figure'));v.muted=!v.muted;if(!v.muted){v.currentTime=0;start(v)}}});
$$('nav button').forEach(function(b){b.onclick=function(){set(b.dataset.l)}});

$$('.device').forEach(function(x){
 var home=$('.home',x),gate=$('.gate',x),done=$('.done',x),go=$('.go',x),timer,app='';
 function show(el){[home,gate,done].forEach(function(e){e.hidden=e!==el})}
 function fill(s){return s.replace('{app}',app)}
 function end(msg){clearInterval(timer);show(done);$('p',done).textContent=fill(msg);$('.re',done).focus()}
 $$('.app',x).forEach(function(b){b.onclick=function(){
  app=b.dataset.app;var n=4;show(gate);$('.pill',gate).textContent=fill(x.dataset.gate);$('.pill',gate).focus();
  go.disabled=true;go.textContent=x.dataset.wait+' '+n;clearInterval(timer);
  timer=setInterval(function(){n--;if(n>0){go.textContent=x.dataset.wait+' '+n}else{clearInterval(timer);go.disabled=false;go.textContent=fill(x.dataset.open)}},1000)}});
 go.onclick=function(){end(x.dataset.opened)};
 $('.no',x).onclick=function(){end(x.dataset.closed)};
 $('.re',x).onclick=function(){show(home);$('.app',x).focus()};
});

$$('.nav').forEach(function(b){b.onclick=function(){var s=$('.shots',b.closest('section'));s.scrollBy({left:(b.classList.contains('next')?1:-1)*264,behavior:calm?'auto':'smooth'})}});

if(!calm&&'IntersectionObserver' in window){
 root.classList.add('anim');
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
 $$('.rv').forEach(function(e){io.observe(e)});
}
var q=new URLSearchParams(location.search).get('lang');
set(q==='id'||q==='en'?q:((navigator.language||'id').slice(0,2)==='id'?'id':'en'));
})();
