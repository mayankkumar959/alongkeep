import {createClient} from "@supabase/supabase-js";
import {NextResponse} from "next/server";
import {MAX_SCAN_BYTES} from "../../../lib/scan.mjs";
import {isDocumentSignature,DOCUMENT_TYPES} from "../../../lib/documents.mjs";
import {extractDocument} from "../../../lib/server/gemini-scan";
export const runtime="nodejs";
function reply(error:string,status:number){return NextResponse.json({error},{status,headers:{"Cache-Control":"no-store"}})}
export async function POST(request:Request){
 const key=process.env.GEMINI_API_KEY,model=process.env.GEMINI_SCAN_MODEL,url=process.env.NEXT_PUBLIC_SUPABASE_URL,pub=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(process.env.ENABLE_AI_SCAN!=="true"||!key||!model||!url||!pub)return reply("AI scanning is not configured.",503);
 const auth=request.headers.get("authorization")??"";
 if(!auth.startsWith("Bearer "))return reply("Sign in first.",401);
 if(request.headers.get("x-scan-consent")!=="redacted-document-v1")return reply("Document processing consent is required.",400);
 const mime=request.headers.get("content-type")??"";
 if(!Object.hasOwn(DOCUMENT_TYPES,mime))return reply("Unsupported document type.",415);
 const length=Number(request.headers.get("content-length")??0);
 if(length>MAX_SCAN_BYTES)return reply("Document exceeds 3 MB.",413);
 try{
 const token=auth.slice(7);
 const db=createClient(url,pub,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.auth.getUser(token);if(error||!data.user)return reply("Sign in first.",401);
 const reader=request.body?.getReader();if(!reader)return reply("No document supplied.",400);
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_SCAN_BYTES){await reader.cancel();return reply("Document exceeds 3 MB.",413)}chunks.push(value)}
 if(!size)return reply("No document supplied.",400);
 const bytes=Buffer.concat(chunks,size);
 if(!isDocumentSignature(bytes,mime))return reply("Document format does not match its contents.",400);
 const {data:allowed,error:limitError}=await db.rpc("consume_scan_quota");
 if(limitError)return reply("Scan quota unavailable.",503);
 if(allowed!==true)return reply("Daily scan limit reached. Try tomorrow.",429);
 const extracted=await extractDocument(bytes,mime,key,model);
 return NextResponse.json({result:extracted},{headers:{"Cache-Control":"no-store"}});
 }catch{return reply("Scan could not be completed. Enter details manually.",502)}
}
