'use strict';
// A single submit path for typed questions, Enter and suggested prompts.
// Show the sharing setting before the first send. Freeze that setting for
// the conversation, and never infer a visit link from transcript sharing.
window.startPublicJr=({reset})=>{
 const by=id=>document.getElementById(id);
 const form=by('question'),input=by('query'),send=by('send-jr'),clear=by('clear-chat');
 const panel=by('jr-sharing'),note=by('jr-shared-note'),remove=by('jr-delete');
 const save=by('jr-save'),saveRow=by('jr-save-row'),fail=by('jr-error');
 const link=by('jr-link'),linkRow=by('jr-link-row');
 const revision='jr-live-2';
 clear.textContent='New chat';clear.title='Start over. Use Delete chat to erase a shared conversation.';
 const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 const preview=location.protocol==='file:'||document.documentElement.hasAttribute('data-local-preview');
 const privateKey='kt-jr-private',unlinkKey='kt-jr-unlinked';
 const privacySignal=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
 // The browser stores opt-out flags only, never a name, visit token or transcript here.
 const optedOut=key=>{try{return localStorage.getItem(key)==='1'}catch{return false}};
 const rememberOff=(key,off)=>{try{if(off)localStorage.setItem(key,'1');else localStorage.removeItem(key)}catch{}};
 let optOut=optedOut(privateKey),unlinked=optedOut(unlinkKey);
 let config=preview?false:null,checking=null,mode='',token='',count=0,pending=false,full=false,last,attached=false;
 let chosen=false,chosenLink=false,resolveVisit=null;
 function defaults(){
   chosen=chosenLink=false;
   resolveVisit=null;
   save.checked=!preview&&!privacySignal&&!optOut;
   link.checked=save.checked&&!unlinked;
 }
 defaults();
 function error(text=''){
   fail.hidden=!text;fail.textContent=text;
 }
 async function api(payload){
   const res=await fetch('/api/public-chat',{method:payload?'POST':'GET',credentials:'omit',cache:'no-store',
     referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,
     signal:AbortSignal.timeout(payload?30000:6000)});
   const data=await res.json().catch(()=>({}));
   if(!res.ok){const issue=new Error('Chat request failed');issue.status=res.status;throw issue}
   return data;
 }
 function toggleLink(){
   linkRow.hidden=!!mode||config===false||!save.checked||!window.ktLinkable?.();
   if(!mode)link.checked=!linkRow.hidden&&!unlinked&&!privacySignal;
 }
 window.addEventListener('kt-visit-state',toggleLink);
 save.onchange=()=>{
   if(mode)return;
   chosen=true;optOut=!save.checked;
   rememberOff(privateKey,optOut);
   render();
 };
 link.onchange=()=>{
   if(mode||linkRow.hidden)return;
   chosenLink=true;unlinked=!link.checked;
   rememberOff(unlinkKey,unlinked);
 };
 window.addEventListener('storage',event=>{
   if(event.key===privateKey){
     optOut=event.newValue==='1';
     if(optOut&&!mode){save.checked=false;render()}
   }else if(event.key===unlinkKey&&event.newValue==='1'){
     unlinked=true;resolveVisit=null;
     if(!mode)link.checked=false;
   }
 });
 function render(){
   panel.hidden=false;
   form.dataset.sharing=mode||'ready';
   saveRow.hidden=!!mode||config===false;
   toggleLink();
   remove.hidden=mode!=='shared';remove.disabled=clear.disabled=pending;
   note.hidden=!saveRow.hidden;
   if(!mode&&config===false&&!preview){
     note.textContent='Sharing unavailable · This chat is private';
   }else if(mode==='shared'&&checking){
     note.textContent='Checking the dashboard connection…';
   }else if(mode!=='shared'){
     note.textContent='Private chat · No transcript in Karim’s dashboard';
   }else if(full){
     note.textContent='Chat complete. Choose New chat to continue.';
   }else{
     note.textContent=pending?'Saving to Karim’s dashboard…':count?'':'Shared with Karim';
   }
 }
 function open(){
   // The first question may arrive before this GET completes. All send
   // paths await the same check. A failed check never uploads the question.
   if(!mode&&!preview&&!config&&!checking){
     config=null;
     checking=api().then(c=>{
       config=c.revision===revision&&c.kind==='firestore';
     }).catch(()=>{config=false}).finally(()=>{checking=null;render()});
   }
   render();
 }
 input.addEventListener('input',()=>{if(!last)error()});
 function canSend(q){
   if(pending||full)return false;
   // All paths (typed, Enter, suggested) use the same visible controls.
   const visible=el=>!!el.getClientRects().length&&getComputedStyle(el).visibility==='visible';
   const selected=mode||(!saveRow.hidden&&visible(saveRow)&&save.checked&&config!==false?'shared':'private');
   if(selected==='shared'){
     if(typeof window.ktCleanQuestion!=='function'){error('Sharing is unavailable. Start a private chat.');return false}
     if(!window.ktCleanQuestion(q)){error('Remove keys or passwords before sharing.');return false}
     if(last&&last.q!==q){error('Send the previous question again or start a new chat.');return false}
   }
   if(!mode){
     mode=selected;
     if(mode==='shared'){
       token=hex();
       // Only the visible link control on a new shared conversation can attach it.
       if(!linkRow.hidden&&visible(linkRow)&&link.checked&&!unlinked&&!privacySignal)
         resolveVisit=window.ktBeginVisitLink?.()||null;
     }else link.checked=false;
     render();
   }
   error();return true;
 }
 async function turn(q,via,project){
   if(!token||pending||mode!=='shared')throw Error();
   if(!last)last={q,via,project,messageId:hex(),wantsLink:!count&&!!resolveVisit};
   const safe=window.ktCleanQuestion(q);
   pending=true;render();error();
   try{
     if(checking)await checking;
     if(!config){
       // A private fallback cannot be upgraded later with prior context.
       mode='private';token='';last=resolveVisit=null;link.checked=false;
       return null;
     }
     let visitToken='';
     if(last.wantsLink&&resolveVisit&&!unlinked){
       const resolve=resolveVisit;
       const id=await resolve().catch(()=>'');
       if(resolve===resolveVisit&&!unlinked&&!optedOut(unlinkKey)&&window.ktLinkable?.())visitToken=id;
     }
     const a=await api({action:'turn',revision,share:true,token,number:count+1,
       ...(count===0?{sharingMode:chosen?'selected':'default'}:{}),
       ...(visitToken?{linkVisit:true,visitToken,linkMode:chosenLink?'selected':'default'}:{}),
       messageId:last.messageId,question:safe,via:last.via,project:last.project});
     if(!a.saved||!a.text||a.number!==count+1)throw Error();
     attached=a.linked===true;
     if(last.wantsLink&&!attached)error('Saved without a link because this visit could not be verified.');
     count=a.number;last=resolveVisit=null;full=!!a.full;
     return {text:a.text,sources:a.sources||[],mode:a.mode==='Groq'?'Groq AI':'Portfolio search'};
   }catch(e){
     if(e.status===403&&!count){
       mode='private';token='';last=resolveVisit=null;link.checked=false;
       return null;
     }
     const message=e.status===410?'Chat expired or deleted. Choose New chat.':
       e.status===429?'Please wait a minute and retry.':
       e.status===409?'This chat changed. Start a new chat.':
       'Save unconfirmed. Press Send again to retry or start a new chat.';
     error(message);throw e;
   }finally{
     pending=false;render();
     if(mode==='private')note.textContent='Sharing unavailable · This chat is private';
     else if(last)note.textContent='Shared chat · Save unconfirmed';
     else if(!full&&safe!==q)note.textContent='Saved with contact details masked · Shared with Karim';
   }
 }
 function clearState(){
   mode='';count=0;token='';attached=false;defaults();full=false;last=null;error();
   open();
 }
 remove.onclick=async()=>{
   if(pending||!token||!confirm('Delete this conversation from Karim’s dashboard and clear it here?'))return;
   pending=true;render();send.disabled=input.disabled=true;note.textContent='Deleting conversation…';
   try{
     const r=await api({action:'delete',token});
     if(!r.deleted)throw Error();
     pending=false;token='';reset();input.focus({preventScroll:true});
   }catch{
     pending=false;render();send.disabled=input.disabled=full;error('Could not confirm deletion. Try Delete chat again.');
   }
 };
 return {open,canSend,turn,locked:()=>pending||full,sharing:()=>mode==='shared',afterReply(){
   if(full)input.disabled=send.disabled=true;
 },reset(){
   if(pending)return false;
   if(token&&!confirm('Start a new chat? The shared chat stays in Karim’s dashboard. To erase it, cancel and choose Delete chat.'))return false;
   clearState();return true;
 }};
};
