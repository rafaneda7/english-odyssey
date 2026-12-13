// Loopback HTTPS representation test; does not configure hosting or modify a candidate.
import assert from 'node:assert/strict';
import {createServer,request,Agent} from 'node:https';
import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const [baseline,candidate,profile,out]=process.argv.slice(2);
const roots={baseline:resolve(baseline),candidate:resolve(candidate)};
const head=Object.fromEntries(await Promise.all(Object.entries(roots).map(async([site,root])=>[site,JSON.parse(await readFile(join(dirname(root),'RELEASE_MANIFEST.json'))).sourceCommit])));
const traces=JSON.parse(await readFile(profile)).profiles;
const normalize=p=>p.replace(/learning\/delivery\/[a-f0-9]{40}\//,'learning/delivery/{head}/');
const paths=[...new Set(traces.find(x=>x.site==='candidate'&&x.limited&&x.cpu===1).resources.map(x=>normalize(x.path)))];
assert.equal(paths.filter(x=>x.endsWith('.gz')).length,21);
const sha=b=>createHash('sha256').update(b).digest('hex');
const textPath=p=>/\.(?:html|css|m?js|json|svg)$/.test(p);
const rows=new Map(),compression=[];
for(const site of Object.keys(roots)){
  const t=performance.now();let raw=0,q5=0,q9=0;
  for(const path of paths){
    const bytes=await readFile(join(roots[site],path.replace('{head}',head[site])));
    const variants=Object.fromEntries([5,9].map(q=>[q,textPath(path)?brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:q}}):bytes]));
    if(textPath(path))for(const b of Object.values(variants))assert.deepEqual(brotliDecompressSync(b),bytes);
    rows.set(site+'/'+path,{bytes,variants,digest:sha(bytes)});raw+=bytes.length;q5+=variants[5].length;q9+=variants[9].length;
  }
  compression.push({site,paths:paths.length,raw,q5,q9,precomputeMs:performance.now()-t});
}
const work=await mkdtemp(join(tmpdir(),'eo-r61-https-'));let server;
const result={head,paths,compression,samples:[],scope:'Node HTTPS/HTTP1.1 loopback, trusted ephemeral test certificate, sequential requests; not browser, not CDP, not physical network or hosting'};
try{
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',join(work,'key.pem'),'-out',join(work,'cert.pem'),'-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1,DNS:localhost'],{stdio:'ignore'});
  const key=await readFile(join(work,'key.pem')),cert=await readFile(join(work,'cert.pem'));
  server=createServer({key,cert},(req,res)=>{
    const m=/^\/lab\/eo\/(baseline|candidate)\/(identity|br5|br9|refuse)\/(.+)$/.exec(new URL(req.url,'https://localhost').pathname);
    if(!m){res.writeHead(404);res.end();return;}
    const [,site,mode,path]=m,canonical=normalize(decodeURIComponent(path)),row=rows.get(site+'/'+canonical);
    if(!row){res.writeHead(404);res.end();return;}
    const encoded=textPath(canonical)&&['br5','br9'].includes(mode)&&String(req.headers['accept-encoding']).split(',').some(x=>x.trim()==='br');
    const b=encoded?row.variants[Number(mode.slice(2))]:row.bytes;
    res.writeHead(200,{'Content-Length':b.length,'Cache-Control':'no-store',...(textPath(canonical)?{Vary:'Accept-Encoding'}:{}),...(encoded?{'Content-Encoding':'br'}:{})});res.end(b);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
  const fetch=(path,header,agent)=>new Promise((resolve,reject)=>{
    const req=request({hostname:'127.0.0.1',port,path,headers:{'Accept-Encoding':header},agent,ca:cert,rejectUnauthorized:true},res=>{const chunks=[];const tls=res.socket.getProtocol(),authorized=res.socket.authorized;res.on('data',b=>chunks.push(b));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,bytes:Buffer.concat(chunks),tls,authorized,http:res.httpVersion}));res.on('error',reject);});req.setTimeout(5000,()=>req.destroy(Error('HTTPS test timed out')));req.on('error',reject);req.end();
  });
  for(let n=1;n<=3;n++)for(const site of n===2?['candidate','baseline']:['baseline','candidate'])for(const mode of ['identity','br5','br9','refuse']){
    const agent=new Agent({keepAlive:true,ca:cert,rejectUnauthorized:true});let body=0;const start=performance.now();
    try{for(const path of paths){const row=rows.get(site+'/'+path),header=mode==='refuse'?'br;q=0, identity;q=1':mode==='identity'?'identity':'br';const r=await fetch('/lab/eo/'+site+'/'+mode+'/'+path.replace('{head}',head[site]),header,agent);assert.equal(r.status,200);assert.equal(r.authorized,true);assert.match(r.tls,/TLSv1\.[23]/);assert.equal(r.http,'1.1');assert.equal(Number(r.headers['content-length']),r.bytes.length);const encoded=textPath(path)&&['br5','br9'].includes(mode);assert.equal(r.headers['content-encoding'],encoded?'br':undefined);if(textPath(path))assert.equal(r.headers.vary,'Accept-Encoding');assert.equal(sha(encoded?brotliDecompressSync(r.bytes):r.bytes),row.digest);body+=r.bytes.length;}}
    finally{agent.destroy();}
    result.samples.push({site,n,mode,body,requests:paths.length,ms:performance.now()-start,decodedShaMatches:true});
  }
  assert.equal(result.samples.length,24);await writeFile(out,JSON.stringify(result,null,2)+'\n');console.log('PASS R6.1 HTTPS',JSON.stringify({compression,samples:result.samples.map(({site,n,mode,body,ms})=>({site,n,mode,body,ms:Math.round(ms)}))}));
}finally{if(server)await new Promise(r=>server.close(r));await rm(work,{recursive:true,force:true});}
