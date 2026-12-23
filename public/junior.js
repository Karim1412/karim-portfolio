/* Public sharing applies to the current conversation only. Role matching stays local. */
(() => {
 'use strict';
 const {lookup,byId,match,jobKeys}=juniorIndex;
 const input=$('#query'),thread=$('#messages'),list=$('#chat-scroll'),send=$('#send-jr');
 const face=$('#jr-avatar'),hello=$('.hello-jr');
 const inChat=()=>modal.open&&modal.dataset.section==='qa'&&!list.hidden;
 // Move the same character to the persistent header before the first message.
 // Keeping it outside the log preserves both scrolling and screen reader order.
 function placeGuide(event){
   const welcome=!list.hidden&&!thread.childElementCount;
   const slot=$(welcome?'#jr-stage':'#jr-dock');
   if(face.parentElement!==slot)slot.append(face);
   hello.hidden=!welcome;
   modal.toggleAttribute('data-thinking',busy);
   modal.toggleAttribute('data-greeting',welcome);
   send.disabled=input.disabled=busy||!!publicRoom?.locked();
   if(modal.open&&modal.dataset.section==='qa')window.jrMotion?.play(busy?'think':event);
 }
 let turns=[],busy=false,abort=null,checking=null,questionScope='';
 let publicRoom;
 const initial=['Who is Karim?','What has he built with RAG?','How does RAG work?','Show me his CV'];
 function action(id){
   const d=byId[id];
   if(!d)return;
   const i=work.findIndex(p=>p.id===d.target);
   if(i>=0){openProject(i,false);return}
   if(d.target==='privacy'){$('#kt-privacy-link').click();return}
   if(d.target==='catalog'||d.target==='demo'){catalog(d.target==='demo'?'demo':'all');return}
   if(d.target==='meet'||d.target==='courses'){show(d.target,d.label);return}
   if(d.target==='cv'||d.target==='github')return;
   const dest=panels.findIndex(p=>p.id===d.target);
   const job=jobKeys.indexOf(id);
   if(job>=0){openJob(job);return}
   if(dest>=0)move(dest);
 }
 function refs(div,ids){
   const links=document.createElement('div');links.className='citations';
   for(const id of [...new Set(ids)]){
     if(!Object.hasOwn(byId,id))continue;
     const d=byId[id],file=d.target==='cv',profile=d.target==='github';
     const b=document.createElement(file||profile?'a':'button');
     if(profile){b.href=githubHome;b.target='_blank';b.rel='noopener noreferrer'}
     else if(file){b.href='Karim-Thabet-CV.pdf';b.download='Karim-Thabet-CV.pdf'}
     else b.onclick=()=>action(id);
     if(work.some(p=>p.id===id)){
       const img=document.createElement('img');img.alt='';img.src='assets/'+id+'.webp';links.append(b);b.append(img);
     }else b.innerHTML=icon(file?'download':profile?'github':'stack');
     b.append(document.createTextNode(d.label));links.append(b);
   }
   if(links.childElementCount)div.append(links);
 }
 function line(text,cls=''){
   const el=document.createElement('div');el.className='chatline '+cls;el.dir='auto';
   // Treat every reply as text. Code blocks are never interpreted as HTML.
   const pieces=cls?[text]:text.split(/\x60{3}(?:[\w#+.-]*\n)?/g);
   for(const [i,part] of pieces.entries()){
     if(i%2===0){el.append(document.createTextNode(part));continue}
     const pre=document.createElement('pre');pre.dir='ltr';pre.textContent=part.trimEnd();el.append(pre);
   }
   thread.append(el);return el;
 }
 function revealLatest(){
   requestAnimationFrame(()=>{
     if(!inChat())return;
     const latest=thread.lastElementChild;
     if(!latest){list.scrollTop=0;return}
     // Leave the beginning of long answers in view, even on a short phone.
     list.scrollTop+=latest.getBoundingClientRect().top-list.getBoundingClientRect().top-12;
   });
 }
 function buttons(prompts){
   const box=$('#suggestions');box.replaceChildren();
   for(const prompt of prompts){
     const b=document.createElement('button');b.textContent=prompt;
     b.onclick=()=>reply(prompt,'suggested');box.append(b);
   }
 }
 function grow(){input.style.height='';input.style.height=Math.min(input.scrollHeight+2,120)+'px'}
 input.addEventListener('input',grow);
 function toggleFit(fit){
   list.hidden=fit;$('#question').hidden=fit;$('#match').hidden=!fit;
   $('#ask-tab').setAttribute('aria-pressed',String(!fit));$('#fit-tab').setAttribute('aria-pressed',String(fit));
   placeGuide(fit?'idle':'hello');
   if(!fit){grow();revealLatest()}
 }
 $('#ask-tab').onclick=()=>toggleFit(false);
 $('#fit-tab').onclick=()=>toggleFit(true);
 function stop(){
   abort?.abort();abort=null;busy=false;
   $$('.wait',thread).forEach(x=>x.remove());
 }
 function clear(){
   if(publicRoom&&!publicRoom.reset())return;
   stop();turns=[];thread.replaceChildren();input.value='';questionScope='';
   $('#skills-query').value='';$('#matches').replaceChildren();
   placeGuide('hello');buttons(initial);grow();revealLatest();
 }
 $('#clear-chat').onclick=clear;
 async function probe(){
   try{
     const res=await fetch('/api/junior',{cache:'no-store',signal:AbortSignal.timeout(4000)});
     return res.ok&&(await res.json()).groq===true;
   }catch{return false}
 }
 function checkMode(){
   if(location.protocol==='file:'||document.documentElement.hasAttribute('data-local-preview'))return false;
   if(!checking)checking=probe().then(ok=>{if(!ok)checking=null;return ok});
   return checking;
 }
 function stamp(result){
   if(result.mode==='groq'){
     if(result.kind==='general')return 'Groq AI · General knowledge';
     if(result.kind==='mixed')return 'Groq AI · Portfolio and general knowledge';
     return result.kind==='portfolio'?'Groq AI · Portfolio':'Groq AI';
   }
   return ({offline:'AI unavailable',glossary:'Built-in explanation',help:'Karim Jr',unknown:'Portfolio limits'})[result.kind]||'Portfolio search';
 }
 function nextQuestions(r,project,q){
   const ar=/[\u0600-\u06ff]/.test(q);
   if(r.kind==='offline')return ar?['من هو كريم؟','ما هي مشاريعه؟']:r.fr?['Ses projets','Son CV']:['Show project demos','Show me his CV'];
   if(r.kind==='general'||r.kind==='glossary'){
     if(ar)return ['اشرحها ببساطة','أعطني مثالاً'];
     const options=r.fr?['Donne-moi un exemple','Explique plus simplement']:['Give me an example','Explain it more simply'];
     if(/\brag\b/i.test(q))options.push(r.fr?'Comment Karim utilise-t-il le RAG?':'How has Karim used RAG?');
     return options.filter(t=>t!==q);
   }
   if(ar)return ['ما هي مشاريع كريم؟','كيف أتواصل مع كريم؟'];
   if(r.fr)return ['Ses stages','Sa formation','Son CV'];
   if(r.kind==='unknown')return ['How do I contact Karim?','Show me his CV'];
   return project?['What tools did he use for '+project.name+'?','Show other projects']:['Show project demos','How do I contact Karim?'];
 }
 async function reply(q,via='typed'){
   q=q.trim();if(!q||busy)return;
   const safe=window.ktCleanQuestion?.(q);
   if(!safe){
     input.value='';grow();line('Remove credentials or passwords and try again. Your message was not sent.');placeGuide('idle');revealLatest();return;
   }
   if(publicRoom&&!publicRoom.canSend(q))return;
   const saved=(publicRoom?.sharing()?publicRoom:null);
   busy=true;
   const ctl=new AbortController();abort=ctl;
   const context=turns.map(t=>t.question),answers=turns.map(t=>t.answer);
   const focus=turns.at(-1)?.focus||'',project=questionScope;
   const bubble=line(q,'mine');input.value='';grow();buttons([]);
   let result=lookup(safe,context,{focus,project});
   const waiting=line(result.fr?'Je réfléchis…':/[\u0600-\u06ff]/.test(q)?'لحظة…':'Thinking…','wait');
   placeGuide('think');revealLatest();
   let answered=false;
   if(saved){
     try{
       const response=await saved.turn(q,via,project);
       if(response){result={...result,...response};answered=true}
     }catch{
       if(abort!==ctl)return;
       bubble.remove();stop();input.value=q;grow();placeGuide('idle');revealLatest();return;
     }
   }
   if(!answered&&result.allow&&await checkMode()){
     if(abort!==ctl)return;
     const timer=setTimeout(()=>ctl.abort('timed out'),14500);
     try{
       const res=await fetch('/api/junior',{method:'POST',headers:{'content-type':'application/json'},
         cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
         body:JSON.stringify({question:safe,context,answers,focus,project}),signal:ctl.signal});
       if(res.ok){
         const v=await res.json();
         if(typeof v.text==='string'&&v.text.trim()&&Array.isArray(v.sources))result={...result,...v};
       }
     }catch{/* The local answer remains available. */}
     finally{clearTimeout(timer)}
   }else if(!answered)await new Promise(resolve=>setTimeout(resolve,state.pause?20:220));
   if(abort!==ctl)return;
   waiting.remove();
   const answer=line(result.text);
   refs(answer,result.sources);
   const mark=document.createElement('small');mark.dir='ltr';mark.textContent=stamp(result);answer.append(mark);
   turns.push({question:safe,answer:result.text.slice(0,1100),focus:result.sources[0]||''});
   turns=turns.slice(-3);questionScope='';
   buttons(nextQuestions(result,work.find(p=>p.id===result.sources[0]),q));
   stop();placeGuide('answer');revealLatest();publicRoom?.afterReply();
   if(inChat()&&!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
 }
 $('#question').onsubmit=e=>{e.preventDefault();reply(input.value)};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();reply(input.value)}};
 function openJr(id){
   show('qa','Karim Jr');toggleFit(false);publicRoom?.open();
   checkMode();
   const p=work.find(p=>p.id===id);
   if(p){
     questionScope=p.name;
     buttons(['What was Karim’s role on '+p.name+'?','What tools did he use for '+p.name+'?','Show resources for '+p.name]);
   }else if(!turns.length&&!busy){questionScope='';buttons(initial)}
   revealLatest();
   if(!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
 }
 $('#ask').onclick=()=>openJr();
 $('#study').addEventListener('click',e=>{const b=e.target.closest('[data-chat]');if(b)openJr(b.dataset.chat)});
 function findProjects(){
   const field=$('#skills-query'),results=$('#matches');
   const items=match(field.value);
   results.replaceChildren();
   const p=document.createElement('p');
   p.textContent=items.length?'Matching skills in Karim’s work':'No clear matches. Try a specific skill such as Python, React, teamwork or RAG.';
   results.append(p);
   for(const item of items){
     const b=document.createElement('button');b.type='button';
     b.onclick=()=>action(item.id);
     if(work.some(p=>p.id===item.id)){
       const img=document.createElement('img');img.src='assets/'+item.id+'.webp';img.alt='';b.append(img);
     }
     if(item.id==='lead'){
       const logo=document.createElement('img');logo.src='assets/ieee.svg';logo.alt='';logo.className='role-logo';b.append(logo);
     }
     const words=document.createElement('span'),strong=document.createElement('strong'),evidence=document.createElement('small');
     strong.textContent=byId[item.id].label;
     evidence.textContent=item.id==='lead'&&item.hits.includes('Soft skills')?'Team leadership · Communication · Project management':item.hits.join(' · ');
     words.append(strong,evidence);b.append(words);results.append(b);
   }
   $('#match').scrollTo({top:Math.max(0,results.offsetTop-($('#match').offsetTop+135)),behavior:state.pause?'instant':'smooth'});
 }
 $('#match').onsubmit=e=>{e.preventDefault();$('#skills-query').blur();findProjects()};
 $$('#role-picks button').forEach(b=>b.onclick=()=>{$('#skills-query').value=b.textContent;findProjects()});
 function fitScreen(){
   const view=window.visualViewport;
   if(view && window.innerWidth<=630){
     modal.style.setProperty('--screen',Math.round(view.height-2)+'px');
     modal.style.setProperty('--kb',Math.max(0,innerHeight-view.height-view.offsetTop)+'px');
   }
 }
 window.visualViewport?.addEventListener('resize',fitScreen);
 window.visualViewport?.addEventListener('scroll',fitScreen);
 fitScreen();buttons(initial);
 if(window.startPublicJr){
   publicRoom=window.startPublicJr({reset:clear});
 }
})();

