'use strict';
// Typed messages, Enter and suggested prompts all use the same send path.
window.startPublicJr=({reset})=>{
 const by=id=>document.getElementById(id);
 const form=by('question'),input=by('query'),send=by('send-jr'),clear=by('clear-chat');
 const remove=by('jr-delete'),fail=by('jr-error'),notice=by('kt-notice');
 const revision='jr-live-2';
 const preview=location.protocol==='file:'||document.documentElement.hasAttribute('data-local-preview');
 const settings=()=>window.ktPrivacy?.()||{chats:false,link:false,chosen:false};
 const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 clear.textContent='New chat';
 let config=preview?false:null,checking=null,mode='',token='',count=0,pending=false,full=false,last=null;
 let attached=false,resolveVisit=null,chosen=false;
 const saving=()=>mode==='shared';
 window.ktThreadStatus=()=>{
   if(mode==='private'||config===false)return 'private';
   if(!saving()||!count)return '';
   return attached?'linked':'unlinked';
 };
 function render(){
   form.dataset.sharing=mode||'ready';
   remove.hidden=!token||(!count&&!last);
   remove.disabled=clear.disabled=pending;
   window.dispatchEvent(new Event('kt-thread-state'));
 }
 function error(text=''){
   fail.hidden=!text;fail.textContent=text;
 }
 function stopSaving(){
   mode='private';resolveVisit=null;
   // Keep the key for deleting a previously saved or unconfirmed exchange.
   if(!count&&!last)token='';
   error();render();
 }
 function review(){
   const prefs=settings();
   if(saving()&&(!prefs.chats||(!prefs.link&&(attached||resolveVisit))))stopSaving();
 }
 window.addEventListener('kt-visit-state',review);
 async function api(payload){
   const res=await fetch('/api/public-chat',{method:payload?'POST':'GET',credentials:'omit',cache:'no-store',
     referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,
     signal:AbortSignal.timeout(payload?30000:6000)});
   const data=await res.json().catch(()=>({}));
   if(!res.ok){const issue=new Error('Chat request failed');issue.status=res.status;throw issue}
   return data;
 }
 function open(){
   if(!mode&&!preview&&!config&&!checking){
     config=null;
     checking=api().then(c=>{
       config=c.revision===revision&&c.kind==='firestore';
     }).catch(()=>{config=false}).finally(()=>{checking=null;render()});
   }
   review();render();
 }
 input.addEventListener('input',()=>{if(!last)error()});
 function canSend(q){
   if(pending||full)return false;
   review();
   const prefs=settings();
   const shown=notice?.parentElement===by('jr-foot')&&notice.getClientRects().length>0&&
     getComputedStyle(notice).visibility==='visible';
   if(!shown&&saving())stopSaving();
   const selected=mode||(shown&&!preview&&prefs.chats&&config!==false?'shared':'private');
   if(selected==='shared'){
     if(typeof window.ktCleanQuestion!=='function'){error('Sharing is unavailable. Start a private chat.');return false}
     if(!window.ktCleanQuestion(q)){error('Remove keys or passwords before sharing.');return false}
     if(last&&last.q!==q){error('Send the previous question again or start a new chat.');return false}
   }
   if(!mode){
     mode=selected;
     if(saving()){
       token=hex();chosen=prefs.chosen;
       // First send only. A retry can resolve only this specific visit.
       if(prefs.link)resolveVisit=window.ktBeginVisitLink?.()||null;
     }
     render();
   }
   error();return true;
 }
 async function turn(q,via,project){
   if(!token||pending||!saving())return null;
   if(!last)last={q,via,project,messageId:hex(),wantsLink:!count&&!!resolveVisit};
   const safe=window.ktCleanQuestion(q);
   pending=true;render();error();
   try{
     if(checking)await checking;
     if(!config){last=null;stopSaving();return null}
     let visitToken='';
     if(last.wantsLink&&resolveVisit){
       const resolve=resolveVisit;
       const id=await resolve().catch(()=>'');
       if(resolve===resolveVisit&&settings().link&&window.ktLinkable?.())visitToken=id;
     }
     review();
     if(!saving()){if(!count){last=null;token=''}return null}
     const a=await api({action:'turn',revision,share:true,token,number:count+1,
       ...(count===0?{sharingMode:chosen?'selected':'default'}:{}),
       ...(visitToken?{linkVisit:true,visitToken,linkMode:chosen?'selected':'default'}:{}),
       messageId:last.messageId,question:safe,via:last.via,project:last.project});
     if(!a.saved||!a.text||a.number!==count+1)throw Error();
     attached=a.linked===true;
     count=a.number;last=resolveVisit=null;full=!!a.full;
     review();
     return {text:a.text,sources:Array.isArray(a.sources)?a.sources:[],mode:a.mode==='Groq'?'groq':'search',kind:a.kind};
   }catch(e){
     if(e.status===403||e.status===404){
       last=null;stopSaving();return null;
     }
     const message=e.status===410?'Chat expired or deleted. Choose New chat.':
       e.status===429?'Please wait a minute and retry.':
       e.status===409?'This chat changed. Start a new chat.':
       'Save unconfirmed. Press Send again to retry or start a new chat.';
     error(message);throw e;
   }finally{pending=false;render()}
 }
 remove.onclick=async()=>{
   if(pending||!token||!confirm('Delete this conversation from Karim’s dashboard and clear it here?'))return;
   pending=true;render();send.disabled=input.disabled=true;
   try{
     const r=await api({action:'delete',token});
     if(!r.deleted)throw Error();
     pending=false;token='';reset();by('kt-privacy').close();
     if(by('viewer').open&&by('viewer').dataset.section==='qa')input.focus({preventScroll:true});
   }catch{
     pending=false;render();send.disabled=input.disabled=full;
     by('kt-result').textContent='Could not confirm deletion. Try Delete chat again.';
   }
 };
 return {open,canSend,turn,locked:()=>pending||full,sharing:saving,afterReply(){
   if(full){input.disabled=send.disabled=true;error('Chat complete. Choose New chat to continue.')}
 },reset(){
   if(pending)return false;
   if(token&&!confirm('Start a new chat? To remove the saved chat first, cancel and choose Privacy → Delete chat.'))return false;
   mode=token='';count=0;attached=chosen=full=false;last=resolveVisit=null;error();open();return true;
 }};
};
