/* Opt-in offline pack. Each deployment with changed assets must bump EO_OFFLINE_VERSION. */
importScripts('./offline-assets.js');
const scope=self.registration.scope;
const prefix='english-odyssey-offline:'+scope+':';
const cacheName=prefix+self.EO_OFFLINE_VERSION;
const urls=self.EO_OFFLINE_ASSETS.map(path=>new URL(path,scope).href);
const allowed=new Set(urls);
const expected=new Map(urls.map((url,i)=>[url,self.EO_OFFLINE_HASHES[i]]));
const entry=new URL('index.html',scope).href;
let preparing;
async function download(url){
 const response=await fetch(url,{cache:'reload',credentials:'same-origin'});
 if(!response.ok||response.status!==200||response.url!==url)throw Error('Asset unavailable: '+url);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==expected.get(url))throw Error('Asset version mismatch: '+url);
 return response;
}
async function prepare(){
 if(preparing)return preparing;
 preparing=(async()=>{
  const cache=await caches.open(cacheName);
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=urls.filter(url=>!existing.has(url));
  // Limit parallel transfers and avoid storing partial range responses.
  for(let i=0;i<missing.length;i+=12){
   const results=await Promise.allSettled(missing.slice(i,i+12).map(async url=>{
    await cache.put(url,await download(url));
   }));
   const failure=results.find(r=>r.status==='rejected');if(failure)throw failure.reason;
  }
  return urls.length;
 })().finally(()=>{preparing=null;});
 return preparing;
}
async function status(){
 const cache=await caches.open(cacheName);
 const keys=new Set((await cache.keys()).map(r=>r.url));
 const count=urls.filter(u=>keys.has(u)).length;
 return {ready:count===urls.length,count,total:urls.length,version:self.EO_OFFLINE_VERSION};
}
self.addEventListener('install',event=>{
 // Do not skipWaiting: an older open app must keep its own complete release.
 event.waitUntil(prepare().catch(async error=>{await caches.delete(cacheName);throw error;}));
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(!event.ports[0]||!['EO_STATUS','EO_PREPARE'].includes(event.data?.type))return;
 event.waitUntil((async()=>{
  try{if(event.data.type==='EO_PREPARE')await prepare();event.ports[0].postMessage(await status());}
  catch(error){event.ports[0].postMessage({ready:false,error:'No se pudo completar el paquete sin conexión.'});}
 })());
});
async function rangeResponse(request,response){
 const value=request.headers.get('range');
 if(!value)return response;
 // Cached recordings contain complete bodies; implement single byte ranges for media playback.
 const match=/^bytes=(\d*)-(\d*)$/.exec(value);
 const bytes=await response.arrayBuffer(),size=bytes.byteLength;
 let start=0,end=size-1;
 if(match){
  if(match[1]){start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}
  else if(match[2])start=Math.max(0,size-Number(match[2]));
 }
 if(!match||(!match[1]&&!match[2])||start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const headers=new Headers(response.headers);
 headers.delete('Content-Encoding');headers.set('Content-Length',String(end-start+1));headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);headers.set('Accept-Ranges','bytes');
 return new Response(bytes.slice(start,end+1),{status:206,headers});
}
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 // Hash routing is client-side: fragments must not exclude a cached document.
 u.hash='';
 if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(scope))return;
 const key=r.mode==='navigate'&&(u.href===scope||u.href===entry)?entry:u.href;
 if(!allowed.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName),cached=await cache.match(key);
  if(cached)return rangeResponse(r,cached);
  // Repair only with exact bytes of this release; an older client must never load a newer module.
  try{const response=await download(key);await cache.put(key,response.clone());return rangeResponse(r,response);}
  catch{return new Response('Recurso de esta versión no disponible. Conecta el dispositivo y prepara el paquete actualizado.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
 })());
});
