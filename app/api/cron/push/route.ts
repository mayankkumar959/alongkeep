import {timingSafeEqual} from "node:crypto";
import {createClient} from "@supabase/supabase-js";
import {NextResponse} from "next/server";
import webpush from "web-push";
import {isAllowedPushEndpoint} from "../../../../lib/push.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
function json(body:object,status=200){return NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}})}
function authorized(request:Request,secret:string){const a=Buffer.from(request.headers.get("authorization")??""),b=Buffer.from("Bearer "+secret);return a.length===b.length&&timingSafeEqual(a,b)}
type Device={id:string;endpoint:string;p256dh:string;auth_secret:string};
export async function GET(request:Request){
 const {ENABLE_PUSH,CRON_SECRET,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY,VAPID_SUBJECT}=process.env;
 if(ENABLE_PUSH!=="true"||!CRON_SECRET||CRON_SECRET.length<32||!SUPABASE_SERVICE_ROLE_KEY||!NEXT_PUBLIC_SUPABASE_URL||!NEXT_PUBLIC_VAPID_PUBLIC_KEY||!VAPID_PRIVATE_KEY||!VAPID_SUBJECT)return json({error:"Push is not configured."},503);
 if(!authorized(request,CRON_SECRET))return json({error:"Unauthorized."},401);
 try{
 webpush.setVapidDetails(VAPID_SUBJECT,NEXT_PUBLIC_VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY);
 const db=createClient(NEXT_PUBLIC_SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.rpc("claim_due_push_devices",{p_limit:20});if(error)return json({error:"Queue unavailable."},503);
 let sent=0,failed=0,expired=0;
 for(const batch of Array.from({length:Math.ceil((data?.length??0)/5)},(_,i)=>(data as Device[]).slice(i*5,i*5+5))){
  await Promise.all(batch.map(async d=>{
   if(!isAllowedPushEndpoint(d.endpoint)){failed++;return}
   try{await webpush.sendNotification({endpoint:d.endpoint,keys:{p256dh:d.p256dh,auth:d.auth_secret}},undefined,{TTL:3600,timeout:5000});sent++}
   catch(e){const status=typeof e==="object"&&e&&"statusCode" in e?e.statusCode:0;if(status===404||status===410){const {error}=await db.rpc("remove_expired_push_device",{p_id:d.id,p_endpoint:d.endpoint});if(error)failed++;else expired++}else failed++}
  }));
 }
 return json({claimed:data?.length??0,sent,failed,expired});
 }catch{return json({error:"Push processing failed."},502)}
}
