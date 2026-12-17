"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {errorMessage,type RecordRow} from "../lib/records";
import {visitPayload,indiaDate} from "../lib/service-visits.mjs";
type Visit={id:string;performed_on:string;cost:number|null;notes:string|null};
export default function ServiceHistory({db,row,readOnly,onUpdated}:{db:SupabaseClient;row:RecordRow;readOnly:boolean;onUpdated:(row:RecordRow)=>void}){
 const [visits,setVisits]=useState<Visit[]>([]),[date,setDate]=useState(()=>indiaDate()),[cost,setCost]=useState(""),[notes,setNotes]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[notice,setNotice]=useState(""),[revision,setRevision]=useState(0),[page,setPage]=useState(0),[more,setMore]=useState(false);
 const live=useRef(true);
 useEffect(()=>{live.current=true;return()=>{live.current=false}},[]);
 useEffect(()=>{let current=true;setLoading(true);setVisits([]);setMore(false);db.from("service_visits").select("id,performed_on,cost,notes").eq("household_id",row.household_id).eq("service_id",row.id).order("performed_on",{ascending:false}).order("created_at",{ascending:false}).order("id").range(page*20,page*20+20).then(({data,error})=>{if(!current)return;if(error)setNotice(error.message);else{setVisits((data??[]).slice(0,20));setMore((data??[]).length>20)}setLoading(false)},e=>{if(current){setNotice(errorMessage(e));setLoading(false)}});return()=>{current=false}},[db,row.id,row.household_id,page,revision]);
 async function save(e:FormEvent){e.preventDefault();if(busy||readOnly)return;setBusy(true);setNotice("");try{
 const payload=visitPayload(date,cost,notes);
 const {data,error}=await db.rpc("record_service_visit",{p_home:row.household_id,p_service:row.id,...payload});if(error)throw error;if(!live.current)return;
 const next=Array.isArray(data)?data[0]:data;if(next)onUpdated(next);setCost("");setNotes("");setPage(0);setRevision(v=>v+1);setNotice("Service logged. Next due date is updated when an interval is configured.");
 }catch(e){if(live.current)setNotice(errorMessage(e))}finally{if(live.current)setBusy(false)}}
 return <section className="card"><h2>{row.kind==="lpg"?"Refill history":"Service history"}</h2><p className="muted">Log completed visits or refills. When an interval is set, the next due date follows the latest logged date. History and notes are shared with household members.</p>
 {!readOnly&&<form onSubmit={save}><label>Completed on<input type="date" required min="1900-01-01" max={indiaDate()} value={date} disabled={busy} onChange={e=>setDate(e.target.value)}/></label><label>Cost (INR, optional)<input type="number" min="0" step="0.01" max="9999999999.99" value={cost} disabled={busy} onChange={e=>setCost(e.target.value)}/></label><label>Notes<textarea maxLength={500} value={notes} disabled={busy} onChange={e=>setNotes(e.target.value)}/></label><button disabled={busy||loading}>{busy?"Saving…":"Log completed visit"}</button></form>}
 {notice&&<p role="status" className="notice">{notice}</p>}
 {loading?<p>Loading history…</p>:visits.length?visits.map(v=><div className="item" key={v.id}><div><strong>{v.performed_on}</strong><p>{v.notes}</p></div>{v.cost!==null&&<span>₹{Number(v.cost).toLocaleString("en-IN")}</span>}</div>):<p className="muted">No visits recorded on this page.</p>}
 <div className="actions"><button className="secondary" disabled={busy||loading||page===0} onClick={()=>setPage(v=>v-1)}>Previous</button><button className="secondary" disabled={busy||loading||!more} onClick={()=>setPage(v=>v+1)}>Next</button></div></section>
}
