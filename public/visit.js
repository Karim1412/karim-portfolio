/* Opt-in visit analytics. No background reading of chat drafts, role inputs or pointer data. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 if(window.startKarimLab){
   for(const id of ['kt-banner','kt-settings','kt-intro','kt-privacy'])el(id)?.remove();
   return;
 }
 const box=el('kt-privacy'),banner=el('kt-banner'),form=el('kt-form'),viewer=el('viewer');
 const share=el('kt-chat-share'),chatDelete=el('kt-chat-delete'),notice=el('kt-chat-note');
 const key='kt-tab-v2',persistent='kt-remember-v2',windowMs=1800000,month=30*86400000;
 const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 const valid=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
 const remembered=()=>{
   try{
     const data=JSON.parse(localStorage.getItem(persistent)||'null');
     if(valid(data?.id)&&data.until>Date.now()&&data.until<=Date.now()+month+60000)return data;
     if(data)localStorage.removeItem(persistent);
   }catch{}
   return null;
 };
 let state={};
 try{state=JSON.parse(sessionStorage.getItem(key)||'{}')||{}}catch{}
 const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}};
 const expired=()=>!state.started||Date.now()-state.started>=windowMs;
 const active=()=>state.choice==='yes'&&!!state.token&&!expired();
 const page=()=>/^#project\/(oued|motoguard|aquasphere|arco|quiz|battle|scizor|football|bijoux)$/.test(location.hash)?location.hash.slice(1):document.body.dataset.section||'home';
 const landing=page();
 const rememberCheck=el('kt-remember-more');
 let browser=remembered();
 const gpc=navigator.globalPrivacyControl===true;
 if(gpc){
   try{localStorage.removeItem(persistent)}catch{}
   browser=null;state.choice='no';state.ready=false;
 }else if(browser){
   // Real navigations make a new visit. A refresh inside the tab keeps its visit token.
   const nav=performance.getEntriesByType('navigation')[0];
   if(!state.linked||nav?.type==='navigate')state={};
   state.choice='yes';
 }else if(state.linked){state={}}
 save();
 function unremember(){
   if(browser){
     state.retired=browser.id;
     try{localStorage.removeItem(persistent)}catch{}
   }
   browser=null;state.linked=false;rememberCheck.checked=false;el('kt-remember').checked=false;
 }
 function enableMemory(){
   if(browser)return true;
   try{
     const info={id:hex(),until:Date.now()+month};
     localStorage.setItem(persistent,JSON.stringify(info));
     browser=remembered();return !!browser;
   }catch{return false}
 }
 function referral(){
   try{
     const u=new URL(document.referrer);
     if(u.origin!==location.origin&&['http:','https:'].includes(u.protocol))return u.origin;
   }catch{}
   return '';
 }
 function originData(){
   const params=new URL(location.href).searchParams;
   const tag=(type,allowed)=>{
     const v=params.get('utm_'+type)?.toLowerCase()||'';
     return allowed.split(' ').includes(v)?v:'';
   };
   return {referrer:referral(),tag:tag('source','linkedin messenger github cv email google facebook instagram x whatsapp qr indeed telegram reddit discord slack tiktok youtube bing other'),
     medium:tag('medium','post social profile dm messaging document referral email bio qr video comment signature application story'),
     campaign:tag('campaign','portfolio launch video application networking followup profile cv internship freelance jobs demo'),
     viewport:innerWidth<640?'phone':innerWidth<1024?'tablet':innerWidth<1440?'laptop':'wide'};
 }
 let busy,timeout,waiting=false;
 let trackedPage=page(),mark=performance.now(),visible=!document.hidden;
 function announce(){
   banner.hidden=!!state.choice||box.open||viewer.open||document.hidden;
   if(state.choice){el('kt-deep-choice')?.remove();el('kt-settings').classList.remove('kt-labeled')}
 }
 async function post(payload){
   const res=await fetch('/api/visit',{method:'POST',headers:{'Content-Type':'application/json'},
     credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(payload),keepalive:true,cache:'no-store'});
   if(!res.ok){const msg=await res.json().catch(()=>null);throw Error(msg?.error||'Please try again later.')}
   if(!(await res.json()).ok)throw Error('Visit service is unavailable.');
 }
 function start(){
   if(state.choice!=='yes')return;
   if(busy)return busy;
   if(browser&&Date.now()>=browser.until){unremember();state.choice='';state.ready=false;save();announce();return}
   if(expired()||!state.token){
     if(state.token)state.previous=[...(state.previous||[]),state.token].slice(-10);
     mark=performance.now();trackedPage=page();visible=!document.hidden;
     state={...state,token:hex(),started:Date.now(),entry:state.token?page():landing,events:[],seen:{},ready:false,linked:!!browser,source:originData()};
     save();
   }
   if(state.ready)return Promise.resolve(true);
   const {token,source,entry}=state;
   busy=post({kind:'start',shared:true,token,...source,entry,...(browser?{remember:true,browserToken:browser.id}:{})}).then(()=>{
     if(state.token===token&&state.choice==='yes'){
       state.ready=true;save();if(waiting)flush();
       return true;
     }
     return false;
   }).catch(()=>false).finally(()=>{busy=null});
   return busy;
 }
 function count(){
   const now=performance.now();
   if(active()&&visible){
     state.seen[trackedPage]=(state.seen[trackedPage]||0)+Math.min(windowMs,Math.max(0,now-mark));
     waiting=true;
   }
   trackedPage=page();mark=now;visible=!document.hidden;
 }
 function flush(){
   count();
   if(!waiting||!state.ready||!active())return;
   const {token,events}=state;
   const seen=Object.fromEntries(Object.entries(state.seen).map(([k,v])=>[k,Math.floor(v/1000)]).filter(([,v])=>v>0));
   if(!events.length&&!Object.keys(seen).length)return;
   waiting=false;save();
   post({kind:'activity',events,token,shared:true,last:page(),seen}).catch(()=>{if(state.token===token)waiting=true});
 }
 function record(action){
   if(!active())return;
   count();
   const s=Math.max(0,Math.floor((Date.now()-state.started)/1000));
   if(state.events.at(-1)?.action===action&&s-state.events.at(-1).s<=2&&action!=='question')return;
   state.events.push({action,s});state.events=state.events.slice(-30);save();
   waiting=true;clearTimeout(timeout);timeout=setTimeout(flush,780);
 }
 function stop(){
   clearTimeout(timeout);waiting=false;unremember();
   state.ready=false;state.choice='no';state.started=0;
   el('kt-remember').checked=false;
   clearChatChoice();save();announce();
 }
 window.addEventListener('storage',event=>{
   if(browser&&(event.key===persistent||event.key===null)&&remembered()?.id!==browser.id){
     browser=null;stop();
   }
 });
 async function choose(allow,link){
   if(!allow)stop();
   else{
     if(link&&!enableMemory()){
       show();el('kt-result').textContent='This browser blocked storage. You can share just this visit.';return;
     }
     if(!link&&browser){
       // Ending recognition starts a fresh, unlinked record. Do not append new actions to the old one.
       stop();state.choice='yes';
     }
     const linkCurrent=link&&active()&&!state.linked;
     state.choice='yes';save();
     const pending=start();
     if(linkCurrent&&await pending){
       try{
         await post({kind:'remember',token:state.token,shared:true,remember:true,browserToken:browser.id});
         state.linked=true;save();
       }catch{el('kt-result').textContent='Could not link this visit. Try again later.';return}
     }
   }
   if(box.open)box.close();
   announce();
 }
 el('kt-on').onclick=()=>choose(true,rememberCheck.checked);
 const compact=matchMedia('(max-width:860px) and (max-height:695px),(max-height:540px)');
 const resizeChoice=()=>{el('kt-yes').textContent=compact.matches?'Review':'Allow'};
 resizeChoice();compact.addEventListener('change',resizeChoice);
 el('kt-yes').onclick=()=>compact.matches?show():choose(true,el('kt-remember').checked);
 el('kt-no').onclick=()=>choose(false);
 function show(introduce=false){
   el('kt-result').textContent='';
   el('kt-info').hidden=introduce;
   form.hidden=!introduce||!!state.sent;
   rememberCheck.checked=!!browser||el('kt-remember').checked;
   el('kt-on').textContent=active()?'Save choices':'Allow sharing';
   el('kt-off').textContent=state.choice==='yes'?'Stop sharing':'Keep sharing off';
   el('kt-delete').hidden=!(state.token||state.standalone||state.questionToken||browser||state.retired||state.questions?.length);
   el('kt-heading').textContent=introduce?'Introduce yourself':'Visit privacy';
   if(introduce){
     if(state.sent)el('kt-result').textContent='Thanks, Karim has your introduction.';
     el('kt-permission').textContent='Share these details with Karim by email and in his dashboard for up to 30 days. Emails can remain in his inbox.'+(active()?' Include my visit and any questions I chose to share.':' Visit analytics stay separate.');
   }else if(state.choice){
     el('kt-result').textContent=active()?(state.ready?(browser?'Browser recognition is on.':'Sharing this visit only.'):'No visit confirmation yet.'):'Visit sharing is off.';
   }
   if(!box.open)box.showModal();
   announce();
   if(!form.hidden)form.elements.namedItem('name').focus();else el('kt-close').focus();
 }
 el('kt-details').onclick=el('kt-settings').onclick=()=>show();
 // A tagged link can land inside the case study, where the page footer is inert.
 if(!state.choice&&landing!=='home'){
   el('kt-settings').classList.add('kt-labeled');
   if(viewer.open&&viewer.dataset.section==='study'){
     const choice=document.createElement('button');
     choice.id='kt-deep-choice';choice.className='plain';choice.type='button';
     choice.setAttribute('aria-haspopup','dialog');choice.textContent='Visit privacy options';
     choice.onclick=()=>show();
     el('study').querySelector('.study-nav')?.append(choice);
   }
 }
 el('kt-intro').onclick=el('kt-say').onclick=()=>show(true);
 el('kt-off').onclick=()=>choose(false);
 el('kt-close').onclick=el('kt-cancel').onclick=()=>box.close();
 box.onclose=()=>{form.reset();announce()};
 el('kt-delete').onclick=async()=>{
   const old=[...new Set([...(state.previous||[]),...(state.questions||[]),state.token,state.standalone,state.introToken,state.questionToken].filter(valid))];
   const groups=[...new Set([state.retired,browser?.id].filter(valid))];
   stop();el('kt-delete').disabled=true;
   try{
     await Promise.all([busy,queue]);
     for(const id of groups)await post({kind:'forgetBrowser',token:id,browserToken:id});
     await Promise.all(old.map(token=>post({kind:'forget',token})));
     state={choice:'no'};save();show();chatDelete.hidden=true;
     el('kt-result').textContent='Records removed. Emails and exported files cannot be recalled.';
   }catch{el('kt-result').textContent='Sharing stopped. Could not confirm removal. Retry here or contact Karim.'}
   finally{el('kt-delete').disabled=false}
 };
 form.onsubmit=async e=>{
   e.preventDefault();
   if(state.sent||el('kt-submit').disabled)return;
   const person=Object.fromEntries(new FormData(form));
   person.permission=form.elements.permission.checked;
   el('kt-submit').disabled=true;el('kt-delete').disabled=true;el('kt-result').textContent='Saving…';
   try{
     const shared=active();
     if(shared&&!await start())throw Error('Service temporarily unavailable.');
     const token=shared?state.token:(state.standalone||=hex());
     save();
     await post({kind:'introduce',token,shared,person});
     state.sent=true;state.introToken=token;save();form.reset();show(true);
   }catch(err){el('kt-result').textContent=err.message+' You can also email karim.thabet@ieee.org.'}
   finally{el('kt-submit').disabled=false;el('kt-delete').disabled=false}
 };
 // Question sharing has its own unchecked, in-memory choice and never sends earlier messages.
 let queue=Promise.resolve();
 function note(s){notice.hidden=!s;notice.textContent=s}
 function clearChatChoice(){share.checked=false;note('')}
 window.ktChatReset=clearChatChoice;
 share.checked=false;
 share.onchange=()=>note(share.checked?(active()?'New questions will be linked to this visit. Omit private details.':'Only new questions will be shared. Omit private details.'):'Future questions will stay out of the dashboard.');
 chatDelete.hidden=!state.questions?.length;
 window.ktSubmitted=(q,via)=>{
   record('question');
   if(!share.checked)return;
   const text=window.ktCleanQuestion(q);
   if(!text){note('This question was excluded from sharing.');return}
   const shared=active();
   if(!shared&&(!state.questionToken||Date.now()-state.questionStarted>windowMs)){
     state.questionToken=hex();state.questionStarted=Date.now();
   }
   const token=shared?state.token:state.questionToken;
   const startIfNeeded=shared?start():true;
   const message=hex();
   state.questions=[...new Set([...(state.questions||[]),token])].slice(-12);
   save();chatDelete.hidden=false;
   queue=queue.then(async()=>{
     if(!await startIfNeeded)throw Error();
     await post({kind:'question',token,shared,shareQuestion:true,message,via,text});
     if(share.checked)note(text===q?'Question shared. Uncheck to stop.':'Shared with sensitive patterns masked.');
   }).catch(()=>note('Sharing failed. Your chat still works.'));
 };
 chatDelete.onclick=async()=>{
   clearChatChoice();chatDelete.disabled=true;share.disabled=true;
   try{
     await queue;
     await Promise.all((state.questions||[]).map(token=>post({kind:'deleteQuestions',token})));
     delete state.questionToken;delete state.questions;save();chatDelete.hidden=true;
     note('Shared questions for this tab removed.');
   }catch{note('Removal could not be confirmed. Try again.')}
   finally{share.disabled=chatDelete.disabled=false}
 };
 new MutationObserver(()=>record(page())).observe(document.body,{attributes:true,attributeFilter:['data-section']});
 new MutationObserver(()=>{
   announce();
   if(!viewer.open||viewer.dataset.section!=='qa')clearChatChoice();
   if(viewer.open){
     const what={study:page(),meet:'about',courses:'training',qa:'chat',catalog:'catalog',draft:'email'}[viewer.dataset.section];
     if(what)record(what);
   }else record(page());
 }).observe(viewer,{attributes:true,attributeFilter:['open','data-section']});
 document.addEventListener('click',event=>{
   const a=event.target.closest('a,button');
   if(!a)return;
   const href=a.getAttribute('href')||'';
   if(/Karim-Thabet-CV\.pdf/i.test(href))record('cv');
   else if(href.startsWith('mailto:'))record('email');
   else if(/^https:\/\/(www\.)?linkedin\.com\//i.test(href))record('linkedin');
   else if(/^https:\/\/github\.com\//i.test(href))record('github');
   else if(a.id==='copy-email')record('copy-email');
   else if(a.id==='fit-tab')record('match');
   else if(a.id==='diagram-toggle')record(a.textContent.toLowerCase().includes('workflow')?'workflow':'model');
   else if(a.id==='video'&&/watch/i.test(a.textContent))record('video');
   else if(a.id==='listen')record('audio');
   else if(a.id==='lamp')record('theme');
   else if(a.id==='motion')record('pause');
   else if(a.dataset.skill!==undefined)record('skill-'+a.dataset.skill);
   else if(a.dataset.job!==undefined)record('job-'+a.dataset.job);
   else if(a.closest('#study')&&/^https:/.test(href))record('demo');
 },true);
 el('match').addEventListener('submit',()=>record('role'));
 window.addEventListener('pagehide',()=>{flush();visible=false;clearChatChoice()});
 window.addEventListener('pageshow',e=>{if(e.persisted){visible=!document.hidden;mark=performance.now();start()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else{visible=true;mark=performance.now();announce();start()}});
 setInterval(()=>{if(!document.hidden&&active())flush()},30000);
 if(!document.hidden)start();
 announce();
})();

