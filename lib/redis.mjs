// Upstash REST. The local admin uses only ZREVRANGE and MGET with a read-only credential.
export const PREFIX='kt11:';
export const TTL=30*24*3600;
export const INDEX=PREFIX+'arrivals';
export const fields=['base','activity','intro','notice','followup','questions'];
export const key=(id,f)=>PREFIX+id+':'+f;
export function redis(url,token,transport=fetch){
  const host=String(url||'').trim().replace(/\/$/,'');
  if(!/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.upstash\.io$/i.test(host) || !token || /\s/.test(token)) throw Error('Check the Upstash HTTPS REST URL and token.');
  return async (...cmds)=>{
    const response=await transport(host+'/pipeline',{method:'POST',redirect:'error',cache:'no-store',
      headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(cmds),signal:AbortSignal.timeout(6500)});
    if(!response.ok)throw Error('Cannot reach the visit store. Check your database and REST credentials.');
    const result=await response.json();
    if(!Array.isArray(result)||result.length!==cmds.length||result.some(r=>r.error||!('result' in r)))throw Error('The database did not accept this request.');
    return result.map(r=>r.result);
  };
}
export async function takeSlot(db,tag,seconds,limit){
  const id=PREFIX+'limit:'+tag;
  const [n]=await db(['INCR',id],['EXPIRE',id,seconds]);
  return n<=limit;
}
export async function saveFirst(db,id,f,content,ttl=TTL){
  const [result]=await db(['SET',key(id,f),JSON.stringify(content),'EX',ttl,'NX']);
  return result==='OK';
}
export async function put(db,id,f,content,ttl=TTL){
  await db(['SET',key(id,f),JSON.stringify(content),'EX',ttl]);
}
export async function get(db,id,f){
  const [result]=await db(['GET',key(id,f)]);
  return result ? JSON.parse(result) : null;
}
export async function index(db,id,at){
  await db(['ZADD',INDEX,at,id],['ZREMRANGEBYSCORE',INDEX,'-inf',at-TTL*1000],['EXPIRE',INDEX,TTL]);
}
export async function erase(db,id){
  const base=await get(db,id,'base');
  const unlink=base?.browserId?[['ZREM',PREFIX+'browser:'+base.browserId,id]]:[];
  await db(['SET',key(id,'revoked'),'1','EX',3600],['ZREM',INDEX,id],['DEL',...fields.map(f=>key(id,f))],...unlink);
}
export async function latest(db,limit=1000){
  const [ids]=await db(['ZREVRANGE',INDEX,0,limit-1]);
  const rows=[];
  for(let i=0;i<ids.length;i+=50){
    const batch=ids.slice(i,i+50);
    const [data]=await db(['MGET',...batch.flatMap(id=>fields.map(f=>key(id,f)))]);
    for(const [k,id] of batch.entries()){
      const f=Object.fromEntries(fields.map((n,j)=>[n,JSON.parse(data[k*fields.length+j]||'null')]));
      if(!f.base || f.base.at<Date.now()-TTL*1000) continue;
      const {base,...rest}=f;
      rows.push({id:id.slice(0,14),...base,...rest});
    }
  }
  return rows;
}
