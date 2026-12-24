/* New visits share activity and use a random portfolio-only browser key.
   Honor prior choices, browser privacy signals and local preview mode. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const box=el('kt-privacy'),form=el('kt-form'),viewer=el('viewer');
 const key='kt-tab-v2',persistent='kt-remember-v2',windowMs=1800000,month=30*86400000;
 const offline=document.documentElement.hasAttribute('data-local-preview')||location.protocol==='file:';
 const offKey='kt-visits-off',settings=el('kt-privacy-link'),details=el('kt-detailed');
 const signal=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
 const detailsOff='kt-details-off',returnOff='kt-return-off';
 const optOut=k=>{try{return localStorage.getItem(k)==='1'}catch{return false}};
 const storeOff=(k,off)=>{try{if(off)localStorage.setItem(k,'1');else localStorage.removeItem(k)}catch{}};
 const savedOff=()=>optOut(offKey);
 const setOff=value=>storeOff(offKey,value);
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
 const save=()=>{try{sessionStorage.setItem(key,JSON.stringify({...state,sharingVersion:4}))}catch{}};
 const expired=()=>!state.started||Date.now()-state.started>=windowMs;
 const enabled=()=>!signal&&!offline&&!savedOff()&&(state.choice==='basic'||state.choice==='yes');
 const active=()=>enabled()&&valid(state.token)&&!expired();
 const detailed=()=>state.choice==='yes'&&active()&&!optOut(detailsOff);
 // Pin the current visit at the first send, even if Firebase takes time to
 // get ready. A retry must never pick up a different visit from this tab.
 window.ktLinkable=enabled;
 window.ktBeginVisitLink=()=>{
   if(!window.ktLinkable())return null;
   if(!active())start();
   if(!active())return null;
   const initial=state.token;
   const current=()=>active()&&state.token===initial;
   return async()=>{
     if(!current())return '';
     const ok=await start();
     return ok&&current()?initial:'';
   };
 };
 const page=()=>/^#project\/(oued|motoguard|aquasphere|arco|quiz|battle|scizor|football|bijoux)$/.test(location.hash)?location.hash.slice(1):document.body.dataset.section||'home';
 const landing=page();
 const rememberCheck=el('kt-remember-more');
 let browser=offline?null:remembered();
 if(!state||typeof state!=='object'||Array.isArray(state))state={};
 const legacyOff=state.choice==='no'&&!state.sharingVersion;
 if(signal||savedOff()||state.choice==='no'||offline){
   if(browser&&(legacyOff||signal||savedOff())){state.retired=browser.id;try{localStorage.removeItem(persistent)}catch{}}
   browser=null;
   state.choice='no';state.ready=false;state.started=0;state.linked=false;
   if(legacyOff&&!signal&&!offline)setOff(true);
 }else{
   // An existing basic visit stays basic. A saved preference also applies to
   // new tabs. Never upgrade an earlier record just because the site changed.
   if(browser?.details===false)storeOff(detailsOff,true);
   if(!browser&&state.retired&&!state.linked)storeOff(returnOff,true);
   if(optOut(returnOff))browser=null;
   if(browser){
     const nav=performance.getEntriesByType('navigation')[0];
     if(!state.linked||nav?.type==='navigate')state={};
   }else if(state.linked)state={};
   const existing=state.choice==='basic'||state.choice==='yes';
   const basic=optOut(detailsOff)||browser?.details===false||state.choice==='basic';
   if(basic)limitToBasic();else state.choice='yes';
   // Without local storage this remains a single visit. No fingerprint fallback.
   if(!existing&&!browser&&!optOut(returnOff))enableMemory(!basic);
 }
 save();
 function limitToBasic(){
   state.choice='basic';
   if(state.source)state.source=basicSource();
   state.events=[];state.seen={};
 }
 function unremember(){
   if(browser){
     state.retired=browser.id;
     try{if(remembered()?.id===browser.id)localStorage.removeItem(persistent)}catch{}
   }
   browser=null;state.linked=false;rememberCheck.checked=false;
 }
 function enableMemory(more){
   try{
     const info={id:browser?.id||hex(),until:browser?.until||Date.now()+month,details:more};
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
 // Derive a broad traffic source locally. Never send an arbitrary referring
 // host or a URL, path, query string or fragment with a basic visit.
 function basicSource(){
   const tag=new URL(location.href).searchParams.get('utm_source')?.toLowerCase();
   if(tag&&'linkedin messenger github cv email google facebook instagram x whatsapp qr indeed telegram reddit discord slack tiktok youtube bing other'.split(' ').includes(tag))return {tag};
   const origin=referral();
   if(!origin)return {};
   const host=new URL(origin).hostname.toLowerCase();
   const domain={'linkedin.com':'linkedin','lnkd.in':'linkedin','github.com':'github','google.com':'google','messenger.com':'messenger',
     'facebook.com':'facebook','instagram.com':'instagram','x.com':'x','t.co':'x','youtube.com':'youtube','reddit.com':'reddit',
     'whatsapp.com':'whatsapp','t.me':'telegram','bing.com':'bing','tiktok.com':'tiktok','indeed.com':'indeed'};
   const key=Object.keys(domain).find(k=>host===k||host.endsWith('.'+k));
   return {tag:domain[key]||'other'};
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
 // A single notice follows the active footer, including native modal chat.
 const notice=el('kt-notice'),copy=el('kt-notice-copy'),picker=el('kt-share-mode');
 const privateKey='kt-jr-private',unlinkKey='kt-jr-unlinked';
 let privateChat=optOut(privateKey),separate=optOut(unlinkKey),chosen=false;
 const preferences=()=>{
   const visits=window.ktLinkable();
   const chats=!offline&&!signal&&!privateChat&&!optOut(privateKey);
   const link=visits&&chats&&!separate&&!optOut(unlinkKey);
   return {visits,chats,link,chosen};
 };
 window.ktPrivacy=preferences;
 const activeMode=()=>{
   const {visits,chats,link}=preferences();
   return link?'linked':visits&&chats?'separate':visits?'visits':chats?'chats':'off';
 };
 function noticeFor(mode){
   if(mode==='off')return 'Visit and chat sharing are off.';
   if(mode==='chats')return 'Karim sees chats for 30 days. Visit sharing is off.';
   const data=state.choice==='yes'?'activity, estimated city':'basic visit details';
   const span=browser?' across visits':'';
   if(mode==='linked')return 'Karim sees '+data+' and linked chats'+span+' for 30 days.';
   const tail=mode==='visits'?'Chat sharing is off.':'Chats are saved separately.';
   const visit=state.choice==='yes'?'activity and estimated city':data;
   return 'Karim sees '+visit+span+' for 30 days. '+tail;
 }
 function refreshNotice(){
   const inChat=viewer.open&&viewer.dataset.section==='qa';
   const slot=el(inChat?'jr-foot':'kt-home-foot');
   if(notice.parentElement!==slot)slot.append(notice);
   const chat=inChat?window.ktThreadStatus?.():'';
   const {visits}=preferences();
   let text=noticeFor(activeMode());
   if(offline)text='Local preview. No visit or chat data is saved.';
   else if(chat==='private')text=visits?noticeFor('visits'):'No new messages are shared with Karim.';
   else if(chat==='unlinked')text=noticeFor(visits?'separate':'chats');
   else if(chat==='linked'&&visits)text=noticeFor('linked');
   copy.textContent=activeMode()==='off'?'':'Visits, city and chats are saved for 30 days.';
 }
 function setChatOptions(value){
   const old=activeMode();
   privateChat=value==='off'||value==='visits';
   separate=value!=='linked';
   storeOff(privateKey,privateChat);
   storeOff(unlinkKey,separate);
   if(value!==old)chosen=true;
 }
 function announce(){
   window.dispatchEvent(new Event('kt-visit-state'));
   refreshNotice();
 }
 window.addEventListener('kt-thread-state',refreshNotice);
 window.addEventListener('storage',e=>{
   if(e.key!==privateKey&&e.key!==unlinkKey&&e.key!==null)return;
   // An opt-out in any open tab must apply immediately. Re-enabling on
   // another tab must not reclassify an existing private conversation.
   if(optOut(privateKey))privateChat=true;
   if(optOut(unlinkKey))separate=true;
   announce();
   if(box.open&&form.hidden)show();
 });
 async function post(payload){
   if(offline)throw Error('The local preview cannot send visit data.');
   const res=await fetch('/api/visit',{method:'POST',headers:{'Content-Type':'application/json'},
     signal:AbortSignal.timeout(14000),credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(payload),keepalive:true,cache:'no-store'});
   if(!res.ok){const msg=await res.json().catch(()=>null);throw Error(msg?.error||'Please try again later.')}
   if(!(await res.json()).ok)throw Error('Visit service is unavailable.');
 }
 function start(){
   if(!enabled())return;
   if(busy)return busy;
   if(browser&&Date.now()>=browser.until){
     unremember();state.ready=false;state.started=0;
     if(!optOut(returnOff))enableMemory(state.choice==='yes');
     save();announce();
   }
   if(expired()||!valid(state.token)){
     if(state.token)state.previous=[...(state.previous||[]),state.token].slice(-10);
     mark=performance.now();trackedPage=page();visible=!document.hidden;
     state={...state,token:hex(),started:Date.now(),entry:state.token?page():landing,events:[],seen:{},ready:false,linked:!!browser,source:state.choice==='yes'?originData():basicSource()};
     save();
   }
   if(state.ready)return Promise.resolve(true);
   const {token,source,entry}=state;
   const scope=state.choice==='yes'?{scope:'details',shared:true}:{scope:'basic'};
   busy=post({kind:'start',...scope,token,...source,entry,...(browser?{remember:true,browserToken:browser.id}:{})}).then(()=>{
     if(state.token===token&&enabled()){
       state.ready=true;save();
       if(box.open&&!el('kt-info').hidden)el('kt-summary').textContent=noticeFor(activeMode());
       if(waiting)flush();
       return true;
     }
     return false;
   }).catch(()=>false).finally(()=>{busy=null});
   return busy;
 }
 function count(){
   const now=performance.now();
   if(detailed()&&visible){
     state.seen[trackedPage]=(state.seen[trackedPage]||0)+Math.min(windowMs,Math.max(0,now-mark));
     waiting=true;
   }
   trackedPage=page();mark=now;visible=!document.hidden;
 }
 function flush(){
   if(!detailed())return;
   count();
   if(waiting&&active()&&!state.ready&&!busy){start();return}
   if(!waiting||!state.ready||!active())return;
   const {token,events}=state;
   const seen=Object.fromEntries(Object.entries(state.seen).map(([k,v])=>[k,Math.floor(v/1000)]).filter(([,v])=>v>0));
   if(!events.length&&!Object.keys(seen).length)return;
   waiting=false;save();
   post({kind:'activity',events,token,shared:true,last:page(),seen}).catch(()=>{if(state.token===token)waiting=true});
 }
 function record(action){
   if(!detailed())return;
   count();
   const s=Math.max(0,Math.floor((Date.now()-state.started)/1000));
   if(state.events.at(-1)?.action===action&&s-state.events.at(-1).s<=2&&action!=='question')return;
   state.events.push({action,s});state.events=state.events.slice(-30);save();
   waiting=true;clearTimeout(timeout);timeout=setTimeout(flush,780);
 }
 function stop(persist=true){
   clearTimeout(timeout);waiting=false;
   if(persist)setOff(true);
   unremember();
   state.ready=false;state.choice='no';state.started=0;state.source={};
   state.seen={};state.events=[];details.checked=false;
   save();announce();
 }
 window.addEventListener('storage',event=>{
   // A more restrictive choice in a second tab takes effect here as well.
   if(event.key===detailsOff&&event.newValue==='1'&&state.choice==='yes'){
     clearTimeout(timeout);waiting=false;limitToBasic();save();announce();
     if(box.open&&form.hidden)show();
   }
   if((event.key===offKey&&event.newValue==='1')||
      (browser&&(event.key===persistent||event.key===null)&&remembered()?.id!==browser.id)){
     stop(false);
     if(box.open)show();
   }
 });
 let applying=false;
 async function choose(){
   if(applying||signal||offline)return;
   const selected=picker.value;
   if(!['linked','separate','visits','chats','off'].includes(selected))return;
   setChatOptions(selected);
   if(selected==='off'||selected==='chats'){
     stop();box.close();return;
   }
   announce();
   const more=details.checked,link=rememberCheck.checked;
   const next=more?'yes':'basic';
   const previous=state.choice;
   applying=true;el('kt-on').disabled=true;
   try{
     if(busy)await busy;
     if(previous!==state.choice||!box.open)return;
     if(link&&!enableMemory(more)){
       el('kt-result').textContent='Browser storage is unavailable. Uncheck Remember to continue.';return;
     }
     if(!link&&browser){
       // A previously linked visit cannot take new unlinked activity.
       unremember();state.started=0;state.ready=false;
     }
     storeOff(detailsOff,!more);
     storeOff(returnOff,!link);
     setOff(false);
     if(more)state.choice=next;else limitToBasic();
     const current=active(),linkCurrent=link&&current&&!state.linked;
     if(current&&previous!==next){
       clearTimeout(timeout);waiting=false;mark=performance.now();trackedPage=page();
       state.source=more?originData():basicSource();
       if(more)state.ready=false;
     }
     save();announce();
     const token=state.token,ok=await start();
     if(!enabled()||state.choice!==next)return;
     if(!ok){el('kt-result').textContent='The site could not confirm this visit. You can still use the portfolio.';return}
     if(linkCurrent&&token===state.token&&browser){
       await post({kind:'remember',token,shared:true,remember:true,browserToken:browser.id});
       if(enabled()&&token===state.token){state.linked=true;save()}
     }
     if(box.open)box.close();
   }catch{el('kt-result').textContent='Could not save these options. Please try again.'}
   finally{applying=false;el('kt-on').disabled=signal||offline;announce()}
 }
 function adjustOptions(){
   const hide=offline||signal||picker.value==='off'||picker.value==='chats';
   el('kt-extra').hidden=hide;
   details.disabled=rememberCheck.disabled=hide;
 }
 picker.onchange=adjustOptions;
 el('kt-on').onclick=choose;
 function show(introduce=false){
   el('kt-result').textContent='';
   el('kt-info').hidden=introduce;
   form.hidden=!introduce||!!state.sent;
   rememberCheck.checked=!!browser;details.checked=state.choice==='yes';
   picker.value=activeMode();
   picker.disabled=signal||offline;
   adjustOptions();
   el('kt-on').disabled=signal||offline||applying;
   el('kt-off').textContent=activeMode()==='off'?'Close':'Stop sharing';
   el('kt-summary').textContent=offline?'Local preview. Sharing is off.':
     signal?'Your browser privacy signal keeps sharing off.':noticeFor(activeMode());
   el('kt-say').hidden=offline;
   el('kt-delete').hidden=offline||!(state.token||state.standalone||state.questionToken||browser||state.retired||state.questions?.length);
   el('kt-heading').textContent=introduce?'Introduce yourself':'Privacy';
   if(introduce){
     if(state.sent)el('kt-result').textContent='Thanks, Karim has your introduction.';
     el('kt-permission').textContent='Share these details with Karim by email and in his dashboard for up to 30 days. Emails can remain in his inbox.'+(active()?' Include my shared visit details and any chats linked to this visit.':' Visit analytics stay separate.');
   }
   if(!box.open){box.showModal();box.scrollTop=0}
   if(!form.hidden)form.elements.namedItem('name').focus();else el('kt-close').focus();
 }
 settings.onclick=e=>{e.preventDefault();show()};
 if(offline)el('kt-intro').hidden=true;
 el('kt-intro').onclick=el('kt-say').onclick=()=>show(true);
 el('kt-off').onclick=()=>{
   if(activeMode()!=='off'){setChatOptions('off');stop()}
   box.close();
 };
 el('kt-close').onclick=el('kt-cancel').onclick=()=>box.close();
 box.onclose=()=>{form.reset();announce()};
 el('kt-delete').onclick=async()=>{
   const old=[...new Set([...(state.previous||[]),...(state.questions||[]),state.token,state.standalone,state.introToken,state.questionToken].filter(valid))];
   const groups=[...new Set([state.retired,browser?.id].filter(valid))];
   stop();el('kt-delete').disabled=true;
   try{
     await busy;
     for(const id of groups)await post({kind:'forgetBrowser',token:id,browserToken:id});
     await Promise.all(old.map(token=>post({kind:'forget',token})));
     state={choice:'no'};save();show();
     el('kt-result').textContent='Visit records removed. Use Delete chat to remove a saved chat. Sent mail and exports remain.';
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
 // No chat text or session identifiers are sent through visit analytics.
 new MutationObserver(()=>record(page())).observe(document.body,{attributes:true,attributeFilter:['data-section']});
 new MutationObserver(()=>{
   refreshNotice();
   if(viewer.open){
     const what={study:page(),meet:'about',courses:'training',qa:'chat',catalog:'catalog',draft:'email'}[viewer.dataset.section];
     if(what)record(what);
   }else record(page());
 }).observe(viewer,{attributes:true,attributeFilter:['open','data-section']});
 document.addEventListener('click',event=>{
   if(!detailed())return;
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
 window.addEventListener('pagehide',()=>{flush();visible=false;});
 function syncPrivacy(){
   if(state.choice==='no')return;
   if(savedOff()||(browser&&(optOut(returnOff)||remembered()?.id!==browser.id))){
     stop(false);return;
   }
   if(optOut(detailsOff)&&state.choice==='yes'){
     clearTimeout(timeout);waiting=false;limitToBasic();save();announce();
   }
 }
 window.addEventListener('pageshow',e=>{if(e.persisted){syncPrivacy();visible=!document.hidden;mark=performance.now();start()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else{syncPrivacy();visible=true;mark=performance.now();announce();start()}});
 setInterval(()=>{if(!document.hidden&&enabled()){if(expired())start();else if(detailed())flush()}},30000);
 announce();
 if(!document.hidden)start();
})();
