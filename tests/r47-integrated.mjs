// R4.7 only: compare the accepted R4.6 package and record focused acceptance evidence.
// This server is a laboratory; it is not a hosting or production change.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join,dirname,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {openLab,sha,saveKey,traveler,recorderRoute,summary} from './r46-harness.mjs';

const r50=process.argv.includes('--r50');
const baseline=r50?'ffa78e0940f0e5c442ebd6054545133a7911298d':'77b560114432aadf0ec79e62fa05ddb1b19b2503';
const manifest=r50?'d5f0d0c3143769a12ea89e943f0ede14084ecfc3c098d4dd1adbaf8f036c8188':'0ca9b226f7945aff3d29538d95b08f6cc14b98121ca0e856709c950737f53ec8';
const work=await mkdtemp(join(process.env.RUNNER_TEMP||tmpdir(),'eo-r46-'));
let lab,added=false;
const run=(file,args=[],env=process.env)=>execFileSync(process.execPath,[fileURLToPath(new URL(file,import.meta.url)),...args],{env,stdio:'inherit'});
try{
  const baselineEnv=r50?'EO_R47_BASELINE':'EO_R46_BASELINE';
  let root=process.env[baselineEnv];
  if(!root){
    execFileSync('git',['worktree','add','--detach',work,baseline],{stdio:'inherit'});added=true;
    const env={...process.env};delete env.GITHUB_SHA;delete env.R41_APPROVED_MANIFEST_SHA256;delete env.R41_BROWSER_RUNTIME_SHA256;
    execFileSync(process.execPath,[join(work,'tools/release-candidate.mjs'),'stage','candidate'],{cwd:work,env,stdio:'inherit'});
    root=join(work,'candidate/site');
  }
  root=resolve(root);
  assert.equal(sha(await readFile(join(dirname(root),'RELEASE_MANIFEST.json'))),manifest);
  const env={...process.env,[baselineEnv]:root};
  // Keep the existing paired sample design and assertions, with the exact R4.6 control.
  run('./r45-browser.mjs',[r50?'--compare-r47':'--compare-r46'],env);
  run('./r44-browser.mjs',[r50?'--compare-r47':'--compare-r46'],env);
  lab=await openLab({baselinePath:root,baselineManifest:manifest});
  const R=lab.report;
  assert.equal(R.baseline,baseline);
  Object.assign(R,{contrast:[],zoom:[],recorder:[],integrated:[],representations:[],brotli:[],preparations:[],offlineOpenings:[],repair:[]});
  const frames=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const route=async(p,hash,ready)=>{await p.evaluate(h=>location.hash=h,hash);await p.locator(ready).first().waitFor({timeout:180000});};
  const snap=p=>p.evaluate(async k=>{const s=await import('./store.js');return {data:s.exportSave(),xp:s.xp(),disk:localStorage.getItem(k)};},saveKey);
  const key='englishOdyssey.guidance.session.v1';
  const selector='#verb-results article:nth-child(34) > div > p:nth-child(2)';
  const axePath=createRequire(import.meta.url).resolve('axe-core/axe.min.js');
  const screenshot=async(p,file)=>{const bytes=await p.screenshot({path:join(lab.out,file),animations:'disabled'});return {file,sha256:sha(bytes),bytes:bytes.length};};
  function contrastProbe(el){
    const rgba=v=>v.match(/[\d.]+/g)?.map(Number);
    const blend=(f,b)=>f.slice(0,3).map((v,i)=>v*(f[3]??1)+b[i]*(1-(f[3]??1)));
    const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const layers=[],colors=[];let solid=false;
    for(let n=el;n;n=n.parentElement){
      const s=getComputedStyle(n),bg=rgba(s.backgroundColor);
      layers.push({tag:n.tagName,id:n.id,background:s.backgroundColor,image:s.backgroundImage,opacity:s.opacity,position:s.position,z:s.zIndex,overflow:s.overflow});
      if(!bg||s.backgroundImage!=='none'||s.opacity!=='1')break;
      colors.push(bg);if((bg[3]??1)===1){solid=true;break;}
    }
    const bg=solid?colors.reverse().reduce((b,f)=>blend(f,b),[255,255,255]):null;
    const fg=rgba(getComputedStyle(el).color),a=bg?lum(blend(fg,bg)):null,b=bg?lum(bg):null;
    const range=document.createRange();range.selectNodeContents(el);
    const boxes=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0).map(r=>({x:r.x,y:r.y,w:r.width,h:r.height}));
    const points=boxes.flatMap(r=>[.1,.5,.9].map(f=>{
      const x=r.x+r.w*f,y=r.y+r.h/2,inViewport=x>=0&&y>=0&&x<innerWidth&&y<innerHeight;
      const top=inViewport?document.elementFromPoint(x,y):null;
      return {x,y,inViewport,visible:!!top&&el.contains(top),top:top?{tag:top.tagName,id:top.id,cls:String(top.className)}:null};
    }));
    return {text:el.textContent,lang:el.lang,scroll:[scrollX,scrollY],viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,
      fg,bg,ratio:bg?(Math.max(a,b)+.05)/(Math.min(a,b)+.05):null,layers,boxes,points,allVisible:points.length>0&&points.every(p=>p.visible)};
  }
  async function axe(p,focused=false){
    if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:axePath});
    return p.evaluate(async({selector,focused})=>{
      const context=focused?document.querySelector(selector):document;
      const r=await window.axe.run(context,{runOnly:{type:'rule',values:['color-contrast']}});
      const rows=arr=>arr.map(x=>({id:x.id,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
      return {violations:rows(r.violations),incomplete:rows(r.incomplete),passes:r.passes.length};
    },{selector,focused});
  }
  async function inspectContrast(site){
    const {p,c}=await lab.tab({viewport:{width:844,height:390}});
    try{
      await lab.go(p,site,'irregulares','#verb-results');
      await p.locator('#verb-search').focus();await p.locator('#verb-search').scrollIntoViewIfNeeded();
      const el=p.locator(selector);assert.equal(await el.count(),1);
      const original=await el.evaluate(contrastProbe);
      assert.match(original.text,/hid/i);assert.match(original.text,/hidden/i);
      const scan=await axe(p);
      const originalShot=await screenshot(p,'r47-'+site+'-irregular-original.png');
      // Deliberately measure the authored line, not a different note or card.
      const centered=()=>el.evaluate(n=>n.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
      await centered();await frames(p);
      const states=[];
      const measure=async state=>{const row=await el.evaluate(contrastProbe);states.push({state,...row});return row;};
      await measure('centered');
      const focusedScan=await axe(p,true);
      await el.hover();await measure('hover');
      await p.mouse.down();await measure('pointer-active');await p.mouse.up();
      const button=el.locator('xpath=../..').locator('button,a[href]').first();
      await button.focus();await centered();await frames(p);await measure('neighbor-keyboard-focus');
      const shot=await screenshot(p,'r47-'+site+'-irregular-centered.png');
      const result={site,selector,original,scan,originalShot,focusedScan,states,shot,
        visibleContrastVerified:states.every(x=>x.allVisible&&x.ratio>=4.5&&x.documentWidth<=844+1)};
      R.contrast.push(result);
      // The original scan may still be inconclusive because the line is offscreen.
      // No waiver: fail if any measured visible state is clipped or low contrast.
      assert(result.visibleContrastVerified,'Exact Irregulares text clipped/low contrast: '+JSON.stringify(states));
      assert.deepEqual(focusedScan.violations,[]);
      console.log('R47 exact irregular',site,JSON.stringify({originalVisible:original.allVisible,originalIncomplete:scan.incomplete,states:states.map(x=>({state:x.state,visible:x.allVisible,ratio:x.ratio}))}));
    }finally{await c.close();}
  }
  async function recorderAndZoom(site){
    const {p,c}=await lab.tab({viewport:{width:320,height:640},hasTouch:true});
    try{
      await lab.go(p,site,recorderRoute,summary);
      const el=p.locator(summary),before=await snap(p);
      const size=await el.boundingBox(),minimum=await el.evaluate(e=>getComputedStyle(e).minBlockSize);
      assert(size.height>=44&&size.width>=24);assert.equal(minimum,'44px');
      await el.focus();await p.keyboard.press('Space');assert(await p.locator('#record-start').isVisible());
      await el.focus();await p.keyboard.press('Enter');assert(await p.locator('#record-start').isHidden());
      await el.tap();assert(await p.locator('#record-start').isVisible());
      const collapsedAX=await el.ariaSnapshot();
      const original=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dpr:devicePixelRatio}));
      // A native browser zoom attempt in headless mode; never label CSS zoom as native.
      await p.keyboard.press('Control+0');
      for(let i=0;i<7;i++)await p.keyboard.press('Control+=');
      const after=await p.evaluate(()=>({w:innerWidth,h:innerHeight,dpr:devicePixelRatio}));
      R.zoom.push({site,original,after,nativeChange:JSON.stringify(original)!==JSON.stringify(after),method:'headless keyboard Ctrl+=; not a physical-browser certification'});
      await p.keyboard.press('Control+0');
      assert.deepEqual(await snap(p),before);
      R.recorder.push({site,size,minimum,keyboard:true,touch:true,aria:collapsedAX,saveUnchanged:true});
    }finally{await c.close();}
  }
  async function integrated(fixture){
    const {p,c}=await lab.tab({fixture,initialProfile:'initial',viewport:{width:390,height:844}});
    try{
      await lab.go(p,'candidate','inicio','.journal');const before=await snap(p);
      assert.equal(before.xp,fixture?165:0);
      await p.locator('a[href="#mi-ruta/objetivos"]').first().click();await p.locator('#guide-goals').waitFor();
      await p.locator('#guide-preparation').selectOption('initial');
      await p.locator('#guide-goals input[value="daily"]').check();
      await p.locator('#guide-goals button[type="submit"]').click();await p.locator('#guide-confirm').waitFor();
      await p.locator('#guide-confirm').click();await p.locator('#guide-session').waitFor();
      await p.locator('a[href="#mi-ruta/plan"]').first().click();await p.locator('.guide-phase').first().waitFor();
      assert.equal(await p.locator('.guide-phase').count(),5,'all five learning phases must be rendered');
      await p.locator('a[href="#mi-ruta/tema/past"]').first().click();await p.locator('.guide-empty').waitFor();
      assert.equal(await p.locator('[data-guide-preview]').count(),0);
      await p.locator('#guide-preparation').selectOption('all');await p.locator('[data-guide-preview]').first().waitFor();
      const preview=await p.locator('[data-guide-preview]').evaluateAll(nodes=>nodes.map(e=>e.dataset.guidePreview));
      assert.equal(preview.length,3);
      await p.locator('#guide-session').click();await p.locator('#r42-start').waitFor();
      assert.match(await p.locator('main').innerText(),/Todos · exploración deliberada/);
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
      await p.locator('#r42-start').click();await p.locator('[data-session-activity]').waitFor();
      const id=await p.locator('[data-session-activity]').getAttribute('data-session-activity');
      await p.locator('#r42-pause').click();await p.locator('#guide-session').waitFor();
      const journal=await p.evaluate(k=>localStorage.getItem(k),key);assert(journal);
      assert.equal(JSON.parse(journal).data.version,2);
      await route(p,'academia','.thematic-academy');
      if(fixture){await route(p,'aventura','#field');}
      await route(p,'progreso','#progress-guide-load');
      await p.locator('#progress-guide-load').click();await p.locator('#progress-preparation').waitFor();
      assert.equal(await p.locator('#progress-preparation').inputValue(),'all');
      await route(p,'mi-ruta/tema/past','#guide-session');
      await p.locator('a[href="#mi-ruta/sesion/continuar"]').first().click();await p.locator('#r42-resume').waitFor();
      await p.locator('#r42-resume').click();await p.locator('[data-session-activity]').waitFor();
      assert.equal(await p.locator('[data-session-activity]').getAttribute('data-session-activity'),id);
      await p.locator('#r42-abandon').click();await p.locator('#guide-session').waitFor();
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
      assert.deepEqual(await snap(p),before);
      R.integrated.push({fixture:fixture?'Luz 165 XP':'empty',preview,id,initialPast:0,resumeSameId:true,saveUnchanged:true});
    }finally{await c.close();}
  }
  async function representations(site){
    const root=lab.roots[site],m=JSON.parse(await readFile(join(dirname(root),'RELEASE_MANIFEST.json')));
    const rows=[];
    for(const entry of m.files.filter(x=>x.path.startsWith('site/')&&/\.(?:html|css|m?js|json|svg|gz)$/.test(x.path))){
      const path=entry.path.slice(5),url=lab.origin+'/encoded/'+site+'/'+path;
      const isGzip=path.endsWith('.gz');
      const result={path,sha256:entry.sha256,bytes:entry.bytes};
      for(const [name,header] of [['br','br'],['identity','identity'],['refuseBr','br;q=0, identity;q=1']]){
        const response=await fetch(url,{headers:{'accept-encoding':header}});
        assert.equal(response.status,200,path);
        assert.equal(sha(Buffer.from(await response.arrayBuffer())),entry.sha256,path+' decoded '+name);
        const coding=response.headers.get('content-encoding')||'identity';
        assert.equal(coding,name==='br'&&!isGzip?'br':'identity',path+' encoding');
        if(!isGzip)assert.match(response.headers.get('vary')||'',/Accept-Encoding/i);
        result[name]={coding,encodedBytes:Number(response.headers.get('content-length'))};
      }
      rows.push(result);
    }
    R.representations.push({site,files:rows.length,decodedMatch:true,vary:true,fallback:true,rows});
  }
  const throttle={offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'};
  async function encodedOpening(site,n){
    const {p,c}=await lab.tab();
    try{
      const cd=await c.newCDPSession(p);await cd.send('Network.enable');await cd.send('Network.setCacheDisabled',{cacheDisabled:true});
      await lab.go(p,site,'inicio','.journal','encoded');
      await cd.send('Network.emulateNetworkConditions',throttle);
      await route(p,'mi-ruta/objetivos','#guide-goals');
      for(const temperature of ['cold','warm']){
        await p.evaluate(()=>performance.clearResourceTimings());
        const start=performance.now();await route(p,'mi-ruta/plan','.guide-phase');const content=performance.now();
        await frames(p);const visual=performance.now();
        await p.waitForFunction(()=>document.querySelector('.journey-links')&&document.querySelector('.guide-start img')?.naturalWidth>0);
        const settled=performance.now();
        const transfer=await p.evaluate(()=>{const e=performance.getEntriesByType('resource');return {requests:e.length,body:e.reduce((n,x)=>n+x.encodedBodySize,0),transfer:e.reduce((n,x)=>n+x.transferSize,0),delivery:e.filter(x=>x.name.includes('/learning/delivery/')).length};});
        assert.equal(transfer.delivery,temperature==='cold'?23:0);
        R.brotli.push({site,n,temperature,ms:content-start,visualMs:visual-start,settledMs:settled-start,...transfer});
        await route(p,'mi-ruta/objetivos','#guide-goals');
      }
    }finally{await c.close();}
  }
  async function inventory(p,site){
    const ctx={self:{}};runInNewContext(await readFile(join(lab.roots[site],'offline-assets.js'),'utf8'),ctx);
    // Build the expected array in this realm; deepStrictEqual also compares prototypes.
    const expected=Array.from(ctx.self.EO_OFFLINE_ASSETS,(path,i)=>[path,ctx.self.EO_OFFLINE_HASHES[i]]);
    const actual=await p.evaluate(async version=>{
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const name='english-odyssey-offline:'+reg.scope+':'+version;
      if(!names.includes(name))throw Error('Missing versioned cache');
      const cache=await caches.open(name),keys=await cache.keys(),rows=[];
      for(let i=0;i<keys.length;i+=12)rows.push(...await Promise.all(keys.slice(i,i+12).map(async key=>{
        if(!key.url.startsWith(reg.scope))throw Error('Foreign cache entry');
        const res=await cache.match(key),bytes=await res.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        return {path:key.url.slice(reg.scope.length),bytes:bytes.byteLength,hash};
      })));
      return {version,name,rows};
    },ctx.self.EO_OFFLINE_VERSION);
    assert.deepEqual(actual.rows.map(x=>[x.path,x.hash]).sort(),expected.sort());
    return {version:actual.version,count:actual.rows.length,bytes:actual.rows.reduce((n,x)=>n+x.bytes,0),allHashesVerified:true};
  }
  const traffic=(offset,site)=>{const rows=lab.traffic.slice(offset).filter(x=>x.site===site);return {responses:rows.length,bodyBytes:rows.reduce((n,x)=>n+x.bytes,0),uniquePaths:new Set(rows.map(x=>x.path)).size,rows};};
  const ready=p=>p.getByText('Paquete offline preparado:',{exact:false}).waitFor({timeout:240000});
  async function prepared(site,limited,n){
    const {p,c}=await lab.tab({serviceWorkers:'allow'});
    try{
      await lab.go(p,site,'progreso','#offline-prepare');
      const before=await snap(p);
      assert.equal(await p.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())),false);
      if(r50&&site==='candidate'){
        const cost=await p.locator('#offline-prepare').locator('..').innerText();
        assert.match(cost,/voluntaria.*sin descargar/);
        assert.match(cost,/64 s.*9,49 MB.*9,26 MB/);
      }
      // Page CDP throttling does not establish worker bandwidth. Apply a
      // separate shared server model (body bytes, 200 kB/s, 150ms per arrival).
      // This is not a real radio or the direct-opening CDP measurement.
      lab.setLimit(limited?{bytesPerSecond:200000,latency:150}:null);
      const offset=lab.traffic.length,start=performance.now();
      await p.locator('#offline-prepare:enabled').click();await ready(p);
      await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
      const ms=performance.now()-start,network=traffic(offset,site);
      lab.setLimit(null);
      const invStart=performance.now(),cache=await inventory(p,site);
      R.preparations.push({site,limited,n,ms,network,cache,inventoryCheckMs:performance.now()-invStart,
        model:limited?'shared test-server body rate 200000 B/s, arrival latency 150 ms (not CDP)': 'loopback'});
      assert.equal(cache.count,528);assert.deepEqual(await snap(p),before);
      await c.setOffline(true);
      await route(p,'mi-ruta/objetivos','#guide-goals');await p.reload();await p.locator('#guide-goals').waitFor();
      const documentStart=await p.evaluate(()=>performance.timeOrigin),openingStart=performance.now();
      await route(p,'mi-ruta/plan','.guide-phase');const content=performance.now();
      await frames(p);const visual=performance.now();
      await p.waitForFunction(()=>document.querySelector('.journey-links')&&document.querySelector('.guide-start img')?.naturalWidth>0);
      R.offlineOpenings.push({site,limited,n,documentStart,ms:content-openingStart,visualMs:visual-openingStart,settledMs:performance.now()-openingStart,priorPreparationMs:ms,networkOffline:true});
      assert.deepEqual(await snap(p),before);
      if(!limited&&n===1&&site==='candidate'){
        // Simulate one evicted resource, not a physical browser eviction.
        await route(p,'mi-ruta/objetivos','#guide-goals');
        const deleted=await p.evaluate(async head=>{
          const reg=await navigator.serviceWorker.getRegistration(),name=(await caches.keys()).find(x=>x.startsWith('english-odyssey-offline:'+reg.scope+':'));
          return (await caches.open(name)).delete(new URL('learning/delivery/'+head+'/identity.json',reg.scope));
        },R.head);assert(deleted);
        await p.reload();await p.locator('#guide-goals').waitFor();
        const failStart=performance.now();await route(p,'mi-ruta/plan','#guide-retry');
        const failureMs=performance.now()-failStart;
        assert.equal(await p.locator('.guide-phase,[data-guide-preview]').count(),0);
        await route(p,'academia','.thematic-academy');
        await c.setOffline(false);await route(p,'progreso','#offline-prepare');
        const repairOffset=lab.traffic.length,repairStart=performance.now();
        await p.locator('#offline-prepare:enabled').click();await ready(p);
        const repairMs=performance.now()-repairStart,repairTraffic=traffic(repairOffset,site);
        const repaired=await inventory(p,site);
        assert.equal(repaired.count,528);assert.deepEqual(await snap(p),before);
        R.repair.push({site,simulatedEviction:'identity.json',failureMs,manualAvailable:true,noPartial:true,repairMs,traffic:repairTraffic,repaired,saveUnchanged:true});
      }
    }finally{lab.setLimit(null);await c.close();}
  }
  // Focused checks plus the retained entire integrated CI suite.
  for(const site of ['baseline','candidate']){await inspectContrast(site);await recorderAndZoom(site);await representations(site);}
  await integrated(null);await integrated(traveler);
  for(let n=1;n<=3;n++)for(const site of n===2?['candidate','baseline']:['baseline','candidate'])await encodedOpening(site,n);
  for(const limited of [false,true])for(let n=1;n<=3;n++)for(const site of n===2?['candidate','baseline']:['baseline','candidate'])await prepared(site,limited,n);
  assert.equal(R.brotli.length,12);assert.equal(R.preparations.length,12);assert.equal(R.offlineOpenings.length,12);
  if(r50){
    // PM-R4.7: preserve the original target and temporary mitigation; compare with exact R4.7.
    const journeys=JSON.parse(await readFile(join(lab.out,'r50-journeys.json')));
    assert.equal(journeys.head,R.head);assert.equal(journeys.baseline,baseline);
    const select=site=>journeys.summary.find(x=>x.site===site&&x.limited&&x.temperature==='cold').direct.ms.median;
    const standard=select('candidate'),reference=select('baseline'),change=100*(standard/reference-1);
    const preparation=R.preparations.filter(x=>x.site==='candidate'&&x.limited).map(x=>x.ms);
    const offline=R.offlineOpenings.filter(x=>x.site==='candidate').map(x=>x.ms);
    assert.equal(preparation.length,3);assert.equal(offline.length,6);assert.equal(R.repair.length,1);
    const repair=R.repair[0];
    R.risk001={originalTargetMs:8000,originalTargetMetInSample:standard<=8000,riskOpen:true,
      baseline:reference,standard,regressionPercent:change,preparation,offline,repair:repair.repairMs,
      limits:{standard:12000,regressionPercent:20,preparation:70000,offline:500,repair:1000},
      scope:'PM temporary DEV/QA mitigation, not pilot or public-release acceptance'};
    console.log('R5.0 RISK-001 '+JSON.stringify(R.risk001));
    assert.ok(standard<=12000&&change<=20,'PM cold standard threshold or relative regression exceeded');
    assert.ok(preparation.every(ms=>ms<=70000),'PM preparation threshold exceeded');
    assert.ok(offline.every(ms=>ms<=500),'PM offline opening threshold exceeded');
    assert.ok(repair.repairMs<=1000&&repair.repaired.allHashesVerified&&repair.saveUnchanged&&repair.noPartial&&repair.manualAvailable,'PM repair gate');
  }
  R.complete=true;
  await lab.save(r50?'r50-integration.json':'r47-integration.json');
  console.log('PASS R4.7 integration',R.head,'focused contrast/recorder, 2 journeys, 12 Brotli, 12 preparations, 12 offline openings; risk adjudication remains PM');
}catch(e){
  if(lab){lab.report.failure=String(e.stack||e);await writeFile(join(lab.out,r50?'r50-integration.json':'r47-integration.json'),JSON.stringify(lab.report,null,2)+'\n');}
  throw e;
}finally{
  if(lab)await lab.close();
  if(added)execFileSync('git',['worktree','remove','--force',work],{stdio:'inherit'});
  await rm(work,{recursive:true,force:true});
}
