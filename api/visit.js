import {handle} from '../lib/visits.mjs';
import {redis} from '../lib/redis.mjs';
export default {
  async fetch(request){
    try{
      const env=process.env;
      const db=redis(env.UPSTASH_REDIS_REST_URL,env.UPSTASH_REDIS_REST_TOKEN);
      return await handle(request,{db,env});
    }catch{
      return Response.json({error:'Visit service unavailable.'},{status:503,headers:{'cache-control':'no-store'}});
    }
  }
};
