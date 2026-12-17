import "server-only";
import {createNeonAuth} from "@neon/auth/next/server";
import {PostgrestClient} from "@supabase/postgrest-js";
let client:ReturnType<typeof createNeonAuth>|undefined;
export function getAuth(){
 const baseUrl=process.env.NEON_AUTH_BASE_URL,secret=process.env.NEON_AUTH_COOKIE_SECRET;
 if(!baseUrl||!secret)throw new Error("Neon Auth is not configured.");
 return client??=createNeonAuth({baseUrl,cookies:{secret}});
}
export async function authenticatedDatabase(){
 const auth=getAuth();
 const {data:session,error}=await auth.getSession();
 if(error||!session?.user)return null;
 const {data:jwt,error:tokenError}=await auth.token();
 if(tokenError||!jwt?.token)return null;
 const url=process.env.NEXT_PUBLIC_NEON_DATA_API_URL;
 if(!url)throw new Error("Neon Data API is not configured.");
 return {user:session.user,db:new PostgrestClient(url,{headers:{Authorization:"Bearer "+jwt.token},fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})})};
}
export function sameOrigin(request:Request){
 return request.headers.get("origin")===new URL(request.url).origin;
}
