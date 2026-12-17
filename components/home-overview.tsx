import {dateOf,kinds,type Kind,type RecordRow} from "../lib/records";
import {dueStatus} from "../lib/dates.mjs";
export default function HomeOverview({name,rows,loading}:{name:string;rows:Record<Kind,RecordRow[]>;loading:boolean}){
 const all=kinds.flatMap(k=>rows[k].map(r=>({r,k,status:dueStatus(dateOf(r,k))})));
 const due=all.filter(x=>["Overdue","Due today","Due soon"].includes(x.status)).sort((a,b)=>(dateOf(a.r,a.k)??"").localeCompare(dateOf(b.r,b.k)??""));
 return <><section className="hero"><small>YOUR HOME AT A GLANCE</small><h2>{name}</h2><div className="stats"><div><strong>{loading?"—":all.length}</strong><small>Records loaded</small></div><div><strong>{loading?"—":due.length}</strong><small>Need attention</small></div><div><strong>{loading?"—":rows.insurance_policies.length}</strong><small>Policies loaded</small></div></div></section>
 <section className="card"><h2>Upcoming &amp; overdue</h2><p className="muted">Dates shown in your dashboard. Background notifications are not enabled yet.</p>{loading?<p>Loading…</p>:due.length?due.map(({r,k,status})=><div className="item" key={k+r.id}><div><strong>{r.name}</strong><br/><small>{dateOf(r,k)}</small></div><span className="tag urgent">{status}</span></div>):<p>No upcoming dates in the next 30 days among loaded records.</p>}</section></>
}
