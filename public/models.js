/* Original interactive illustrations. They describe each project's subject.
   All coordinates are illustrative and no readings come from real devices.
   We project 3D paths using the same Three.js camera math on every device. */
(() => {
  'use strict';
  const T=window.THREE;
  if(!T)return;
  const tau=Math.PI*2, {sin,cos,pow,abs,exp}=Math;
  const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  let dispose=()=>{};
  window.stopModel=()=>dispose();
  window.mountModel=(host,id,accent)=>{
    dispose();
    const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d');
    const still=host.querySelector('.spin'),accent2='#82d8ff',white='#e6faff',warm='#ffbe84';
    const strokes=[],lights=[],signals=[];
    function path(points,alpha=.6,weight=.9,color=accent,filled=false){
      strokes.push({points:points.map(a=>new T.Vector3(...a)),alpha,weight,color,filled});
    }
    function bright(coords,r=2.2,c=white){lights.push({v:new T.Vector3(...coords),r,c})}
    function pulse(fn,c,offset=0){signals.push({fn,c,offset})}
    const cam=new T.PerspectiveCamera(30,1.55,.1,80);
    cam.position.set(0,0,11);cam.updateMatrixWorld();
    let yaw=0,tilt=0,direction=1;
    const ring=(x,ry,rz=ry,cy=0,cz=0)=>seq(60,u=>[x,cy+cos(u*tau)*ry,cz+sin(u*tau)*rz]);
    function fish(){
      yaw=-.24;tilt=.13;
      function body(t,a){
        const d=pow(Math.max(0,sin(Math.PI*t)),.68)*(.68+t*.67)+.16*pow(1-t,6);
        return [-1.77+t*4.55,.06+cos(a)*d*.85+sin(Math.PI*t)*.053,d*.53*sin(a)];
      }
      for(let i=0;i<33;i++){
        const t=i/33;
        path(seq(32,v=>body(t,v*tau)),.23+.28*pow(t,2),.86);
      }
      for(let k=0;k<24;k++)path(seq(50,t=>body(t,k*tau/24)),k%6===0?.94:.46,k%6===0?1.55:.9,k%6===0?white:accent);
      for(let i=0;i<480;i++){
        const v=body((i*.381966)%1,(i*.03777%1)*tau);
        bright(v,.62,i%9===0?white:accent);
      }
      // A forked caudal fin, then the dorsal, anal and paired pectoral fins.
      const tail=(s,v)=>[-1.73-v*(.86+.56*pow(abs(s),1.42)),.06+s*(.142+.96*v),v*.1*cos(s*3)];
      for(let k=0;k<=19;k++)path(seq(18,v=>tail(k/9.5-1,v)),.78,1);
      for(let i=0;i<=8;i++)path(seq(22,v=>tail(v*2-1,i/8)),i===8?.94:.42,.86);
      function fin(a,b,n=13){
        path(seq(n,a),.9,1.2);path(seq(n,b),.8,1.2);
        for(let i=0;i<=n;i++)path([a(i/n),b(i/n)],.63,.95);
      }
      fin(t=>body(.23+.43*t,0),t=>[-1.38+2.65*t,.85+.28*sin(t*Math.PI)+.46*t,.05],18);
      fin(t=>body(.18+.24*t,Math.PI),t=>[-1.49+t*1.42,-.76-.3*sin(t*2.54),.07],10);
      for(const side of [1,-1]){
        const tip=side*.441;
        fin(t=>[1.16,-.24+t*.32,tip],t=>[.15+.31*t,-.64+.25*t,side*(.92+.08*sin(t*3))],9);
        path(seq(18,t=>[1.41+.3*(2*t-1)**2,t*1.41-.58,side*(.46-.2*(2*t-1)**2)]),.96,1.5,white);
        path(seq(36,u=>[2.14+.138*cos(u*tau),.314+.136*sin(u*tau),side*.392]),1,1.4,white);
        bright([2.14,.314,side*.395],3.4,white);
        path([[2.77,.07,0],[2.56,-.042,side*.17],[2.25,-.012,side*.27]],.96,1.46,white);
      }
      for(let j=-2;j<=2;j++){
        const points=seq(60,t=>[6.5*(t-.5),-1.55+.06*sin(11*t+j*.93),j*.52]);
        path(points,.26,.94,accent2);
      }
    }
    function motor(){
      yaw=-.61;tilt=.28;
      function box(x,y,z,w,h,d,a=.75){
        const edge=side=>[[x-w,y-h,z+d*side],[x+w,y-h,z+d*side],[x+w,y+h,z+d*side],[x-w,y+h,z+d*side],[x-w,y-h,z+d*side]];
        for(const side of [1,-1])path(edge(side),a,1.1);
        for(let i=0;i<4;i++)path([edge(1)[i],edge(-1)[i]],a,1);
      }
      function barrel(x1,x2,r,lines=18,shade=accent,lum=.62){
        path(ring(x1,r),lum,1.25,shade);
        path(ring(x2,r),lum,1.35,shade);
        for(let k=0;k<lines;k++){
          const a=k*tau/lines,y=r*cos(a),z=r*sin(a);
          path([[x1,y,z],[x2,y,z]],lum*.6,.9,shade);
        }
      }
      barrel(-2.35,-1.95,1.01,28);
      barrel(-2.25,-1.73,1.11,20);
      barrel(-1.76,1.16,1.025,32,accent,.53);
      for(let i=0;i<27;i++){
        const a=i*tau/27;
        path([[-1.76,1],[-1.62,1.18],[.93,1.18],[1.14,1]].map(([x,r])=>[x,r*cos(a),r*sin(a)]),.76,.97);
      }
      for(let k=0;k<13;k++)path(ring(-1.54+k*.215,.87),.49,1.2,warm);
      for(let k=0;k<6;k++)path(ring(-2.3+k*.085,1.045),.41,.84);
      barrel(.97,1.27,1.188,32,white,.7);
      barrel(1.28,1.52,1.03,18);
      barrel(1.54,1.9,.59,18,accent,.85);
      barrel(1.9,2.03,.44,20,white);
      barrel(2.04,3.02,.266,12,accent,.98);
      path(ring(3.025,.175),.98,1.25,white);
      for(let k=0;k<8;k++){
        const a=k*tau/8;
        const p=r=>[1.54,r*cos(a),r*sin(a)];
        path([p(.62),p(1.02)],.95,1.6,white);
        path(ring(1.54,.08,.08,.87*cos(a),.87*sin(a)),.93,1.1,white);
        bright(p(.87),1.55);
      }
      path(ring(1.54,.739),.87,1.48);
      box(-.33,1.305,0,.67,.215,.57);
      box(-.33,1.59,0,.74,.063,.62);
      for(const side of [-1,1]){
        box(-.2,-1.24,side*.79,1.62,.087,.29);
        for(const x of [-1.12,.58])box(x,-.98,side*.72,.21,.2,.14,.56);
      }
      for(let j=0;j<3;j++)pulse(t=>[-1.61+t*2.9,.89*cos(t*tau*3),.89*sin(t*tau*3)],warm,j/3);
    }
    function river(){
      yaw=-.49;tilt=.52;
      const bend=z=>.68*sin(z*1.65-.2)+.22*sin(z*2.7);
      function ground(x,z){
        const q=Math.max(0,abs(x-bend(z))-.21);
        return -.82+(1-exp(-q*q*.91))*(.5+.16*sin(x*2.25+z*1.7)+.18*cos(3.32*z-.65*x)+.44*exp(-.69*((x+1.3)**2+(z+1.55)**2))+.094*sin(6*x+3.87*z));
      }
      for(let k=0;k<=41;k++){
        const z=k/41*4.16-2.08;
        path(seq(74,t=>{const x=t*5.98-2.99;return [x,ground(x,z),z]}),k%4?.43:.78,k%4?.82:1.13);
      }
      for(let k=0;k<=31;k++){
        const x=k/31*5.98-2.99;
        path(seq(49,t=>{const z=t*4.16-2.08;return [x,ground(x,z),z]}),.25,.84);
      }
      for(let j=-3;j<=3;j++){
        const stream=t=>{const z=t*4.16-2.08;return [bend(z)+j*.068,-.742,z]};
        path(seq(64,stream),abs(j)===3?.95:.6,1.25,accent2);
        if(j===0)for(let k=0;k<4;k++)pulse(stream,white,k/4);
      }
      function station(x,z){
        const y=ground(x,z),h=1.22;
        const point=(a,k)=>[x+(.177*(1-k)+.03)*cos(a*tau/3),y+h*k,z+(.177*(1-k)+.03)*sin(a*tau/3)];
        for(let a=0;a<3;a++){
          path([point(a,0),point(a,1)],.93,1.34,white);
          for(let j=0;j<4;j++)path([point(a,j/4),point(a+1,(j+1)/4)],.83,1.11);
        }
        const top=[x,y+h+.2,z];
        path([point(0,1),top],1,1.44,white);bright(top,3);
        for(const r of [.185,.31,.44]){
          path(seq(48,t=>[x+r*cos(t*tau),top[1],z+r*sin(t*tau)]),.73-r,.98,accent2);
        }
        return top;
      }
      const a=station(-1.89,.24),b=station(1.54,-.49);
      const arc=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])+.75*sin(t*Math.PI),a[2]+t*(b[2]-a[2])];
      path(seq(40,arc),.82,1.36,accent2);pulse(arc,white);pulse(arc,white,.5);
    }
    if(id==='aquasphere')fish();else if(id==='motoguard')motor();else river();

    let drag=null,t=0,prev=0,af=0,active=!state.pause;
    const initial=[yaw,tilt],projection=new T.Matrix4(),rotation=new T.Matrix4(),v=new T.Vector3();
    function paint(now){
      af=0;
      if(!host.isConnected||host.hidden||document.hidden)return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(2.25,window.devicePixelRatio||1.5);
      const W=Math.round(w*ratio),H=Math.round(h*ratio);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      if(active&&!drag)t+=Math.min(64,now-prev)/1000;
      prev=now;
      const ambient=active && !drag ? .145*sin(.55*t)*direction:0;
      const scale=Math.min(w/462,h/297);
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
      ctx.lineJoin='round';ctx.lineCap='round';
      rotation.makeRotationFromEuler(new T.Euler(tilt,yaw+ambient,0,'XYZ'));
      cam.aspect=w/h;cam.position.z=Math.max(11,16.5/cam.aspect);cam.updateProjectionMatrix();cam.updateMatrixWorld();
      projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(rotation);
      for(const l of strokes){
        ctx.beginPath();ctx.globalAlpha=l.alpha;ctx.strokeStyle=l.color;ctx.lineWidth=l.weight*scale;
        for(let i=0;i<l.points.length;i++){
          v.copy(l.points[i]).applyMatrix4(projection);
          const x=w*(.5+.5*v.x),y=h*(.51-.5*v.y);
          if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        }
        ctx.stroke();
      }
      function dot(point,r,c){
        v.copy(point).applyMatrix4(projection);
        const x=w*(.5+.5*v.x),y=h*(.51-.5*v.y);
        ctx.fillStyle=c;
        if(r>1.6){
          ctx.globalAlpha=.13;ctx.beginPath();ctx.arc(x,y,scale*r*3.35,0,tau);ctx.fill();
          ctx.globalAlpha=.22;ctx.beginPath();ctx.arc(x,y,scale*r*1.83,0,tau);ctx.fill();
        }
        ctx.globalAlpha=.96;ctx.beginPath();ctx.arc(x,y,scale*r,0,tau);ctx.fill();
      }
      ctx.globalCompositeOperation='lighter';
      for(const b of lights)dot(b.v,b.r,b.c);
      for(const s of signals)dot(new T.Vector3(...s.fn((s.offset+t*.24)%1)),2.7,s.c);
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      if(active&&!drag)af=requestAnimationFrame(tick);
    }
    function tick(n){if(n-prev>=32)paint(n);else af=requestAnimationFrame(tick)}
    function refresh(){if(af)cancelAnimationFrame(af);prev=performance.now();af=requestAnimationFrame(paint)}
    const constrain=a=>Math.max(-1.17,Math.min(1.17,a));
    function setActive(v){
      if(active&&!v)yaw+=.145*sin(.55*t)*direction;
      active=v;t=0;
      still.innerHTML=icon(active?'pause':'resume');
      still.setAttribute('aria-label',active?'Pause illustration':'Animate illustration');
      still.title=still.ariaLabel;refresh();
    }
    function reset(){yaw=initial[0];tilt=initial[1];t=0;refresh()}
    still.onclick=()=>setActive(!active);
    host.querySelector('.reset-angle').onclick=reset;
    canvas.onpointerdown=e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      setActive(false);
      canvas.setPointerCapture(e.pointerId);
      drag=[e.clientX,e.clientY,yaw,tilt,e.pointerId];canvas.classList.add('turning');
    };
    canvas.onpointermove=e=>{
      if(!drag||drag[4]!==e.pointerId)return;
      yaw=drag[2]+(e.clientX-drag[0])*5.8/canvas.clientWidth;
      tilt=constrain(drag[3]+(e.clientY-drag[1])*3.1/canvas.clientHeight);refresh();
    };
    canvas.onlostpointercapture=()=>{drag=null;canvas.classList.remove('turning');refresh()};
    canvas.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Home'].includes(e.key))return;
      setActive(false);e.preventDefault();e.stopPropagation();
      if(e.key==='Home'){reset();return}
      if(e.key==='ArrowUp'||e.key==='ArrowDown')tilt=constrain(tilt+(e.key==='ArrowDown'?.14:-.14));
      else yaw+=e.key==='ArrowRight'?.19:-.19;
      refresh();
    };
    const resize=new ResizeObserver(refresh);
    resize.observe(canvas);document.addEventListener('visibilitychange',refresh);
    setActive(active);
    dispose=()=>{
      cancelAnimationFrame(af);resize.disconnect();
      document.removeEventListener('visibilitychange',refresh);
      dispose=()=>{};
    };
  };
})();
