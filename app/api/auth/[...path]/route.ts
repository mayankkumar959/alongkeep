import {getAuth} from "../../../../lib/server/neon-auth";
export const dynamic="force-dynamic";
function privateResponse(response:Response){const headers=new Headers(response.headers);headers.set("Cache-Control","private, no-store");return new Response(response.body,{status:response.status,statusText:response.statusText,headers})}
type Handler=ReturnType<ReturnType<typeof getAuth>["handler"]>;
export async function GET(...args:Parameters<Handler["GET"]>){
 if(!process.env.NEON_AUTH_BASE_URL||!process.env.NEON_AUTH_COOKIE_SECRET)return Response.json({error:"Auth is not configured."},{status:503});
 return privateResponse(await getAuth().handler().GET(...args));
}
export async function POST(...args:Parameters<Handler["POST"]>){
 if(!process.env.NEON_AUTH_BASE_URL||!process.env.NEON_AUTH_COOKIE_SECRET)return Response.json({error:"Auth is not configured."},{status:503});
 return privateResponse(await getAuth().handler().POST(...args));
}
