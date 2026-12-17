import {randomUUID} from "node:crypto";
import {ListObjectsV2Command,PutObjectCommand,GetObjectCommand,DeleteObjectCommand,HeadObjectCommand} from "@aws-sdk/client-s3";
import {authenticatedDatabase,sameOrigin} from "../../../lib/server/neon-auth";
import {getStorage,bucket} from "../../../lib/server/neon-storage";
import {documentName,displayDocumentName,isDocumentSignature,DOCUMENT_TYPES} from "../../../lib/documents.mjs";
import {validUuid,validPaperName,paperKey,VAULT_LIMIT,VAULT_COUNT} from "../../../lib/vault.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
function json(body:object,status=200){return Response.json(body,{status,headers})}
async function authorize(request:Request){
 if(process.env.ENABLE_DOCUMENT_VAULT!=="true")return {response:json({error:"Document vault is not enabled."},503)} as const;
 const url=new URL(request.url),home=url.searchParams.get("home");
 if(!validUuid(home))return {response:json({error:"Invalid household."},400)} as const;
 const context=await authenticatedDatabase();
 if(!context)return {response:json({error:"Sign in first."},401)} as const;
 const {data,error}=await context.db.from("households").select("id").eq("id",home).eq("owner_id",context.user.id).maybeSingle();
 if(error||!data)return {response:json({error:"Owner access required."},403)} as const;
 return {home,url} as const;
}
export async function GET(request:Request){
 try{
  const ctx=await authorize(request);if("response" in ctx)return ctx.response!;
  const {home,url}=ctx,s3=getStorage(),name=url.searchParams.get("name");
  if(name!==null){
   if(!validPaperName(name))return json({error:"Invalid document name."},400);
   const object=await s3.send(new GetObjectCommand({Bucket:bucket,Key:paperKey(home,name)}));
   if(!object.Body||!object.ContentLength||object.ContentLength>VAULT_LIMIT)return json({error:"Document exceeds download limit."},413);
   const bytes=await object.Body.transformToByteArray();
   if(bytes.length>VAULT_LIMIT)return json({error:"Document exceeds download limit."},413);
   return new Response(Buffer.from(bytes),{headers:{...headers,"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="'+displayDocumentName(name)+'"'}});
  }
  const result=await s3.send(new ListObjectsV2Command({Bucket:bucket,Prefix:home+"/",MaxKeys:VAULT_COUNT+1}));
  const papers=(result.Contents??[]).flatMap(x=>{const name=x.Key?.slice(home.length+1);return validPaperName(name)?[{name,size:x.Size??0,created_at:x.LastModified?.toISOString()??null}]:[]});
  papers.sort((a,b)=>(b.created_at??"").localeCompare(a.created_at??""));
  return json({papers:papers.slice(0,VAULT_COUNT),limit:VAULT_COUNT});
 }catch{return json({error:"Unable to read private documents."},502)}
}
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:"Forbidden."},403);
 try{
  const ctx=await authorize(request);if("response" in ctx)return ctx.response!;
  const {home}=ctx,mime=request.headers.get("content-type")??"";
  if(!Object.hasOwn(DOCUMENT_TYPES,mime))return json({error:"Unsupported file type."},415);
  if(Number(request.headers.get("content-length")??0)>VAULT_LIMIT)return json({error:"Maximum file size is 3 MB."},413);
  const reader=request.body?.getReader();if(!reader)return json({error:"File required."},400);
  const chunks:Uint8Array[]=[];let size=0;
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>VAULT_LIMIT){await reader.cancel();return json({error:"Maximum file size is 3 MB."},413)}chunks.push(value)}
  const bytes=Buffer.concat(chunks,size);
  if(!size||!isDocumentSignature(bytes,mime))return json({error:"Invalid file signature."},400);
  const original=decodeURIComponent(request.headers.get("x-file-name")??"document").slice(0,200);
  const name=documentName({name:original,type:mime,size},randomUUID()),s3=getStorage();
  const listed=await s3.send(new ListObjectsV2Command({Bucket:bucket,Prefix:home+"/",MaxKeys:VAULT_COUNT+1}));
  if((listed.Contents??[]).length>=VAULT_COUNT||listed.IsTruncated)return json({error:"Household document limit reached."},409);
  await s3.send(new PutObjectCommand({Bucket:bucket,Key:paperKey(home,name),Body:bytes,ContentType:mime,CacheControl:"private, no-store"}));
  return json({name},201);
 }catch{return json({error:"Upload failed."},502)}
}
export async function DELETE(request:Request){
 if(!sameOrigin(request))return json({error:"Forbidden."},403);
 try{
  const ctx=await authorize(request);if("response" in ctx)return ctx.response!;
  const name=ctx.url.searchParams.get("name");if(!validPaperName(name))return json({error:"Invalid document name."},400);
  const s3=getStorage(),key=paperKey(ctx.home,name);
  await s3.send(new HeadObjectCommand({Bucket:bucket,Key:key}));
  await s3.send(new DeleteObjectCommand({Bucket:bucket,Key:key}));
  return json({deleted:true});
 }catch{return json({error:"Unable to delete the document."},502)}
}
