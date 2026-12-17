"use client";
import {useRef,useState,useEffect,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {MAX_SCAN_BYTES,normalizeScan,type ScanResult} from "../lib/scan.mjs";
import {validateDocument} from "../lib/documents.mjs";
import type {Kind} from "../lib/records";
export default function DocumentScan({db,onReview,disabled}:{db:SupabaseClient;onReview:(kind:Kind,draft:{name:string;detail:string;extra:string;date:string})=>void;disabled:boolean}){
 const [file,setFile]=useState<File|null>(null),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[result,setResult]=useState<ScanResult|null>(null);
 const active=useRef<AbortController|null>(null);
 useEffect(()=>()=>active.current?.abort(),[]);
 async function scan(e:FormEvent){e.preventDefault();if(!file||!consent||busy||disabled)return;const controller=new AbortController();active.current=controller;setBusy(true);setNotice("");setResult(null);try{
 validateDocument(file);if(file.size>MAX_SCAN_BYTES)throw new Error("Scan files must be 3 MB or smaller.");
 const {data,error}=await db.auth.getSession();if(error||!data.session)throw new Error("Sign in first.");
 const response=await fetch("/api/scan",{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token,"Content-Type":file.type,"x-scan-consent":"redacted-document-v1"},body:file,signal:controller.signal});
 const json=await response.json();if(!response.ok)throw new Error(json.error??"Scan failed.");
 if(!controller.signal.aborted){setResult(normalizeScan(json.result));setNotice("Review every extracted field. Nothing has been saved.")}
 }catch(e){if(!controller.signal.aborted)setNotice(e instanceof Error?e.message:"Scan failed.")}finally{if(!controller.signal.aborted)setBusy(false);if(active.current===controller)active.current=null}}
 return <section className="card"><h2>Scan a document</h2><p className="muted">Optional AI extraction. Only use redacted documents without personal or medical information. The document is sent to Google's Gemini API for processing; the provider may retain or use data according to its terms. Manual entry is always available.</p>
 <form onSubmit={scan}><label>Redacted invoice, policy or service document<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" disabled={busy||disabled} onChange={e=>{setFile(e.target.files?.[0]??null);setConsent(false);setResult(null);setNotice("")}}/></label><label style={{display:"flex",alignItems:"flex-start",fontWeight:400}}><input style={{width:"auto",marginTop:5}} type="checkbox" checked={consent} disabled={busy||disabled||!file} onChange={e=>setConsent(e.target.checked)}/>I have removed sensitive information and agree to send this document to Gemini.</label><button disabled={!file||!consent||busy||disabled}>{busy?"Scanning…":"Extract details"}</button></form>
 {notice&&<p className="notice" role="status">{notice}</p>}
 {result&&<div><h3>Review extracted information</h3><label>Record type<select value={result.kind} onChange={e=>setResult({...result,kind:e.target.value as ScanResult["kind"],detail:"",extra:""})}><option value="unknown">Choose type</option><option value="assets">Warranty</option><option value="insurance_policies">Insurance</option><option value="home_services">Service</option></select></label><p>{result.name||"Name not found"} · {result.detail||"Details not found"} · {result.extra||"No brand/provider"} · {result.date||"No explicit expiry date"}</p><button disabled={disabled||result.kind==="unknown"} onClick={()=>{if(result.kind!=="unknown"){const {kind,...draft}=result;onReview(kind,draft);setResult(null);setNotice("Draft filled. Review, correct and save it in the record form.")}}}>Use as editable draft</button></div>}</section>
}
