const CACHE='engineer-lock-v67';
const entry=new URL('index.html',self.registration.scope).href;
async function loadLocked(){
 const response=await fetch(entry,{cache:'no-store'});
 if(!response.ok||!(await response.clone().text()).includes('id="sealed"'))throw Error('Missing locked release');
 return response;
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const response=await loadLocked();
 const cache=await caches.open(CACHE);
 await cache.put(entry,response);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==CACHE&&/^(?:pit-(?:cnc|pwa|lock)|engineer-lock)-/.test(k))await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);u.search='';u.hash='';
 if(r.method!=='GET'||r.mode!=='navigate'||![entry,self.registration.scope].includes(u.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const fresh=await loadLocked();
   await cache.put(entry,fresh.clone());return fresh
  }catch{return (await cache.match(entry))||Response.error()}
 })())
});
