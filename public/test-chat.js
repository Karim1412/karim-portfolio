// Activated only by the dedicated test link. The API checks its deployment independently.
if(new URLSearchParams(location.search).get('kt_test')==='1'){
 window.startKarimLab=({reset,submit,showQA})=>{
   const by=id=>document.getElementById(id);
   const qa=by('qa'),form=by('question'),stage=by('jr-stage'),slot=stage.parentElement;
   qa.dataset.lab='waiting';
   const intro=document.createElement('section');
   intro.className='jr-join';
   intro.innerHTML=`<div class="jr-welcome">
     <div class="jr-preview-face"></div>
     <div class="jr-tag">KARIM JR &nbsp; / &nbsp; TEST SESSION</div>
     <h3>Start a recorded chat</h3>
     <p id="lab-terms">Checking the test connection…</p>
     <p id="lab-privacy">Use fictional examples. Leave out sensitive information.</p>
     <form id="lab-start" hidden>
       <label id="lab-code-field">Tester access code<input type="password" id="lab-code" autocomplete="off" maxlength="128" spellcheck="false"></label>
       <button id="lab-go" type="submit" class="button primary">Start recorded test</button>
     </form>
     <p id="lab-error" role="alert"></p>
     <button class="plain" type="button" id="lab-leave">Leave test</button>
   </div>`;
   qa.prepend(intro);
   const bar=document.createElement('div');
   bar.id='lab-bar';bar.innerHTML=`<span><i></i><b>Recorded test</b></span><small id="lab-save" role="status">Karim can read this chat</small><button id="lab-delete" type="button">Delete test</button>`;
   form.prepend(bar);
   const fail=document.createElement('p');fail.id='lab-failed';fail.hidden=true;fail.setAttribute('role','alert');
   const retry=document.createElement('button');retry.type='button';retry.textContent='Retry';retry.id='lab-retry';
   bar.after(fail);
   const info=by('chat-status'),input=by('query'),go=by('lab-go'),remove=by('lab-delete'),start=by('lab-start'),secret=by('lab-code'),error=by('lab-error');
   const step=by('lab-save');
   let config=null,token='',last=null,pending=false,full=false;
   const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
   async function api(payload){
     const res=await fetch('/api/test-chat',{method:payload?'POST':'GET',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(31500)});
     const value=await res.json().catch(()=>({}));
     if(!res.ok)throw Error(value.error||'The test server is unavailable.');
     return value;
   }
   async function check(){
     try{
       config=await api();
       if(config.revision!=='test-chat-1'||!['memory','firestore','emulator'].includes(config.kind))throw Error('Test service unavailable.');
       const local=config.kind==='memory',emulated=config.kind==='emulator';
       by('lab-terms').textContent='Karim can read every question and reply in his dashboard. '+(local?'This local rehearsal keeps them in memory until the launcher closes.':emulated?'This test uses a local Firestore emulator.':'Firebase saves this chat automatically. Karim can review it here for 30 days.');
       by('lab-privacy').textContent=(config.ai?'Groq may process questions and recent context. ':'')+'Use fictional details. You can delete this test from the chat.';
       by('lab-code-field').hidden=!config.code;secret.required=config.code;
       info.textContent=(config.ai?'Groq or portfolio search':'Portfolio search')+' · '+(local?'Temporary local session':emulated?'Firestore emulator':'Firebase · 30-day review');
       error.textContent='';start.hidden=false;
     }catch(e){config=null;by('lab-terms').textContent='This link needs a configured Vercel Preview or the local test dashboard.';error.textContent=e.message;start.hidden=true}
   }
   function joinScreen(){
     token='';last=null;pending=false;full=false;secret.value='';error.textContent='';fail.hidden=true;
     input.disabled=false;by('send-jr').disabled=false;qa.dataset.lab='waiting';intro.hidden=false;
     intro.querySelector('.jr-preview-face').append(stage);
   }
   by('lab-leave').onclick=()=>by('viewer').close();
   start.onsubmit=async e=>{
     e.preventDefault();if(!config||pending)return;
     go.disabled=true;pending=true;error.textContent='';go.textContent='Starting…';
     try{
       const s=await api({action:'start',code:secret.value.trim(),accepted:true,revision:'test-chat-1'});
       if(!s.token)throw Error('The session could not start.');
       token=s.token;secret.value='';slot.prepend(stage);intro.hidden=true;qa.dataset.lab='joined';
       step.textContent='Karim can read this chat';showQA();input.focus({preventScroll:true});
     }catch(e){error.textContent=e.message}
     finally{pending=false;go.disabled=false;go.textContent='Start recorded test'}
   };
   function busy(v){pending=v;remove.disabled=v;by('clear-chat').disabled=v;retry.disabled=v}
   function canSend(q){
     if(!token||pending||full)return false;
     if(!window.ktCleanQuestion(q)){fail.hidden=false;fail.textContent='Remove any keys or passwords before sending.';return false}
     return true;
   }
   async function turn(q,via,project){
     if(!token||pending)throw Error('Start the test first.');
     if(last?.q!==q)last={q,via,project,id:id()};
     busy(true);fail.hidden=true;step.textContent='Saving exchange…';
     try{
       const data=await api({action:'turn',token,question:window.ktCleanQuestion(q),messageId:last.id,via:last.via,project:last.project});
       if(!data.text)throw Error('Could not confirm the reply.');
       last=null;step.textContent='Saved · Karim can read this chat';
       if(data.full){full=true;step.textContent='Test complete. Reset to start another.';}
       return {text:data.text,sources:data.sources||[],mode:data.mode==='Groq'?'Groq AI':'Portfolio search'};
     }catch(e){
       step.textContent='Save unconfirmed';fail.hidden=false;
       fail.textContent=e.message+' ';fail.append(retry);
       throw e;
     }finally{busy(false)}
   }
   retry.onclick=()=>{if(last)submit(last.q,last.via)};
   remove.onclick=async()=>{
     if(!token||pending||!confirm('Delete this test transcript from the dashboard and clear this chat?'))return;
     busy(true);
     try{const r=await api({action:'delete',token});if(!r.deleted)throw Error();busy(false);reset();error.textContent='Test deleted.'}
     catch{fail.hidden=false;fail.textContent='Could not confirm deletion. Try again.'}
     finally{busy(false)}
   };
   by('clear-chat').textContent='New test';
   by('clear-chat').title='The saved transcript stays in the dashboard. To remove it, choose Delete test.';
   joinScreen();check();
   return {turn,canSend,ready:()=>!!token,reset:joinScreen,focus(){
     if(!token){if(config?.code)secret.focus({preventScroll:true});else go.focus({preventScroll:true})}
     else if(full){input.disabled=true;by('send-jr').disabled=true}
   }};
 };
}
