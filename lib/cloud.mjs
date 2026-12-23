import {createHash} from 'node:crypto';
import {redis,get} from './redis.mjs';
const KEEP=30*86400000;
const HEX=/^[a-f0-9]{64}$/;
export const validId=s=>typeof s==='string'&&HEX.test(s);
export const digest=s=>createHash('sha256').update(s).digest('hex');
export const MAX_TURNS=60;
export {KEEP};
export function visitStore(env){
 if(env.UPSTASH_REDIS_REST_URL||env.UPSTASH_REDIS_REST_TOKEN)return env.UPSTASH_REDIS_REST_URL&&env.UPSTASH_REDIS_REST_TOKEN?'upstash':'incomplete';
 return env.FIREBASE_SERVICE_ACCOUNT_JSON?'firestore':'missing';
}
let db;
export async function database(env){
 if(env.FIRESTORE_EMULATOR_HOST||process.env.FIRESTORE_EMULATOR_HOST)throw Error('Cloud connection required');
 if(db)return db;
 const key=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON.trim());
 if(key.type!=='service_account'||!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(key.project_id)||!key.client_email?.endsWith('.gserviceaccount.com')||!key.private_key?.includes('BEGIN PRIVATE KEY'))throw Error('Credentials unavailable');
 const {Firestore}=await import('@google-cloud/firestore');
 return db??=new Firestore({projectId:key.project_id,credentials:{client_email:key.client_email,private_key:key.private_key}});
}
function visible(row){
 if(!row||row.origin!=='Portfolio'||row.expiresAt.toMillis()<=Date.now())return null;
 return {...row,startedAt:row.startedAt.toMillis()};
}
export function chatStore(db,env){
 const room=id=>db.collection('ktPublicChats').doc(id);
 return {
  async read(id){return visible((await room(id).get()).data())},
  async authorizeVisit(token,site,now){
    if(!validId(token))return null;
    const id=digest(token);
    const base=visitStore(env)==='upstash'?await get(redis(env.UPSTASH_REDIS_REST_URL,env.UPSTASH_REDIS_REST_TOKEN),id,'base'):
      (await db.collection('ktPortfolioVisits').doc(id).get()).data();
    return base?.site===site&&base.shared===true&&base.at<=now&&now-base.at<=1800000?id:null;
  },
  async commit(id,turn,seed){
    const ref=room(id);
    return db.runTransaction(async tx=>{
      const snap=await tx.get(ref);
      const row=snap.exists?visible(snap.data()):null;
      if(snap.exists&&(!row||row.revision!=='jr-live-2'||row.site!==seed?.site&&seed))return {error:'expired'};
      if(!snap.exists&&(!seed||turn.number!==1))return {error:'expired'};
      const existing=row?.turns.find(v=>v.id===turn.id);
      if(existing)return {turn:existing,linked:!!row.visitId};
      if((row?.count||0)!==turn.number-1||turn.number>MAX_TURNS)return {error:'order'};
      const patch={turns:[...(row?.turns||[]),turn],count:turn.number,lastActive:new Date(turn.answeredAt),lastMode:turn.mode};
      if(row)tx.update(ref,patch);
      else tx.create(ref,{...seed,...patch,previewText:turn.question.slice(0,100)});
      return {turn,linked:!!(row||seed).visitId};
    });
  },
  async remove(id,site){
    const ref=room(id);
    await db.runTransaction(async tx=>{
      const row=(await tx.get(ref)).data();
      if(row?.origin==='Portfolio'&&(!row.site||row.site===site))tx.delete(ref);
    });
  }
 };
}
