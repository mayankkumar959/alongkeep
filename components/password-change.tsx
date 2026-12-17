"use client";
import {useState,type FormEvent} from "react";
import {authClient} from "../lib/neon-client";
import {errorMessage} from "../lib/records";
export default function PasswordChange({onDone,recovery=false}:{onDone?:()=>void;recovery?:boolean}){
 const [current,setCurrent]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 async function save(e:FormEvent){e.preventDefault();if(busy)return;setNotice("");if(password.length<8||password!==confirm){setNotice("Enter matching passwords of at least eight characters.");return}setBusy(true);try{
 const token=new URL(window.location.href).searchParams.get("token");
 if(recovery&&!token)throw new Error("Reset token missing.");
 const result=recovery?await authClient.resetPassword({newPassword:password,token:token!}):await authClient.changePassword({currentPassword:current,newPassword:password,revokeOtherSessions:true});
 if(result.error)throw result.error;setCurrent("");setPassword("");setConfirm("");setNotice("Password updated.");onDone?.()
 }catch(e){setNotice(errorMessage(e))}finally{setBusy(false)}}
 return <section className="card"><h2>{recovery?"Set a new password":"Change password"}</h2><form onSubmit={save}>{!recovery&&<label>Current password<input type="password" autoComplete="current-password" required value={current} disabled={busy} onChange={e=>setCurrent(e.target.value)}/></label>}<label>New password<input autoComplete="new-password" type="password" required minLength={8} maxLength={128} disabled={busy} value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirm password<input autoComplete="new-password" type="password" required minLength={8} maxLength={128} disabled={busy} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><button disabled={busy}>{busy?"Saving…":"Update password"}</button></form>{notice&&<p className="notice" role="status">{notice}</p>}</section>
}
