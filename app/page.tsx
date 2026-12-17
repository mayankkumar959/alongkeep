"use client";
import {useEffect,useState,useRef,type FormEvent} from "react";
import {getClient,authClient} from "../lib/neon-client";
type Session={user:{id:string;name?:string;email?:string;emailVerified?:boolean}};
import Icon from "../components/icon";
import HomeOverview from "../components/home-overview";
import RecordDetail from "../components/record-detail";
import RecordManager from "../components/record-manager";
import DocumentVault from "../components/document-vault";
import ReminderCenter from "../components/reminder-center";
import DocumentScan from "../components/document-scan";
import FamilySharing from "../components/family-sharing";
import JoinHome from "../components/join-home";
import PushSettings from "../components/push-settings";
import AppNavigation,{type Screen} from "../components/app-navigation";
import {disableDevicePush} from "../lib/push-client";
import PasswordChange from "../components/password-change";
import EmailVerification from "../components/email-verification";
import PasswordResetRequest from "../components/password-reset-request";
import {type Household,type Kind,type RecordRow,config,empty,kinds,dateOf,errorMessage} from "../lib/records";
export default function Page(){
 const [db]=useState(()=>getClient()),[session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false);
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[signup,setSignup]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[success,setSuccess]=useState(false);
 const [homes,setHomes]=useState<Household[]>([]),[home,setHome]=useState(""),[homeName,setHomeName]=useState(""),[kind,setKind]=useState<Kind>("assets"),[rows,setRows]=useState<Record<Kind,RecordRow[]>>({assets:[],insurance_policies:[],home_services:[]}),[draft,setDraft]=useState(empty),[edit,setEdit]=useState<string|null>(null),[loading,setLoading]=useState(false);
 const cfg=config[kind];
 const [resetRequest,setResetRequest]=useState(false),[recovery,setRecovery]=useState(false);
 const [accessState,setAccessState]=useState<{scope:string;role:"owner"|"editor"|"viewer"}|null>(null);
 const [homesScope,setHomesScope]=useState<string|null>(null);
 const [rowsScope,setRowsScope]=useState<string|null>(null);
 const [homeRevision,setHomeRevision]=useState(0);
 const [homesLoading,setHomesLoading]=useState(false),[homesError,setHomesError]=useState("");
 const [recordsRevision,setRecordsRevision]=useState(0);
 const [screen,setScreen]=useState<Screen>("home");
 const [addRevision,setAddRevision]=useState(0);
 const [detail,setDetail]=useState<{kind:Kind;id:string;scope:string}|null>(null);
 const notify=(message:string,ok=false)=>{setNotice(message);setSuccess(ok)};
 useEffect(()=>{if(!db){setReady(true);return}let active=true;const params=new URL(window.location.href).searchParams;if(params.has("token")&&params.get("recovery")==="1")setRecovery(true);
 const refresh=()=>{void authClient.getSession().then(({data,error})=>{if(active){if(error)setNotice(error.message??"Session unavailable.");setSession(data?.user?{user:data.user}:null);setReady(true)}}).catch(e=>{if(active){setNotice(errorMessage(e));setReady(true)}})};
 refresh();window.addEventListener("focus",refresh);return()=>{active=false;window.removeEventListener("focus",refresh)}},[db]);
 const userId=session?.user.id;
 const scope=userId+":"+home;
 const activeScope=useRef(scope);
 activeScope.current=scope;
 const activeUser=useRef(userId);
 activeUser.current=userId;
 const access=accessState?.scope===scope&&homesScope===userId?accessState.role:null;
 const currentScreen=(screen==="papers"||screen==="insurance")&&access!=="owner"?"home":screen;
 const visibleHomes=homesScope===userId?homes:[];
 useEffect(()=>{setScreen("home");setDetail(null)},[userId,home]);
 const recordsReady=rowsScope===scope&&!loading;
 const opened=recordsReady&&detail?.scope===scope&&(access==="owner"||detail.kind!=="insurance_policies")?rows[detail.kind].find(r=>r.id===detail.id):undefined;
 useEffect(()=>{let live=true;if(!db||!userId){setHomes([]);setHomesScope(null);setHome("");setHomesLoading(false);setHomesError("");return}setHomesLoading(true);setHomesError("");Promise.resolve(db.from("households").select("id,name,owner_id").order("created_at")).then(({data,error})=>{if(!live)return;if(error){setHomesError(error.message);setHomesScope(null)}else{setHomes(data??[]);setHomesScope(userId);setHome(current=>data?.some(h=>h.id===current)?current:(data?.find(h=>!h.name.startsWith("DEMO"))??data?.[0])?.id??"")}}).catch(e=>{if(live){setHomesError(errorMessage(e));setHomesScope(null)}}).finally(()=>{if(live)setHomesLoading(false)});return()=>{live=false}},[db,userId,homeRevision]);
 useEffect(()=>{let live=true;setRowsScope(null);setRows({assets:[],insurance_policies:[],home_services:[]});setEdit(null);setDraft(empty);if(!db||!home||!userId){setLoading(false);return}setLoading(true);Promise.all(kinds.map(k=>db.from(k).select("*").eq("household_id",home).order("created_at",{ascending:false}))).then(results=>{if(!live)return;const failure=results.find(r=>r.error);if(failure?.error)setNotice(failure.error.message);else{setRows({assets:results[0].data??[],insurance_policies:results[1].data??[],home_services:results[2].data??[]});setRowsScope(scope)}setLoading(false)}).catch(e=>{if(live){setNotice(errorMessage(e));setLoading(false)}});return()=>{live=false}},[db,home,userId,recordsRevision]);
 async function authenticate(e:FormEvent){e.preventDefault();if(!db)return;setBusy(true);notify("");try{
 const result=signup?await authClient.signUp.email({email:email.trim(),password,name:email.trim().split("@")[0]||"AlongKeep user"}):await authClient.signIn.email({email:email.trim(),password});
 if(result.error)throw result.error;const current=await authClient.getSession();if(current.error)throw current.error;setSession(current.data?.user?{user:current.data.user}:null);if(!current.data?.user)notify("Check your email or sign in to continue.",true);setPassword("");
 }catch(e){notify(errorMessage(e))}finally{setBusy(false)}}
 async function addHome(e:FormEvent){e.preventDefault();if(!db||!userId||homesLoading||homesScope!==userId||!homeName.trim())return;setBusy(true);notify("");try{const {data,error}=await db.from("households").insert({name:homeName.trim()}).select("id,name,owner_id").single();if(error)throw error;if(activeUser.current!==userId)return;setHomes(h=>[...h,data]);setHome(data.id);setHomeName("");notify("Home created.",true)}catch(e){notify(errorMessage(e))}finally{setBusy(false)}}
 async function save(e:FormEvent){e.preventDefault();if(!db||!home||!recordsReady||(access!=="owner"&&access!=="editor")||!draft.name.trim()||!draft.detail.trim())return;setBusy(true);notify("");const payload:Record<string,string|null>={name:draft.name.trim(),[cfg.detail]:draft.detail.trim(),[cfg.date]:draft.date||null};if(cfg.extra)payload[cfg.extra]=draft.extra.trim()||null;try{const query=edit?db.from(kind).update(payload).eq("id",edit).eq("household_id",home):db.from(kind).insert({...payload,household_id:home});const {data,error}=await query.select("*").single();if(error)throw error;if(activeScope.current!==scope)return;setRows(old=>({...old,[kind]:edit?old[kind].map(r=>r.id===edit?data:r):[data,...old[kind]]}));setEdit(null);setDraft(empty);notify("Saved.",true)}catch(e){notify(errorMessage(e))}finally{setBusy(false)}}
 function beginEdit(row:RecordRow){setEdit(row.id);setDraft({name:row.name,detail:row[cfg.detail]??"",extra:cfg.extra?row[cfg.extra]??"":"",date:dateOf(row,kind)??""})}
 async function remove(row:RecordRow){if(!db||!recordsReady||(access!=="owner"&&access!=="editor")||!window.confirm("Delete "+row.name+"?"))return;setBusy(true);notify("");try{const {data,error}=await db.from(kind).delete().eq("id",row.id).eq("household_id",home).select("id").single();if(error)throw error;if(activeScope.current!==scope)return;setRows(old=>({...old,[kind]:old[kind].filter(r=>r.id!==data.id)}));if(edit===row.id){setEdit(null);setDraft(empty)}notify("Deleted.",true)}catch(e){notify(errorMessage(e))}finally{setBusy(false)}}
 const selected=visibleHomes.find(h=>h.id===home);
 const navigate=(s:Screen,k?:Kind)=>{setDetail(null);setEdit(null);setDraft(empty);if(s==="insurance"){setKind("insurance_policies");setScreen(s)}else{if(k)setKind(k);else if(s==="things")setKind("assets");setScreen(s)}if(typeof window!=="undefined")window.scrollTo({top:0,behavior:"instant"})};
 const addRecord=(k:Kind)=>{navigate(k==="insurance_policies"?"insurance":"things",k);setAddRevision(v=>v+1)};
 useEffect(()=>{if(!userId)return;const refresh=()=>{if(document.visibilityState==="visible"){setHomeRevision(v=>v+1);setRecordsRevision(v=>v+1)}};document.addEventListener("visibilitychange",refresh);return()=>document.removeEventListener("visibilitychange",refresh)},[userId]);
 useEffect(()=>{let live=true;setAccessState(null);setKind("assets");setEdit(null);setDraft(empty);
 if(!db||!userId||!selected)return;
 if(selected.owner_id===userId){setAccessState({scope,role:"owner"});return}
 db.from("household_members").select("role").eq("household_id",selected.id).eq("user_id",userId).maybeSingle().then(({data,error})=>{if(!live)return;if(error){notify(error.message);return}setAccessState(data?.role==="editor"||data?.role==="viewer"?{scope,role:data.role}:null)},e=>{if(live){setAccessState(null);setNotice(errorMessage(e))}});
 return()=>{live=false}
 },[db,userId,selected?.id,selected?.owner_id,scope,homeRevision]);
 return <main className={(session?"signed-in":"signed-out")+(home&&selected&&access?" has-navigation":"")}><header className="app-header"><div className="brand">{session?<span className="profile-avatar">{(session.user.name||session.user.email||"U").slice(0,1).toUpperCase()}</span>:<img src="/icons/icon-192.png" alt="" width={48} height={48}/>}<div><p className="eyebrow">{session?"WELCOME HOME":"ALONGKEEP"}</p><h1>{session?(session.user.name?.split(" ")[0]||"Your home"):"Keep life in order."}</h1></div></div>{session&&<div className="header-actions">{access&&<button className="icon-button" aria-label="Open reminders" onClick={()=>navigate("reminders")}><Icon name="bell"/></button>}{access&&<button className="top-add" disabled={busy||!recordsReady||access==="viewer"} onClick={()=>addRecord("assets")}><Icon name="plus" size={17}/><span>Add a thing</span></button>}<button className="secondary signout-button" aria-label="Sign out" disabled={busy} onClick={async()=>{try{await disableDevicePush(db!)}catch(e){notify(errorMessage(e));return}const {error}=await authClient.signOut();if(error)notify(error.message??"Sign out failed.");else{setSession(null);setNotice("");setResetRequest(false);setRecovery(false);setRows({assets:[],insurance_policies:[],home_services:[]})}}}><Icon name="logout" size={17}/><span>Sign out</span></button></div>}</header>
 {!db&&<div className="notice">Setup required: configure Neon Auth and the Neon Data API in .env.local, then apply the Neon migrations. No demo data is saved or sent.</div>}
 {notice&&<p role="status" className={"notice "+(success?"success":"")}>{notice}</p>}
 {!ready?<p>Loading…</p>:recovery&&db?<PasswordChange recovery onDone={()=>{setRecovery(false);window.history.replaceState(null,"",window.location.pathname);notify("Password updated.",true)}}/>:!session&&resetRequest&&db?<PasswordResetRequest email={email} onBack={()=>setResetRequest(false)}/>:!session?<section className="card"><h2>{signup?"Create account":"Welcome back"}</h2><p className="muted">Email and password authentication.</p><form onSubmit={authenticate}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required minLength={8} autoComplete={signup?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={!db||busy}>{signup?"Sign up":"Sign in"}</button><button type="button" className="secondary" disabled={busy} onClick={()=>{setSignup(!signup);notify("")}}>{signup?"Already have an account?":"Create an account"}</button>{!signup&&db&&<button type="button" className="secondary" disabled={busy} onClick={()=>setResetRequest(true)}>Forgot password?</button>}</form></section>:<>
 {(currentScreen==="home"||currentScreen==="settings"||!home)&&<section className={"card home-switch "+(visibleHomes.length?"has-homes":"")}><div className="switch-heading"><span className="switch-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 10l9-7 9 7v10h-6v-7H9v7H3z"/></svg></span><div><small>HOUSEHOLD</small><h2>{visibleHomes.length?"Your home":"Create your home"}</h2></div></div>{homesLoading&&<p className="muted">Connecting to your homes…</p>}{homesError&&<div className="notice" role="alert"><p>Could not load your homes: {homesError}</p><button type="button" className="secondary" disabled={homesLoading||busy} onClick={()=>setHomeRevision(v=>v+1)}>Retry connection</button></div>}{visibleHomes.length>0&&<label>Choose a home<select disabled={busy||loading} value={home} onChange={e=>setHome(e.target.value)}>{visibleHomes.map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</select></label>}<details className="add-home-details" open={!visibleHomes.length}><summary>+ Add another home</summary><form onSubmit={addHome}><label>New home<input maxLength={100} required value={homeName} onChange={e=>setHomeName(e.target.value)} placeholder="e.g. Noida home"/></label><button disabled={busy||loading||homesLoading||homesScope!==userId||!homeName.trim()}>Add home</button></form></details></section>}
 {db&&userId&&currentScreen==="settings"&&<PasswordChange key={"password:"+userId}/>}
 {db&&userId&&currentScreen==="settings"&&<PushSettings key={"push:"+userId} db={db}/>}
 {db&&userId&&session.user.email&&!session.user.emailVerified&&(currentScreen==="settings"||!home)&&<EmailVerification key={"verify:"+userId} email={session.user.email} onVerified={async()=>{const {data,error}=await authClient.getSession();if(error)throw error;setSession(data?.user?{user:data.user}:null)}}/>}
 {db&&userId&&session.user.emailVerified&&(currentScreen==="settings"||!home)&&<JoinHome key={userId} db={db} onJoined={id=>{setHome(id);setHomeRevision(v=>v+1)}}/>}
 {home&&selected&&!access&&<p className="notice">Checking household access. If access was removed, select another home.</p>}{home&&selected&&access&&!recordsReady&&!loading&&<button className="secondary" onClick={()=>setRecordsRevision(v=>v+1)}>Retry loading records</button>}{home&&selected&&access&&<>{currentScreen==="home"&&<><HomeOverview name={selected.name} rows={recordsReady?rows:{assets:[],insurance_policies:[],home_services:[]}} loading={!recordsReady} owner={access==="owner"} onRefresh={()=>setRecordsRevision(v=>v+1)} onAdd={addRecord} onNavigate={navigate} onOpen={(k,id)=>{setKind(k);setDetail({kind:k,id,scope});setScreen(k==="insurance_policies"?"insurance":"things");window.scrollTo({top:0,behavior:"instant"})}}/></>}
 {(currentScreen==="things"||currentScreen==="insurance")&&db&&opened&&detail&&<RecordDetail key={scope+":"+opened.id} db={db} kind={detail.kind} row={opened} readOnly={access==="viewer"} onClose={()=>setDetail(null)} onUpdated={next=>{if(activeScope.current===scope)setRows(old=>({...old,[detail.kind]:old[detail.kind].map(r=>r.id===next.id?next:r)}))}}/>}
 {(currentScreen==="things"||currentScreen==="insurance")&&!opened&&<RecordManager key={userId+":"+home+":"+currentScreen} addRevision={addRevision} kind={kind} allowedKinds={access==="owner"?kinds:["assets","home_services"]} readOnly={access==="viewer"} rows={recordsReady?rows[kind]:[]} draft={recordsReady?draft:empty} editing={recordsReady?edit:null} loading={!recordsReady} busy={busy} onKind={k=>{navigate(k==="insurance_policies"?"insurance":"things",k)}} onDraft={setDraft} onSave={save} onCancel={()=>{setEdit(null);setDraft(empty)}} onEdit={beginEdit} onDelete={remove} onOpen={r=>setDetail({kind,id:r.id,scope})}/>}{db&&userId&&access==="owner"&&currentScreen==="papers"&&<DocumentScan key={"scan:"+userId+":"+home} disabled={busy||!recordsReady} onReview={(k,next)=>{setKind(k);setEdit(null);setDraft(next);setDetail(null);setScreen(k==="insurance_policies"?"insurance":"things");notify("Review and save the extracted draft.",true)}}/>}{db&&userId&&currentScreen==="reminders"&&<ReminderCenter key={"reminders:"+userId+":"+home} db={db} home={home} readOnly={access==="viewer"}/>} {db&&userId&&access==="owner"&&currentScreen==="settings"&&<FamilySharing key={"family:"+scope} db={db} home={home}/>} {db&&userId&&access==="owner"&&currentScreen==="papers"&&<DocumentVault key={userId+":"+home} home={home}/>}</>}{home&&selected&&access&&<AppNavigation screen={currentScreen} owner={access==="owner"} disabled={busy} onChange={s=>navigate(s)}/>}</>}
 </main>
}
