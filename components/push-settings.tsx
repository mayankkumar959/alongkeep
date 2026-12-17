"use client";
import {useEffect,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {decodeVapidKey,isAllowedPushEndpoint} from "../lib/push.mjs";
import {disableDevicePush} from "../lib/push-client";
import {errorMessage} from "../lib/records";
const key=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
export default function PushSettings({db}:{db:SupabaseClient}){
 const [supported,setSupported]=useState(false),[active,setActive]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 useEffect(()=>{let live=true;const ok=window.isSecureContext&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;setSupported(ok);if(ok)navigator.serviceWorker.getRegistration("/").then(r=>r?.pushManager.getSubscription()).then(s=>{if(live)setActive(!!s)}).catch(()=>{});return()=>{live=false}},[]);
 async function enable(){if(!key||busy)return;setBusy(true);setNotice("");let sub:PushSubscription|null=null;
 try{
  const publicKey=decodeVapidKey(key);
  if(await Notification.requestPermission()!=="granted")throw new Error("Notification permission was not granted.");
  const registration=await navigator.serviceWorker.register("/alongkeep-push.js",{scope:"/"});
  const ready=await navigator.serviceWorker.ready;
  if(ready.scope!==registration.scope)throw new Error("Unexpected service worker scope.");
  sub=await ready.pushManager.getSubscription()??await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:publicKey});
  const json=sub.toJSON();
  if(!isAllowedPushEndpoint(json.endpoint)||!json.keys?.p256dh||!json.keys?.auth)throw new Error("Unsupported browser push subscription.");
  const {data,error}=await db.rpc("register_push_device",{p_endpoint:json.endpoint,p_key:json.keys.p256dh,p_auth:json.keys.auth});if(error)throw error;if(!data)throw new Error("This subscription is already assigned to another account.");
  setActive(true);setNotice("Device registered. Daily alerts require the server scheduler to be configured.");
 }catch(e){if(sub){try{await sub.unsubscribe();setActive(false)}catch{}}setNotice(errorMessage(e))}finally{setBusy(false)}}
 async function disable(){setBusy(true);setNotice("");try{await disableDevicePush(db);setActive(false);setNotice("Notifications disabled on this device.")}catch(e){setNotice(errorMessage(e))}finally{setBusy(false)}}
 return <section className="card"><h2>Device notifications</h2><p className="muted">Optional daily reminders for upcoming dates in homes you own. Alerts contain no product, insurance or personal details. Delivery depends on browser support and server setup.</p>
 {!supported?<p>Browser push is unavailable here. On supported iPhones, install the app to your Home Screen first.</p>:!key&&!active?<p>Push is not configured.</p>:<button disabled={busy} className={active?"secondary":""} onClick={active?disable:enable}>{busy?"Working…":active?"Disable notifications":"Enable notifications"}</button>}{notice&&<p role="status" className="notice">{notice}</p>}</section>
}
