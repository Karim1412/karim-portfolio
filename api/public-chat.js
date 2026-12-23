import {publicChat} from '../lib/public-chat.mjs';
import {database,chatStore,visitStore,digest} from '../lib/cloud.mjs';
const info=(status,extra={})=>Response.json({revision:'jr-live-2',visits:visitStore(process.env),...extra},{status,headers:{'cache-control':'private, no-store'}});
export default {async fetch(request){
 const env=process.env;
 if(env.VERCEL_ENV!=='production'||new URL(request.url).protocol!=='https:')return new Response(null,{status:404});
 try{
   const db=await database(env);
   if(request.method==='GET')return info(200,{kind:'firestore',binding:digest('kt-site|'+db.projectId).slice(0,20)});
   return await publicChat(request,{env,store:chatStore(db,env)});
 }catch{return info(503,{error:'Chat sharing is unavailable.'})}
}};
