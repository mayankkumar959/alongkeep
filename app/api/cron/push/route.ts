import {timingSafeEqual} from "node:crypto";
import {neon} from "@neondatabase/serverless";
import webpush from "web-push";
import {isAllowedPushEndpoint} from "../../../../lib/push.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store"};
function reply(data:object,status=200){return Response.json(data,{status,headers})}
function authorized(request:Request,secret:string){const a=Buffer.from(request.headers.get("authorization")??""),b=Buffer.from("Bearer "+secret);return a.length===b.length&&timingSafeEqual(a,b)}
type Device={id:string;endpoint:string;p256dh:string;auth_secret:string};
export async function GET(request:Request){
 const {ENABLE_PUSH,CRON_SECRET,NEON_PUSH_DATABASE_URL,NEXT_PUBLIC_VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY,VAPID_SUBJECT}=process.env;
 if(ENABLE_PUSH!=="true"||!CRON_SECRET||CRON_SECRET.length<32||!NEON_PUSH_DATABASE_URL||!NEXT_PUBLIC_VAPID_PUBLIC_KEY||!VAPID_PRIVATE_KEY||!VAPID_SUBJECT)return reply({error:"Neon push scheduler is not configured."},503);
 if(!authorized(request,CRON_SECRET))return reply({error:"Unauthorized."},401);
 try{
 const sql=neon(NEON_PUSH_DATABASE_URL);
 // This connection must belong to a restricted scheduler role, never the database owner.
 const role=await sql`select current_user as name`;
 if(role[0]?.name!=="alongkeep_push_scheduler")return reply({error:"Scheduler role misconfigured."},503);
 webpush.setVapidDetails(VAPID_SUBJECT,NEXT_PUBLIC_VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY);
 const devices=await sql`select id,endpoint,p256dh,auth_secret from public.claim_due_push_devices(20)` as Device[];
 let sent=0,failed=0,expired=0;
 for(let i=0;i<devices.length;i+=5){
  await Promise.all(devices.slice(i,i+5).map(async d=>{
   if(!isAllowedPushEndpoint(d.endpoint)){failed++;return}
   try{await webpush.sendNotification({endpoint:d.endpoint,keys:{p256dh:d.p256dh,auth:d.auth_secret}},undefined,{TTL:3600,timeout:5000});sent++}
   catch(e){const status=typeof e==="object"&&e&&"statusCode" in e?e.statusCode:0;if(status===404||status===410){try{await sql`select public.remove_expired_push_device(${d.id}::uuid,${d.endpoint})`;expired++}catch{failed++}}else failed++}
  }));
 }
 return reply({claimed:devices.length,sent,failed,expired});
 }catch{return reply({error:"Push processing failed."},502)}
}
