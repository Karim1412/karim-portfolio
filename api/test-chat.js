import {testChat} from '../lib/lab.mjs';
import {cloudLab} from '../lib/lab-store.mjs';
let instance;
export default {async fetch(request){
 const env=process.env;
 if(env.VERCEL_ENV!=='preview'||!env.FIREBASE_SERVICE_ACCOUNT_JSON||!env.KT_TEST_CODE?.trim()||env.KT_TEST_CODE.trim().length<20)
  return Response.json({error:'Recorded testing is unavailable here.'},{status:404,headers:{'cache-control':'no-store'}});
 try{
  const store=await (instance??=cloudLab({key:env.FIREBASE_SERVICE_ACCOUNT_JSON}));
  return await testChat(request,{env,store});
 }catch{
  instance=null;
  return Response.json({error:'Check the test project settings.'},{status:503,headers:{'cache-control':'no-store'}});
 }
}};
