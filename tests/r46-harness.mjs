import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,dirname,join,extname,sep} from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
import {chromium} from 'playwright';

const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png'};
export const sha=data=>createHash('sha256').update(data).digest('hex');
export const saveKey='englishOdyssey.save.v1';
export const traveler={version:1,name:'Luz',level:'B2',quest:3,completed:{'first-hello':100},exam:{B1:90},attempts:{'first-hello':{right:4,total:4}},otherVersion:{keep:[false,'field']}};
export const now=1780000000000;
export const recorderRoute='banco/pronunciation-short-long-i/speaking';
export const summary='#speaking-recorder > details > summary';
export async function openLab({baselinePath=process.env.EO_R45_BASELINE,baselineManifest='d6076689198f89a7740957cf9002d1c0c034e00143b901445ec4b97fbbaca0b9'}={}){
  const roots={baseline:resolve(baselinePath),candidate:resolve(process.env.EO_DIST||'candidate/site')};
  const out=resolve(process.env.EO_EVIDENCE||'r42-evidence');
  await mkdir(out,{recursive:true});
  const [base,current]=await Promise.all(Object.values(roots).map(path=>readFile(join(dirname(path),'RELEASE_MANIFEST.json'))));
  assert.equal(sha(base),baselineManifest);
  const compressed=new Map(),traffic=[];
  // Test-server accounting includes requests made by a service worker, unlike
  // a page-only Resource Timing trace. The optional aggregate model is used
  // solely for preparation, never for the CDP direct-opening comparisons.
  let limit=null,nextTransfer=0;
  const setLimit=value=>{limit=value;nextTransfer=0;};
  const acceptsBr=header=>String(header||'').split(',').some(entry=>{
    const [encoding,...params]=entry.trim().split(';');
    if(encoding.trim().toLowerCase()!=='br')return false;
    const q=params.find(p=>/^\s*q\s*=/i.test(p));
    const quality=q===undefined?1:Number(q.split('=')[1]);
    return Number.isFinite(quality)&&quality>0&&quality<=1;
  });
  const server=createServer(async(req,res)=>{
    try{
      const parts=new URL(req.url,'http://localhost').pathname.match(/^\/(plain|encoded)\/(candidate|baseline)\/(.+)$/);
      assert(parts);
      const [,transport,site,path]=parts,file=resolve(roots[site],decodeURIComponent(path));
      assert(file.startsWith(roots[site]+sep));
      let bytes=await readFile(file);
      const headers={'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'};
      // Optional HTTP representation experiment. Ordinary paired runs always use plain.
      if(transport==='encoded' && /\.(?:html|css|m?js|json|svg)$/.test(file)){
        headers.Vary='Accept-Encoding';
        if(acceptsBr(req.headers['accept-encoding'])){
          if(!compressed.has(file)) compressed.set(file,brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}));
          bytes=compressed.get(file);headers['Content-Encoding']='br';
        }
      }
      const started=performance.now();
      if(limit){
        const end=Math.max(started+limit.latency,nextTransfer)+1000*bytes.length/limit.bytesPerSecond;
        nextTransfer=end;
        await new Promise(r=>setTimeout(r,Math.max(0,end-performance.now())));
      }
      res.on('finish',()=>traffic.push({site,transport,path,bytes:bytes.length,status:200,encoding:headers['Content-Encoding']||'identity',ms:performance.now()-started}));
      res.writeHead(200,{...headers,'Content-Length':bytes.length});res.end(bytes);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch();
  const report={head:JSON.parse(current).sourceCommit,baseline:JSON.parse(base).sourceCommit,manifest:sha(current),baseManifest:sha(base),chromium:browser.version(),errors:[],external:[]};
  async function tab({fixture=traveler,initialProfile='all',...options}={}){
    const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',...options});
    await c.addInitScript(({key,fixture,now,initialProfile})=>{
      if(location.protocol!=='http:')return;
      Date.now=()=>now;
      if(fixture!==null&&localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(fixture));
      if(!localStorage.getItem('englishOdyssey.guidance.ui.v1'))localStorage.setItem('englishOdyssey.guidance.ui.v1',JSON.stringify({version:1,preparation:initialProfile,theme:'identity',goals:['daily'],confirmed:true,draft:null}));
    },{key:saveKey,fixture,now,initialProfile});
    const p=await c.newPage();p.setDefaultTimeout(45000);
    p.on('pageerror',err=>report.errors.push(err.message));
    p.on('request',req=>{if(/^https?:/.test(req.url())&&new URL(req.url()).origin!==origin)report.external.push(req.url());});
    return {p,c};
  }
  async function go(p,site,route,selector,transport='plain'){
    await p.goto(origin+'/'+transport+'/'+site+'/index.html#'+route);
    await p.locator(selector).first().waitFor();
  }
  async function save(name){
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.external,[]);
    await writeFile(join(out,name),JSON.stringify(report,null,2)+'\n');
  }
  return {tab,go,report,save,out,roots,origin,traffic,setLimit,close:async()=>{await browser.close();await new Promise(r=>server.close(r));}};
}
