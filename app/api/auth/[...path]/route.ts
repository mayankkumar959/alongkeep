import {getAuth} from "../../../../lib/server/neon-auth";
type Handler=ReturnType<ReturnType<typeof getAuth>["handler"]>;
export async function GET(...args:Parameters<Handler["GET"]>){
 if(!process.env.NEON_AUTH_BASE_URL||!process.env.NEON_AUTH_COOKIE_SECRET)return Response.json({error:"Auth is not configured."},{status:503});
 return getAuth().handler().GET(...args);
}
export async function POST(...args:Parameters<Handler["POST"]>){
 if(!process.env.NEON_AUTH_BASE_URL||!process.env.NEON_AUTH_COOKIE_SECRET)return Response.json({error:"Auth is not configured."},{status:503});
 return getAuth().handler().POST(...args);
}
