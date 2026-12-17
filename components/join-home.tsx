"use client";
import {useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {errorMessage} from "../lib/records";
export default function JoinHome({db,onJoined}:{db:SupabaseClient;onJoined:(id:string)=>void}){
 const [code,setCode]=useState(""),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 async function join(e:FormEvent){e.preventDefault();if(busy)return;setBusy(true);setNotice("");try{const clean=code.trim().toLowerCase();if(!/^[a-f0-9]{64}$/.test(clean))throw new Error("Enter a valid invitation code.");const {data,error}=await db.rpc("accept_household_invite",{p_code:clean});if(error)throw error;setCode("");onJoined(data);setNotice("Household joined.")}catch(e){setNotice(errorMessage(e))}finally{setBusy(false)}}
 return <section className="card"><h2>Join a shared home</h2><p className="muted">Sign in with the verified email that received the invitation, then enter the code.</p><form onSubmit={join}><label>Invitation code<input type="password" autoComplete="off" maxLength={64} required value={code} onChange={e=>setCode(e.target.value)}/></label><button disabled={busy}>Join home</button></form>{notice&&<p role="status" className="notice">{notice}</p>}</section>
}
