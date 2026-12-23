import {createHash,createHmac,randomBytes} from 'node:crypto';
import {KEEP,MAX_TURNS,validId} from './cloud.mjs';
import {cleanQuestion} from './sanitize.mjs';
import {guide} from './junior.mjs';

const VERSION='jr-live-2';
const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff'};
const send=(data,status=200)=>Response.json(data,{status,headers});
const error=(status,message)=>send({error:message},status);
const reply=(t,linked)=>send({saved:true,linked,number:t.number,text:t.answer,mode:t.mode,kind:t.kind||undefined,sources:t.sources,full:t.number>=MAX_TURNS});
const expired=()=>error(410,'This conversation has ended. Choose New chat to continue.');
const gates=new Map(),salt=randomBytes(32);
// Per-instance abuse limits. No address is attached to a conversation or written to logs.
function limited(request,operation){
 const group=operation==='delete'?'delete':'turn';
 const key=group+createHmac('sha256',salt).update(request.headers.get('x-vercel-forwarded-for')||'local').digest('hex');
 const now=Date.now();
 if(gates.size>1500){for(const [k,v] of gates)if(v.until<=now)gates.delete(k)}
 const bucket=(id,limit)=>{
   let cell=gates.get(id);
   if(!cell||cell.until<=now){
     if(gates.size>=2048)return true;
     cell={count:0,until:now+60000};gates.set(id,cell);
   }
   return ++cell.count>limit;
 };
 return bucket(key,group==='turn'?32:15)||bucket(group,group==='turn'?240:80);
}
async function payload(req){
 const rd=req.body?.getReader();if(!rd)throw Error();
 let n=0;const chunks=[];
 while(true){
  const {done,value}=await rd.read();if(done)break;
  n+=value.byteLength;if(n>5200){await rd.cancel();throw Error()}chunks.push(value);
 }
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function publicChat(req,{env={},store,answer=guide}={}){
 const url=new URL(req.url);
 if(!store||env.VERCEL_ENV!=='production'||url.protocol!=='https:')return error(404,'Sharing is unavailable.');
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin||
    ![null,'same-origin'].includes(req.headers.get('sec-fetch-site'))||
    !/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return error(403,'Open the portfolio directly.');
 let b;try{b=await payload(req)}catch{return error(400,'Invalid message.')}
 if(!validId(b?.token)||!['turn','delete'].includes(b.action))return error(400,'Invalid chat request.');
 const id=createHash('sha256').update('kt-public-v1:'+b.token).digest('hex');
 if(limited(req,b.action))return error(429,'Too many requests. Please retry in a minute.');
 try{
   if(b.action==='delete'){await store.remove(id,url.origin);return send({deleted:true})}
   const privacy=req.headers.get('sec-gpc')==='1'||req.headers.get('dnt')==='1';
   if(privacy&&b.number===1&&b.sharingMode!=='selected')return error(403,'Sharing is off.');
   if(b.share!==true||b.revision!==VERSION)return error(403,'Sharing is unavailable for this conversation.');
   if(!validId(b.messageId)||!Number.isSafeInteger(b.number)||b.number<1||b.number>MAX_TURNS)
      return error(400,'Invalid message number. Start a new chat.');
   const question=cleanQuestion(b.question);
   if(!question)return error(400,'Remove sensitive details and keep the question under 600 characters.');
   const room=await store.read(id),now=Date.now();
   if(!room&&b.number!==1)return expired();
   if(room){
     if(privacy&&room.sharingMode!=='selected')return error(403,'Sharing is off.');
     if(room.site!==url.origin||room.revision!==VERSION)return expired();
     const prior=room.turns.find(t=>t.id===b.messageId);
     if(prior)return prior.number===b.number&&prior.question===question?reply(prior,!!room.visitId):error(409,'Message already used.');
     if(room.startedAt<now-12*3600000||room.count>=MAX_TURNS)return expired();
     if(room.count!==b.number-1)return error(409,'The chat has changed. Please start a new one.');
   }
   // Load only this room's last three exchanges. Never accept visitor-provided
   // history, other conversations, browser identifiers or analytics as evidence.
   const recent=(room?.turns||[]).slice(-3);
   const context=recent.map(t=>t.question.slice(0,600));
   const answers=recent.map(t=>t.answer.slice(0,1100));
   const focus=recent.at(-1)?.sources?.[0]||'';
   const project=typeof b.project==='string'&&b.project.length<=80?b.project:'';
   const r=await answer(new Request(new URL('/api/junior',url),{
     method:'POST',headers:{origin:url.origin,'sec-fetch-site':'same-origin','content-type':'application/json',
       'x-vercel-forwarded-for':req.headers.get('x-vercel-forwarded-for')||'local'},
     body:JSON.stringify({question,context,answers,focus,project})
   }),{GROQ_API_KEY:env.GROQ_API_KEY,GROQ_MODEL:env.GROQ_MODEL});
   if(!r.ok)return error(502,'Could not get an answer. Please retry.');
   const a=await r.json();
   if(typeof a.text!=='string'||!a.text.trim()||a.text.length>2800)return error(502,'No answer received. Please retry.');
   const turn={id:b.messageId,number:b.number,askedAt:now,answeredAt:Date.now(),question,answer:a.text,
     kind:typeof a.kind==='string'?a.kind:'portfolio',
     via:b.via==='suggested'?'Suggested':'Typed',mode:a.mode==='groq'?'Groq':a.kind==='glossary'?'Built-in explanation':a.kind==='offline'?'AI unavailable':'Portfolio search',
     sources:(Array.isArray(a.sources)?a.sources:[]).filter(s=>typeof s==='string'&&s.length<=50).slice(0,10)};
   // Only the first turn may attach a verified visit. No lookup by IP or device.
   // linkAcceptedAt records server validation for existing dashboard readers.
   // linkMode distinguishes the initial default from a visitor selection.
   let visitId=null;
   if(!privacy&&!room&&b.number===1&&b.linkVisit===true&&validId(b.visitToken)){
     try{visitId=await store.authorizeVisit(b.visitToken,url.origin,now)}catch{/* Unlinked when the visit could not be verified. */}
   }
   const seed=b.number===1?{revision:VERSION,origin:'Portfolio',site:url.origin,
     sharingMode:b.sharingMode==='default'?'default':b.sharingMode==='selected'?'selected':'legacy',
     ...(b.sharingMode==='selected'?{acceptedAt:new Date(now)}:{}),
     ...(visitId?{visitId,linkAcceptedAt:new Date(),
       linkMode:b.linkMode==='default'?'default':b.linkMode==='selected'?'selected':'legacy'}:{}),
     startedAt:new Date(now),expiresAt:new Date(now+KEEP)}:null;
   const saved=await store.commit(id,turn,seed);
   if(saved.error==='expired')return expired();
   if(saved.error||saved.turn.question!==question||saved.turn.number!==b.number)
      return error(409,'This chat changed. Please retry.');
   return reply(saved.turn,saved.linked);
 }catch{
   return error(503,'Save unconfirmed. Retry to check the same message.');
 }
}
