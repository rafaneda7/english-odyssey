import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {resolve} from 'node:path';
const root=resolve(process.env.EO_DIST||new URL('../dist/',import.meta.url).pathname);
const read=p=>readFileSync(resolve(root,p)),scope='https://example.test/eo/';
const manifest={self:{}};runInNewContext(read('offline-assets.js').toString(),manifest);
const paths=Array.from(manifest.self.EO_OFFLINE_ASSETS),urls=paths.map(p=>new URL(p,scope).href);
const entry=urls[0],later=urls[24],audio=urls.find(u=>u.endsWith('.mp3'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
function fixture({version=manifest.self.EO_OFFLINE_VERSION,overrides=new Map(),db=new Map()}={}){
 const handlers=new Map(),name='english-odyssey-offline:'+scope+':'+version;
 const bytes=u=>overrides.get(u)??read(u.slice(scope.length));
 const storage=new Map(urls.map(u=>[u,bytes(u)]));db.set(name,storage);
 const state={online:true,wrong:false,failPut:false,gate:null,hook:null,downloads:[],reads:0};
 const open=async key=>{
  if(!db.has(key))db.set(key,new Map());const store=db.get(key);
  return {match:async u=>{state.reads++;const b=store.get(u);await state.hook?.(u,store);return b===undefined?undefined:new Response(b);},put:async(u,r)=>{if(state.failPut)throw Error('cache write failed');store.set(u,Buffer.from(await r.arrayBuffer()));}};
 };
 const self={registration:{scope},location:new URL(scope),clients:{claim:async()=>{}},addEventListener:(type,fn)=>handlers.set(type,fn),EO_OFFLINE_VERSION:version,EO_OFFLINE_ASSETS:paths,EO_OFFLINE_HASHES:urls.map(u=>sha(bytes(u)))};
 const caches={open,keys:async()=>Array.from(db.keys()),delete:async k=>db.delete(k)};
 const fetch=async u=>{state.downloads.push(u);const gate=state.gate;if(gate)await gate.promise;if(!state.online)throw Error('offline');const r=new Response(state.wrong?'wrong-version':bytes(u));Object.defineProperty(r,'url',{value:u});return r;};
 runInNewContext(read('sw.js').toString(),{self,caches,crypto:webcrypto,fetch,URL,Response,Headers,Uint8Array,importScripts:()=>{}});
 const ask=async type=>{let result;await new Promise((ok,fail)=>handlers.get('message')({data:{type},ports:[{postMessage:x=>result=x}],waitUntil:p=>p.then(ok,fail)}));return result;};
 const request=(u=entry,headers={})=>new Promise((ok,fail)=>{try{handlers.get('fetch')({request:new Request(u,{headers}),respondWith:p=>p.then(ok,fail)});}catch(e){fail(e);}});
 const lifecycle=type=>new Promise((ok,fail)=>handlers.get(type)({waitUntil:p=>p.then(ok,fail)}));
 return {state,db,name,bytes,ask,request,lifecycle,poison:u=>db.get(name).set(u,Buffer.from('corrupt')),storage:()=>db.get(name)};
}
const body=async(r,expected,status=200)=>{assert.equal(r.status,status);assert.deepEqual(Buffer.from(await r.arrayBuffer()),expected);};
const wait=async predicate=>{const end=Date.now()+10000;while(!predicate()){if(Date.now()>end)throw Error('fixture synchronization timeout');await new Promise(r=>setImmediate(r));}};
async function temporal(){
 for(const type of ['EO_STATUS','EO_PREPARE']){
  const f=fixture();let mutated=false;
  f.state.hook=(u,store)=>{if(u===later&&!mutated){mutated=true;store.set(entry,Buffer.from('corrupt'));}};
  const result=await f.ask(type);assert(mutated);assert.equal(result.ready,false,type+' must detect an early entry mutated in a later batch');assert.equal(result.count,paths.length-1);
  f.state.hook=null;f.state.online=false;
  assert.equal((await f.ask('EO_STATUS')).ready,false);assert.equal((await f.ask('EO_PREPARE')).ready,false);assert.equal((await f.request()).status,503);
  f.state.online=true;const ready=await f.ask('EO_PREPARE');assert.equal(ready.ready,true);assert.equal(ready.count,paths.length);assert.equal(ready.semantics,'non-atomic-verification');assert(Number.isFinite(ready.startedAt)&&ready.checkedAt>=ready.startedAt);
  f.poison(entry);assert.equal((await f.ask('EO_STATUS')).ready,false,'a fresh inspection must not reuse readiness');
  f.state.online=false;assert.equal((await f.request()).status,503);f.state.online=true;await body(await f.request(),f.bytes(entry));assert.equal((await f.ask('EO_STATUS')).ready,true);
 }
 // A mutation after an earlier entry was read in the final pass is not an atomic-snapshot guarantee.
 for(const type of ['EO_STATUS','EO_PREPARE']){
  const final=fixture();let visits=0;
  final.state.hook=(u,store)=>{if(u===later&&++visits===2)store.set(entry,Buffer.from('corrupt'));};
  const observed=await final.ask(type);assert.equal(visits,2);assert.equal(observed.semantics,'non-atomic-verification');
  final.state.hook=null;final.state.online=false;assert.equal((await final.request()).status,503);assert.equal((await final.ask('EO_STATUS')).ready,false);
  final.state.online=true;assert.equal((await final.ask('EO_PREPARE')).ready,true);
 }
 const f=fixture();let evicted=false;f.state.hook=(u)=>{if(u===later&&!evicted){evicted=true;f.db.delete(f.name);}};
 assert.equal((await f.ask('EO_PREPARE')).ready,false,'reopen named cache for confirmation, not detached Cache handle');
 const install=fixture();let mutated=false;install.state.hook=(u,store)=>{if(u===later&&!mutated){mutated=true;store.set(entry,Buffer.from('corrupt'));}};
 await assert.rejects(install.lifecycle('install'));assert.equal(install.db.has(install.name),false);
 console.log('PASS R5.0 #2: status/prepare late-batch mutation, eviction, install refusal, post-check corruption, offline 503, retry, temporal metadata');
}
async function concurrent(){
 const f=fixture();f.poison(audio);const gate=deferred();f.state.gate=gate;const before=f.state.reads;
 const requests=Array.from({length:8},(_,i)=>f.request(audio+'#qa-'+i,i%2?{Range:'bytes=0-9'}:{}));
 await wait(()=>f.state.reads>=before+8&&f.state.downloads.length>=1);gate.resolve();const responses=await Promise.all(requests);f.state.gate=null;
 for(const [i,r] of responses.entries()){if(i%2){assert.equal(r.headers.get('Content-Range'),'bytes 0-9/'+f.bytes(audio).length);await body(r,f.bytes(audio).subarray(0,10),206);}else await body(r,f.bytes(audio));}
 assert.equal(f.state.downloads.length,1,'eight concurrent requests must share one repair');
 f.poison(entry);f.state.downloads.length=0;const shared=deferred();f.state.gate=shared;const prep=f.ask('EO_PREPARE');await wait(()=>f.state.downloads.length===1);const readBefore=f.state.reads;const request=f.request();await wait(()=>f.state.reads>readBefore);shared.resolve();await body(await request,f.bytes(entry));assert.equal((await prep).ready,true);f.state.gate=null;assert.equal(f.state.downloads.length,1,'prepare and fetch share repair');
 for(const fault of ['online','wrong']){
  f.poison(entry);f.state[fault]=fault==='wrong';const blocked=deferred();f.state.gate=blocked;f.state.downloads.length=0;const initial=f.state.reads;
  const pending=Array.from({length:8},()=>f.request());await wait(()=>f.state.reads>=initial+8&&f.state.downloads.length>=1);blocked.resolve();const failed=await Promise.all(pending);f.state.gate=null;
  for(const r of failed)assert.equal(r.status,503);assert.equal(f.storage().get(entry).toString(),'corrupt');
  f.state.online=true;f.state.wrong=false;f.state.downloads.length=0;await body(await f.request(),f.bytes(entry));assert.equal(f.state.downloads.length,1,'failed flight must be removed before retry');
 }
 f.poison(entry);f.state.failPut=true;assert.equal((await f.request()).status,503);assert.equal(f.storage().get(entry).toString(),'corrupt');
 f.state.failPut=false;await body(await f.request(),f.bytes(entry));
 assert.equal((await f.request(audio,{Range:'bytes=999999999-'})).status,416);
 const suffix=await f.request(audio,{Range:'bytes=-10'});await body(suffix,f.bytes(audio).subarray(-10),206);
 const db=new Map(),old=fixture({db}),next=fixture({db,version:'v2',overrides:new Map([[entry,Buffer.from('new release')]])});old.poison(entry);next.poison(entry);old.state.wrong=true;
 const [oldRes,newRes]=await Promise.all([old.request(),next.request()]);assert.equal(oldRes.status,503);await body(newRes,next.bytes(entry));assert.equal(old.storage().get(entry).toString(),'corrupt');assert.equal(old.state.downloads.length,1);assert.equal(next.state.downloads.length,1);
 const foreign='english-odyssey-offline:https://example.test/other/:v1';db.set(foreign,new Map());await next.lifecycle('activate');assert(!db.has(old.name));assert(db.has(next.name)&&db.has(foreign));
 console.log('PASS R5.0 #3: eight mixed audio/full requests, 1 repair; shared prepare/fetch, fail-closed and retry, version/scope isolation');
}
const which=process.argv[2];if(!which||which==='2')await temporal();if(!which||which==='3')await concurrent();
if(!which||which==='2'){
 const button={disabled:false},note={isConnected:true,textContent:''},ports=[];
 const worker={state:'activated',postMessage({type},[port]){ports.push({type,port});if(type==='EO_PREPARE'){port.postMessage({ready:true,count:paths.length,total:paths.length});port.close();}}};
 const registration={active:worker,update:async()=>{}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true,serviceWorker:{getRegistration:async()=>registration}}});
 globalThis.window={isSecureContext:true,caches:{}};globalThis.location={href:scope+'index.html#progreso'};
 globalThis.document={querySelector:s=>s==='#offline-prepare'?button:note};
 globalThis.MessageChannel=class{constructor(){this.port1={close(){}};this.port2={postMessage:data=>this.port1.onmessage?.({data}),close(){}};}};
 const ui=await import('data:text/javascript;base64,'+read('offline.js').toString('base64'));
 assert.match(ui.offlinePanel(),/voluntaria/);assert.match(ui.offlinePanel(),/64 s.*9,49 MB.*9,26 MB/);
 ui.mountOffline();await wait(()=>ports.length===1);assert.equal(ports[0].type,'EO_STATUS');
 await button.onclick();assert.match(note.textContent,/Paquete offline preparado:.*última comprobación.*no una garantía permanente/);
 ports[0].port.postMessage({ready:false,count:0,total:paths.length});ports[0].port.close();
 await Promise.resolve();await Promise.resolve();assert.match(note.textContent,/Paquete offline preparado:/,'late mount status cannot overwrite newer prepare');
 console.log('PASS R5.0 UI: opt-in cost, temporal wording, stale asynchronous status cannot overwrite later preparation');
}
