import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const root=new URL('../dist/',import.meta.url),scope='https://example.test/eo/';
const self={registration:{scope},location:new URL(scope),addEventListener:(type,fn)=>handlers.set(type,fn)};
const handlers=new Map(),storage=new Map();let online=true,wrong=false,reads=0,downloads=0,hashes=0;
const cache={match:async url=>{reads++;return storage.has(url)?new Response(storage.get(url)):undefined},put:async(url,r)=>storage.set(url,await r.arrayBuffer())};
const caches={open:async()=>cache,keys:async()=>[],delete:async()=>true};
const crypto={subtle:{digest:(...args)=>{hashes++;return webcrypto.subtle.digest(...args)}}};
const getBytes=url=>readFileSync(new URL(url.slice(scope.length),root));
const fetch=async url=>{downloads++;if(!online)throw Error('offline');const r=new Response(wrong?'bad':getBytes(url));Object.defineProperty(r,'url',{value:url});return r};
const context={self,caches,crypto,fetch,URL,Response,Headers,Uint8Array,importScripts:()=>runInNewContext(readFileSync(new URL('offline-assets.js',root),'utf8'),{self})};
runInNewContext(readFileSync(new URL('sw.js',root),'utf8'),context);
const urls=self.EO_OFFLINE_ASSETS.map(p=>new URL(p,scope).href),entry=scope+'index.html';
for(const url of urls)storage.set(url,getBytes(url));
async function ask(type){let result;await new Promise((resolve,reject)=>handlers.get('message')({data:{type},ports:[{postMessage:x=>{result=x}}],waitUntil:p=>p.then(resolve,reject)}));return result}
async function request(url,headers={}){return new Promise(resolve=>handlers.get('fetch')({request:new Request(url,{headers}),respondWith:resolve}))}
const poison=()=>storage.set(entry,'corrupt');
poison();assert.equal((await ask('EO_STATUS')).ready,false);online=false;assert.equal((await ask('EO_PREPARE')).ready,false);assert.equal((await request(entry)).status,503);
online=true;wrong=true;assert.equal((await ask('EO_PREPARE')).ready,false);assert.equal((await request(entry)).status,503);
wrong=false;assert.equal((await ask('EO_PREPARE')).ready,true);assert.equal(await (await request(entry)).text(),getBytes(entry).toString());
poison();assert.equal(await (await request(entry)).text(),getBytes(entry).toString());
const before={reads,hashes,downloads};online=false;const start=performance.now();for(let i=0;i<20;i++)assert.equal((await request(entry)).status,200);assert.equal(reads-before.reads,20);assert.equal(hashes-before.hashes,20);assert.equal(downloads-before.downloads,0);
const audio=urls.find(u=>u.endsWith('.mp3'));const range=await request(audio,{Range:'bytes=0-9'});assert.equal(range.status,206);assert.deepEqual(Buffer.from(await range.arrayBuffer()),getBytes(audio).subarray(0,10));
console.log('PASS R1 VM: '+urls.length+' assets; corruption, offline refusal, wrong release refusal, repair, 20 bounded hot reads, audio range; '+Math.round(performance.now()-start)+' ms');
