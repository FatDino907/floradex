/* floradex v0.18: offline app files and self-hosted fonts. */
const PREFIX="floradex-offline-", CACHE=PREFIX+'v0.18-text-fonts';
const FILES=["./", "./index.html", "./field-sync.js?v=0.18", "./field-oddities.js?v=0.18", "./field-sync-app.js?v=0.18", "./fonts/fell.woff2", "./fonts/fell-italic.woff2", "./fonts/atkinson-hyperlegible-latin-400-italic.woff2", "./fonts/atkinson-hyperlegible-latin-400-normal.woff2", "./fonts/atkinson-hyperlegible-latin-700-normal.woff2", "./fonts/caveat-latin-600-normal.woff2", "./fonts/source-sans-3-latin-400-italic.woff2", "./fonts/source-sans-3-latin-400-normal.woff2", "./fonts/source-sans-3-latin-700-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(
 caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);
 if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const navigation=r.mode==='navigate';
 if(navigation&&u.pathname!==scope.pathname&&u.pathname!==scope.pathname+'index.html')return;
 const isFont=u.pathname.includes('/fonts/');
 const isScript=/\/field-[^/]+\.js$/.test(u.pathname);
 if(!navigation&&!isFont&&!isScript)return;
 e.respondWith((async()=>{
   const c=await caches.open(CACHE);
   if(isFont){const hit=await c.match(r);if(hit)return hit;}
   try{
     const res=await fetch(r,navigation?{cache:'no-store'}:{});
     if(res.ok){const copy=res.clone();e.waitUntil(c.put(navigation?new URL('./index.html',scope).href:r,copy));}
     return res;
   }catch(err){
     const hit=await c.match(navigation?new URL('./index.html',scope).href:r);
     if(hit)return hit;
     if(navigation){const root=await c.match(scope.href);if(root)return root;}
     throw err;
   }
 })());
});
