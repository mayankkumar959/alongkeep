import type {SupabaseClient} from "@supabase/supabase-js";
export async function disableDevicePush(db:SupabaseClient){
 if(typeof navigator==="undefined"||!("serviceWorker" in navigator)||!("PushManager" in window))return;
 const registration=await navigator.serviceWorker.getRegistration("/");
 const subscription=await registration?.pushManager.getSubscription();
 if(!subscription)return;
 // Unsubscribe locally even if the network is down, to prevent cross-account alerts.
 let error:unknown;
 try{const result=await db.rpc("unregister_push_device",{p_endpoint:subscription.endpoint});if(result.error)error=result.error}catch(e){error=e}
 const removed=await subscription.unsubscribe();
 if(!removed&&await registration?.pushManager.getSubscription())throw new Error("Could not disable browser notifications.");
 if(error)console.warn("Push cleanup could not be confirmed; local subscription was disabled.");
}
