/* دار عليا: عارض التكبير ثلاثي الأبعاد */
(function(){
var css=''+
/* شارة التكبير على صورة نافذة التفاصيل */
'#qvBody .gsl img{cursor:zoom-in}'+
'.zbadge{position:absolute;bottom:12px;left:12px;z-index:2;background:rgba(18,17,16,.82);color:#E2C27A;font:600 13px "IBM Plex Sans Arabic",sans-serif;padding:8px 14px;border-radius:30px;pointer-events:none}'+
/* عارض التكبير */
'.zd{width:100vw;height:100svh;max-width:none;max-height:none;margin:0;border-radius:0;background:#121110;color:#F5F0E8;padding:0;overflow:hidden}'+
'.zst{position:absolute;inset:0;display:grid;place-items:center;touch-action:none;perspective:1100px;overflow:hidden;background:radial-gradient(90% 70% at 50% 40%,#2b241f,#121110 70%);cursor:grab;user-select:none;-webkit-user-select:none}'+
'.zst.drag{cursor:grabbing}'+
'.zin{position:relative;transform-style:preserve-3d;will-change:transform}'+
'.zin.ease{transition:transform .55s cubic-bezier(.2,.8,.2,1)}'+
'.zsw{position:relative;transform-style:preserve-3d}'+
'.zsw.idle{animation:zsway 6s ease-in-out infinite}'+
'@keyframes zsway{0%,100%{transform:rotateY(-14deg)}50%{transform:rotateY(14deg)}}'+
'.zsw img{display:block;max-width:92vw;max-height:80svh;border-radius:18px;box-shadow:0 40px 80px rgba(0,0,0,.55);-webkit-user-drag:none;pointer-events:none}'+
'.zsh{position:absolute;inset:0;border-radius:18px;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%);background-size:250% 100%;background-position:var(--sx,50%) 0;mix-blend-mode:soft-light}'+
'.zx{position:absolute;top:14px;left:14px;z-index:3;width:46px;height:46px;border-radius:50%;border:1px solid rgba(226,194,122,.5);background:rgba(18,17,16,.7);color:#E2C27A;font-size:18px}'+
'.zbar{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:3;display:flex;gap:8px;background:rgba(18,17,16,.7);border:1px solid rgba(226,194,122,.4);border-radius:40px;padding:6px}'+
'.zbar button{width:46px;height:46px;border-radius:50%;border:0;background:none;color:#E2C27A;font-size:22px}'+
'.zhint{position:absolute;top:22px;right:16px;left:76px;z-index:3;margin:0;text-align:right;font-size:13px;color:#cfc5b6;transition:opacity .6s}'+
'@media(prefers-reduced-motion:reduce){.zsw.idle{animation:none}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var d=document.createElement('dialog');
d.className='zd';d.id='zd';d.setAttribute('aria-label','تكبير العباية');
d.innerHTML='<div class="zst" id="zst"><div class="zin" id="zin"><div class="zsw" id="zsw"><img id="zimg" alt=""><i class="zsh"></i></div></div></div>'+
'<button class="zx" type="button" aria-label="إغلاق">✕</button>'+
'<p class="zhint" id="zhint">قرّبي بإصبعين أو اضغطي مرتين · اسحبي يمين ويسار لتلفّي العباية</p>'+
'<div class="zbar"><button type="button" data-z="-" aria-label="تصغير">−</button><button type="button" data-z="0" aria-label="رجوع للحجم الطبيعي">↺</button><button type="button" data-z="+" aria-label="تكبير">+</button></div>';
document.body.appendChild(d);

var stg=d.querySelector('#zst'),zin=d.querySelector('#zin'),zsw=d.querySelector('#zsw'),zimg=d.querySelector('#zimg'),hint=d.querySelector('#zhint');
var s=1,x=0,y=0,rx=0,ry=0,MAX=5;
var pts={},pinch=null,lastTap=0,moved=0;
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
function bound(){
 var w=zimg.offsetWidth,h=zimg.offsetHeight;
 var mx=Math.max(0,(w*s-innerWidth)/2+40),my=Math.max(0,(h*s-innerHeight)/2+60);
 if(s<=1){mx=0;my=0}
 x=clamp(x,-mx,mx);y=clamp(y,-my,my);
}
function draw(){
 bound();
 zin.style.transform='translate('+x+'px,'+y+'px) scale('+s+') rotateX('+rx+'deg) rotateY('+ry+'deg)';
 zin.style.setProperty('--sx',(50-ry*1.6)+'%');
 d.querySelector('.zsh').style.setProperty('--sx',(50-ry*1.6)+'%');
}
function stopIdle(){zsw.classList.remove('idle');hint.style.opacity='0'}
function zoomTo(ns,px,py){
 ns=clamp(ns,1,MAX);
 var r=stg.getBoundingClientRect();
 var cx=(px==null?r.width/2:px-r.left)-r.width/2,cy=(py==null?r.height/2:py-r.top)-r.height/2;
 /* أبقي النقطة اللي تحت الإصبع بمكانها */
 x=cx-(cx-x)*ns/s;y=cy-(cy-y)*ns/s;s=ns;
 if(s===1){x=0;y=0}
 rx=0;ry=0;stopIdle();zin.classList.add('ease');draw();
}
function fullSrc(im){
 if(im.dataset&&im.dataset.full)return [im.dataset.full];
 var u=im.currentSrc||im.src||'';
 var m=/img\/(a\d+)(?:-\d+\.webp|\.jpg)/.exec(u);
 return m?['img/'+m[1]+'-1600.jpg','img/'+m[1]+'.jpg']:[u];
}
/* أقصى تكبير على قد دقة الصورة، عشان ما تتكسّر */
zimg.addEventListener('load',function(){
 var w=zimg.offsetWidth||1,dpr=window.devicePixelRatio||1;
 MAX=Math.max(1.5,Math.min(5,zimg.naturalWidth/(w*dpr)*1.75));
 if(s>MAX)zoomTo(MAX);
});
function open(im){
 MAX=5;s=1;x=0;y=0;rx=0;ry=0;zin.classList.remove('ease');draw();
 zimg.src=im.currentSrc||im.src;zimg.alt=im.alt||'';
 /* حمّلي أوضح صورة متوفرة: نسخة 1600 أول، وإذا مش موجودة الـ JPG العادية */
 var list=fullSrc(im),i=0;
 (function next(){var hi=list[i++];if(!hi)return;var pre=new Image();pre.onload=function(){if(d.open)zimg.src=hi};pre.onerror=next;pre.src=hi})();
 hint.style.opacity='1';
 zsw.classList.add('idle');
 d.showModal();
}
d.addEventListener('close',function(){pts={};pinch=null});
d.querySelector('.zx').onclick=function(){d.close()};
d.querySelector('.zbar').addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 var z=b.dataset.z;zoomTo(z==='+'?s*1.6:z==='-'?s/1.6:1);
});
stg.addEventListener('wheel',function(e){e.preventDefault();zoomTo(s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)},{passive:false});
stg.addEventListener('pointerdown',function(e){
 stg.setPointerCapture(e.pointerId);
 pts[e.pointerId]={x:e.clientX,y:e.clientY};
 zin.classList.remove('ease');stg.classList.add('drag');moved=0;
 var k=Object.keys(pts);
 if(k.length===2){
  var a=pts[k[0]],b=pts[k[1]];
  pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s:s,x:x,y:y,mx:(a.x+b.x)/2,my:(a.y+b.y)/2};stopIdle();
 }
});
stg.addEventListener('pointermove',function(e){
 var p=pts[e.pointerId];if(!p)return;
 var dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
 var k=Object.keys(pts);
 if(k.length>=2&&pinch){
  var a=pts[k[0]],b=pts[k[1]];
  var nd=Math.hypot(a.x-b.x,a.y-b.y);
  s=clamp(pinch.s*nd/pinch.d,1,MAX);
  x=pinch.x+((a.x+b.x)/2-pinch.mx);y=pinch.y+((a.y+b.y)/2-pinch.my);
  rx=0;ry=0;draw();return;
 }
 if(moved>6)stopIdle();
 if(s>1){x+=dx;y+=dy}
 else{ry=clamp(ry+dx*.35,-40,40);rx=clamp(rx-dy*.15,-14,14)}
 draw();
});
function up(e){
 if(!pts[e.pointerId])return;
 delete pts[e.pointerId];
 if(Object.keys(pts).length<2)pinch=null;
 if(Object.keys(pts).length)return;
 stg.classList.remove('drag');
 if(s<=1.02){s=1;x=0;y=0}
 if(rx||ry){rx=0;ry=0;zin.classList.add('ease');draw()}
 if(moved<8&&e.type==='pointerup'){
  var now=Date.now();
  if(now-lastTap<320){zoomTo(s>1?1:2.5,e.clientX,e.clientY);lastTap=0}else lastTap=now;
 }
}
stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);

/* صور نافذة التفاصيل: شارة التكبير، والضغط على أي صورة بيفتح العارض */
function prep(){
 var box=document.getElementById('qvBody');if(!box)return;
 var L=box.querySelectorAll('.gsl');
 for(var i=0;i<L.length;i++){
  var g=L[i],im=g.querySelector('img');if(!im||g.dataset.z)continue;
  g.dataset.z='1';im.setAttribute('role','button');im.tabIndex=0;im.setAttribute('aria-label','كبّري الصورة');
  g.insertAdjacentHTML('beforeend','<span class="zbadge">🔍 كبّري</span>');
 }
}
var qb=document.getElementById('qvBody');
if(qb){
 qb.addEventListener('click',function(e){var im=e.target.closest&&e.target.closest('.gsl img');if(im)open(im)});
 qb.addEventListener('keydown',function(e){var im=e.target.closest&&e.target.closest('.gsl img');if(im&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(im)}});
 new MutationObserver(prep).observe(qb,{childList:true});
}
})();
