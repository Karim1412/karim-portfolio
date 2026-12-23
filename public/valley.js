/* The camera moves through a volume of luminous dust. The mountain painting
   sits at infinity. All foreground points use perspective projection. */
(() => {
 'use strict';
 const root=document.documentElement, lamp=$('#lamp'), vista=$('#vista'), canvas=$('#space');
 const horizon=$('#bio .sky-lines'), foreground=$('#bio .near-light');
 const ctx=canvas.getContext('2d'), T=window.THREE, pi=Math.PI, tau=2*pi;
 const unit=u=>Math.max(0,Math.min(1,u));
 let day=root.dataset.light==='yes';
 const badge=()=>{
   if(day)root.classList.add('scenery');
   lamp.setAttribute('aria-pressed',String(day));
   lamp.title=day?'Switch to dark mode':'Switch to light mode';
   lamp.setAttribute('aria-label',lamp.title);
   $('meta[name=theme-color]').content=day?'#e1eeff':'#050926';
 };
 badge();
 lamp.onclick=()=>{
   day=!day;
   if(day)root.dataset.light='yes';else delete root.dataset.light;
   badge();
   try{localStorage.setItem('kt-theme',day?'day':'night')}catch{}
   lamp.classList.remove('pulled');
   if(!state.pause){void lamp.offsetWidth;lamp.classList.add('pulled')}
   if(ctx&&T){invalidate();wake()}
 };
 if(!ctx||!T)return;
 const eye=new T.PerspectiveCamera(49,1,.1,150);
 let w,h,dpr,compact,f,raf=0,clock=0,prev=0,paused=state.pause,held=modal.open,dirty=true;
 let target=state.chapter;
 const ptr={x:0,y:0,tx:0,ty:0,heat:0,away:true};
 const trail=[],ripples=[],shoots=[];
 let seed=91432;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const field=Array.from({length:1024},()=>[rand()-.5,rand()-.5,rand()*94,rand()*tau,.4+rand()*.7]);
 const anchors=Array.from({length:94},()=>[rand(),rand()*.8+.045,rand()*tau,.4+rand()*.72]);
 const color=['#fdfaff','#d3b8ff','#9be7ff','#ffe1bd'];
 function point(x,y,r,c,a){
   ctx.globalAlpha=unit(a);ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
 }
 // Reuse the same soft sprite for all glows of each colour.
 const glows=new Map();
 function light(x,y,r,c,a){
   if(a<.002)return;
   const key=c+(r>32?'+':'');
   let img=glows.get(key);
   if(!img){
     img=document.createElement('canvas');
     const half=r>32?96:12;
     img.width=img.height=half*2;
     const pen=img.getContext('2d');
     const grad=pen.createRadialGradient(half,half,0,half,half,half);
     grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
     pen.fillStyle=grad;pen.fillRect(0,0,half*2,half*2);
     glows.set(key,img);
   }
   ctx.globalAlpha=unit(a);ctx.drawImage(img,x-r,y-r,r*2,r*2);
 }
 function streak(x,y,x1,y1,c,a,weight=1){
   ctx.globalAlpha=unit(a);ctx.lineWidth=weight;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();
 }
 function depth(clock){
   const length=94,travel=clock*.38;
   const x0=w*.5,y0=h*.49;
   eye.position.set(ptr.x*1.18,-ptr.y*.8,-travel);
   const count=compact?576:field.length;
   for(let i=0;i<count;i++){
     const [a,b,z0,t,r]=field[i],z=(z0+eye.position.z%length+length)%length;
     if(z<1.2)continue;
     const k=f/z,dx=(a*104*eye.aspect-eye.position.x+.47*Math.sin(t+clock*.34))*k,dy=(b*104+eye.position.y+.48*Math.sin(t-clock*.26))*k;
     const x=x0+dx,y=y0+dy;
     if(x<-30||y<-30||x>w+30||y>h+30)continue;
     const edge=unit(Math.hypot(dx/w,dy/h)*2.35), fade=unit(z*.11)*unit((length-z)*.06);
     const strength=(.52+.38*Math.sin(clock*1.3+t))*(.24+edge*.6)*r;
     const luma=fade*unit((day?.34:.87)*strength)*(y>h*.83?.44:1);
     const rad=Math.min(2.65,.36+r*k*.038);
     const col=day?(i%4?'#ffffff':'#776bcc'):color[i%4];
     point(x,y,rad,col,luma);
     if(rad>1.47)light(x,y,rad*5,col,luma*.35);
   }
 }
 function shootingStars(dt){
   if(day||paused||target!==0)return;
   if(!shoots.length&&rand()<dt*.167)shoots.push({x:w*(rand()<.5?.09:.72)+rand()*w*.15,y:h*(.065+rand()*.24),age:0});
   for(let i=shoots.length-1;i>=0;i--){
     const s=shoots[i];s.age+=dt*.76;
     if(s.age>=1){shoots.splice(i,1);continue}
     const x=s.x-s.age*w*.148,y=s.y+s.age*h*.135;
     for(let j=0;j<12;j++)streak(x+j*w*.004,y-j*h*.00365,x+(j+1)*w*.004,y-(j+1)*h*.00365,'#d5deff',Math.sin(pi*s.age)*.73*(1-j/12),1.2);
   }
 }
 function current(clock){
   const px=(ptr.tx+1)*w*.5,py=(ptr.ty+1)*h*.5,heat=ptr.heat;
   if(heat>.01){
     light(px,py,Math.min(260,w*.22),day?'#fff5c1':'#9986ff',heat*(day?.41:.18));
     light(px,py,52,day?'#fdfafa':'#c4eaff',heat*.14);
   }
   const reach=Math.min(195,w*.32),points=[];
   for(let i=0;i<(compact?50:anchors.length);i++){
     const [ax,ay,ph,r]=anchors[i];
     let x=ax*w+12*Math.cos(clock*.27+ph),y=ay*h+12*Math.sin(clock*.3+ph);
     const dx=px-x,dy=py-y,m=Math.hypot(dx,dy);
     const affinity=heat*unit(1-m/reach);
     if(affinity>.005){
       x+=dx*affinity*.45-dy*.21*affinity;y+=dy*affinity*.45+dx*.21*affinity;
       points.push([x,y,affinity]);
       streak(x,y,px,py,day?'#6b4db5':'#ccddff',affinity*.54,.9);
     }
     const intensity=(.5+.47*Math.cos(clock*.7+ph))*(ay>.6?.9:.46);
     const c=day?'#ffe785':ay>.57?'#ffda96':color[i%3];
     const a=intensity*(day?.58:1)+affinity;
     point(x,y,r*1.21+affinity*1.4,c,a);
     if(i%4===0||affinity>.1)light(x,y,8+affinity*8,c,a*.6);
   }
   for(let j=0;j<points.length;j++)for(let k=j+1;k<points.length;k++){
     const [x,y,a]=points[j],[u,v,b]=points[k];
     if(Math.hypot(x-u,y-v)<105)streak(x,y,u,v,day?'#6956b7':'#bddffc',Math.min(a,b)*.45,.85);
   }
   for(let i=trail.length-1;i>=0;i--){
     const item=trail[i],age=(clock-item.t)*1.28;
     if(age>1){trail.splice(i,1);continue}
     point(item.x+item.dx*age,item.y+item.dy*age,1.65*(1-age)+.16,day?'#7766da':color[i%4],.77*(1-age));
   }
   for(let i=ripples.length-1;i>=0;i--){
     const item=ripples[i],a=(clock-item.t)*1.2;
     if(a>=1){ripples.splice(i,1);continue}
     ctx.lineWidth=1.3;ctx.strokeStyle=day?'#7451d3':'#d5ddff';
     ctx.globalAlpha=.62*(1-a);ctx.beginPath();ctx.ellipse(item.x,item.y,6+85*(1-(1-a)**2),(item.y/h>.81?.26:1)*(6+85*(1-(1-a)**2)),0,0,tau);ctx.stroke();
   }
 }

 // Paint the long exposures of nearby particles once, when the viewport or
 // theme changes. The camera can then pass this plane without a JS render
 // loop, a full-canvas upload or a chain of gradient fills on every frame.
 const trails=document.createElement('canvas');
 trails.id='flight-dust';trails.setAttribute('aria-hidden','true');
 canvas.after(trails);
 const brush=trails.getContext('2d');
 let prepared=false,prep=0;
 function prepare(){
   prep=0;
   if(!brush||paused||document.hidden||prepared)return;
   const ratio=Math.min(1.25,Math.sqrt(910000/(w*h)));
   const W=trails.width=Math.max(1,Math.round(w*ratio)),H=trails.height=Math.max(1,Math.round(h*ratio));
   const cx=W/2,cy=H*.49,span=Math.max(W,H);
   const glow=brush.createRadialGradient(cx,cy,0,cx,cy,span*.54);
   glow.addColorStop(0,day?'#ffffff99':'#b2c9ff6b');
   glow.addColorStop(.42,day?'#faffff47':'#737aff3b');
   glow.addColorStop(1,day?'#fff0':'#543ebd00');
   brush.fillStyle=glow;brush.fillRect(0,0,W,H);
   const colors=day?['#795dd5','#fff','#557ae0','#fff']:color;
   brush.lineCap='round';
   const limit=compact?205:410;
   for(let i=0;i<limit;i++){
     const [a,b,z0,ph,r]=field[i];
     const z=1+z0/94,px=a*W/z,py=b*H/z;
     const r0=Math.hypot(px/W,py/H);
     const strength=unit((r0-.035)*7)*unit((.52-r0)*11);
     if(strength===0)continue;
     const x=cx+px,y=cy+py,length=(.045+.074*Math.cos(ph)**2+.16*(i%9===0))*r;
     const c=colors[i%4];
     brush.lineWidth=Math.max(.55,r*ratio);
     brush.strokeStyle=brush.fillStyle=c;
     // A tapered tail, with a small highlight nearest the camera.
     for(let j=0;j<3;j++){
       brush.globalAlpha=strength*(.74-j*.245);
       brush.beginPath();
       brush.moveTo(x-px*length*j/3,y-py*length*j/3);
       brush.lineTo(x-px*length*(j+1)/3,y-py*length*(j+1)/3);
       brush.stroke();
     }
     brush.globalAlpha=strength*.91;
     brush.beginPath();brush.arc(x,y,Math.max(.68,1.4*r*ratio),0,tau);brush.fill();
   }
   prepared=true;
 }
 function invalidate(){
   prepared=false;
   if(!prep&&!paused)prep=requestAnimationFrame(prepare);
 }
 let camera=null,stream=null,far=null;
 function stopCamera(){
   if(camera){camera.onfinish=null;camera.cancel();camera=null}
   stream?.cancel();stream=null;
   far?.cancel();far=null;
 }
 const zoom=n=>'scale('+(1+n*.012)+')';
 function travel(dest,duration){
   const dir=dest<target?-1:1;
   const start=camera&&!day?getComputedStyle(vista).transform:zoom(target);
   const previous=stream?getComputedStyle(trails):null;
   const carry=previous?{opacity:Number(previous.opacity),transform:previous.transform}:null;
   stopCamera();
   target=dest;
   vista.style.transform=zoom(dest);
   if(held&&!modal.open)held=false;
   if(paused||!duration||held||document.hidden){
     wake();return;
   }
   if(raf){cancelAnimationFrame(raf);raf=0}
   if(!prepared)prepare();
   trail.length=ripples.length=0;
   const mid=1+dest*.012+(compact ? .112 : .156);
   const rise='cubic-bezier(.38,.05,.57,1)',land='cubic-bezier(.28,0,.19,1)';
   // A crossfade already moves the two light-mode paintings. Keep them at
   // native scale and spend the frame budget on the foreground instead.
   const simple=day||economy;
   if(simple){
     camera=canvas.animate([
       {opacity:1},{opacity:0,offset:.16},{opacity:0,offset:.78},{opacity:1}
     ],{duration});
     if(!day)far=vista.animate([{transform:start,easing:rise},{transform:zoom(dest)}],{duration});
   }else{
     camera=vista.animate([
       {transform:start,easing:rise},
       {transform:'scale('+mid+')',offset:.405,easing:land},
       {transform:zoom(dest)}
     ],{duration});
   }
   const recede=dir<0;
   if(prepared){
     // Interpolate Z continuously through the peak in opacity. Matching
     // perspective on both ends avoids a freeze at the middle of a dive.
     const plane=z=>'perspective(900px) translateZ('+z+'px)';
     stream=trails.animate([
       carry?.opacity>.03 ? carry : {opacity:0,transform:plane(recede?470:-116)},
       {opacity:1,offset:.49},
       {opacity:0,transform:plane(recede?-116:470)}
     ],{duration:duration*.84,easing:'cubic-bezier(.38,.04,.56,1)'});
   }
   if(!simple&&!compact)far=canvas.animate([
     {opacity:1,transform:'scale(1)',easing:rise},
     {opacity:.27,transform:'scale('+(1+dir*.123)+')',offset:.38,easing:land},
     {opacity:1,transform:'scale(1)'}
   ],{duration});
   camera.onfinish=()=>{
     stopCamera();
     prev=0;
     wake();
   };
 }
 const reflections=Array.from({length:52},()=>[rand(),rand(),rand()*tau]);
 function water(t){
   for(const [x,y,ph] of reflections){
     const a=Math.pow(Math.max(0,Math.sin(ph+t*1.62)),4);
     if(a<.08)continue;
     const X=w*(.31+x*.39)+4*Math.sin(ph+t*.65),Y=h*((w<=h?.878:.831)+.093*y);
     const span=1+3.8*a;
     streak(X-span,Y,X+span,Y,day?'#ffffff':'#ffe1e2',a*(day?.69:.44),.83);
   }
 }
 let lastX='',lastY='',lastTranslate='',lastSample=0,missed=0,economy=false;
 function draw(t){
   raf=0;
   if(document.hidden||held||camera||(!dirty&&paused))return;
   // Use recent animation frame intervals rather than user-agent or device
   // identifiers. Degrade the extra parallax only, never the moving content.
   if(lastSample&&prev){
     const gap=t-lastSample;
     if(gap>0&&gap<180){
       missed=gap>24?Math.min(18,missed+3):Math.max(0,missed-1);
       if(missed>=12)economy=true;
       if(missed===0)economy=false;
     }
   }
   lastSample=t;
   const elapsed=prev?t-prev:16.67;
   const tracking=!ptr.away||Math.abs(ptr.x)+Math.abs(ptr.y)>.02||ripples.length;
   const step=economy?47:tracking&&!compact?15:32;
   if(!dirty&&elapsed<step){go();return}
   const dt=Math.min(.067,Math.max(0,elapsed)*.001);
   prev=t;dirty=false;
   if(!paused)clock+=dt;
   const gain=1-Math.exp(-dt*5);
   ptr.x+=(ptr.tx-ptr.x)*gain;ptr.y+=(ptr.ty-ptr.y)*gain;
   ptr.heat+=((ptr.away||paused?0:1)-ptr.heat)*(1-Math.exp(-dt*7.5));
   const x=compact||paused||Math.abs(ptr.x)<.001?0:ptr.x;
   const y=compact||paused||Math.abs(ptr.y)<.001?0:ptr.y;
   const pos=(!x&&!y)?'none':(-x*w*.011).toFixed(1)+'px '+(-y*h*.009).toFixed(1)+'px';
   if(pos!==lastTranslate){vista.style.translate=pos;lastTranslate=pos}
   if(target===0){
     const a=(-x*9).toFixed(1)+'px '+(-y*6).toFixed(1)+'px',b=(x*7).toFixed(1)+'px '+(y*5).toFixed(1)+'px';
     if(horizon&&lastX!==a){horizon.style.translate=a;lastX=a}
     if(foreground&&lastY!==b){foreground.style.translate=b;lastY=b}
   }
   ctx.clearRect(0,0,w,h);
   depth(clock);
   if(target===0)water(clock);
   current(clock);shootingStars(dt);
   ctx.globalAlpha=1;
   if(!paused)go();
 }
 function go(){if(!raf&&!document.hidden&&!held&&!camera)raf=requestAnimationFrame(draw)}
 function wake(){dirty=true;go()}
 function size(){
   const width=Math.max(1,innerWidth),height=Math.max(1,innerHeight);
   if(w===width&&h===height)return;
   w=width;h=height;compact=w<790;
   // Only the transparent dust buffer is capped. Type, photos, the background
   // painting and models keep their original resolution on Retina displays.
   dpr=Math.min(devicePixelRatio||1,compact?1.32:1.15,Math.sqrt(1120000/(w*h)));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   eye.aspect=w/h;eye.updateProjectionMatrix();f=h*.5*eye.projectionMatrix.elements[5];
   invalidate();wake();
 }
 function follow(e){
   if(held||paused||e.pointerType==='touch'&&camera)return;
   ptr.tx=2*e.clientX/w-1;ptr.ty=2*e.clientY/h-1;ptr.away=false;
   if(!camera&&trail.length<46)trail.push({x:e.clientX,y:e.clientY,t:clock,dx:rand()*24-12,dy:rand()*33-24});
 }
 addEventListener('pointermove',follow,{passive:true});
 addEventListener('pointerdown',e=>{
   if(held||paused||camera)return;
   follow(e);if(ripples.length<6)ripples.push({x:e.clientX,y:e.clientY,t:clock});
 },{passive:true});
 const leave=()=>{ptr.away=true;ptr.tx=ptr.ty=0};
 document.documentElement.addEventListener('pointerleave',leave);
 addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()});
 addEventListener('pointercancel',leave);
 let resizer=0;
 addEventListener('resize',()=>{if(!resizer)resizer=requestAnimationFrame(()=>{resizer=0;size()})});
 document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopCamera();leave()}
    else{prev=0;if(!prepared)invalidate();wake()}
 });
 window.spaceEngine={
   travel,
   hold(value){
     held=value;leave();
     if(held)stopCamera();
     else{prev=0;wake()}
   },
   setMotion(enabled){
     paused=!enabled;stopCamera();leave();ptr.x=ptr.y=ptr.heat=0;
     trail.length=ripples.length=shoots.length=0;
     if(enabled&&!prepared)invalidate();
     wake();
   }
 };
 vista.style.transform=zoom(target);size();
})();
