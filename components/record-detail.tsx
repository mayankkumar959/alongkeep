"use client";
import {useState,useEffect,useRef,type FormEvent} from "react";
import {config,dateOf,errorMessage,type Kind,type RecordRow} from "../lib/records";
import {daysUntil,dueStatus} from "../lib/dates.mjs";
import {detailPayload,detailDraft,type DetailDraft} from "../lib/record-details.mjs";
import Icon from "./icon";
import {RecordArt} from "./record-art";
import ServiceHistory from "./service-history";
import type {AppDb} from "../lib/neon-client";
export default function RecordDetail({db,kind,row,readOnly,onClose,onUpdated}:{db:AppDb;kind:Kind;row:RecordRow;readOnly:boolean;onClose:()=>void;onUpdated:(row:RecordRow)=>void}){
 const cfg=config[kind],date=dateOf(row,kind),days=daysUntil(date);
 const [draft,setDraft]=useState<DetailDraft>(()=>detailDraft(kind,row)),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[editing,setEditing]=useState(false);
 const live=useRef(true);
 useEffect(()=>{live.current=true;return()=>{live.current=false}},[]);
 const change=(key:keyof DetailDraft,value:string)=>setDraft(old=>({...old,[key]:value}));
 async function save(e:FormEvent){e.preventDefault();if(readOnly||busy)return;setBusy(true);setNotice("");try{const payload=detailPayload(kind,draft,date);const {data,error}=await db.from(kind).update(payload).eq("id",row.id).eq("household_id",row.household_id).select("*").single();if(error)throw error;if(!live.current)return;onUpdated(data);setEditing(false);setNotice("Details saved.")}catch(e){setNotice(errorMessage(e))}finally{setBusy(false)}}
 const fields=kind==="assets"?[["model","Model / serial reference"],["start","Purchase date"],["notes","Notes (shared with family members)"]]:kind==="insurance_policies"?[["number","Policy number"],["amount","Coverage amount (INR)"],["start","Policy starts"]]:[["interval","Service interval (days)"]];
 return <><section className="card detail-card ak-enter"><button type="button" className="secondary" disabled={busy} onClick={onClose}><Icon name="back" size={17}/> All records</button><div className="detail-art"><RecordArt kind={kind} row={row}/></div><div className="detail-title"><p className="eyebrow">{cfg.label}</p><h2>{row.name}</h2><p className="muted">{row[cfg.detail]}{cfg.extra&&row[cfg.extra]?" · "+row[cfg.extra]:""}</p></div><div className={"detail-expiry warranty-ticket "+(days!==null&&days<0?"ticket-late":"")}><div><small>{cfg.dateLabel.toUpperCase()}</small><h3>{date??"No date set"}</h3><span className="tag">{dueStatus(date)}</span></div>{days!==null&&<div className="day-ring"><strong>{Math.abs(days)}</strong><small>{days<0?"days late":"days left"}</small></div>}</div>
 <div className="detail-section-title"><Icon name="paper"/><h3>Record information</h3></div>{editing?<form onSubmit={save}>{fields.map(([key,label])=><label key={key}>{label}{key==="notes"?<textarea maxLength={1000} value={draft.notes} onChange={e=>change("notes",e.target.value)}/>:<input value={draft[key as keyof DetailDraft]} maxLength={key==="number"?120:200} type={key==="start"?"date":key==="amount"||key==="interval"?"number":"text"} min={key==="interval"?1:key==="amount"?0:undefined} step={key==="amount"?"0.01":undefined} onChange={e=>change(key as keyof DetailDraft,e.target.value)}/>}</label>)}<div className="actions"><button disabled={busy}>Save details</button><button type="button" className="secondary" disabled={busy} onClick={()=>{setDraft(detailDraft(kind,row));setEditing(false)}}>Cancel</button></div></form>:<><dl className="detail-list">{fields.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{detailDraft(kind,row)[key as keyof DetailDraft]||"Not added"}</dd></div>)}</dl>{!readOnly&&<button type="button" onClick={()=>setEditing(true)}>Edit details</button>}</>}{notice&&<p role="status" className="notice">{notice}</p>}</section>{kind==="home_services"&&<ServiceHistory db={db} row={row} readOnly={readOnly} onUpdated={onUpdated}/>}</>
}
