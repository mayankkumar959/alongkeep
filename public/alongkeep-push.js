// Push only. Deliberately no fetch handler, offline cache or private data storage.
self.addEventListener("push", event => {
 event.waitUntil(self.registration.showNotification("AlongKeep", {
  body:"You have upcoming household dates. Open the app to review.",
  icon:"/icons/icon-192.png",tag:"alongkeep-daily",renotify:false
 }));
});
self.addEventListener("notificationclick", event => {
 event.notification.close();
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  const existing=windows.find(client=>new URL(client.url).origin===self.location.origin);
  if(existing)return existing.focus();
  return self.clients.openWindow("/");
 })());
});
