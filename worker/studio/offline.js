// Only public, versioned teaching materials. No user files, API calls or credentials.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(shell.map(path=>new Request(path,{cache:'reload',credentials:'omit'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('qizhi-shell-')&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==location.origin||!shell.includes(url.pathname)||url.search)return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  if(url.pathname==='/'){
   try{const response=await fetch(event.request,{signal:AbortSignal.timeout(3500)});
    if(response.ok&&response.status===200)return response;
   }catch{}
  }
  return await cache.match(url.pathname)||fetch(event.request);
 })());
});
