// Only the explicit allow-list below enters a visit record. Never store raw headers,
// addresses, form drafts, unshared questions, role descriptions, arbitrary URLs or mouse motion.
import { createHmac } from 'node:crypto';
import { TTL,saveFirst,get,put,index,erase,takeSlot } from './redis.mjs';
import {sources,validToken,digest,originInfo,extraActions,remember,forgetBrowser,attention,removeQuestions} from './insights.mjs';
import {cleanQuestion} from './sanitize.mjs';
export const pages=['home','projects','experience','skills','education','ieee','contact',
  ...['oued','aquasphere','motoguard','arco','quiz','battle','scizor','football','bijoux','ascent-ieee-epi-sb'].map(id=>'project/'+id)];
export const actions=['about','training','cv','email','copy-email','github','linkedin','chat','question','match','role','catalog'];
export const known=new Set([...pages,...actions,...extraActions]);
const normalize=(s,n=80)=>typeof s==='string'?s.normalize('NFC').replace(/[\x00-\x1F\x7F-\x9F\u200B-\u200F\u202A-\u202E\u2066-\u2069<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
const mailPattern=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
export const respond=(status=200,error)=>Response.json(error?{error}:{ok:true},{status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}});
export function hostname(raw){
  try{
    const url=new URL(raw);
    const host=url.hostname.toLowerCase().replace(/^www\./,'');
    if(['http:','https:'].includes(url.protocol)&&/^(?:[a-z0-9-]+\.)+[a-z]{2,30}$/.test(host)&&host.length<110&&!host.endsWith('.local'))return host;
  }catch{}
  return '';
}
export function identity(data){
  if(data?.permission!==true) return null;
  const name=normalize(data.name,72),company=normalize(data.company),role=normalize(data.role,65);
  const email=normalize(data.email,160),linkedin=normalize(data.linkedin,150);
  if(name.length<2 || /https?:|www\.|@/i.test(name) || (email&&!mailPattern.test(email)))return null;
  let link='';
  if(linkedin){
    try{
      const u=new URL(linkedin);
      if(u.protocol!=='https:'||hostname(linkedin)!=='linkedin.com'||!/^\/in\/[a-z\d%_-]+\/?$/i.test(u.pathname))return null;
      link='https://www.linkedin.com'+u.pathname;
    }catch{return null}
  }
  return {name,company,role,email,linkedin:link};
}
function locationFor(headers,platform){
  if(!platform)return {};
  let city=headers.get('x-vercel-ip-city')||'';
  try{ city=decodeURIComponent(city.replace(/\+/g,' ')) }catch{city=''}
  const cc=headers.get('x-vercel-ip-country')||'',region=headers.get('x-vercel-ip-country-region')||'';
  return {country:/^[A-Z]{2}$/.test(cc)?cc:'',region:/^[A-Z0-9-]{1,6}$/.test(region)?region:'',city:normalize(city,70)};
}
function browserFor(h){
  const ua=h.get('user-agent')||'';
  const match=(items,fallback='Other')=>items.find(([re])=>re.test(ua))?.[1]||fallback;
  const os=match([[/iPhone|iPad|iPod/i,'iOS'],[/Android/i,'Android'],[/Windows/i,'Windows'],[/Macintosh|Mac OS/i,'macOS'],[/CrOS/i,'ChromeOS'],[/Linux/i,'Linux']]);
  const browser=match([[/LinkedInApp/i,'LinkedIn'],[/Instagram/i,'Instagram'],[/Edg|Edge/i,'Edge'],[/OPR|Opera/i,'Opera'],[/Firefox|FxiOS/i,'Firefox'],[/SamsungBrowser/i,'Samsung'],[/Chrome|CriOS/i,'Chrome'],[/Safari/i,'Safari']]);
  const device=match([[/iPad|Tablet|Android(?!.*Mobile)/i,'Tablet'],[/iPhone|Mobile|iPod|Android/i,'Mobile']],ua?'Desktop':'Unknown');
  const language=(h.get('accept-language')||'').split(/[-,;]/)[0].toLowerCase();
  const major=ua.match(/(?:Edg|OPR|Firefox|FxiOS|SamsungBrowser|CriOS|Chrome|Version)\/(\d{1,3})\b/i)?.[1]||'';
  return {os,browser,device,browserMajor:['Chrome','Safari','Firefox','Edge','Opera','Samsung'].includes(browser)?major:'',language:/^[a-z]{2,3}$/.test(language)?language:''};
}
// A basic visit is a narrower scope. Never expand it to a detailed visit from headers.
// The shared flag describes delivery to the dashboard, not an affirmative user action.
export const basicStart=b=>b.kind==='start'&&b.scope==='basic';
export const privacySignal=req=>req.headers.get('sec-gpc')==='1'||req.headers.get('dnt')==='1';
export function metadata(request,b,platform){
  if(basicStart(b)){
    const cc=platform?request.headers.get('x-vercel-ip-country'):'';
    return {scope:'basic',site:new URL(request.url).origin,entry:pages.includes(b.entry)?b.entry:'home',
      country:/^[A-Z]{2}$/.test(cc)?cc:'',device:browserFor(request.headers).device,
      tag:sources.includes(b.tag)?b.tag:''};
  }
  return {
    scope:'details',referrer:hostname(b.referrer), ...originInfo(request,b,platform),
    entry:pages.includes(b.entry)?b.entry:'home',
    site:new URL(request.url).origin, ...browserFor(request.headers),...locationFor(request.headers,platform)
  };
}
export function letter(visit,intro){
  const {city,region,country,entry,site,device,browser,os,at,referrer,tag}=visit;
  const title=intro?'New portfolio introduction':'New portfolio visit';
  const fields=[['Time in Tunisia',new Date(intro?.at||at).toLocaleString('en-GB',{timeZone:'Africa/Tunis'})]];
  if(intro)fields.push(['Name',intro.name],['Role',intro.role],['Company',intro.company],['Email',intro.email],['LinkedIn',intro.linkedin]);
  if(visit.shared)fields.push(
    ['Portfolio visits',visit.browserId?(visit.ordinal>1?'Returning browser, visit '+visit.ordinal:'First recorded visit'):'No browser link'],
    ['Previous recorded visit',visit.previousAt?new Date(visit.previousAt).toLocaleString('en-GB',{timeZone:'Africa/Tunis'}):''],
    ['Approximate location',[city,region,country].filter(Boolean).join(', ')||'Unknown'],
    ['Device',[device,browser,os].filter(Boolean).join(' · ')],['Referring site',referrer||'Unavailable'],['Source tag',tag],['Placement',visit.medium],['Campaign',visit.campaign],
    ['Embedded browser hint',visit.app],['Entry page',site+'/#'+entry]);
  const note=intro?'These details were volunteered and are unverified.':visit.scope==='basic'?
    'Only basic visit statistics were shared. No name was supplied at entry.':
    'Detailed visit sharing is enabled. No name was supplied at entry.';
  const text=[title,'',...fields.filter(([,v])=>v).map(([k,v])=>k+' — '+v),'',note,'Open your local KT dashboard for details.'].join('\n');
  return {subject:'KT Portfolio | '+title,text};
}
async function notify(db,id,base,intro,opts){
  const {env,now,send}=opts;
  const kind=intro?'followup':'notice',at=now();
  const note=letter(base,intro);
  let status='disabled';
  // Only the site owner sets the recipient and sender. Public input stays in plain text.
  const to=env.ALERT_TO?.trim(),from=env.ALERT_FROM?.trim()||'onboarding@resend.dev';
  const limit=Math.max(0,Math.min(5000,Math.trunc(Number(env.ALERT_DAILY_LIMIT??75))||0));
  if(env.RESEND_API_KEY && mailPattern.test(to||'') && mailPattern.test(from)){
    try{
      if(!await takeSlot(db,'mail:'+Math.floor(at/86400000),2*86400,limit)) status='limited';
      else {
        const response=await send('https://api.resend.com/emails',{
          method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
          headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'kt/'+kind+'/'+id},
          body:JSON.stringify({...note,from,to:[to]})});
        status=response.ok?'accepted':'failed';
        await response.body?.cancel().catch(()=>{});
      }
    }catch{status='failed'}
  }
  // Do not copy names, locations or message bodies into an additional log.
  if(await get(db,id,'base'))await put(db,id,kind,{at,status},Math.max(1,TTL-Math.floor((now()-base.at)/1000)));
}
export async function parse(req){
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))throw Error();
  const r=req.body.getReader();
  const chunks=[];
  let size=0;
  for(;;){const {value,done}=await r.read();if(done)break;
    if((size+=value.byteLength)>5200){await r.cancel();throw Error()}
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function handle(req,opts){
  const {db,env,now=Date.now}=opts;
  if(req.method!=='POST')return respond(405,'POST only');
  if(req.headers.get('origin')!==new URL(req.url).origin||!['same-origin',null].includes(req.headers.get('sec-fetch-site')))return respond(403,'Use the portfolio.');
  let b;
  try{b=await parse(req)}catch{return respond(400,'Invalid message')}
  if(!validToken(b?.token)||!['start','activity','introduce','forget','question','deleteQuestions','remember','forgetBrowser'].includes(b.kind))return respond(400,'Invalid visit.');
  const id=digest(b.token),at=now();
  const options={...opts,now,send:opts.send||fetch};
  try{
    if(b.kind==='forgetBrowser'){
      if(!validToken(b.browserToken)||b.token!==b.browserToken)return respond(400,'Invalid deletion key.');
      await forgetBrowser(db,b.browserToken);return respond();
    }
    if(b.kind==='deleteQuestions'){await removeQuestions(db,id);return respond()}
    if(b.kind==='forget'){if(await get(db,id,'base'))await erase(db,id);return respond()}
    const intro=b.kind==='introduce'?identity(b.person):null;
    if(b.kind==='introduce'&&!intro)return respond(400,'Check your introduction and permission.');
    const question=b.kind==='question'&&b.shareQuestion===true?cleanQuestion(b.text):'';
    if(b.kind==='question'&&(!question||!validToken(b.message)))return respond(400,'Question cannot be saved.');
    if(b.kind==='remember'&&!(b.remember===true&&validToken(b.browserToken)))return respond(400,'Please enable browser recognition.');
    if(privacySignal(req)&&['start','remember','activity'].includes(b.kind))return respond(403,'Visit sharing is off.');
    if(!intro&&!question&&!basicStart(b)&&b.shared!==true)return respond(400,'Visit sharing is off.');
    if(b.kind==='start'&&/bot\b|spider|crawler|preview|facebookexternalhit|linkedinbot|lighthouse/i.test(req.headers.get('user-agent')||''))return respond();
    const platform=env.VERCEL_ENV==='production';
    {
      // Ephemeral abuse counters. A rotating server-side HMAC keeps raw network addresses out of the data store.
      const network=platform?(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'shared').split(',')[0].trim():'shared';
      const group=b.kind==='activity'?'activity':b.kind==='question'?'messages':'registration';
      const minute=Math.floor(at/60000);
      const slot=createHmac('sha256',env.UPSTASH_REDIS_REST_TOKEN).update(network+'|'+group+'|'+minute).digest('hex').slice(0,22);
      if(!await takeSlot(db,slot,125,group==='activity'?180:group==='messages'?45:16))return respond(429,'Please wait a minute.');
    }
    if(await get(db,id,'revoked'))return respond(410,'Sharing was stopped.');
    if(b.kind==='start'||((intro||question)&&b.shared!==true)){
      const base=b.kind==='start'?{at,shared:true,...metadata(req,b,platform)}:{at,shared:false,questionsOnly:!!question};
      base.site=new URL(req.url).origin;base.origin='Portfolio';
      const fresh=await saveFirst(db,id,'base',base);
      if(fresh){
        if(base.shared&&b.remember===true&&validToken(b.browserToken))await remember(db,id,base,b.browserToken);
        await index(db,id,at);
        if(base.shared)await notify(db,id,base,null,options);
      }else {
        const previous=await get(db,id,'base');
        if(!previous||previous.shared!==base.shared||!!previous.questionsOnly!==!!base.questionsOnly||at-previous.at>1800000)return respond(410,'Visit expired.');
        if(previous.scope==='basic'&&b.kind==='start'&&b.scope==='details'&&b.shared===true){
          await put(db,id,'base',{...previous,...metadata(req,b,platform),entry:previous.entry},
            Math.max(1,TTL-Math.floor((at-previous.at)/1000)));
        }
        await index(db,id,previous.at);
      }
      if(!intro&&!question)return respond();
    }
    const base=await get(db,id,'base');
    if(!base||at-base.at>1800000)return respond(410,'Visit expired.');
    const ttl=TTL-Math.floor((at-base.at)/1000);
    if(b.kind==='remember'){
      if(!base.shared)return respond(409,'This record is separate from visit analytics.');
      await remember(db,id,base,b.browserToken);return respond();
    }
    if(question){
      if((b.shared===true)!==base.shared||(!base.shared&&!base.questionsOnly))return respond(409,'Question sharing changed.');
      const list=await get(db,id,'questions')||[];
      const uuid=digest(b.message).slice(0,32);
      if(list.some(q=>q.id===uuid))return respond();
      list.push({id:uuid,text:question,at,via:b.via==='suggested'?'Suggested':'Typed'});
      await put(db,id,'questions',list.slice(-30),ttl);
      if(await get(db,id,'revoked'))await removeQuestions(db,id);
      return respond();
    }
    if(intro){
      if(base.questionsOnly)return respond(409,'This is a separate question record.');
      if((b.shared===true)!==base.shared)return respond(409,'Please refresh the page.');
      const person={...intro,at};
      if(await saveFirst(db,id,'intro',person,ttl)) await notify(db,id,base,person,options);
      else if(JSON.stringify({...await get(db,id,'intro'),at})!==JSON.stringify(person))return respond(409,'Already introduced.');
    }else if(b.kind==='activity'){
      if(!base.shared||base.scope==='basic'||!Array.isArray(b.events)||b.events.length>30)return respond(400,'Invalid visit activity.');
      const events=b.events.filter(e=>known.has(e?.action)&&Number.isInteger(e.s)&&e.s>=0&&e.s<=1800)
        .map(({action,s})=>({action,s:Math.min(s,Math.ceil((at-base.at)/1000)+5)})).sort((a,b)=>a.s-b.s);
      const visible=attention(b,pages,Math.min(1800,Math.max(0,Math.ceil((at-base.at)/1000)+4)));
      if(!events.length&&!visible.visible)return respond(400,'No supported actions.');
      const last=pages.includes(b.last)?b.last:base.entry;
      await put(db,id,'activity',{at,events,last,...visible},ttl);
    }
    return respond();
  }catch{return respond(503,'The visit service is temporarily unavailable.')}
}
