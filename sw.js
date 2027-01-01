const CACHE='pit-cnc-v47';
const pictures=new URL('pictures46.js',self.registration.scope).href;
const entry=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const res=await fetch(entry,{cache:'reload'});
 if(!res.ok||!(await res.clone().text()).includes('Инженерный портал · v47'))throw Error('Release incomplete');
 const cache=await caches.open(CACHE);
 await cache.put(entry,res);
 try{await cache.add(new Request(pictures,{cache:'no-cache'}))}catch{}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key!==CACHE&&/^pit-(pwa|cnc)-/.test(key))await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);u.search='';u.hash='';
 if(r.method==='GET'&&u.href===pictures){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE),old=await cache.match(pictures);
   if(old)return old;
   const picture=await fetch(r);if(picture.ok)await cache.put(pictures,picture.clone());return picture;
  })());return;
 }
 if(r.method!=='GET'||r.mode!=='navigate'||![entry,self.registration.scope].includes(u.href))return;
 const network=fetch(r,{cache:'no-cache'}).then(res=>{if(!res.ok)throw Error('HTTP '+res.status);return res});
 e.respondWith((async()=>{
  const stored=caches.match(entry);
  try{
   const fresh=await Promise.race([network,new Promise(resolve=>setTimeout(()=>resolve(null),3300))]);
   return fresh||await stored||await network;
  }catch{return (await stored)||Response.error()}
 })());
});
