import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {openLab,saveKey} from './r46-harness.mjs';

const r61=process.argv.includes('--r61');
const lab=await openLab(r61?{baselinePath:process.env.EO_R60_BASELINE,baselineManifest:'9d3e5b590f6cd00608f2899692e77588f9bffddb8bd785678d796575bb35adea'}:{}),R=lab.report;
Object.assign(R,{profiles:[],encoded:[],offline:[],memory:[],waitStates:[]});
const throttle={latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g',offline:false};
const stages={goals:['mi-ruta/objetivos','#guide-goals'],plan:['mi-ruta/plan','.guide-phase'],theme:['mi-ruta/tema/identity','[data-guide-preview]']};
const frames=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function route(p,[hash,sel]){
  await p.evaluate(h=>location.hash=h,hash);
  await p.locator(sel).first().waitFor();
}
function instrument(){
  const m=window.profile46={digestMs:0,digests:0,parseMs:0,parses:0,decompression:[],longTasks:[],statuses:[]};
  const realDigest=SubtleCrypto.prototype.digest;
  SubtleCrypto.prototype.digest=async function(...args){
    const t=performance.now();
    try{return await realDigest.apply(this,args);}finally{m.digestMs+=performance.now()-t;m.digests++;}
  };
  const parse=JSON.parse;
  JSON.parse=function(...args){const t=performance.now();try{return parse.apply(this,args);}finally{m.parseMs+=performance.now()-t;m.parses++;}};
  const pipe=ReadableStream.prototype.pipeThrough;
  ReadableStream.prototype.pipeThrough=function(transform,...args){
    const stream=pipe.call(this,transform,...args);
    if(!(transform instanceof DecompressionStream))return stream;
    const record={start:performance.now(),end:null,expanded:0};
    m.decompression.push(record);
    return pipe.call(stream,new TransformStream({transform(chunk,controller){record.expanded+=chunk.byteLength;controller.enqueue(chunk);},flush(){record.end=performance.now();}}));
  };
  if(PerformanceObserver.supportedEntryTypes.includes('longtask')){
    new PerformanceObserver(list=>{for(const t of list.getEntries())m.longTasks.push([t.startTime,t.duration]);}).observe({type:'longtask',buffered:true});
  }
  new MutationObserver(()=>{
    const text=document.querySelector('#guide-loading-status')?.textContent;
    if(text&&m.statuses.at(-1)?.text!==text)m.statuses.push({text,t:performance.now()});
  }).observe(document,{subtree:true,childList:true,characterData:true});
}
async function opening(site,transport,limited,cpu,sample,probe){
  const {p,c}=await lab.tab();
  try{
    if(probe)await p.addInitScript(instrument);
    const cd=await c.newCDPSession(p);
    await cd.send('Network.enable');await cd.send('Network.setCacheDisabled',{cacheDisabled:true});
    await lab.go(p,site,'inicio','.journal',transport);
    if(limited)await cd.send('Network.emulateNetworkConditions',throttle);
    if(cpu>1)await cd.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    await route(p,stages.goals);
    const before=(await cd.send('Runtime.getHeapUsage')).usedSize;
    const start=await p.evaluate(()=>{performance.clearResourceTimings();return performance.now();});
    await route(p,stages.plan);
    const content=await p.evaluate(()=>performance.now());
    await frames(p);
    const visual=await p.evaluate(()=>performance.now());
    await p.waitForFunction(()=>{const img=document.querySelector('.guide-start img');return document.querySelector('.journey-links')&&img?.complete&&img.naturalWidth;});
    const end=await p.evaluate(()=>performance.now()),after=(await cd.send('Runtime.getHeapUsage')).usedSize;
    const resources=await p.evaluate(t=>performance.getEntriesByType('resource').map(e=>({path:new URL(e.name).pathname.split('/').slice(3).join('/'),start:e.startTime-t,end:e.responseEnd-t,body:e.encodedBodySize,transfer:e.transferSize,decoded:e.decodedBodySize})),start);
    const delivery=resources.filter(e=>e.path.includes('/delivery/'));
    assert.equal(delivery.length,23);assert.equal(delivery.filter(e=>e.path.endsWith('.gz')).length,21);
    const result={site,sample,transport,limited,cpu,ms:content-start,visualMs:visual-start,settledMs:end-start,heapBefore:before,heapAfter:after,resources};
    if(probe){
      result.instrumentation=await p.evaluate(t=>{
        const m=window.profile46;return {digestCalls:m.digests,digestAwaitMs:m.digestMs,parseCalls:m.parses,parseMs:m.parseMs,
          decompression:m.decompression.map(x=>({start:x.start-t,end:x.end-t,expanded:x.expanded})),
          longTasks:m.longTasks.filter(([start])=>start>=t).map(([start,duration])=>[start-t,duration]),statuses:m.statuses.map(x=>({...x,t:x.t-t}))};
      },start);
      assert.equal(result.instrumentation.decompression.length,21);
      assert(result.instrumentation.digestCalls>=2400);
      if(site==='candidate')assert(result.instrumentation.statuses.some(x=>x.text.includes('Verificando')));
    }
    return result;
  }finally{await c.close();}
}
async function repeatFilters(site){
  const {p,c}=await lab.tab();
  try{
    await lab.go(p,site,stages.theme[0],stages.theme[1]);
    const cd=await c.newCDPSession(p),rows=[];
    const disk=await p.evaluate(key=>localStorage.getItem(key),saveKey);
    for(let i=0;i<=80;i++){
      if(i)await p.selectOption('#guide-skill',i%2?'reading':'all');
      if(i%20===0){
        const before=(await cd.send('Runtime.getHeapUsage')).usedSize;
        await cd.send('HeapProfiler.collectGarbage');
        const after=(await cd.send('Runtime.getHeapUsage')).usedSize;
        rows.push({filters:i,before,after,...await cd.send('Memory.getDOMCounters')});
      }
    }
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey),disk);
    return {site,rows};
  }finally{await c.close();}
}
async function prepared(site){
  const {p,c}=await lab.tab({serviceWorkers:'allow'});
  try{
    await lab.go(p,site,'progreso','#offline-prepare');
    await p.click('#offline-prepare:enabled');
    await p.getByText('Paquete offline preparado:',{exact:false}).waitFor({timeout:180000});
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const original=await p.evaluate(k=>localStorage.getItem(k),saveKey);
    let previousDocument=await p.evaluate(()=>performance.timeOrigin);
    await c.setOffline(true);
    for(let n=1;n<=3;n++){
      await lab.go(p,site,stages.goals[0],stages.goals[1]);
      await p.reload();
      await p.locator(stages.goals[1]).waitFor();
      const documentStart=await p.evaluate(()=>performance.timeOrigin);
      assert(documentStart>previousDocument,'expected a fresh document for offline preparation');
      previousDocument=documentStart;
      const start=performance.now();await route(p,stages.plan);const ready=performance.now();await frames(p);
      const visual=performance.now();
      await p.waitForFunction(()=>document.querySelector('.journey-links')&&document.querySelector('.guide-start img')?.naturalWidth>0);
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey),original);
      R.offline.push({site,n,documentStart,ms:ready-start,visualMs:visual-start,settledMs:performance.now()-start,source:'new document, previously prepared SW, network offline'});
    }
  }finally{await c.close();}
}
async function cancellation(){
  for(const place of ['plan','progreso']){
    const {p,c}=await lab.tab();
    try{
      await lab.go(p,'candidate',place==='plan'?stages.goals[0]:'progreso',place==='plan'?stages.goals[1]:'#progress-guide-load');
      let unblock,requestSeen;
      const blocked=new Promise(r=>{unblock=r;});
      const seen=new Promise(r=>{requestSeen=r;});
      await p.route('**/identity.json',async r=>{requestSeen();await blocked;await r.continue().catch(()=>{});});
      const original=await p.evaluate(key=>localStorage.getItem(key),saveKey);
      if(place==='plan')await p.evaluate(()=>location.hash='mi-ruta/plan');else await p.click('#progress-guide-load');
      let timeout;
      try{await Promise.race([seen,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Identity request did not start')),45000);})]);}
      finally{clearTimeout(timeout);}
      if(place==='plan'){
        assert.equal(await p.locator('#guide-loading-status').getAttribute('role'),'status');
        assert.equal(await p.locator('.guide-phase').count(),0);
        await p.getByRole('link',{name:'Cancelar y volver a mis objetivos',exact:true}).click();
        await p.locator('#guide-goals').waitFor();
      }else{
        assert.equal(await p.locator('#progress-guide-body').getAttribute('aria-busy'),'true');
        assert.equal(await p.locator('[data-suggestion]').count(),0);
        await p.click('#progress-guide-load');assert.equal(await p.locator('#progress-guide-body').getAttribute('aria-busy'),'false');
        assert.equal(await p.locator('#progress-guide-load').getAttribute('aria-expanded'),'false');
      }
      unblock();await frames(p);
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey),original);
      R.waitStates.push({place,cancelled:true,partialRecommendations:0,saveUnchanged:true});
    }finally{await c.close();}
  }
}
if(r61){
  try{
    assert.equal(R.baseline,'a3bdd9e5a6495d72f2f982c4ec0b58a0953e1540');
    const prefix='curriculum/expansion/batch-01/';
    const catalog=JSON.parse(await readFile(join(lab.roots.baseline,prefix+'catalog.json')));
    const paths=['catalog.json',...catalog.lessons.map(x=>x.path),...catalog.assessments.map(x=>x.path)];
    assert.equal(paths.length,10);assert.equal(new Set(paths).size,10);
    R.compaction=[];
    for(const path of paths){
      const before=await readFile(join(lab.roots.baseline,prefix+path),'utf8'),after=await readFile(join(lab.roots.candidate,prefix+path),'utf8');
      assert.deepEqual(JSON.parse(after),JSON.parse(before));
      assert.equal(after,before.replace(/"(?:\\.|[^"\\])*"|\s+/g,t=>t[0]==='"'?t:'')+'\n');
      assert(Buffer.byteLength(after)<Buffer.byteLength(before));
      R.compaction.push({path,before:Buffer.byteLength(before),after:Buffer.byteLength(after)});
    }
    const journeys=JSON.parse(await readFile(join(lab.out,'r61-journeys.json')));
    assert.equal(journeys.head,R.head);assert.equal(journeys.baseline,R.baseline);
    const standard=site=>journeys.summary.find(x=>x.site===site&&x.limited&&x.temperature==='cold').direct.ms.median;
    const baseline=standard('baseline'),candidate=standard('candidate');
    R.risk001={originalTargetMs:8000,originalTargetMetInSample:candidate<=8000,riskOpen:true,baseline,candidate,regressionPercent:100*(candidate/baseline-1),gapMs:candidate-8000};
    assert(candidate<=12000&&R.risk001.regressionPercent<=20,'PM cold standard tolerance exceeded');
    for(let n=1;n<=3;n++)for(const site of n===2?['candidate','baseline']:['baseline','candidate']){
      for(const [limited,cpu] of [[false,1],[true,1],[true,4]])R.profiles.push(await opening(site,'plain',limited,cpu,n,true));
      R.encoded.push(await opening(site,'encoded',true,1,n,false));
      R.memory.push({...await repeatFilters(site),n});
    }
    assert.equal(R.profiles.length,18);assert.equal(R.encoded.length,6);assert.equal(R.memory.length,6);
    R.complete=true;await lab.save('r61-profile.json');
    console.log('PASS R6.1 profile '+JSON.stringify(R.risk001));
  }finally{await lab.close();}
}else{
try{
  await cancellation();
  for(const site of ['baseline','candidate']){
    R.memory.push(await repeatFilters(site));
    await prepared(site);
    for(const [limited,cpu] of [[false,1],[true,1],[true,4]])R.profiles.push(await opening(site,'plain',limited,cpu,1,true));
  }
  for(let n=1;n<=3;n++)for(const site of n===2?['candidate','baseline']:['baseline','candidate'])
    R.encoded.push(await opening(site,'encoded',true,1,n,false));
  await lab.save('r46-profile.json');
  console.log('PASS R4.6 profiles',R.profiles.length,'instrumented,',R.encoded.length,'HTTP Brotli,',R.offline.length,'previously prepared,',R.memory.length,'heap series');
}finally{await lab.close();}

// R4.7 integration gate: existing R4.6 measurements above are retained.
execFileSync(process.execPath,[fileURLToPath(new URL('./r47-integrated.mjs',import.meta.url))],{stdio:'inherit'});
}
