"use client";
import {useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
export default function PasswordResetRequest({db,email,onBack}:{db:SupabaseClient;email:string;onBack:()=>void}){
 const [address,setAddress]=useState(email),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 async function request(e:FormEvent){e.preventDefault();if(busy)return;setBusy(true);setNotice("");try{const {error}=await db.auth.resetPasswordForEmail(address.trim(),{redirectTo:window.location.origin+"/?recovery=1"});if(error)throw error;setNotice("If an account exists for that email, check its inbox for a reset link.")}catch{setNotice("Unable to request a reset right now. Try again later.")}finally{setBusy(false)}}
 return <section className="card"><h2>Forgot password?</h2><p className="muted">Request a password reset link for your account.</p><form onSubmit={request}><label>Email<input type="email" autoComplete="email" required value={address} disabled={busy} onChange={e=>setAddress(e.target.value)}/></label><button disabled={busy}>{busy?"Sending…":"Send reset link"}</button><button type="button" className="secondary" disabled={busy} onClick={onBack}>Back to sign in</button></form>{notice&&<p className="notice" role="status">{notice}</p>}</section>
}
