import {getAuth,sameOrigin} from "../../../../lib/server/neon-auth";
import {allowedDataPath} from "../../../../lib/data-proxy.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const privateHeaders={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
function fail(message:string,status:number){return Response.json({message,code:"ALONGKEEP_DATA",details:null,hint:null},{status,headers:privateHeaders})}
type Context={params:Promise<{path:string[]}>};
async function proxy(request:Request,{params}:Context){
 const {path}=await params,method=request.method;
 if(!allowedDataPath(path,method))return fail("Unknown data operation.",404);
 if(!["GET","HEAD"].includes(method)&&!sameOrigin(request))return fail("Forbidden.",403);
 const api=process.env.NEXT_PUBLIC_NEON_DATA_API_URL;
 if(!api)return fail("Database is not configured.",503);
 try{
  const auth=getAuth();
  const {data:session,error:sessionError}=await auth.getSession();
  if(sessionError||!session?.user)return fail("Please sign in again.",401);
  const {data:jwt,error:tokenError}=await auth.token();
  if(tokenError||!jwt?.token)return fail("Your database session has expired. Sign in again.",401);
  const upstream=new URL(api.replace(/\/$/,"")+"/"+path.join("/"));
  upstream.search=new URL(request.url).search;
  const headers=new Headers({Authorization:"Bearer "+jwt.token});
  for(const key of ["accept","content-type","prefer","range","range-unit"]){const value=request.headers.get(key);if(value)headers.set(key,value)}
  let body:string|undefined;
  if(method==="POST"||method==="PATCH"){
   if(Number(request.headers.get("content-length")??0)>65536)return fail("Request too large.",413);
   const reader=request.body?.getReader(),chunks:Uint8Array[]=[];let size=0;
   if(reader){while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>65536){await reader.cancel();return fail("Request too large.",413)}chunks.push(value)}}
   body=Buffer.concat(chunks,size).toString("utf8");
   if(body){try{JSON.parse(body)}catch{return fail("Invalid JSON.",400)}}
  }
  const result=await fetch(upstream,{method,headers,body,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
  const output=new Headers(privateHeaders);
  for(const key of ["content-type","content-range","range-unit","preference-applied"]){const value=result.headers.get(key);if(value)output.set(key,value)}
  if(result.status>=500)return fail("Database temporarily unavailable. Please retry.",502);
  return new Response(method==="HEAD"||[204,205,304].includes(result.status)?null:result.body,{status:result.status,headers:output});
 }catch(e){console.error("AlongKeep database proxy request failed",e instanceof Error?e.name:"unknown");return fail("Could not reach the database. Please retry.",502)}
}
export {proxy as GET,proxy as HEAD,proxy as POST,proxy as PATCH,proxy as DELETE};
