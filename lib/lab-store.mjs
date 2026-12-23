// This collection belongs only to the disclosed tester workflow. No public list endpoint.
export const COLLECTION='ktTestChats';
export const KEEP=30*24*60*60*1000;
export const MAX_TURNS=60;
const fields=['startedAt','lastActive','expiresAt','count','lastMode','origin','revision'];
const ms=x=>x?.toMillis?.()??(x instanceof Date?x.getTime():x);
export const validId=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const visible=(id,d)=>d&&ms(d.expiresAt)>Date.now()?{
 id,startedAt:ms(d.startedAt),lastActive:ms(d.lastActive),expiresAt:ms(d.expiresAt),
 count:d.count,lastMode:d.lastMode,origin:d.origin,revision:d.revision,
 ...(Array.isArray(d.turns)?{turns:d.turns}:{})
}:null;
const commit=(row,turn)=>{
 if(!row||ms(row.expiresAt)<=Date.now())return {error:'expired'};
 const old=row.turns.find(t=>t.id===turn.id);
 if(old)return {turn:old,duplicate:true};
 if(row.count>=MAX_TURNS)return {error:'full'};
 if(row.count!==turn.number-1)return {error:'order'};
 return {turn,patch:{turns:[...row.turns,turn],count:row.count+1,lastActive:new Date(turn.answeredAt),lastMode:turn.mode}};
};
export function memoryLab(){
 const rows=new Map();
 function purge(){for(const [id,d] of rows)if(ms(d.expiresAt)<=Date.now())rows.delete(id)}
 return {
  kind:'memory',
  async create(id,data){purge();if(rows.size>=300)throw Error('Test capacity reached');rows.set(id,structuredClone(data))},
  async read(id){purge();return visible(id,structuredClone(rows.get(id)))},
  async recent(cursor){purge();const list=[...rows].filter(([,v])=>v.count).sort((a,b)=>ms(b[1].lastActive)-ms(a[1].lastActive)||b[0].localeCompare(a[0]));
    const start=cursor?list.findIndex(r=>r[0]===cursor)+1:0;
    const items=list.slice(start,start+40).map(([id,d])=>visible(id,Object.fromEntries(fields.map(k=>[k,d[k]]))));
    return {items,more:list.length>start+40}
  },
  async commit(id,turn){purge();const row=rows.get(id),r=commit(row,turn);if(r.patch)Object.assign(row,r.patch);return r},
  async remove(id){rows.delete(id)},async close(){}
 };
}
export async function cloudLab({key,emulator=false}={}){
 let options;
 if(emulator){
   if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||'')||key)throw Error('Use the loopback emulator without real keys.');
   options={projectId:'demo-kt-lab'};
 }else{
   if(process.env.FIRESTORE_EMULATOR_HOST)throw Error('Do not mix credentials and the emulator');
   const sa=JSON.parse(key);
   if(sa.type!=='service_account'||!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(sa.project_id)
      ||!sa.client_email?.endsWith('.gserviceaccount.com')||!sa.private_key?.includes('BEGIN PRIVATE KEY'))throw Error('Expected a service account JSON file.');
   // Never accept endpoint overrides from a key file.
   options={projectId:sa.project_id,credentials:{client_email:sa.client_email,private_key:sa.private_key}};
 }
 const {Firestore}=await import('@google-cloud/firestore');
 const db=new Firestore({...options,preferRest:false,ignoreUndefinedProperties:false});
 const col=db.collection(COLLECTION);
 const doc=id=>{if(!validId(id))throw Error('Invalid conversation');return col.doc(id)};
 return {
  kind:emulator?'emulator':'firestore',
  async create(id,d){await doc(id).create(d)},
  async read(id){return visible(id,(await doc(id).get()).data())},
  async recent(cursor){
   let q=col.orderBy('lastActive','desc').select(...fields).limit(41);
   if(cursor){const edge=await doc(cursor).get();if(!edge.exists)return {items:[],more:false};q=q.startAfter(edge)}
   const batch=(await q.get()).docs;
   const items=batch.slice(0,40).map(s=>visible(s.id,s.data())).filter(r=>r&&r.count);
   return {items,more:batch.length>40,cursor:batch[39]?.id||''};
  },
  async commit(id,turn){
   const ref=doc(id);
   return db.runTransaction(async tx=>{
    const d=(await tx.get(ref)).data();
    const r=commit(d,turn);
    if(r.patch)tx.update(ref,r.patch);
    return r;
   });
  },
  async remove(id){await doc(id).delete()},async close(){await db.terminate()}
 };
}
