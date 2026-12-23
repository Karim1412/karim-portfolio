// When this deployment has no Redis configuration, the same shared visit
// fields live in Cloud Firestore. No second copy is sent to Redis.
import {createHmac,randomBytes} from 'node:crypto';
import {basicStart,privacySignal,metadata,identity,parse,respond,letter,pages,known} from './visits.mjs';
import {attention} from './insights.mjs';
import {KEEP,digest,validId} from './cloud.mjs';
const period=1800000;
const salt=randomBytes(32),limits=new Map();
function limited(req,op){
 const now=Date.now(),network=req.headers.get('x-vercel-forwarded-for')||'unknown';
 const key=createHmac('sha256',salt).update(network+'|'+op).digest('hex');
 if(limits.size>1200)for(const [k,v] of limits)if(v.end<=now)limits.delete(k);
 let row=limits.get(key);
 if(!row||row.end<=now){
   if(limits.size>=2200)return true;
   row={n:0,end:now+60000};limits.set(key,row);
 }
 return ++row.n>(op==='activity'?160:25);
}
async function alertOwner(db,ref,row,person,env,send){
 const at=Date.now(),kind=person?'followup':'notice';
 const to=env.ALERT_TO?.trim(),from=env.ALERT_FROM?.trim()||'onboarding@resend.dev';
 if(!env.RESEND_API_KEY||!to||!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(to))return;
 const cap=Math.min(5000,Math.max(0,Math.floor(Number(env.ALERT_DAILY_LIMIT??75)||0)));
 let status='failed';
 try{
   const counter=db.collection('ktDeliveryDays').doc(new Date(at).toISOString().slice(0,10));
   const allowed=await db.runTransaction(async tx=>{
    const used=(await tx.get(counter)).data()?.count||0;
    if(used>=cap)return false;
    tx.set(counter,{count:used+1,expiresAt:new Date(at+172800000)});return true;
   });
   if(!allowed)status='limited';
   else{
    const r=await send('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
     headers:{'content-type':'application/json',authorization:'Bearer '+env.RESEND_API_KEY,'idempotency-key':'kt/'+kind+'/'+ref.id},
     body:JSON.stringify({from,to:[to],...letter(row,person)})});
    status=r.ok?'accepted':'failed';await r.body?.cancel().catch(()=>{});
   }
 }catch{}
 // Deleted records cannot be restored by a late mail delivery.
 await ref.update({[kind]:{at,status}}).catch(()=>{});
}
const group=k=>digest('kt-remember-v2|'+k);
async function previous(tx,col,groupId,at,id){
 const prev=(await tx.get(col.where('browserId','==',groupId).select('at','site','shared').limit(2000))).docs
   .filter(d=>d.id!==id&&d.data().shared===true).map(d=>d.data().at).filter(t=>t>=at-KEEP&&t<=at).sort((a,b)=>a-b);
 return {browserId:groupId,ordinal:prev.length+1,firstAt:prev[0]||at,previousAt:prev.at(-1)||null};
}
export async function handleCloud(req,{env,db,send=fetch,now=Date.now}){
 const site=new URL(req.url).origin;
 if(env.VERCEL_ENV!=='production'||!site.startsWith('https://'))return respond(404,'Unavailable');
 if(req.method!=='POST')return respond(405,'POST only');
 if(req.headers.get('origin')!==site||![null,'same-origin'].includes(req.headers.get('sec-fetch-site')))return respond(403,'Use the portfolio.');
 let b;try{b=await parse(req)}catch{return respond(400,'Invalid message.')}
 if(!validId(b?.token)||!['start','activity','introduce','remember','forget','forgetBrowser'].includes(b.kind))return respond(400,'Invalid request.');
 if(limited(req,b.kind))return respond(429,'Please wait a minute.');
 const {kind}=b,id=digest(b.token),at=now(),col=db.collection('ktPortfolioVisits'),ref=col.doc(id);
 const intro=kind==='introduce'?identity(b.person):null;
 const linked=b.remember===true&&validId(b.browserToken);
 if(kind==='introduce'&&!intro)return respond(400,'Check your introduction.');
 if(kind==='remember'&&!linked)return respond(400,'Enable recognition.');
 if(kind==='start'&&/bot\b|spider|crawler|preview|facebookexternalhit|linkedinbot|lighthouse/i.test(req.headers.get('user-agent')||''))return respond();
 if(kind==='forgetBrowser'){
   if(b.token!==b.browserToken)return respond(400,'Invalid deletion key.');
   for(let i=0;i<30;i++){
     const set=await col.where('browserId','==',group(b.token)).limit(200).get();
     if(set.empty)return respond();
     const batch=db.batch();
     for(const d of set.docs)batch.delete(d.ref);
     await batch.commit();
   }
   return respond(503,'Retry removal.');
 }
 if(kind==='forget'){await ref.delete();return respond()}
 if(privacySignal(req)&&['start','remember','activity'].includes(kind))return respond(403,'Visit sharing is off.');
 if(!intro&&!basicStart(b)&&b.shared!==true)return respond(403,'Visit sharing is off.');
 const result=await db.runTransaction(async tx=>{
   const row=(await tx.get(ref)).data();
   if(row&&(row.site!==site||row.origin!=='Portfolio'||at-row.at>period||row.shared!==(basicStart(b)||b.shared===true)))return {error:410};
   if(kind==='start'||(intro&&b.shared!==true&&!row)){
     if(row){
       // Upgrading an active visit must not create another hit or email.
       if(row.scope==='basic'&&kind==='start'&&b.scope==='details'&&b.shared===true)
         tx.update(ref,{...metadata(req,b,true),entry:row.entry});
       return {};
     }
     const base={origin:'Portfolio',at,site,expiresAt:new Date(at+KEEP),shared:!intro,
       ...(intro?{intro:{...intro,at}}:metadata(req,b,true))};
     if(!intro&&linked)Object.assign(base,await previous(tx,col,group(b.browserToken),at,id));
     tx.create(ref,base);return {notify:base};
   }
   if(!row)return {error:410};
   if(intro){
     if(row.intro)return row.intro.name===intro.name&&row.intro.email===intro.email?{}:{error:409};
     tx.update(ref,{intro:{...intro,at}});return {notify:row};
   }
   if(kind==='remember'){
     if(!row.browserId)tx.update(ref,await previous(tx,col,group(b.browserToken),row.at,id));
     return {};
   }
   if(kind!=='activity'||row.scope==='basic'||!Array.isArray(b.events)||b.events.length>30)return {error:400};
   const elapsed=Math.min(1800,Math.max(0,Math.ceil((at-row.at)/1000)+5));
   const events=b.events.filter(e=>known.has(e?.action)&&Number.isInteger(e.s)&&e.s>=0&&e.s<=1800)
     .map(e=>({action:e.action,s:Math.min(elapsed,e.s)})).sort((a,b)=>a.s-b.s);
   const times=attention(b,pages,elapsed);
   if(!events.length&&!times.visible)return {error:400};
   if(row.activity?.at>at||row.activity?.visible>times.visible)return {};
   tx.update(ref,{activity:{at,last:pages.includes(b.last)?b.last:row.entry,events,...times}});return {};
 });
 if(result.error)return respond(result.error,'Refresh the page and try again.');
 if(result.notify)await alertOwner(db,ref,result.notify,intro?{...intro,at}:null,env,send);
 return respond();
}
