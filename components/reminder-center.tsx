"use client";
import {useEffect,useState,useRef,type FormEvent} from "react";
import Icon from "./icon";
import type {AppDb} from "../lib/neon-client";
import {reminderPayload,reminderStatus,toLocalDateTime} from "../lib/reminders.mjs";
import {calendarReminder} from "../lib/calendar.mjs";
type Reminder={id:string;title:string;due_at:string;completed_at:string|null};
const columns="id,title,due_at,completed_at";
function message(e:unknown){return e&&typeof e==="object"&&"message" in e?String(e.message):String(e)}
export default function ReminderCenter({db,home,readOnly=false}:{db:AppDb;home:string;readOnly?:boolean}){
 const [adding,setAdding]=useState(false);
 const [rows,setRows]=useState<Reminder[]>([]),[title,setTitle]=useState(""),[date,setDate]=useState(""),[editing,setEditing]=useState<string|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[showCompleted,setShowCompleted]=useState(false),[page,setPage]=useState(0),[more,setMore]=useState(false),[revision,setRevision]=useState(0);
 const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 useEffect(()=>{
  let live=true;setLoading(true);setRows([]);setMore(false);
  let q=db.from("reminders").select(columns).eq("household_id",home);
  q=showCompleted?q.not("completed_at","is",null):q.is("completed_at",null);
  q.order("due_at",{ascending:!showCompleted}).order("id").range(page*25,page*25+25).then(({data,error})=>{
    if(!live)return;if(error)setNotice(error.message);else{setRows((data??[]).slice(0,25));setMore((data??[]).length>25)}setLoading(false);
  },e=>{if(live){setNotice(message(e));setLoading(false)}});
  return()=>{live=false};
 },[db,home,page,showCompleted,revision]);
 function reset(){setTitle("");setDate("");setEditing(null)}
 function refresh(){setRevision(v=>v+1)}
 async function action(task:()=>Promise<void>){
  if(busy)return;setBusy(true);setNotice("");
  try{await task()}catch(e){if(mounted.current)setNotice(message(e))}finally{if(mounted.current)setBusy(false)}
 }
 function save(e:FormEvent){e.preventDefault();void action(async()=>{
  const payload=reminderPayload(title,date);
  const q=editing?db.from("reminders").update(payload).eq("id",editing).eq("household_id",home):db.from("reminders").insert({...payload,household_id:home});
  const {error}=await q.select("id").single();if(error)throw error;
  if(mounted.current){reset();setAdding(false);setShowCompleted(false);setPage(0);setNotice("Reminder saved.");refresh()}
 })}
 function complete(row:Reminder){void action(async()=>{
  const {error}=await db.from("reminders").update({completed_at:row.completed_at?null:new Date().toISOString()}).eq("id",row.id).eq("household_id",home).select("id").single();if(error)throw error;
  if(mounted.current){if(editing===row.id)reset();setNotice(row.completed_at?"Reminder reopened.":"Reminder completed.");refresh()}
 })}
 function exportCalendar(row:Reminder){
 try{
 const ics=calendarReminder(row);
 const url=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));
 const link=document.createElement("a");link.href=url;link.download="alongkeep-reminder.ics";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 setNotice("Calendar file prepared. Open it in your calendar app and confirm the event and alert.");
 }catch(e){setNotice(message(e))}
 }
 function remove(row:Reminder){if(!window.confirm("Delete this reminder?"))return;void action(async()=>{
  const {error}=await db.from("reminders").delete().eq("id",row.id).eq("household_id",home).select("id").single();if(error)throw error;
  if(mounted.current){if(editing===row.id)reset();setNotice("Reminder deleted.");refresh()}
 })}
 return <section className="card reminder-panel ak-enter"><div className="section-heading"><div><p className="eyebrow">YOUR DATES</p><h2 className="screen-title">Never miss a date.</h2></div>{!readOnly&&<button type="button" onClick={()=>setAdding(v=>!v)}><Icon name="plus" size={17}/> {adding?"Close":"Add reminder"}</button>}</div><p className="muted">Set your own dates and times. These reminders appear in the app; delivery when the app is closed is not enabled.</p>
 {!readOnly&&(adding||editing)&&<form className="record-form" onSubmit={save}><label>What should we remind you about?<input required maxLength={200} placeholder="e.g. Book AC service" value={title} onChange={e=>setTitle(e.target.value)} disabled={busy}/></label><label>Local date and time<input required type="datetime-local" value={date} onChange={e=>setDate(e.target.value)} disabled={busy}/></label>
 <div className="actions"><button disabled={busy||loading}>{editing?"Save changes":"Add reminder"}</button>{editing&&<button type="button" className="secondary" onClick={reset} disabled={busy}>Cancel edit</button>}</div></form>}
 {notice&&<p role="status" className="notice">{notice}</p>}
 <div className="tabs" style={{marginTop:16}}>{[false,true].map(done=><button type="button" key={String(done)} className={showCompleted===done?"":"secondary"} aria-pressed={showCompleted===done} disabled={busy} onClick={()=>{setShowCompleted(done);setPage(0);reset();setNotice("")}}>{done?"Completed":"Open"}</button>)}</div>
 {loading?<p>Loading reminders…</p>:rows.length?rows.map(row=><div className="item reminder-item" key={row.id}><span className="reminder-date"><b>{new Date(row.due_at).getDate()}</b><small>{new Date(row.due_at).toLocaleDateString("en-IN",{month:"short"})}</small></span><div className="reminder-copy"><strong>{row.title}</strong><br/><small>{new Date(row.due_at).toLocaleString()}</small><br/><span className={"tag "+(reminderStatus(row)==="Overdue"?"urgent":"")}>{reminderStatus(row)}</span></div><div className="actions">{!readOnly&&!row.completed_at&&<button className="secondary" disabled={busy} onClick={()=>{setAdding(true);setEditing(row.id);setTitle(row.title);setDate(toLocalDateTime(row.due_at))}}>Edit</button>}{!row.completed_at&&<button className="secondary" disabled={busy} onClick={()=>exportCalendar(row)}>Add to calendar</button>}{!readOnly&&<><button disabled={busy} onClick={()=>complete(row)}>{row.completed_at?"Reopen":"Mark done"}</button><button className="danger" disabled={busy} onClick={()=>remove(row)}>Delete</button></>}</div></div>):<p className="muted">No reminders on this page.</p>}
 <div className="actions"><button type="button" className="secondary" disabled={busy||loading||page===0} onClick={()=>{setPage(v=>v-1);reset()}}>Previous</button><button type="button" className="secondary" disabled={busy||loading||!more} onClick={()=>{setPage(v=>v+1);reset()}}>Next</button></div></section>
}
