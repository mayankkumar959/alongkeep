"use client";
import {createAuthClient} from "@neon/auth/next";
import {PostgrestClient} from "@supabase/postgrest-js";
export const authClient=createAuthClient();
export type AppDb=PostgrestClient;
let client:AppDb|undefined;
export function getClient(){
 if(!process.env.NEXT_PUBLIC_NEON_DATA_API_URL)return null;
 const origin=typeof window==="undefined"?"http://localhost":window.location.origin;
 return client??=new PostgrestClient(origin+"/api/data",{fetch:(input,init)=>fetch(input,{...init,credentials:"same-origin",cache:"no-store"})});
}
