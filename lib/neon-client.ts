"use client";
import {createAuthClient} from "@neon/auth/next";
import {PostgrestClient} from "@supabase/postgrest-js";
export const authClient=createAuthClient();
export type AppDb=PostgrestClient;
let client:AppDb|undefined;
export function getClient(){
 const url=process.env.NEXT_PUBLIC_NEON_DATA_API_URL;
 if(!url)return null;
 return client??=new PostgrestClient(url,{fetch:async(input,init)=>{
  const {data,error}=await authClient.token();
  if(error||!data?.token)throw new Error("Sign in first.");
  const headers=new Headers(init?.headers);
  headers.set("Authorization","Bearer "+data.token);
  return fetch(input,{...init,headers,cache:"no-store"});
 }});
}
