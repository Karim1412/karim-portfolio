'use strict';
// A single submit path for typed questions, Enter and suggested prompts.
// Transcript storage and linking are separate choices, scoped to one chat.
window.startPublicJr=({reset})=>{
 const by=id=>document.getElementById(id);
 const form=by('question'),input=by('query'),send=by('send-jr'),clear=by('clear-chat');
 const panel=by('jr-sharing'),note=by('jr-shared-note'),remove=by('jr-delete');
 const save=by('jr-save'),saveRow=by('jr-save-row'),fail=by('jr-error');
 const link=by('jr-link'),linkRow=by('jr-link-row');
 const revision='jr-live-2';
 clear.textContent='New chat';clear.title='Start over. Use Delete chat to erase a shared conversation.';
 const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 let config=false,initializing=false,mode='',token='',count=0,pending=false,full=false,last,attached=false;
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
   linkRow.hidden=!!mode||!config||!save.checked||!window.ktLinkable?.();
   if(linkRow.hidden&&!mode)link.checked=false;
 }
 window.addEventListener('kt-visit-state',toggleLink);
 save.checked=link.checked=false;
 save.onchange=()=>{note.hidden=true;toggleLink()};
 function render(){
   panel.hidden=false;
   form.dataset.sharing=mode||'ready';
   saveRow.hidden=!!mode||!config;
   toggleLink();
   remove.hidden=mode!=='shared';remove.disabled=clear.disabled=pending;
   note.hidden=!mode&&config;
   if(mode!=='shared'){
     note.textContent='Private chat · No transcript in Karim’s dashboard';
   }else if(full){
     note.textContent='Chat complete. Choose New chat to continue.';
   }else{
     note.textContent=pending?'Saving to Karim’s dashboard…':count?(attached?'Saved · Linked to your visit':'Saved · Shared with Karim'):'Shared with Karim';
   }
 }
 async function open(){
   render();
   if(mode||config||initializing||location.protocol==='file:')return;
   initializing=true;
   try{
     const c=await api();
     config=c.revision===revision&&c.kind==='firestore';
   }catch{/* Sending privately stays available, including during initialization. */}
   finally{initializing=false;render()}
 }
 input.addEventListener('input',()=>{if(!last)error()});
 function canSend(q){
   if(pending||full)return false;
   const selected=mode||(config&&save.checked?'shared':'private');
   if(selected==='shared'){
     if(!config||typeof window.ktCleanQuestion!=='function'){error('Sharing is unavailable. Start a private chat.');return false}
     if(!window.ktCleanQuestion(q)){error('Remove keys or passwords before sharing.');return false}
     if(last&&last.q!==q){error('Send the previous question again or start a new chat.');return false}
   }
   if(!mode){
     mode=selected;
     if(mode==='shared')token=hex();
     else link.checked=false;
     render();
   }
   error();return true;
 }
 async function turn(q,via,project){
   if(!token||pending||mode!=='shared')throw Error();
   if(!last)last={q,via,project,messageId:hex(),wantsLink:!count&&link.checked};
   const safe=window.ktCleanQuestion(q);
   pending=true;render();error();
   try{
     const visitToken=last.wantsLink?await window.ktLinkToVisit?.():'';
     const a=await api({action:'turn',revision,share:true,token,number:count+1,
       ...(visitToken?{linkVisit:true,visitToken}:{}),
       messageId:last.messageId,question:safe,via:last.via,project:last.project});
     if(!a.saved||!a.text||a.number!==count+1)throw Error();
     attached=a.linked===true;
     if(last.wantsLink&&!attached)error('Saved without a link because this visit could not be verified.');
     count=a.number;last=null;full=!!a.full;
     return {text:a.text,sources:a.sources||[],mode:a.mode==='Groq'?'Groq AI':'Portfolio search'};
   }catch(e){
     const message=e.status===410?'Chat expired or deleted. Choose New chat.':
       e.status===429?'Please wait a minute and retry.':
       e.status===409?'This chat changed. Start a new chat.':
       'Save unconfirmed. Press Send again to retry or start a new chat.';
     error(message);throw e;
   }finally{
     pending=false;render();
     if(last)note.textContent='Shared chat · Save unconfirmed';
     else if(!full&&safe!==q)note.textContent='Saved with contact details masked · Shared with Karim';
   }
 }
 function clearState(){
   mode='';count=0;token='';attached=false;save.checked=link.checked=false;full=false;last=null;error();
   open();
 }
 remove.onclick=async()=>{
   if(pending||!token||!confirm('Delete this conversation from Karim’s dashboard and clear it here?'))return;
   pending=true;render();send.disabled=input.disabled=true;note.textContent='Deleting conversation…';
   try{
     const r=await api({action:'delete',token});
     if(!r.deleted)throw Error();
     pending=false;token='';reset();note.hidden=false;note.textContent='Chat deleted.';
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
