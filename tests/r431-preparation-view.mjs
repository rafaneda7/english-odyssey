// Real packaged modules; only DOM, storage and transport are simulated. No browser claim.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),red=process.argv.includes('--expect-defect');
const imp=p=>import(pathToFileURL(join(root,p)).href);
const pin=read(join(root,'index.html'),'utf8').match(/name="eo-guided-candidate" content="([^"]+)"/)[1];
const key='englishOdyssey.guidance.ui.v1', saveKey='englishOdyssey.save.v1', disk=new Map();
const pref=p=>({version:1,goals:['travel'],draft:['work'],confirmed:true,theme:'past',preparation:p});
let failRead=false,failWrite=false;
globalThis.localStorage={getItem(k){if(k===key&&failRead)throw Error('denied');return disk.get(k)??null;},setItem(k,v){if(k===key&&failWrite)throw Error('quota');disk.set(k,v);},removeItem(k){disk.delete(k);}};
globalThis.window=new EventTarget();globalThis.location={hash:''};
let html='',nodes={};
const main={get innerHTML(){return html;},set innerHTML(x){html=x;nodes={};for(const m of x.matchAll(/id="([^"]+)"/g))nodes[m[1]]={innerHTML:'',textContent:'',value:'',focus(){}};for(const id of ['guide-preparation','guide-skill'])if(nodes[id])nodes[id].value=x.match(new RegExp('id="'+id+'"[^>]*>([\\s\\S]*?)</select>'))?.[1].match(/value="([^"]+)"\s+selected/)?.[1]??'';if(nodes['guide-preparation-label'])nodes['guide-preparation-label'].textContent=x.match(/id="guide-preparation-label"[^>]*>([^<]*)/)[1];},focus(){}};
globalThis.document={querySelector:s=>s==='main'?main:s.startsWith('meta')?{content:pin}:nodes[s.slice(1)]??null};
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
let barrier,missing=false;
globalThis.fetch=async (u,o={})=>{o.signal?.throwIfAborted();const path=fileURLToPath(u);if(path.endsWith('/identity.json')&&barrier){const held=barrier;barrier=null;held.entered.resolve();await held.release.promise;o.signal?.throwIfAborted();}if(missing&&path.endsWith('/identity.json'))return new Response(null,{status:404});return new Response(read(path),{status:200});};
const {showGuidance}=await imp('learning/guided-view.mjs');
const {getGuidance}=await imp('learning/guided-bootstrap.mjs');
const {preferences,remember,preparationLabel}=await imp('learning/guided-preferences.mjs');
const store=await imp('store.js');
const ctx=()=>({signal:new AbortController().signal,resumeLesson:{id:'first-hello',title:'Saludos'}});
const before=()=>JSON.stringify([store.exportSave(),store.xp(),disk.get(saveKey)]),initialSave=before();
const set=p=>disk.set(key,JSON.stringify(pref(p)));
const notify=(k=key)=>{const event=new Event('storage');Object.defineProperty(event,'key',{value:k});window.dispatchEvent(event);};
const ids=()=>Array.from((nodes['guide-previews']?.innerHTML??'').matchAll(/data-guide-preview="([^"]+)"/g),m=>m[1]);
const inspect=()=>({control:nodes['guide-preparation'].value,label:nodes['guide-preparation-label'].textContent,ids:ids(),actual:preferences().preparation,preview:nodes['guide-previews']?.innerHTML??''});
const consistent=async(p,theme='past')=>{const actual=inspect();assert.equal(actual.control,p);assert.ok(actual.label.startsWith(preparationLabel(p)));assert.equal(actual.actual,p);const v=await getGuidance(new AbortController().signal);const expected=v.preview(theme,store.state,nodes['guide-skill'].value,p);assert.deepEqual(actual.ids,expected.recommendations.map(x=>x.id));for(const item of expected.recommendations){assert.ok(actual.preview.includes(item.level??'sin nivel editorial'));assert.ok(actual.preview.includes({new:'Sin evidencia individual suficiente según el motor',retry:'Oportunidad de refuerzo según tu historial compatible',review:'Repaso previsto por el motor original'}[item.reason]));}assert.equal(before(),initialSave);};
for(const [from,to] of [['all','initial'],['initial','all']]){
  set(from);const held={entered:deferred(),release:deferred()};barrier=held;
  const pending=showGuidance('tema','past',ctx(),true);await held.entered.promise;set(to);notify();held.release.resolve();await pending;
  const a=inspect();console.log('R431 bootstrap',JSON.stringify({from,to,control:a.control,label:a.label,ids:a.ids,actual:a.actual,hasB1Plus:a.preview.includes('B1+'),saveUnchanged:before()===initialSave}));
  assert.equal(before(),initialSave);
  if(red){assert.equal(a.control,from);assert.equal(a.actual,to);assert.notEqual(a.control,a.actual);assert.equal(a.ids.length,to==='initial'?0:3);if(to==='all')assert.ok(a.preview.includes('B1+'));}
  else await consistent(to);
}
if(red){console.log('RED reproduced both contradictions on rejected baseline');process.exit(0);}
// External notifications do not write and delayed notifications cannot consume stale recommendations.
set('initial');await showGuidance('tema','past',ctx());await consistent('initial');
set('all');const remote=disk.get(key);notify();await consistent('all');assert.equal(disk.get(key),remote);
set('initial');notify('unrelated');assert.equal(nodes['guide-preparation'].value,'all');
let prevented=false;nodes['guide-session'].onclick({preventDefault(){prevented=true;}});assert.ok(prevented);await consistent('initial');
prevented=false;nodes['guide-session'].onclick({preventDefault(){prevented=true;}});assert.equal(prevented,false);
set('all');nodes['guide-skill'].value='listening';nodes['guide-skill'].onchange();await consistent('all');
set('initial');set('all');set('Pre-A1');notify();await consistent('Pre-A1');
set('all');notify();nodes['guide-preparation-reset'].onclick();await consistent('initial');assert.deepEqual(preferences().goals,['travel']);assert.deepEqual(preferences().draft,['work']);
// Other views use the same validated profile after bootstrap and on storage events.
for(const step of ['vista','plan']){set('all');const held={entered:deferred(),release:deferred()};barrier=held;const pending=showGuidance(step,'',ctx(),true);await held.entered.promise;set('initial');held.release.resolve();await pending;assert.equal(nodes['guide-preparation'].value,'initial');set('A2');notify();assert.equal(nodes['guide-preparation'].value,'A2');}
await showGuidance('objetivos','',ctx());set('B1');notify();assert.equal(nodes['guide-preparation'].value,'B1');
// Abort and detached callbacks cannot overwrite a later view or preferences.
const ctl=new AbortController();const context={...ctx(),signal:ctl.signal};await showGuidance('tema','past',context);const oldReset=nodes['guide-preparation-reset'].onclick;ctl.abort();await showGuidance('objetivos','',ctx());set('B2');notify();const stable=html;oldReset();assert.equal(preferences().preparation,'B2');assert.equal(html,stable);
const aborted=new AbortController(),held={entered:deferred(),release:deferred()};barrier=held;const pending=showGuidance('tema','past',{...ctx(),signal:aborted.signal},true);await held.entered.promise;aborted.abort();await showGuidance('objetivos','',ctx());const afterNavigation=html;held.release.resolve();await pending;assert.equal(html,afterNavigation);
missing=true;await showGuidance('tema','past',ctx(),true);assert.match(html,/No se ha podido abrir la ruta/);missing=false;set('initial');await showGuidance('tema','past',ctx(),true);await consistent('initial');
// Invalid/denied/quota paths preserve conservative default and explicit memory-only choice.
disk.set(key,'{broken');notify();await consistent('initial');assert.match(nodes['guide-storage'].textContent,/no ha podido guardarlas/);
failWrite=true;nodes['guide-preparation'].value='all';nodes['guide-preparation'].onchange();await consistent('all');assert.match(nodes['guide-storage'].textContent,/no ha podido guardarlas/);nodes['guide-preparation-reset'].onclick();await consistent('initial');
failWrite=false;remember({preparation:'all'});failRead=true;nodes['guide-skill'].onchange();await consistent('initial');assert.match(nodes['guide-storage'].textContent,/no ha podido guardarlas/);failRead=false;
// A goal edit may itself discover denied storage; update its preparation control too.
remember({preparation:'all'});await showGuidance('objetivos','',ctx());assert.equal(nodes['guide-preparation'].value,'all');failRead=true;nodes['guide-goals'].onchange({target:{name:'goal',value:'daily',checked:true}});assert.equal(preferences().preparation,'initial');assert.equal(nodes['guide-preparation'].value,'initial');assert.ok(nodes['guide-preparation-label'].textContent.startsWith(preparationLabel('initial')));assert.match(nodes['guide-storage'].textContent,/no ha podido guardarlas/);failRead=false;
assert.equal(before(),initialSave);console.log('PASS R431 real packaged UI callbacks: two barriers, external event, delayed event click guard, skill, rapid changes, local reset, path/goals, abort, detached callback, retry, malformed/denied/quota, full v1/XP unchanged (simulated DOM/storage/transport)');
