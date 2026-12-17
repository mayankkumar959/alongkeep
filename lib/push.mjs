export function isAllowedPushEndpoint(value){
 if(typeof value!=="string"||value.length>2048||!/^https:\/\//.test(value))return false;
 try{
 const url=new URL(value);
 if(url.protocol!=="https:"||url.username||url.password||url.port||url.hash||url.pathname==="/")return false;
 const host=url.hostname;
 return ["fcm.googleapis.com","updates.push.services.mozilla.com","web.push.apple.com"].includes(host)||/^[a-z0-9-]+\.notify\.windows\.com$/.test(host);
 }catch{return false}
}
export function decodeVapidKey(value){
 if(typeof value!=="string"||!/^[A-Za-z0-9_-]{87}$/.test(value))throw new Error("Invalid push public key.");
 const bytes=Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")+"="),c=>c.charCodeAt(0));
 if(bytes.length!==65||bytes[0]!==4)throw new Error("Invalid push public key.");
 return bytes;
}
