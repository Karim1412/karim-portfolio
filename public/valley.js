/* The camera moves through a volume of luminous dust. The mountain painting
   sits at infinity. All foreground points use perspective projection. */
(() => {
 'use strict';
 const root=document.documentElement, lamp=$('#lamp'), vista=$('#vista'), canvas=$('#space');
 const horizon=$('#bio .sky-lines'), foreground=$('#bio .near-light');
 const ctx=canvas.getContext('2d'), T=window.THREE, pi=Math.PI, tau=2*pi;
 const unit=u=>Math.max(0,Math.min(1,u)), smooth=u=>u*u*(3-2*u);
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
   wake();
 };
 if(!ctx||!T)return;
 const eye=new T.PerspectiveCamera(49,1,.1,150);
 let w,h,dpr,compact,f,raf=0,clock=0,prev=0,paused=state.pause,held=modal.open,dirty=true;
 let at=state.chapter,start=at,target=at,flight=1,began=-2000;
 const ptr={x:0,y:0,tx:0,ty:0,heat:0,away:true};
 const trail=[],ripples=[],shoots=[];
 let seed=91432;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const field=Array.from({length:1600},()=>[rand()-.5,rand()-.5,rand()*94,rand()*tau,.4+rand()*.7]);
 const anchors=Array.from({length:94},()=>[rand(),rand()*.8+.045,rand()*tau,.4+rand()*.72]);
 const color=['#fdfaff','#d3b8ff','#9be7ff','#ffe1bd'];
 function point(x,y,r,c,a){
   ctx.globalAlpha=unit(a);ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
 }
 function light(x,y,r,c,a){
   if(a<.002)return;
   const gr=ctx.createRadialGradient(x,y,0,x,y,r);
   gr.addColorStop(0,c);gr.addColorStop(1,c+'00');
   ctx.globalAlpha=unit(a);ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function streak(x,y,x1,y1,c,a,weight=1){
   ctx.globalAlpha=unit(a);ctx.lineWidth=weight;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();
 }
 function depth(clock,speed,dir){
   const length=94,travel=at*55+clock*.38;
   const x0=w*.5+Math.sin(at*tau)*w*.045,y0=h*(.49+Math.sin(at*pi)*.1);
   eye.position.set(ptr.x*1.18+Math.sin(at*tau)*2.5,-ptr.y*.8+Math.sin(at*pi)*3,-travel);
   eye.rotation.z=Math.sin(flight*pi*2)*.052*dir;
   const roll=Math.cos(eye.rotation.z),swing=Math.sin(eye.rotation.z);
   const count=compact?880:field.length;
   for(let i=0;i<count;i++){
     const [a,b,z0,t,r]=field[i],z=(z0+eye.position.z%length+length)%length;
     if(z<1.2)continue;
     const k=f/z,dx=(a*104*eye.aspect-eye.position.x+.47*Math.sin(t+clock*.34))*k,dy=(b*104+eye.position.y+.48*Math.sin(t-clock*.26))*k;
     const x=x0+dx*roll-dy*swing,y=y0+dy*roll+dx*swing;
     if(x<-30||y<-30||x>w+30||y>h+30)continue;
     const edge=unit(Math.hypot(dx/w,dy/h)*2.35), fade=unit(z*.11)*unit((length-z)*.06);
     const strength=(.52+.38*Math.sin(clock*1.3+t))*(.24+edge*.6)*r;
     const luma=fade*unit((day?.34:.87)*strength+speed*.65)*(y>h*.83?.44:1);
     const rad=Math.min(2.65,.36+r*k*.038);
     const col=day?(i%4?'#ffffff':'#776bcc'):color[i%4];
     if(speed>.01){
       const amount=Math.min(.61,6.1/z)*dir*speed;
       streak(x,y,x-(x-x0)*amount,y-(y-y0)*amount,col,luma*.91,rad*(.5+speed*.4));
     }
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

 // A short pass above the lake. Sparks on each side follow the same camera
 // as the dust, but cross the focal plane much closer to the viewer.
 const sparks=Array.from({length:140},(_,i)=>{
   const phase=rand()*tau, radius=1+rand()*3;
   return {x:Math.cos(phase)*radius,y:Math.sin(phase)*radius,z:rand()*26,hue:i%4};
 });
 function pass(p,speed,dir){
   const u=dir===1?p:1-p;
   const threshold=compact?75:sparks.length;
   for(let i=0;i<threshold;i++){
     const pt=sparks[i],z=pt.z+4-26*u;
     if(z<1.3)continue;
     const u0=f/z,u1=f/(z+dir*speed*.82);
     const x=pt.x*eye.aspect,y=pt.y;
     const a=unit(speed*2)*unit(1.1-z/17)*unit((z-1.1)/3);
     if(a<.01)continue;
     const c=day?['#877fd4','#ffffff','#989bee','#ffffff'][pt.hue]:color[pt.hue];
     streak(.5*w+x*u0,.5*h+y*u0,.5*w+x*u1,.5*h+y*u1,c,.58*a,1.2);
     light(.5*w+x*u0,.5*h+y*u0,6,c,.45*a);
   }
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
 function draw(t){
   raf=0;
   if(document.hidden||held||(!dirty&&paused))return;
   if(!dirty&&flight>=1&&t-prev<(compact?33:24)){go();return}
   const dt=Math.min(.058,(t-prev||16)*.001);
   prev=t;dirty=false;
   if(!paused)clock+=dt;
   ptr.x+=(ptr.tx-ptr.x)*.105;ptr.y+=(ptr.ty-ptr.y)*.105;
   ptr.heat+=((ptr.away||paused?0:1)-ptr.heat)*.16;
   flight=paused?1:unit((t-began)/940);
   const p=smooth(flight),power=Math.sin(p*pi)**2,dir=target<start?-1:1;
   at=start+(target-start)*p;
   ctx.clearRect(0,0,w,h);
   const zoom=1+.018*at+.32*power;
   vista.style.transform='translate3d('+(-ptr.x*w*.011)+'px,'+(-ptr.y*h*.009)+'px,0) scale('+zoom+')';
   // The two luminous trails straddle the portrait. Keep the photograph itself steady.
   if(target===0){
     const x=compact||paused?0:ptr.x,y=compact||paused?0:ptr.y;
     horizon.style.translate=(-x*9).toFixed(1)+'px '+(-y*6).toFixed(1)+'px';
     foreground.style.translate=(x*7).toFixed(1)+'px '+(y*5).toFixed(1)+'px';
   }
   depth(clock,power,dir);
   if(target===0&&flight===1)water(clock);
   if(power>.02){
      pass(p,power,dir);
      light(w*.5,h*.5,Math.max(w,h)*.68,day?'#ffffff':'#7c90ff',power*.31);
      for(let i=0;i<10;i++){
        const z=((i*.1+p*dir)+2)%1;
        const rad=.18*h/(1.12-z);
        const x=w*.5+Math.cos(i*4.6)*rad*.85,y=h*.5+Math.sin(i*4.6)*rad*.85;
        light(x,y,rad*.63,i%2?'#8bd7ff':'#c99bff',.14*power*Math.sin(z*pi));
      }
   }
   current(clock);shootingStars(dt);
   ctx.globalAlpha=1;
   if(!paused)go();
 }
 function go(){if(!raf&&!document.hidden&&!held)raf=requestAnimationFrame(draw)}
 function wake(){dirty=true;go()}
 function size(){
   w=innerWidth;h=innerHeight;compact=w<790;
   dpr=Math.min(devicePixelRatio||1,compact?1.4:1.6);
   canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
   eye.aspect=w/h;eye.updateProjectionMatrix();f=h*.5*eye.projectionMatrix.elements[5];
   wake();
 }
 function follow(e){
   if(held||paused)return;
   ptr.tx=2*e.clientX/w-1;ptr.ty=2*e.clientY/h-1;ptr.away=false;
   if(trail.length<46)trail.push({x:e.clientX,y:e.clientY,t:clock,dx:rand()*24-12,dy:rand()*33-24});
 }
 addEventListener('pointermove',follow,{passive:true});
 addEventListener('pointerdown',e=>{
   if(held||paused)return;
   follow(e);if(ripples.length<6)ripples.push({x:e.clientX,y:e.clientY,t:clock});
 },{passive:true});
 const leave=()=>{ptr.away=true;ptr.tx=ptr.ty=0};
 document.documentElement.addEventListener('pointerleave',leave);
 addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()});
 addEventListener('resize',size);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
 window.spaceEngine={
   travel(dest,instant){start=at;target=dest;began=performance.now()-(instant?1200:0);flight=instant?1:0;wake()},
   hold(value){held=value;leave();if(!held)wake()},
   setMotion(enabled){paused=!enabled;leave();trail.length=ripples.length=0;wake()}
 };
 size();
})();
