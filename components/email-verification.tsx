"use client";
import {useState,type FormEvent} from "react";
import {authClient} from "../lib/neon-client";
import {errorMessage} from "../lib/records";
export default function EmailVerification({email,onVerified}:{email:string;onVerified:()=>Promise<void>}){
 const [otp,setOtp]=useState(""),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[notice,setNotice]=useState("");
 async function send(){if(busy)return;setBusy(true);setNotice("");try{
  const {error}=await authClient.emailOtp.sendVerificationOtp({email,type:"email-verification"});
  if(error)throw error;setSent(true);setNotice("Check your inbox for the verification code.");
 }catch(e){setNotice(errorMessage(e))}finally{setBusy(false)}}
 async function verify(e:FormEvent){e.preventDefault();if(busy||!/^\d{6}$/.test(otp))return;setBusy(true);setNotice("");try{
  const {error}=await authClient.emailOtp.verifyEmail({email,otp});if(error)throw error;
  setOtp("");await onVerified();setNotice("Verification completed. Refresh your session if necessary.");
 }catch(e){setNotice(errorMessage(e))}finally{setBusy(false)}}
 return <section className="card"><h2>Verify your email</h2><p className="muted">Verify {email} before joining a shared household.</p><button type="button" disabled={busy} onClick={send}>{sent?"Resend code":"Send verification code"}</button>{sent&&<form onSubmit={verify}><label>Six-digit code<input value={otp} inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required disabled={busy} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))}/></label><button disabled={busy||otp.length!==6}>Verify email</button></form>}{notice&&<p role="status" className="notice">{notice}</p>}</section>
}
