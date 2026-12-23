/* Questions can be shared with a separate, optional control. The role form stays local. */
(() => {
 'use strict';
 const {lookup,byId,match,jobKeys}=juniorIndex;
 const input=$('#query'),thread=$('#messages'),status=$('#chat-status'),list=$('#chat-scroll'),send=$('#send-jr');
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
   send.disabled=input.disabled=busy;
   if(modal.open&&modal.dataset.section==='qa')window.jrMotion?.play(busy?'think':event);
 }
 let turns=[],busy=false,abort=null,usesGroq=false,configured=false,questionScope='';
 let lab;
 const initial=['Who is Karim?','What has he built with RAG?','Which projects have videos?','Show me his CV'];
 const local='Portfolio search · Answers come from this site';
 const hosted='Groq AI · Questions and recent context go to Groq. Keep private information out of chat.';
 function action(id){
   const d=byId[id];
   if(!d)return;
   const i=work.findIndex(p=>p.id===d.target);
   if(i>=0){openProject(i,false);return}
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
   const el=document.createElement('div');el.className='chatline '+cls;el.textContent=text;thread.append(el);return el;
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
   window.ktChatReset?.();lab?.reset();
   stop();turns=[];thread.replaceChildren();input.value='';questionScope='';
   $('#skills-query').value='';$('#matches').replaceChildren();
   placeGuide('hello');buttons(initial);grow();revealLatest();
 }
 $('#clear-chat').onclick=clear;
 async function checkMode(){
   status.textContent=local;
   if(location.protocol==='file:')return;
   try{
     const res=await fetch('/api/junior',{cache:'no-store',signal:AbortSignal.timeout(4500)});
     if(!res.ok)return;
     usesGroq=Boolean((await res.json()).groq);
     configured=true;status.textContent=usesGroq?hosted:local;
   }catch{usesGroq=false}
 }
 async function reply(q,via='typed'){
   q=q.trim();if(!q||busy)return;
   if(/gsk_[a-z0-9]{10,}|sk-[a-z0-9_-]{12,}/i.test(q)){
     input.value='';grow();line('Please keep API keys out of chat. Your message was not sent.');placeGuide('idle');revealLatest();return;
   }
   // Only submitted questions reach this hook. Never pass chat history, answers or drafts.
   if(lab){if(!lab.canSend(q))return}else window.ktSubmitted?.(q,via);
   busy=true;
   const ctl=new AbortController();abort=ctl;
   const context=[...turns.slice(-3),...(questionScope?[questionScope]:[])].slice(-3);
   const bubble=line(q,'mine');input.value='';grow();buttons([]);
   const waiting=line('Looking through Karim’s work','wait');
   placeGuide('think');
   revealLatest();
   let result=lookup(q,context),mode='Portfolio search';
   const online=configured&&usesGroq&&result.allow;
   if(lab){
     try{result=await lab.turn(q,via,questionScope);mode=result.mode}
     catch{
       if(abort!==ctl)return;
       bubble.remove();stop();input.value=q;grow();placeGuide('idle');revealLatest();return;
     }
   }else if(online){
     const timer=setTimeout(()=>ctl.abort('timed out'),14500);
     try{
       const res=await fetch('/api/junior',{method:'POST',headers:{'content-type':'application/json'},cache:'no-store',body:JSON.stringify({question:q,context}),signal:ctl.signal});
       if(res.ok){
         const v=await res.json();
         if(v.mode==='groq'&&v.text&&Array.isArray(v.sources)){result={...result,text:v.text,sources:v.sources};mode='Groq AI · Portfolio sources'}
         else mode='Groq unavailable · Portfolio search';
       }else mode='Groq unavailable · Portfolio search';
     }catch{mode='Groq unavailable · Portfolio search'}
     finally{clearTimeout(timer)}
   }else await new Promise(resolve=>setTimeout(resolve,state.pause?20:220));
   if(abort!==ctl)return;
   waiting.remove();
   const answer=line(result.text);
   refs(answer,result.sources);
   const mark=document.createElement('small');mark.textContent=mode;answer.append(mark);
   turns.push(q);turns=turns.slice(-4);questionScope='';
   const src=work.find(p=>p.id===result.sources[0]);
   if(src&&result.sources.length===1)turns[turns.length-1]=(q+' ('+src.name+')').slice(0,600);
   buttons(result.fr?['Ses stages','Sa formation','Son CV']:src?['What tools did he use for '+src.name+'?','Show other projects']:['Show project demos','How do I contact Karim?']);
   stop();placeGuide('answer');revealLatest();lab?.focus();
   if(inChat()&&!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
 }
 $('#question').onsubmit=e=>{e.preventDefault();reply(input.value)};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();reply(input.value)}};
 function openJr(id){
   show('qa','Karim Jr');toggleFit(false);
   if(lab){lab.focus()}else if(!configured)checkMode();else status.textContent=usesGroq?hosted:local;
   const p=work.find(p=>p.id===id);
   if(p){
     questionScope=p.name;
     buttons(['What was Karim’s role on '+p.name+'?','What tools did he use for '+p.name+'?','Show resources for '+p.name]);
   }else if(!turns.length&&!busy){questionScope='';buttons(initial)}
   revealLatest();
   if((!lab||lab.ready())&&!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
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
 if(window.startKarimLab){
   lab=window.startKarimLab({reset:clear,submit:reply,showQA:()=>toggleFit(false)});
   window.addEventListener('load',()=>openJr(),{once:true});
 }
})();

