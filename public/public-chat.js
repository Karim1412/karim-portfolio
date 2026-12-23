'use strict';
// Public Karim Jr. No recording before an explicit first-send choice.
// The token and the choice only live in this page, separately from visit analytics.
window.startPublicJr=({reset,submit,grow})=>{
 const by=id=>document.getElementById(id);
 const form=by('question'),input=by('query'),send=by('send-jr'),clear=by('clear-chat');
 const panel=document.createElement('div');panel.id='jr-sharing';panel.hidden=true;
 panel.innerHTML=`<div id="jr-state"><span id="jr-shared-note" role="status"></span>
   <button type="button" id="jr-delete" hidden>Delete chat</button></div>
   <label id="jr-link-row" hidden><input type="checkbox" id="jr-link">Link this chat to my shared visit and any introduction</label>
   <div role="alert" id="jr-error"  hidden><span></span> <button type="button" id="jr-retry" hidden>Retry</button></div>`;
 form.prepend(panel);
 const options=document.createElement('div');options.id='jr-choices';options.hidden=true;
 options.innerHTML=`<button type="button" class="button glass" id="jr-private" aria-describedby="jr-shared-note">Send privately</button>
   <button type="button" class="button primary" id="jr-share" aria-describedby="jr-shared-note">Send &amp; share</button>`;
 form.querySelector('.queryline').after(options);
 const note=by('jr-shared-note'),share=by('jr-share'),priv=by('jr-private'),remove=by('jr-delete');
 const fail=by('jr-error'),retry=by('jr-retry');
 const revision='jr-live-2';
 clear.textContent='New chat';clear.title='Start over. Use Delete chat to remove an existing shared conversation.';
 const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 let config,initializing=false,mode='',token='',count=0,pending=false,full=false,last,staged;
 function error(text='',again=false){
   fail.hidden=!text;fail.firstElementChild.textContent=text;retry.hidden=!again;
 }
 async function api(payload){
   const res=await fetch('/api/public-chat',{method:payload?'POST':'GET',credentials:'omit',cache:'no-store',
     referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,
     signal:AbortSignal.timeout(payload?30000:6000)});
   const data=await res.json().catch(()=>({}));
   if(!res.ok){const issue=new Error('Chat request failed');issue.status=res.status;throw issue}
   return data;
 }
 const link=by('jr-link'),linkRow=by('jr-link-row');
 let attached=false;
 function toggleLink(){
   const available=!!window.ktLinkable?.();
   linkRow.hidden=!!mode||!config||!available;
   if(!available&&!mode)link.checked=false;
 }
 window.addEventListener('kt-visit-state',toggleLink);
 function render(){
   toggleLink();
   const choosing=!mode;
   options.hidden=!choosing;panel.hidden=false;send.hidden=choosing;
   form.dataset.sharing=mode||'choose';
   remove.hidden=mode!=='shared';remove.disabled=clear.disabled=retry.disabled=pending;
   priv.disabled=share.disabled=pending;
   if(choosing){
     share.disabled=!config;
     note.textContent=initializing?'Checking chat options…':!config?'Sharing is unavailable. You can still send privately.':
       'Send & share lets Karim review this chat in his dashboard for 30 days. You can delete it here.';
   }else if(mode==='private'){
     note.textContent='Private chat · No transcript in Karim’s dashboard';
   }else if(full){
     note.textContent='Chat complete. Choose New chat to continue.';
   }else{
     note.textContent=pending?'Saving to Karim’s dashboard…':count?(attached?'Saved · Linked to your shared visit':'Saved · Shared with Karim'):'Sharing with Karim';
   }
 }
 async function open(){
   toggleLink();if(mode||config||initializing)return;
   initializing=true;render();
   try{
     const c=await api();
     if(c.revision===revision&&c.kind==='firestore')config=c;
   }catch{/* Private chat remains available. */}
   finally{initializing=false;render()}
 }
 function stage(q,via){
   input.value=q;staged={q,via};grow();
   error();options.classList.add('jr-ready');
   if(via==='typed')priv.focus({preventScroll:true});
   else if(!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
   note.textContent=(config?'Choose once. Sharing lets Karim read this chat’s questions and replies for 30 days. You can delete it here.':note.textContent);
 }
 function choose(which){
   if(!input.value.trim()){input.value='';input.reportValidity();input.focus();return}
   const via=staged?.q===input.value.trim()?staged.via:'typed';
   submit(input.value,via,which);
 }
 share.onclick=()=>choose('shared');priv.onclick=()=>choose('private');
 input.addEventListener('input',()=>{staged=null;options.classList.remove('jr-ready');if(!last)error()});
 function canSend(q,via,choice){
   if(pending||full)return false;
   if(!mode&&!['shared','private'].includes(choice)){stage(q,via);return false}
   if((mode||choice)==='shared'){
     if(!config||typeof window.ktCleanQuestion!=='function'){error('Sharing unavailable. Please start a private chat.');return false}
     if(!window.ktCleanQuestion(q)){error('Remove keys or passwords before sharing.');return false}
     if(last&&last.q!==q){error('Retry the previous question or start a new chat.',true);return false}
   }
   if(!mode){
     mode=choice;if(mode==='private')link.checked=false;
     if(mode==='shared')token=hex();
     render();
   }
   staged=null;error();return true;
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
       'Save unconfirmed. Retry or start a new private chat.';
     error(message,![409,410].includes(e.status));throw e;
   }finally{
     pending=false;render();
     if(last)note.textContent='Shared chat · Save unconfirmed';
     else if(!full&&safe!==q)note.textContent='Saved with contact details masked · Shared with Karim';
   }
 }
 retry.onclick=()=>{if(last&&!pending)submit(last.q,last.via)};
 function clearState(){
   mode='';count=0;token='';attached=false;link.checked=false;full=false;last=staged=null;error();
   options.classList.remove('jr-ready');render();open();
 }
 remove.onclick=async()=>{
   if(pending||!token||!confirm('Delete this conversation from Karim’s dashboard and clear it here?'))return;
   pending=true;render();note.textContent='Deleting conversation…';
   try{
     const r=await api({action:'delete',token});
     if(!r.deleted)throw Error();
     pending=false;token='';reset();note.textContent='Chat deleted. '+note.textContent;
   }catch{
     pending=false;render();error('Could not confirm deletion. Try Delete chat again.');
   }
 };
 return {open,canSend,turn,sharing:()=>mode==='shared',afterReply(){
   if(full)input.disabled=send.disabled=true;
 },reset(){
   if(pending)return false;
   if(token&&!confirm('Start a new chat? The shared chat stays in Karim’s dashboard. To erase it, cancel and choose Delete chat.'))return false;
   clearState();return true;
 }};
};
