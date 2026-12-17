"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {documentName,displayDocumentName,isDocumentSignature,MAX_DOCUMENT_BYTES} from "../lib/documents.mjs";
const BUCKET="alongkeep-documents";
type Paper={name:string;created_at?:string|null;metadata?:{size?:number}|null};
function errorMessage(error:unknown){return error&&typeof error==="object"&&"message" in error?String(error.message):String(error)}
export default function DocumentVault({db,home}:{db:SupabaseClient;home:string}){
 const [papers,setPapers]=useState<Paper[]>([]),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[notice,setNotice]=useState(""),[offset,setOffset]=useState(0),[hasMore,setHasMore]=useState(false);
 const input=useRef<HTMLInputElement>(null);
 const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 const bucket=db.storage.from(BUCKET);
 useEffect(()=>{let current=true;setLoading(true);db.storage.from(BUCKET).list(home,{limit:51,offset,sortBy:{column:"created_at",order:"desc"}}).then(({data,error})=>{if(!current)return;if(error)setNotice(error.message);else{setPapers((data??[]).slice(0,50));setHasMore((data??[]).length>50)}setLoading(false)}).catch(e=>{if(current){setNotice(errorMessage(e));setLoading(false)}});return()=>{current=false}},[db,home,offset]);
 async function refresh(){const {data,error}=await bucket.list(home,{limit:51,offset,sortBy:{column:"created_at",order:"desc"}});if(error)throw error;if(mounted.current){setPapers((data??[]).slice(0,50));setHasMore((data??[]).length>50)}}
 async function upload(e:FormEvent){e.preventDefault();if(!file||busy)return;setBusy(true);setNotice("");try{
  const name=documentName(file,crypto.randomUUID());
  if(!isDocumentSignature(new Uint8Array(await file.slice(0,12).arrayBuffer()),file.type))throw new Error("File content does not match its declared format.");
  const {error}=await bucket.upload(home+"/"+name,file,{contentType:file.type,upsert:false,cacheControl:"0"});if(error)throw error;
  if(!mounted.current)return;setFile(null);if(input.current)input.current.value="";setNotice("Document uploaded.");if(offset===0)await refresh();else setOffset(0);
 }catch(e){if(mounted.current)setNotice(errorMessage(e))}finally{if(mounted.current)setBusy(false)}}
 async function download(paper:Paper){setBusy(true);setNotice("");try{const {data,error}=await bucket.download(home+"/"+paper.name);if(error)throw error;if(!mounted.current)return;const url=URL.createObjectURL(data);const link=document.createElement("a");link.href=url;link.download=displayDocumentName(paper.name);document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){if(mounted.current)setNotice(errorMessage(e))}finally{if(mounted.current)setBusy(false)}}
 async function remove(paper:Paper){if(!window.confirm("Permanently delete "+displayDocumentName(paper.name)+"?"))return;setBusy(true);setNotice("");try{const {data,error}=await bucket.remove([home+"/"+paper.name]);if(error)throw error;if(!data?.length)throw new Error("Document was not deleted. Check your permissions.");if(mounted.current){setNotice("Document deleted.");await refresh()}}catch(e){if(mounted.current)setNotice(errorMessage(e))}finally{if(mounted.current)setBusy(false)}}
 return <section className="card"><h2>Your papers</h2><p className="muted">Keep bills, warranty cards and policies together. Files are private to authorised household members. Do not upload real sensitive records until security checks have passed.</p>
 <form onSubmit={upload}><label>Choose document<input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" disabled={busy||loading} onChange={e=>setFile(e.target.files?.[0]??null)}/></label><small>PDF, JPEG, PNG or WebP · up to {MAX_DOCUMENT_BYTES/1024/1024} MB</small><button disabled={!file||busy||loading}>{busy?"Working…":"Upload document"}</button></form>
 {notice&&<p className="notice" role="status">{notice}</p>}
 {loading?<p>Loading papers…</p>:papers.length?papers.map(paper=><div className="item" key={paper.name}><div style={{overflowWrap:"anywhere"}}><strong>{displayDocumentName(paper.name)}</strong><br/><small>{paper.metadata?.size!=null?Math.max(1,Math.round(paper.metadata.size/1024))+" KB":""}</small></div><div className="actions"><button type="button" disabled={busy} className="secondary" onClick={()=>download(paper)}>Download</button><button type="button" disabled={busy} className="danger" onClick={()=>remove(paper)}>Delete</button></div></div>):<p className="muted">No papers on this page.</p>}
 <div className="actions"><button type="button" className="secondary" disabled={busy||loading||offset===0} onClick={()=>setOffset(Math.max(0,offset-50))}>Previous</button><button type="button" className="secondary" disabled={busy||loading||!hasMore} onClick={()=>setOffset(offset+50)}>Next</button></div></section>
}
