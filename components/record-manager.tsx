"use client";
import {useMemo,useState,type FormEvent} from "react";
import {config,kinds,dateOf,type Kind,type RecordRow,type empty} from "../lib/records";
import {RecordArt} from "./record-art";
import {dueStatus} from "../lib/dates.mjs";
type Draft=typeof empty;
type Props={allowedKinds:Kind[];readOnly:boolean;kind:Kind;rows:RecordRow[];draft:Draft;editing:string|null;loading:boolean;busy:boolean;onKind:(kind:Kind)=>void;onDraft:(draft:Draft)=>void;onSave:(e:FormEvent)=>void;onCancel:()=>void;onEdit:(row:RecordRow)=>void;onDelete:(row:RecordRow)=>void;onOpen:(row:RecordRow)=>void};
export default function RecordManager({allowedKinds,readOnly,kind,rows,draft,editing,loading,busy,onKind,onDraft,onSave,onCancel,onEdit,onDelete,onOpen}:Props){
 const cfg=config[kind];
 const [adding,setAdding]=useState(false);
 const [search,setSearch]=useState(""),[filter,setFilter]=useState("all"),[sort,setSort]=useState("newest");
 const visible=useMemo(()=>{
  const q=search.trim().toLocaleLowerCase();
  const result=rows.filter(row=>{
   const text=[row.name,row[cfg.detail],cfg.extra?row[cfg.extra]:null].filter(Boolean).join(" ").toLocaleLowerCase();
   const status=dueStatus(dateOf(row,kind));
   return (!q||text.includes(q))&&(filter==="all"||status===filter);
  });
  if(sort==="name")result.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort==="date")result.sort((a,b)=>(dateOf(a,kind)??"9999-12-31").localeCompare(dateOf(b,kind)??"9999-12-31"));
  return result;
 },[rows,kind,cfg,search,filter,sort]);
 const disabled=busy||loading;
 return <section className="card record-panel"><div className="section-heading"><div><p className="eyebrow">YOUR COLLECTION</p><h2 className="screen-title">Things & cover</h2></div>{!readOnly&&<button type="button" disabled={disabled} onClick={()=>setAdding(v=>!v)}>{adding?"Close form":"+ Add record"}</button>}</div>
 <nav className="tabs" aria-label="Record types">{allowedKinds.map(k=><button key={k} type="button" aria-pressed={kind===k} className={kind===k?"":"secondary"} disabled={disabled} onClick={()=>{onKind(k);setAdding(false);setSearch("");setFilter("all");setSort("newest")}}>{config[k].label}</button>)}</nav>
 {!readOnly&&(adding||editing||draft.name)&&<div className="record-form"><h2 style={{marginTop:18}}>{editing?"Edit record":"Add record"}</h2>
 <form onSubmit={onSave}>
  <label>Name<input required maxLength={200} value={draft.name} disabled={disabled} onChange={e=>onDraft({...draft,name:e.target.value})}/></label>
  <div className="fields"><label>{cfg.detailLabel}{kind==="home_services"?<select required value={draft.detail} disabled={disabled} onChange={e=>onDraft({...draft,detail:e.target.value})}><option value="">Choose type</option>{["amc","lpg","maintenance","other"].map(v=><option key={v}>{v}</option>)}</select>:<input required maxLength={120} value={draft.detail} disabled={disabled} onChange={e=>onDraft({...draft,detail:e.target.value})}/>}</label>
  {cfg.extra&&<label>{cfg.extraLabel}<input maxLength={120} value={draft.extra} disabled={disabled} onChange={e=>onDraft({...draft,extra:e.target.value})}/></label>}
  <label>{cfg.dateLabel}<input type="date" value={draft.date} disabled={disabled} onChange={e=>onDraft({...draft,date:e.target.value})}/></label></div>
  <div className="actions"><button disabled={disabled}>{editing?"Save changes":"Save record"}</button>{editing&&<button className="secondary" type="button" disabled={busy} onClick={onCancel}>Cancel</button>}</div>
 </form></div>}
 <h2 style={{marginTop:24}}>{cfg.label}</h2>
 <div className="record-filters"><label>Search<input type="search" placeholder={"Find "+cfg.label.toLowerCase()} value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <div className="fields"><label>Status<select value={filter} onChange={e=>setFilter(e.target.value)}>{["all","Overdue","Due today","Due soon","Active","No date"].map(v=><option key={v} value={v}>{v==="all"?"All statuses":v}</option>)}</select></label><label>Sort by<select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Recently added</option><option value="name">Name</option><option value="date">Earliest due</option></select></label></div></div>
 <p className="muted" aria-live="polite">{loading?"Loading records…":visible.length+" of "+rows.length+" loaded records"}</p>
 {!loading&&(visible.length?visible.map(row=><div className="item record-item" key={row.id}><RecordArt kind={kind} row={row} compact/><div className="record-item-copy"><button className="record-link" type="button" disabled={busy} onClick={()=>onOpen(row)}>{row.name} →</button><br/><small>{row[cfg.detail]} · {dateOf(row,kind)??"No date"}</small><br/><span className={"tag status-tag "+(dueStatus(dateOf(row,kind))==="Overdue"?"late":dueStatus(dateOf(row,kind))==="Due soon"?"soon":"")}>{dueStatus(dateOf(row,kind))}</span></div>{!readOnly&&<div className="actions"><button type="button" className="secondary" disabled={busy} onClick={()=>onEdit(row)}>Edit</button><button type="button" className="danger" disabled={busy} onClick={()=>onDelete(row)}>Delete</button></div>}</div>):<p className="muted">{rows.length?"No records match your filters.":"No records yet."}</p>)}
 </section>
}
