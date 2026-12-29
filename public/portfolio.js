'use strict';
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const one=$,when=(selector,name,fn)=>$(selector).addEventListener(name,fn);
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const safe=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const tags=arr=>'<ul class="tags">'+arr.map(value=>'<li>'+safe(value)+'</li>').join('')+'</ul>';
const blank=' target="_blank" rel="noopener noreferrer"';
const modal=$('#viewer'),pane=$('#viewer-body'),panels=$$('.scene');
const labels=['Home','Projects','Experience','Skills','Education','IEEE','Contact'];
const state={chapter:0,slide:0,pause:matchMedia('(prefers-reduced-motion: reduce)').matches,skill:0};
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{
  state.pause=e.matches;updateMotion();
});
const nav=$('#nav'),motion=$('#motion'),toggle=$('#menu-toggle');
let wheelTime=0,lastEnter=-2000,gesture=null,fromCatalog=false,returnFocus=null;
function menu(open) {
  nav.classList.toggle('expanded',open);
  toggle.ariaExpanded=String(open);
  toggle.ariaLabel=open?'Close navigation':'Open navigation';
  toggle.innerHTML=icon(open?'close':'menu');
}
toggle.onclick=()=>menu(!nav.classList.contains('expanded'));
function updateMotion(){
  if(state.pause)finishDive();
  document.body.classList.toggle('still',state.pause);
  motion.innerHTML=icon(state.pause?'resume':'pause');
  motion.title=state.pause?'Enable motion':'Pause motion';
  motion.setAttribute('aria-label',motion.title);
  window.spaceEngine?.setMotion(!state.pause);
}
motion.onclick=()=>{state.pause=!state.pause;updateMotion()};
$('#rail').innerHTML=panels.map((p,i)=>'<a href="#'+p.id+'" aria-label="'+labels[i]+'"><span>'+labels[i]+'</span></a>').join('');
for(const a of $$('.skip,#nav a,#rail a,.bar a.button,.actions a[href^="#"],.logo')){
  a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    const i=panels.findIndex(p=>p.id===a.hash.slice(1));
    if(i>=0){e.preventDefault();move(i)}
  });
}
document.addEventListener('click',e=>{if(nav.classList.contains('expanded') && !e.composedPath().includes(toggle))menu(false)});
const route=(hash,replace)=>{if(location.hash!==hash)try{history[replace?'replaceState':'pushState'](null,'',hash)}catch{}};
// Only the two visible sections need layers. Keep the browser in charge of
// interpolation and hand a new click the current pose if it interrupts a dive.
let dive=null,initialized=false;
const restPose={opacity:1,transform:'translate3d(0,0,0) scale(1)'};
const narrowJourney=matchMedia('(max-width: 790px)');
const navLinks=$$('#nav a,#rail a,.head-actions a');
const privacy=$('#kt-privacy');
function finishDive(){
  if(!dive)return;
  const {outgoing,incoming,exit,entry}=dive;
  dive=null;
  entry.onfinish=null;
  exit?.cancel();
  entry.cancel();
  outgoing.removeAttribute('data-flying');
  incoming.removeAttribute('data-flying');
}
function pose(panel){
  const style=getComputedStyle(panel);
  return {opacity:Number(style.opacity),transform:style.transform==='none'?restPose.transform:style.transform};
}
function fly(outgoing,incoming,dir,duration,from,to){
  const compact=narrowJourney.matches;
  const shift=compact?2.5:3.5,drift=compact ? .155 : .21;
  const exitPose={opacity:0,transform:'translate3d(0,'+(-dir*shift)+'%,0) scale('+(1+dir*drift)+')'};
  const approach={opacity:0,transform:'translate3d(0,'+(dir*shift)+'%,0) scale('+(1-dir*drift)+')'};
  const returning=to&&to.opacity>.025;
  outgoing.setAttribute('data-flying','');
  incoming.setAttribute('data-flying','');
  // Visibility and hit testing stay out of the animated keyframes.
  const exit=outgoing===incoming?null:outgoing.animate([from,exitPose],{
    duration:duration*.386,easing:'cubic-bezier(.40,.02,.68,.62)'});
  const entry=incoming.animate([returning?to:approach,restPose],{
    delay:returning?0:duration*.37,duration:duration*(returning?1:.63),
    fill:'backwards',easing:'cubic-bezier(.16,.71,.26,1)'});
  dive={outgoing,incoming,entry,exit};
  entry.onfinish=()=>{if(dive?.entry===entry)finishDive()};
}
function move(dest,track=true,instant=false){
  if(!Number.isInteger(dest)||dest<0||dest>=panels.length)return;
  if(modal.open)modal.close();
  if(nav.classList.contains('expanded'))menu(false);
  const old=state.chapter,incoming=panels[dest];
  if(!instant&&old===dest){
    if(track)route('#'+incoming.id,false);
    incoming.scrollTo({top:0,behavior:state.pause?'instant':'smooth'});
    return;
  }
  const animate=!instant&&!state.pause&&!document.hidden&&typeof incoming.animate==='function';
  const direction=dest>old?1:-1;
  let outgoing=panels[old],from=restPose,to;
  const duration=animate?(narrowJourney.matches?600:700):0;
  if(dive){
    // Read at most two visual poses, only on intentional interruption.
    if(animate){
      const a=pose(dive.outgoing),b=pose(dive.incoming);
      if(incoming===dive.outgoing)to=a;
      if(a.opacity>b.opacity){outgoing=dive.outgoing;from=a}else from=b;
    }
    finishDive();
  }
  if(track)route('#'+incoming.id,false);
  state.chapter=dest;
  gesture=null;
  document.body.dataset.section=incoming.id;
  // On initial routing set up the other panels once. From then on only the
  // departing and arriving panels change accessibility or layout state.
  function activate(el,active){
    el.classList.toggle('current',active);
    el.inert=!active;
    el.setAttribute('aria-hidden',String(!active));
  }
  if(!initialized){
    for(const el of panels){el.tabIndex=-1;activate(el,el===incoming)}
    initialized=true;
  }else if(dest!==old){
    activate(panels[old],false);activate(incoming,true);
  }
  for(const link of navLinks){
    if(link.hash==='#'+incoming.id)link.setAttribute('aria-current','page');
    else if(link.hasAttribute('aria-current'))link.removeAttribute('aria-current');
  }
  $('#advance span').textContent=dest===0?(matchMedia('(pointer:coarse)').matches?'Swipe up':'Scroll to explore'):dest===panels.length-1?'Back to home':'Next · '+labels[dest+1];
  if(animate)fly(outgoing,incoming,direction,duration,from,to);
  window.spaceEngine?.travel(dest,duration);
  incoming.scrollTop=0;
  if(!instant){
    lastEnter=performance.now();
    incoming.focus({preventScroll:true});
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishDive()});
function hasRoom(panel,dir){
  return dir>0 ? panel.scrollTop+panel.clientHeight < panel.scrollHeight-3 : panel.scrollTop>3;
}
function advance(dir){
  const p=panels[state.chapter];
  if(hasRoom(p,dir)){p.scrollBy({top:p.clientHeight*.71*dir,behavior:state.pause?'instant':'smooth'});return}
  move(state.chapter+dir);
}
$('#advance').onclick=()=>move((state.chapter+1)%panels.length);
// One turn per wheel gesture. Consume the deceleration following a swipe,
// including when native scrolling has only just reached the end of a panel.
let wheelDir=0,wheelTotal=0,wheelUsed=false,priorDelta=0;
window.addEventListener('wheel',e=>{
  if(privacy?.open||modal.open||e.ctrlKey||e.metaKey||e.shiftKey||nav.classList.contains('expanded'))return;
  const mode=e.deltaMode,delta=e.deltaY;
  if(!delta||Math.abs(delta)<Math.abs(e.deltaX))return;
  const dir=Math.sign(delta),now=performance.now(),stamp=e.timeStamp||now;
  // Event timestamps remain ordered even if a long raster pass delayed dispatch.
  const gap=stamp-wheelTime,opposite=wheelDir&&dir!==wheelDir;
  const amount=Math.abs(delta)*(mode===1?16:mode===2?innerHeight:1);
  const fresh=gap>170||!wheelDir||opposite||(priorDelta<5&&amount>23&&now-lastEnter>420);
  if(fresh){
    wheelTotal=0;
    // Consume the whole tail, even when its first sample landed mid-dive.
    wheelUsed=now-lastEnter<(state.pause?90:opposite?130:360);
  }
  wheelDir=dir;wheelTime=stamp;priorDelta=amount;
  if(wheelUsed)return;
  if(hasRoom(panels[state.chapter],dir)){wheelUsed=true;return}
  wheelTotal+=amount;
  if(wheelTotal<14)return;
  wheelUsed=true;
  move(state.chapter+dir);
},{passive:true});
document.addEventListener('touchstart',e=>{
  gesture=null;
  if(privacy?.open||e.touches.length!==1||modal.open||nav.classList.contains('expanded'))return;
  const point=e.touches[0],p=panels[state.chapter];
  gesture={x:point.clientX,y:point.clientY,down:hasRoom(p,1),up:hasRoom(p,-1),gallery:!!e.target.closest('#belt')};
},{passive:true});
document.addEventListener('touchcancel',()=>{gesture=null},{passive:true});
document.addEventListener('touchend',e=>{
  const start=gesture;gesture=null;
  if(!start||privacy?.open||modal.open||e.touches.length||!e.changedTouches.length)return;
  const dx=start.x-e.changedTouches[0].clientX,dy=start.y-e.changedTouches[0].clientY;
  if(start.gallery&&Math.abs(dx)>43&&Math.abs(dx)>Math.abs(dy)*1.25){slide(state.slide+Math.sign(dx));return}
  if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx)*1.18&&!(dy>0?start.down:start.up))move(state.chapter+Math.sign(dy));
},{passive:true});
window.addEventListener('keydown',e=>{
  if(privacy?.open||modal.open||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){if(nav.classList.contains('expanded')){menu(false);toggle.focus()}return}
  if(nav.classList.contains('expanded'))return;
  if(e.key==='Home'||e.key==='End'){move(e.key==='Home'?0:panels.length-1);e.preventDefault();return}
  if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)){
    e.preventDefault();if(!e.repeat||performance.now()-lastEnter>700)advance(e.key.endsWith('Down')?1:-1);
  }
  if(state.chapter===1 && ['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();slide(state.slide+(e.key==='ArrowLeft'?-1:1));
  }
});
// The gallery and index share the same order and project count.
function card(p,i){
  const shape=p.cover||(p.workflow?'wide':'square');
  return '<article class="project '+shape+'" style="--hue:'+p.hue+'" data-id="'+i+'">'+
   '<div class="cover"><img decoding="async" width="544" height="300" draggable="false" alt="'+safe(p.alt||'')+'" src="assets/'+p.id+'.webp"></div>'+
   '<div class="caption"><div class="topic">'+safe(p.industry||p.area)+'</div><h3>'+safe(p.name)+'</h3><p>'+safe(p.summary)+'</p>'+
   '<div class="card-actions"><button class="button project-open" data-details="'+i+'" aria-label="Explore '+safe(p.name)+'">Project details '+icon('plus')+'</button>'+
   '<span class="hint">'+icon(p.video?'play':p.live?'play':p.workflow?'cube':p.file?'github':'sound')+(p.video?'Video demo':p.live?'Live app':p.workflow?'3D view':p.file?'Code':'Audio example')+'</span></div></div></article>';
}
const belt=$('#belt');
$('#open-index span').textContent='All '+work.length+' projects';
belt.innerHTML=work.map(card).join('');
const cards=$$('.project');
$('#position').innerHTML=work.map((p,i)=>'<button data-select="'+i+'" title="'+p.name+'" aria-label="Show '+p.name+'"></button>').join('');
function slide(n){
  const onCard=belt.contains(document.activeElement);
  if(onCard)document.activeElement.blur();
  state.slide=(n+work.length)%work.length;
  cards.forEach((el,i)=>{
    let gap=i-state.slide;
    if(gap>work.length/2)gap-=work.length;
    else if(gap<-work.length/2)gap+=work.length;
    el.dataset.slot=gap;
    el.setAttribute('aria-hidden',gap!==0?'true':'false');
    $('button',el).tabIndex=gap===0?0:-1;
    el.style.zIndex=String(work.length-Math.abs(gap));
    const dot=$('[data-select="'+i+'"]');
    dot.setAttribute('aria-pressed',String(i===state.slide));
  });
  $('#project-status').textContent=work[state.slide].name+', '+(state.slide+1)+' of '+work.length;
  if(onCard)$('button',cards[state.slide]).focus({preventScroll:true});
  $('#projects').style.setProperty('--aura',work[state.slide].hue);
}
slide(0);
// Decode just the first three visible covers ahead of the first dive. The
// images already exist in the gallery. Do not hold up navigation or preload
// any of the external videos.
function warmGallery(){
  if(document.hidden||navigator.connection?.saveData||state.chapter===1)return;
  for(const el of cards){
    const img=$('img',el);
    if(Math.abs(+el.dataset.slot)<=1&&img.decode)img.decode().catch(()=>{});
  }
}
if('requestIdleCallback' in window)window.requestIdleCallback(warmGallery,{timeout:1400});
else setTimeout(warmGallery,400);
let dragX=null,blockClick=false;
belt.onpointerdown=e=>{if(e.pointerType==='mouse')dragX=e.clientX};
window.addEventListener('pointerup',e=>{
  if(dragX===null)return;
  const dx=dragX-e.clientX;
  dragX=null;
  if(Math.abs(dx)>40){slide(state.slide+Math.sign(dx));blockClick=true;setTimeout(()=>blockClick=false,120)}
});
belt.onclick=e=>{
  if(blockClick)return;
  const card=e.target.closest('.project');if(!card)return;
  const i=Number(card.dataset.id);
  if(i!==state.slide){$('button',card).blur();slide(i)}else openProject(i,false);
};
$('#position').onclick=e=>{const btn=e.target.closest('[data-select]');if(btn)slide(+btn.dataset.select)};
$('#prev-work').onclick=()=>slide(state.slide-1);
$('#next-work').onclick=()=>slide(state.slide+1);
// Keep the four roles together. Details open independently of the chapter height.
const jobList=$('#jobs');
jobList.innerHTML=jobs.map(([firm,role,when,where,,,,highlight],i)=>
  '<button type="button" class="job-row" data-job="'+i+'" aria-haspopup="dialog" aria-controls="viewer">'+
    '<span class="job-main"><span class="date">'+safe(when)+' · '+safe(where)+'</span>'+
    '<span class="employer">'+safe(firm)+'</span><span class="job-role">'+safe(role)+'</span>'+
    '<span class="job-highlight">'+safe(highlight)+'</span></span>'+
    '<span class="more-job">'+icon('plus')+'</span></button>'
).join('');
function openJob(i){
  const job=jobs[i];
  if(!job)return;
  const section=panels.indexOf($('#experience'));
  if(state.chapter!==section||modal.open)move(section,true,true);
  const [firm,role,when,where,brief,detail,stack]=job;
  $('#internship').innerHTML='<div class="eyebrow">'+safe(when)+' · '+safe(where)+'</div>'+
    '<h3>'+safe(role)+'</h3><p>'+safe(brief)+'</p><p>'+safe(detail)+'</p>'+tags(stack);
  show('internship',firm);
  returnFocus=$('[data-job="'+i+'"]',jobList);
}
jobList.onclick=e=>{
  const b=e.target.closest('[data-job]');
  if(b)openJob(Number(b.dataset.job));
};
$('#disciplines').innerHTML=skills.map(([name],i)=>'<button style="--i:'+i+'" data-skill="'+i+'">'+name+'</button>').join('');
function setSkill(i){
  state.skill=i;
  const [name,title,info,stack,id]=skills[i];
  const project=work.find(p=>p.id===id)||{name:id==='ieee'?'IEEE journey':'Web Accord'};
  $$('#disciplines button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  $('#skill-info').innerHTML='<div class="eyebrow">'+name+'</div><h3>'+title+'</h3><p>'+safe(info)+'</p>'+tags(stack)+'<button class="plain" data-example="'+id+'">'+icon('stack')+'Explore '+project.name+'</button>';
}
setSkill(0);
$('#disciplines').onclick=e=>{const b=e.target.closest('[data-skill]');if(b)setSkill(+b.dataset.skill)};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-example]');
  if(!b)return;
  if(b.dataset.example==='ieee'){move(panels.findIndex(p=>p.id==='ieee'));return}
  if(b.dataset.example==='accord'){openJob(2);return}
  openProject(work.findIndex(p=>p.id===b.dataset.example),false);
});
// Native dialog keeps keyboard focus inside the open case study.
function show(id,title){
  if(!modal.open)returnFocus=document.activeElement;
  stopExample();
  window.stopModel?.();
  $$('#study iframe').forEach(node=>node.remove());
  for(const el of pane.children)el.hidden=el.id!==id;
  $('#viewer-title').textContent=title;
  if(id!=='study' && location.hash.startsWith('#project/'))route('#'+panels[state.chapter].id,true);
  modal.dataset.section=id;
  if(!modal.open){finishDive();modal.showModal();window.spaceEngine?.hold(true)}
  modal.scrollTop=0;
  $('#dismiss').focus({preventScroll:true});
}
$('#dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
modal.addEventListener('close',()=>{
  if(modal.open)return;
  window.spaceEngine?.hold(false);
  stopExample();
  window.stopModel?.();
  $('#study').replaceChildren();
  if(returnFocus && returnFocus.isConnected && !returnFocus.closest('[inert]')){
    const focus=returnFocus.closest('.project[aria-hidden="true"]')?$('.project[data-slot="0"] button'):returnFocus;
    if(focus.offsetWidth)focus.focus({preventScroll:true});else toggle.focus({preventScroll:true});
  }
  if(location.hash.startsWith('#project/'))route('#'+panels[state.chapter].id,true);
  returnFocus=null;
});
$('#about-nav').onclick=$('#bio').onclick=()=>show('meet','About Karim');
$('[data-cert]').onclick=()=>show('courses','Certifications & training');
$('#entries').innerHTML=work.map((p,i)=>'<button data-entry="'+i+'"><img loading="lazy" decoding="async" src="assets/'+p.id+'.webp" alt=""><span><b>'+p.name+'</b><small>'+p.area+' · '+(p.video?'Video':p.live?'Live app':p.workflow?'3D view':p.file?'Source code':'Audio')+'</small></span>'+icon('plus')+'</button>').join('');
function catalog(filter='all'){
  show('catalog','All projects');
  route('#'+panels[state.chapter].id,true);
  filterList(filter);
}
function filterList(type){
  $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===type)));
  $$('[data-entry]').forEach((b,i)=>{
    let p=work[i];
    b.hidden=type!=='all' && !(type==='demo'?(p.video||p.live):p.type===type || (type==='ai' && p.usesAI));
  });
}
$('#open-index').onclick=()=>catalog();
$$('[data-filter]').forEach(b=>b.onclick=()=>filterList(b.dataset.filter));
$$('[data-entry]').forEach((b,i)=>b.onclick=()=>openProject(i,true));
let sound=null,exampleTimer=0;
function stopExample(){
  clearTimeout(exampleTimer);
  if(sound){sound.close().catch(()=>{});sound=null;}
}
function playExample(){
  const audioBtn=$('#listen'),keys=$$('#note-sequence span');
  if(sound){stopExample();audioBtn.innerHTML=icon('play')+'Play phrase';keys.forEach(k=>k.className='');return}
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){audioBtn.textContent='Audio unavailable';return}
  sound=new AC();
  sound.resume().catch(()=>{});
  const notes=[62,66,69,71,69,66,64,62];
  const interval=.41;
  const start=sound.currentTime+.05;
  const wave=sound.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.45,.22,.12,.07,.04]));
  notes.forEach((m,i)=>{
    const osc=sound.createOscillator(),vol=sound.createGain();
    const t=start+i*interval, duration=interval*(i===7?1.85:.96);
    osc.setPeriodicWave(wave);osc.frequency.value=440*2**((m-69)/12);
    vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(.105,t+.05);
    vol.gain.exponentialRampToValueAtTime(.068,t+duration*.7);vol.gain.linearRampToValueAtTime(0,t+duration);
    osc.connect(vol).connect(sound.destination);osc.start(t);osc.stop(t+duration+.01);
  });
  audioBtn.innerHTML=icon('pause')+'Stop phrase';
  function sync(){
    if(!sound)return;
    const elapsed=(sound.currentTime-start)/interval;
    if(elapsed>9){playExample();return}
    keys.forEach((key,i)=>key.classList.toggle('playing',Math.min(7,Math.floor(elapsed))===i));
    exampleTimer=setTimeout(sync,26);
  }
  sync();
}
// A self-contained example of a feature, independent of the Python model.
function formExample(column){
  const form=document.createElement('div');
  form.className='example form-example';
  form.innerHTML='<h3>How form becomes a feature</h3><p>Change any of these five sample results to see how the points per match change.</p><div class="results"></div><output aria-live="polite"></output>';
  const results=[3,1,0,3,3],names={0:'Loss',1:'Draw',3:'Win'},next={0:3,1:0,3:1};
  function draw(){
    const sum=results.reduce((a,b)=>a+b,0);
    $$('.results button',form).forEach((button,i)=>{
      const v=results[i];
      button.textContent=names[v];
      button.dataset.points=v;
      button.setAttribute('aria-label','Match '+(i+1)+'. '+names[v]+'. Change to '+names[next[v]]);
    });
    $('output',form).textContent=sum+' of 15 points · '+(sum/5).toFixed(1)+' per match';
  }
  results.forEach((val,i)=>{
    const b=document.createElement('button');
    b.onclick=()=>{results[i]=next[results[i]];draw()};
    $('.results',form).append(b);
  });
  column.append(form);draw();
}
function openProject(i,viaList){
  if(i<0 || i>=work.length)return;
  const p=work[i];fromCatalog=viaList;
  if(state.chapter===1)slide(i);
  const path='assets/'+p.id+'-workflow.svg';
  const direct=p.video?'https://drive.google.com/file/d/'+p.video:'';
  let links='';
  const withModel=!!(p.workflow&&window.mountModel);
  if(withModel)links+='<button class="button primary" id="diagram-toggle">'+icon('stack')+'View workflow</button>';
  if(p.workflow)links+='<a class="button glass" id="diagram-large" '+(withModel?'hidden':'')+' href="'+path+'"'+blank+'>Full-size diagram</a>';
  if(p.video)links+='<button class="button primary" id="video">'+icon('play')+'Watch demo</button><a class="button glass" href="'+direct+'/view"'+blank+'>Open in Drive</a>';
  if(p.repo||p.profile){
    const url=p.repo?.startsWith('https://github.com/')?p.repo:githubHome+(p.repo?'/'+p.repo:'');
    links+='<a class="button glass" href="'+safe(url)+'"'+blank+'>'+icon('github')+(p.repo?'Source code':'GitHub profile')+'</a>';
  }
  if(p.file)links+='<a class="button primary" href="'+githubHome+'/'+p.repo+'/'+p.file+'"'+blank+'>Prediction logic</a>';
  if(p.live)links+='<a class="button '+(p.video?'glass':'primary')+'" href="'+safe(p.live)+'"'+blank+'>'+icon(p.video?'orbit':'play')+safe(p.action)+'</a>';
  show('study',p.name);
  route('#project/'+p.id,true);
  const sample=p.id==='arco'?'<div class="example"><h3>Listen to a phrase</h3><p>This short synthesized melody illustrates note timing. The notes are written in advance, independent of the model.</p><div id="note-sequence">'+['D','F♯','A','B','A','F♯','E','D'].map((n,k)=>'<span style="--pitch:'+([0,4,7,9,7,4,2,0][k])+'">'+n+'</span>').join('')+'</div><button class="button primary small" id="listen">'+icon('play')+'Play phrase</button></div>':'';
  const label={aquasphere:'Fish with mesh contours and fins',oued:'Two sensor stations connected across a riverbed',motoguard:'Industrial motor with a shaft, housing and windings'};
  const model=withModel?'<div id="model" style="--hue:'+p.hue+'"><span>3D concept</span><canvas tabindex="0" aria-label="'+label[p.id]+'. Drag or use arrow keys to rotate. Home resets the view." role="img"></canvas><span id="rotate-hint">Drag to rotate</span><div class="model-controls"><button class="reset-angle" title="Reset angle" aria-label="Reset angle">'+icon('reset')+'</button><button class="spin"></button></div></div>':'';
  $('#study').innerHTML='<div class="study-nav"><button class="plain" id="project-list">'+icon('grid')+'All projects</button><span class="date">'+safe(p.area)+(p.year?' · '+p.year:'')+'</span></div>'+
    '<div class="mobile-proof">'+safe(p.summary)+'</div><div class="case"><div><div id="illustration">'+model+'<img '+(withModel?'hidden':'')+' decoding="async" class="case-art'+(p.cover?' '+p.cover:'')+'" src="'+(p.workflow?path:'assets/'+p.id+'.webp')+'" alt="'+safe(p.workflow||p.alt||p.name+' concept illustration')+'"></div>'+
    '<div class="resources">'+links+'</div>'+sample+'</div><div class="case-copy"><p>'+safe(p.overview)+'</p>'+
    p.detail.map(([label,info])=>'<h3>'+label+'</h3><p>'+safe(info)+'</p>').join('')+tags(p.stack)+'<button class="plain case-jr" data-chat="'+p.id+'"><span class="art junior-face" aria-hidden="true"></span>Ask Karim Jr about this project</button></div></div>';
  if(withModel){
    const stage=$('#model'),switcher=$('#diagram-toggle');
    const toggleView=diagram=>{
      stage.hidden=diagram;
      $('#rotate-hint').hidden=diagram;
      $('#illustration img').hidden=!diagram;
      $('#diagram-large').hidden=!diagram;
      switcher.innerHTML=diagram?icon('cube')+'3D view':icon('stack')+'View workflow';
      if(diagram)window.stopModel();else window.mountModel(stage,p.id,p.hue);
    };
    switcher.onclick=()=>toggleView(!stage.hidden);
    toggleView(false);
  }
  if(p.video)$('#video').onclick=()=>{
    const field=$('#illustration');
    if($('iframe',field)){
      $('iframe',field).remove();$('img',field).hidden=false;$('#video').innerHTML=icon('play')+'Watch demo';return;
    }
    const frame=document.createElement('iframe');
    frame.title=p.name+' demo video';frame.allowFullscreen=true;frame.src=direct+'/preview';
    $('img',field).hidden=true;field.append(frame);$('#video').innerHTML=icon('close')+'Close video';
  };
  if(sample)$('#listen').onclick=playExample;
  if(p.file)formExample($('#study .case>div'));
  $('#project-list').onclick=()=>{
    const filter=fromCatalog?$('.filters [aria-pressed="true"]').dataset.filter:'all';
    catalog(filter);
    const b=$('[data-entry="'+i+'"]');b.focus({preventScroll:true});b.scrollIntoView({block:'center'});
  };
}
const address = one('.address').textContent.trim();
async function copyText(value, output, ok, fallback) {
  try {
    if (!value.trim()) { output.textContent = 'Write a message first.'; return; }
    await navigator.clipboard.writeText(value);
    output.textContent = ok;
  } catch {
    const el = one(fallback);
    if (el.select) el.select();
    else {
      const range = document.createRange();
      range.selectNodeContents(el);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    output.textContent = 'Select Copy in your browser to copy the text.';
  }
  clearTimeout(output.clearTimer);
  output.clearTimer = setTimeout(() => { output.textContent = ''; }, 5000);
}
when('#copy-email','click',()=>copyText(address,one('#copied'),'Email address copied.','.address'));
when('#draft-copy','click',()=>copyText(one('#message').value,one('#draft-info'),'Message copied.','#message'));
when('#draft','submit', event => {
  event.preventDefault();
  const subject = one('#subject').value.trim();
  const message = one('#message').value.trim();
  if (!subject || !message) {one('#draft-info').textContent = 'Enter a subject and message.';return;}
  one('#draft-info').textContent = 'If your email app does not open, copy the message and email me directly.';
  window.location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
});

$('#write').onclick=()=>{show('draft','Write an email');$('#subject').focus()};
function onRoute(){
  const link=location.hash.slice(1);
  const p=work.findIndex(w=>link==='project/'+w.id);
  let id=panels.findIndex(el=>el.id===link);
  if(p!==-1)id=1;
  // Back and Forward use the same motion. Direct arrivals and project links open immediately.
  move(Math.max(id,0),false,!initialized||p!==-1||modal.open||id===state.chapter);
  if(p!==-1)openProject(p,false);
}
window.addEventListener('popstate',onRoute);
updateMotion();
document.body.classList.add('journey');
onRoute();
