/* Karim Jr. Each path is in the approved drawing's 1254 × 1254 coordinate
   system. The wrist pivots at the bracelet. The pupils move behind the lenses. */
(() => {
  'use strict';
  if (!window.Path2D) return;
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  if (!c) return;
  canvas.setAttribute('aria-hidden','true');
  const art = new Image();
  const tau = Math.PI * 2;
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = x => {const v=clamp(x);return v*v*(3-2*v)};
  const body = new Path2D('M386 778 H462 Q487 790 512 755 L519 727 L556 713 Q616 731 683 721 H865 V1150 H386Z');
  const head = new Path2D('M354 246 H895 V699 L748 700 Q703 729 633 729 Q531 728 471 654 L354 655Z');
  const hand = new Path2D('M383 657 L466 657 Q482 656 492 693 Q508 680 519 699 L515 749 Q507 778 476 780 H383Z');
  const cuff = new Path2D('M453 793 Q437 745 474 733 Q513 716 540 747 Q562 786 534 812 Q482 850 453 793Z');
  const eyes = [
    {x:558,y:563,angle:.105,rx:35,ry:39,
     lid:new Path2D('M487 550 Q492 504 556 514 Q612 521 604 572 L598 586 Q588 602 546 598 Q497 595 487 550Z'),
     white:new Path2D('M502 557 Q516 520 565 528 Q609 538 587 593 Q552 598 517 588 Q502 578 502 557Z')},
    {x:719,y:583,angle:.142,rx:34,ry:38,
     lid:new Path2D('M677 568 Q693 527 743 542 Q785 552 787 602 Q766 631 716 618 Q669 609 677 568Z'),
     white:new Path2D('M687 576 Q707 533 747 559 Q788 588 752 617 Q723 617 694 607 Q683 595 687 576Z')}
  ];
  const oval = (x,y,rx,ry,color)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();
  };
  function fill(path,color,stroke,width=3) {
    c.fillStyle=color;c.fill(path);
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
  }
  function gradient(y1,y2,...colors){
    const g=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function drawPart(path,x,y,w,h){
    c.save();c.clip(path);c.drawImage(art,x,y,w,h,x,y,w,h);c.restore();
  }
  function rotate(x,y,angle){c.translate(x,y);c.rotate(angle);c.translate(-x,-y)}
  function eye({x,y,rx,ry,angle,white,lid},dx,dy,blink){
    // Separate highlights let the iris move without shifting the glasses.
    c.save();
    c.clip(white);
    c.fillStyle=gradient(y-37,y+28,'#af8285','#f8e9e9','#fff9f5');
    c.fillRect(x-68,y-50,136,100);
    c.translate(x+dx*15,y+dy*9);
    c.rotate(angle);
    oval(0,0,rx,ry,'#28131b');
    oval(0,0,rx-3.8,ry-4,gradient(-29,35,'#1d141f','#522516','#a34a22','#ffb84e'));
    oval(0,0,11,13,'#200f12');
    oval(-1,22,13,7.5,'#ffbc61');
    oval(-17,9,4,3,'#ffd182');
    oval(-4-dx*3,-20-dy*2,9.1,8.4,'#fffeff');
    oval(-20-dx*3,-5,4.7,4.4,'#fff4e2');
    c.restore();
    if(blink<.02)return;
    // The two lids meet along a single curve inside the glasses.
    c.save();c.clip(lid);c.translate(x+(x===558?-10:11),y);c.rotate(angle);
    const gap=1-blink, upper=70*gap, lower=51*gap;
    c.fillStyle=gradient(-48,36,'#f19b61','#ffbc81','#ffc08d');
    c.beginPath();c.moveTo(-72,-70);c.lineTo(72,-70);
    c.lineTo(72,23-upper);c.quadraticCurveTo(0,-26-upper,-72,23-upper);c.fill();
    c.beginPath();c.moveTo(-72,70);c.lineTo(72,70);
    c.lineTo(72,21+lower);c.quadraticCurveTo(0,-28+lower,-72,21+lower);c.fill();
    c.globalAlpha=ease(blink*2);
    c.lineCap='round';c.strokeStyle='#32191d';c.lineWidth=9;
    c.beginPath();c.moveTo(-42,8-upper);c.quadraticCurveTo(0,-12-upper,42,8-upper);c.stroke();
    c.restore();
  }

  // A bent forearm and curled hand resting at the chin during retrieval.
  const sleeve = new Path2D('M458 787 Q464 771 493 764 L541 704 Q565 692 597 750 L536 829 Q504 856 473 831 Q453 817 458 787Z');
  const knit = new Path2D('M515 728 Q555 727 581 774 L564 794 Q543 757 499 748Z');
  const fist = new Path2D('M532 726 L542 699 Q547 690 558 694 L582 705 L603 684 Q620 676 619 695 L593 734 Q585 755 571 759 Q539 756 532 726Z');
  function chin(){
    fill(sleeve,gradient(725,846,'#48414c','#32282f','#241b25'),'#1a131f',5);
    fill(knit,'#32272f','#1b121a',4);
    fill(fist,gradient(685,755,'#ffe0a9','#ffb572','#e77b49'),'#341920',4);
    c.strokeStyle='#bb613e';c.lineWidth=3;
    c.beginPath();c.moveTo(543,704);c.lineTo(564,713);c.moveTo(542,715);c.lineTo(555,721);c.stroke();
    for(let i=0;i<5;i++){
      const x=531+i*10,y=726+i*4+i*i*1.12;
      oval(x,y,7,7,'#1c131c');oval(x-2,y-2,2,2,'#f0dfcd');
    }
  }
  const star = new Path2D('M0 -1 Q.1 -.12 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.12 0 -1Z');
  function accent(path,x,y,r,color,angle=0){
    if(r<.5)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
    fill(path,color,'#fff9fd',.065);c.restore();
  }
  function draw(p){
    const scale=canvas.width/(active?800:620);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
    c.setTransform(scale,0,0,scale,0,0);
    if(!active){
      // Keep both launcher portraits facing forward, even during a blink.
      c.translate(-310,-224);
      c.drawImage(art,0,0);
      for(const iris of eyes)eye(iris,0,0,p.blink);
      return;
    }
    c.translate(-224,-203);
    c.lineJoin='round';
    c.save();
    c.translate(0,-p.lift);
    rotate(620,1110,p.lean);
    drawPart(body,390,711,458,438);
    // Concealed joint, revealed only when the wrist and head change angles.
    fill(cuff,gradient(741,815,'#40313a','#241b26'),'#19131d',4);
    oval(620,721,54,17,'#e9935b');
    c.save();
    c.translate(p.dx*7,4*p.dy+p.nod);
    rotate(617,721,p.tilt);
    drawPart(head,375,249,490,492);
    eye(eyes[0],p.dx,p.dy,p.blink);
    eye(eyes[1],p.dx,p.dy,Math.max(p.blink,p.wink));
    if(p.think>.02){
      c.save();c.globalAlpha=p.think;
      fill(new Path2D('M559 630 Q631 632 694 649 Q666 684 619 677 Q583 671 559 630'),gradient(635,677,'#ffb67c','#ffba7f'));
      c.lineCap='round';c.strokeStyle='#6d332d';c.lineWidth=5;
      c.beginPath();c.moveTo(600,651);c.quadraticCurveTo(621,661,646,657);c.stroke();
      c.restore();
    }
    c.restore();
    if(p.think>.35){
      c.save();rotate(496,800,(1-p.think)*-.91);chin();c.restore();
    }else{
      c.save();
      rotate(492,780,p.wave+p.think*1.1);
      drawPart(hand,384,653,144,130);
      c.restore();
    }
    c.restore();
    if(p.shine>0){
      accent(star,899,405,43*p.shine,'#ffe393',.12);
      accent(star,349,477,31*p.shine,'#b6efff',-.18);
      accent(star,943,495,22*p.shine,'#ffe696');
    }
  }

  // A single renderer moves between the two buttons and the open chat.
  const actor=$('#jr-avatar'),chatFace=$('.junior-face',actor),launcher=$('#ask .junior-face');
  let target=null,active=false,frame=0,blinkTimer;
  let action='idle', started=0, nextBlink=-Infinity, thought=0, prev=0;
  let pointer=null, dx=0,dy=0, rect;
  const lifespan={idle:0,hello:1510,wink:1050,answer:1000,think:Infinity};
  const inChat=()=>modal.open&&modal.dataset.section==='qa';
  const still=()=>!target||state.pause||document.hidden;
  function wake(){
    if(!frame&&!still()&&art.naturalWidth)frame=requestAnimationFrame(tick);
  }
  function blinkLater(first=false){
    clearTimeout(blinkTimer);
    if(still())return;
    blinkTimer=setTimeout(()=>{
      nextBlink=performance.now();wake();blinkLater();
    },first?1250+Math.random()*650:2450+Math.random()*2000);
  }
  function sync(){
    const open=inChat();
    const face=open?chatFace:!modal.open?launcher:
      modal.dataset.section==='study'?$('.case-jr .junior-face'):null;
    if(target===face&&active===open)return;
    active=open;
    target=face;
    canvas.remove();
    canvas.width=active?480:208;canvas.height=active?600:208;
    resetMotion();
  }
  function rest(){
    if(!target||!art.naturalWidth)return;
    if(canvas.parentElement!==target)target.append(canvas);
    draw({dx:0,dy:0,lean:0,lift:0,nod:0,tilt:0,think:0,blink:0,wink:0,wave:0});
  }
  function play(event){
    sync();
    if(!active||still())return;
    if(event==='think'&&action==='think')return;
    action=event;actor.dataset.pose=action;
    started=performance.now();prev=started;rect=null;
    if(event==='hello'||event==='idle')thought=0;
    if(event==='wink'){nextBlink=-Infinity;blinkLater()}
    wake();
  }
  function tick(now){
    frame=0;
    if(still())return;
    // Close in 85 ms, hold for 65 ms and open a little more slowly.
    const blinkAge=now-nextBlink;
    const blink=ease(blinkAge/85)*(1-ease((blinkAge-150)/125));
    if(blinkAge<275)wake();
    if(!active){draw({blink});return}
    const dt=Math.min(65,Math.max(1,now-prev));
    prev=now;
    const t=Math.max(0,now-started);
    if(t>=lifespan[action]&&action!=='idle'){action='idle';actor.dataset.pose='idle'}
    const answer=action==='answer';
    // Finish a quick glance up even if local search has already shown its answer.
    const thinking=action==='think'||(answer&&thought>.02&&t<250);
    const hello=action==='hello',wink=action==='wink';
    let x=0,y=0;
    if(pointer){
      if(!rect||t<320)rect=canvas.getBoundingClientRect();
      const vx=pointer.x-rect.left-rect.width*.5;
      const vy=pointer.y-rect.top-rect.height*.37;
      const d=Math.hypot(vx,vy,Math.max(36,rect.width*.4));
      x=vx/d;y=vy/d;
    }
    if(thinking){
      // Look between the dots of the thought bubble as the answer is prepared.
      x=.8*Math.cos(t*.0029);y=-.98+.18*Math.cos(t*.005);
    }
    const follow=1-Math.exp(-dt/65);
    dx+=(x-dx)*follow;dy+=(y-dy)*follow;
    thought+=Math.min(1,dt/110)*((thinking?1:0)-thought);
    if(thought<.003&&!thinking)thought=0;
    const a=lifespan[action]?clamp(t/lifespan[action]):0;
    const beat=Math.sin(Math.PI*a);
    const wave=hello||wink?Math.sin(a*tau*(hello?3:2.5))*beat:0;
    const glance=wink?ease((t-118)/96)*(1-ease((t-444)/120)):0;
    const reply=answer?Math.sin(a*tau*1.4)*beat:0;
    draw({
      dx,dy,blink,wink:glance,think:thought,
      lift:beat*(hello?14:0),
      lean:wave*.021,
      tilt:dx*.065+beat*(wink ? .125:-.077)+reply*.05+thought*(-.18+.046*Math.sin(t*.0035)),
      nod:reply*15+thought*(6+4*Math.sin(t*.005)),
      wave:wave*.47+beat*(wink?-.15:0),
      shine:(hello||answer||wink)?beat:0
    });
    if(action!=='idle'||thought||Math.abs(x-dx)+Math.abs(y-dy)>.002)wake();
  }
  function track(e){
    if(!active||still()||e.pointerType==='touch')return;
    pointer={x:e.clientX,y:e.clientY};rect=null;wake();
  }
  function leave(){pointer=null;wake()}
  function refreshBounds(){rect=null;wake()}
  actor.addEventListener('pointerenter',e=>{
    if(active&&!still()&&action!=='think'&&e.pointerType!=='touch')play('wink');
  });
  function resetMotion(){
    removeEventListener('pointermove',track);
    document.documentElement.removeEventListener('pointerleave',leave);
    removeEventListener('blur',leave);
    removeEventListener('resize',refreshBounds);
    document.removeEventListener('scroll',refreshBounds,true);
    if(frame)cancelAnimationFrame(frame);
    clearTimeout(blinkTimer);
    frame=0;pointer=rect=null;thought=dx=dy=0;nextBlink=-Infinity;
    action='idle';
    if(active)actor.dataset.pose=action;
    else delete actor.dataset.pose;
    if(!document.hidden)rest();
    if(still())return;
    blinkLater(true);
    if(!active)return;
    addEventListener('pointermove',track,{passive:true});
    document.documentElement.addEventListener('pointerleave',leave);
    addEventListener('blur',leave);
    addEventListener('resize',refreshBounds);
    document.addEventListener('scroll',refreshBounds,{passive:true,capture:true});
    if(modal.hasAttribute('data-thinking'))play('think');
  }
  // Escape, the Close button and project citations all leave the chat.
  const observer=new MutationObserver(sync);
  observer.observe(modal,{attributes:true,attributeFilter:['open','data-section']});
  observer.observe($('#study'),{childList:true});
  new MutationObserver(resetMotion).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',resetMotion);
  art.onload=()=>{rest();if(active)wake()};
  art.src='assets/karim-jr.webp?v=chibi';
  sync();
  window.jrMotion={play};
})();
