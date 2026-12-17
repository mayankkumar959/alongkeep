import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
 return {
  name:"AlongKeep",short_name:"AlongKeep",description:"Keep track of your household, warranties and renewals.",
  start_url:"/",scope:"/",display:"standalone",orientation:"portrait",
  background_color:"#f4f3ee",theme_color:"#0b5d4b",
  icons:[{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png"},{src:"/icons/icon-512.png",sizes:"512x512",type:"image/png"},{src:"/icons/icon-maskable-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}]
 };
}
