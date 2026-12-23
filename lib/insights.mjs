
import { createHash } from 'node:crypto';
import { PREFIX,TTL,erase,get,key,put } from './redis.mjs';
export const validToken=t=>typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);
export const digest=s=>createHash('sha256').update(s).digest('hex');
export const sources=['linkedin','messenger','github','cv','email','google','facebook','instagram','x','whatsapp','qr','indeed','telegram','reddit','discord','slack','tiktok','youtube','bing','other'];
export const mediums=['post','social','profile','dm','messaging','document','referral','email','bio','qr','video','comment','signature','application','story'];
export const campaigns=['portfolio','launch','video','application','networking','followup','profile','cv','internship','freelance','jobs','demo'];
const bucket=['phone','tablet','laptop','wide'];
function appHint(ua){
  // These are clues about an embedded browser, not proof that an app referred someone.
  if(/MessengerForiOS|FBAN[\/:]Messenger|MessengerLite|FB_IAB\/MESSENGER|FBAN\/Orca-Android/i.test(ua))return 'Messenger';
  if(/LinkedInApp|LinkedIn\/[0-9]/i.test(ua))return 'LinkedIn';
  if(/Instagram/i.test(ua))return 'Instagram';
  if(/FBAN\/FBIOS|FB_IAB\/FB4A|FBAN\/FB4A/i.test(ua))return 'Facebook';
  return '';
}
export function originInfo(req,b,hosted){
  let zone=hosted?req.headers.get('x-vercel-ip-timezone'):'';
  if(!/^[A-Za-z_+-]+\/[A-Za-z0-9_+/-]{2,55}$/.test(zone||''))zone='';
  return {tag:sources.includes(b.tag)?b.tag:'',medium:mediums.includes(b.medium)?b.medium:'',
    campaign:campaigns.includes(b.campaign)?b.campaign:'',viewport:bucket.includes(b.viewport)?b.viewport:'',
    zone,app:appHint(req.headers.get('user-agent')||'')};
}
// A persistent key is created only after the browser owner chooses to be remembered.
// The derived lookup ID cannot be used as the deletion capability.
const groupKey=token=>digest('kt-remember-v2|'+token);
const groupIndex=id=>PREFIX+'browser:'+id;
export async function remember(db,id,base,token){
  if(!base.shared||!validToken(token)||base.browserId)return;
  const browserId=groupKey(token);
  const k=groupIndex(browserId);
  const [,,,total,newest,oldest]=await db(
    ['ZADD',k,base.at,id],['ZREMRANGEBYSCORE',k,'-inf',base.at-TTL*1000],['EXPIRE',k,TTL],
    ['ZCARD',k],['ZREVRANGE',k,0,1],['ZRANGE',k,0,0]);
  const previousId=newest.find(k=>k!==id);
  const [prev,first]=previousId?await Promise.all([get(db,previousId,'base'),get(db,oldest[0],'base')]):[null,null];
  if(await get(db,id,'revoked'))return;
  Object.assign(base,{browserId,ordinal:total,firstAt:first?.at||base.at,previousAt:prev?.at||null});
  await put(db,id,'base',base,Math.max(1,TTL-Math.ceil((Date.now()-base.at)/1000)));
}
export async function forgetBrowser(db,token){
  if(!validToken(token))return;
  const browserId=groupKey(token),k=groupIndex(browserId);
  // Bound each pipeline and remove only records in this random key's index.
  for(let batch=0;batch<25;batch++){
    const [ids]=await db(['ZREVRANGE',k,0,49]);
    if(!ids.length)return;
    await db(...ids.flatMap(id=>[
      ['SET',key(id,'revoked'),'1','EX',3600],
      ['ZREM',PREFIX+'arrivals',id],
      ['DEL',...['base','activity','intro','notice','followup','questions'].map(f=>key(id,f))],
      ['ZREM',k,id]
    ]));
    if(ids.length<50)return;
  }
  throw Error('Retry to finish removing visits');
}
export const extraActions=['workflow','model','audio','video','theme','pause','network','source','demo',
 ...Array.from({length:8},(_,i)=>'skill-'+i),...Array.from({length:4},(_,i)=>'job-'+i)];
export function attention(b,pages,seconds){
  const times={};let remaining=seconds;
  if(b.seen&&typeof b.seen==='object'){
    for(const name of pages){
      const v=b.seen[name];
      if(Number.isInteger(v)&&v>0&&remaining>0){times[name]=Math.min(remaining,v);remaining-=times[name]}
    }
  }
  return {seen:times,visible:seconds-remaining};
}
export async function removeQuestions(db,id){
  const base=await get(db,id,'base');
  if(base?.questionsOnly)await erase(db,id);
  else await db(['DEL',key(id,'questions')]);
}

