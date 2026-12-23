import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {KEEP,MAX_TURNS,validId} from './lab-store.mjs';
import {guide} from './junior.mjs';
import {cleanQuestion} from './sanitize.mjs';
const REV='test-chat-1';
const json=(v,s=200)=>Response.json(v,{status:s,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}});
const error=(s,message)=>json({error:message},s);
const digest=v=>createHash('sha256').update(v).digest();
const gates=new Map();
function allow(kind,limit){
 const now=Date.now();const old=gates.get(kind);
 if(!old||old.reset<now){gates.set(kind,{count:1,reset:now+60000});return true}
 return ++old.count<=limit;
}
async function body(req){
 const rd=req.body.getReader(),chunks=[];let bytes=0;
 while(true){const {done,value}=await rd.read();if(done)break;
   bytes+=value.byteLength;if(bytes>5200){await rd.cancel();throw Error('Size')}chunks.push(value)}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
const invalidRoom='This test ended or was deleted. Start a new test.';
const result=t=>json({number:t.number,text:t.answer,mode:t.mode,sources:t.sources,full:t.number>=MAX_TURNS});
export async function testChat(req,{store,local=false,env={},answer=guide}){
 // Allow only a loopback session started by the desktop app, or a tester with
 // the preview code. Production never offers test transcription.
 const url=new URL(req.url);
 const localRoom=local&&url.hostname==='127.0.0.1'&&url.protocol==='http:'&&!env.VERCEL;
 const code=env.KT_TEST_CODE?.trim()||'';
 const preview=!local&&env.VERCEL_ENV==='preview'&&code.length>=20&&code.length<=128&&url.protocol==='https:';
 if(!store||(!localRoom&&!preview))return error(404,'Recorded tests are available only in the configured preview or local dashboard.');
 if(req.method==='GET')return json({kind:store.kind,code:preview,ai:!!env.GROQ_API_KEY,revision:REV});
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin||!['same-origin',null].includes(req.headers.get('sec-fetch-site'))
   ||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return error(403,'Open the test site directly.');
 let b;try{b=await body(req)}catch{return error(400,'Invalid request.')}
 if(!b||typeof b!=='object')return error(400,'Invalid request.');
 try{
  if(b.action==='start'){
   if(b.accepted!==true||b.revision!==REV)return error(400,'Review the recording notice before starting.');
   if(!allow('start',35))return error(429,'Please wait one minute.');
   if(preview&&!(typeof b.code==='string'&&timingSafeEqual(digest(b.code),digest(code))))return error(403,'Check the test access code.');
   const token=randomBytes(32).toString('hex'),now=Date.now();
   await store.create(digest(token).toString('hex'),{revision:REV,origin:preview?'Preview':'Local',acceptedAt:new Date(now),
     startedAt:new Date(now),expiresAt:new Date(now+KEEP),count:0,turns:[]});
   return json({token,limit:MAX_TURNS});
  }
  if(!validId(b.token)||!['turn','delete'].includes(b.action))return error(400,'Start a recorded test first.');
  const id=digest(b.token).toString('hex');
  if(!allow('messages',240))return error(429,'Please wait one minute.');
  if(b.action==='delete'){await store.remove(id);return json({deleted:true})}
  if(!validId(b.messageId))return error(400,'Invalid message identifier.');
  const question=cleanQuestion(b.question);
  if(!question)return error(400,'Remove any secrets and keep your question under 600 characters.');
  const room=await store.read(id);
  if(!room||room.revision!==REV||room.startedAt<Date.now()-12*3600000)return error(410,invalidRoom);
  const duplicate=room.turns.find(t=>t.id===b.messageId);
  if(duplicate)return duplicate.question===question?result(duplicate):error(409,'This message ID was already used.');
  if(room.count>=MAX_TURNS)return error(409,'This test is full. Start another test.');
  const askedAt=Date.now();
  // The only context is from this recorded session plus a public project title.
  const context=room.turns.slice(-3).map(t=>t.question);
  if(['Oued Sentinel','AquaSphere','MotoGuard','ARCO','AI Battle'].includes(b.project))context.push(b.project);
  const r=await answer(new Request(new URL('/api/junior',url),{method:'POST',headers:{
    'content-type':'application/json',origin:url.origin,'sec-fetch-site':'same-origin'},
    body:JSON.stringify({question,context:context.slice(-3)})}),{GROQ_API_KEY:env.GROQ_API_KEY,GROQ_MODEL:env.GROQ_MODEL||'openai/gpt-oss-120b'});
  if(!r.ok)return error(502,'Karim Jr could not answer. Please retry.');
  const a=await r.json();
  if(typeof a.text!=='string'||!a.text.trim()||a.text.length>2800)return error(502,'No usable reply. Please retry.');
  const turn={id:b.messageId,number:room.count+1,askedAt,answeredAt:Date.now(),question,answer:a.text,
     via:b.via==='suggested'?'Suggested':'Typed',mode:a.mode==='groq'?'Groq':'Portfolio search',
     sources:(a.sources||[]).filter(s=>typeof s==='string'&&s.length<50).slice(0,10)};
  // Wait for an atomic write before displaying the answer. Retry keys are stable.
  const stored=await store.commit(id,turn);
  if(stored.error==='expired')return error(410,invalidRoom);
  if(stored.error||stored.turn.question!==question)return error(409,'Test changed. Please retry.');
  return result(stored.turn);
 }catch{return error(503,'Could not confirm the save. Check the test database and retry.')}
}
