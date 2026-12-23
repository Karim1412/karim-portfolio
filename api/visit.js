import {handle} from '../lib/visits.mjs';
import {redis} from '../lib/redis.mjs';
import {database,visitStore} from '../lib/cloud.mjs';
import {handleCloud} from '../lib/cloud-visits.mjs';
const unavailable=()=>Response.json({error:'The visit service is unavailable.'},{status:503,headers:{'cache-control':'no-store'}});
export default {async fetch(request){
 const env=process.env;
 if(env.VERCEL_ENV!=='production'||new URL(request.url).protocol!=='https:')return new Response(null,{status:404});
 try{
   const mode=visitStore(env);
   if(mode==='upstash')return await handle(request,{db:redis(env.UPSTASH_REDIS_REST_URL,env.UPSTASH_REDIS_REST_TOKEN),env});
   if(mode==='firestore')return await handleCloud(request,{db:await database(env),env});
   return unavailable();
 }catch{return unavailable()}
}};
