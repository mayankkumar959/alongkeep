import {test} from "node:test";
import assert from "node:assert/strict";
import {isAllowedPushEndpoint,decodeVapidKey} from "../lib/push.mjs";
test("only supported HTTPS push services",()=>{
 for(const url of ["https://fcm.googleapis.com/fcm/send/test","https://updates.push.services.mozilla.com/wpush/v2/test","https://web.push.apple.com/test","https://a.notify.windows.com/test"])assert.equal(isAllowedPushEndpoint(url),true);
 for(const url of ["http://fcm.googleapis.com/test","https://127.0.0.1/test","https://fcm.googleapis.com.evil.test/test","https://fcm.googleapis.com@evil.test/test","https://fcm.googleapis.com:123/test","https://fcm.googleapis.com/","https://fcm.googleapis.com/test#fragment"])assert.equal(isAllowedPushEndpoint(url),false);
});
test("VAPID key validation",()=>{
 const valid=Buffer.from([4,...Array(64).fill(1)]).toString("base64url");
 assert.equal(decodeVapidKey(valid).length,65);
 assert.throws(()=>decodeVapidKey("bad"));
});
