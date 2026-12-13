import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,lstatSync,existsSync} from 'node:fs';
import {resolve,dirname,join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {buildGuidedDelivery,stagedOfflineManifest} from './r41-delivery.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const [action,output='candidate']=process.argv.slice(2);
assert.ok(['stage','verify'].includes(action),'Usage: node tools/release-candidate.mjs stage|verify candidate');
const target=resolve(root,output);
assert.ok(target.startsWith(root)&&target!==root&&relative(root,target).split(sep)[0]==='candidate','Use the dedicated candidate directory');
const runtime=resolve(root,'dist'),site=join(target,'site');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=p=>readFileSync(p);
const manifest={self:{}};
runInNewContext(read(join(runtime,'offline-assets.js')).toString('utf8'),manifest);
const {EO_OFFLINE_VERSION:sourceVersion,EO_OFFLINE_ASSETS:paths,EO_OFFLINE_HASHES:hashes}=manifest.self;
assert.equal(paths.length,505,'504 accepted resources plus optional adventure navigation');
assert.ok(paths.includes('learning/r4-entry-gate.mjs'),'R4.0 guard must be packaged');
assert.equal(paths.length,hashes.length);
const assets=Array.from(paths);
const payload=[...assets,'offline-assets.js','sw.js'].sort();
assert.equal(new Set(payload).size,payload.length);
const editorialOnly=["curriculum/expansion/batch-01/CONTINUITY_MANIFEST.json","curriculum/expansion/batch-01/curriculum-map.json","curriculum/expansion/batch-01/schema/lesson.schema.json","curriculum/expansion/batch-01/schema/unit-assessment.schema.json"];
const tracked=execFileSync('git',['ls-files','-z','--','dist'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean).map(p=>p.slice(5)).sort();
assert.deepEqual([...payload,...editorialOnly].sort(),tracked,'Every tracked runtime resource must be packaged; only four existing editorial files excluded');
const notices=['docs/licenses/FLITE-COPYRIGHT.txt','docs/art-provenance.json','docs/audio-provenance.json','docs/AUDIO_STATUS.md','docs/RELEASE_CANDIDATE.md'];
const allowed=new Map();
for(const p of payload)allowed.set('site/'+p,join(runtime,p));
for(const p of notices)allowed.set('notices/'+p.slice(5),join(root,p));
for(const p of allowed.keys()){
 assert.ok(!p.startsWith('/')&&!p.split('/').includes('..')&&!p.includes('\\'),p);
 assert.ok(!/(^|\/)(?:qa-[^/]+|\.git|node_modules|rescate)(\/|$)/.test(p),p);
}
for(const [i,p] of assets.entries())assert.equal(hash(read(join(runtime,p))),hashes[i],p);
// Verify every tracked input before applying deterministic, release-only transformations.
const content=new Map();
for(const [path,source] of allowed){
 const info=lstatSync(source);assert.ok(info.isFile()&&!info.isSymbolicLink(),source);
 const bytes=read(source);
 assert.deepEqual(bytes,execFileSync('git',['show',sha+':'+relative(root,source).split(sep).join('/')],{cwd:root,maxBuffer:32*1024*1024}),path+' differs from committed source');
 content.set(path,bytes);
}
assert.equal(execFileSync('git',['status','--porcelain','--untracked-files=no'],{cwd:root,encoding:'utf8'}).trim(),'','Build from a clean checkout');
if(process.env.GITHUB_SHA)assert.equal(sha,process.env.GITHUB_SHA,'CI checkout mismatch');
// Compact only complete JSON literals in authored bank modules. Keep every
// token inside a string, plus all imports, expressions and surrounding JS.
for (const [path, bytes] of content) {
  if (!/^site\/academy\/bank-[\w-]+-data\.mjs$/.test(path)) continue;
  const source = bytes.toString('utf8');
  const compact = source.replace(
    /^((?:export )?const \w+\s*=\s*)([\[{]\n[\s\S]*?^[\]}]);/gm,
    (original, declaration, literal) => {
      try { JSON.parse(literal); } catch { return original; }
      const packed = literal.replace(/"(?:\\.|[^"\\])*"|\s+/g, token => token[0] === '"' ? token : '');
      assert.deepEqual(JSON.parse(packed), JSON.parse(literal));
      return declaration + packed + ';';
    }
  );
  content.set(path, Buffer.from(compact));
}
// R6.1: compact only the ten batch files on the cold registry path.
// Source JSON remains readable and committed bytes are already verified above.
// Preserve every token inside strings and every non-whitespace token.
const batchPrefix='site/curriculum/expansion/batch-01/';
const batchCatalog=JSON.parse(content.get(batchPrefix+'catalog.json').toString('utf8'));
const coldBatch=['catalog.json',...batchCatalog.lessons.map(x=>x.path),...batchCatalog.assessments.map(x=>x.path)];
assert.equal(coldBatch.length,10);
assert.equal(new Set(coldBatch).size,10);
for(const path of coldBatch){
  assert.match(path,/^(?:catalog\.json|levels\/pre-a1\/u0[1-3]\/(?:assessment|eo-pre-a1-u0[1-3]-l0[1-3])\.json)$/);
  const key=batchPrefix+path, bytes=content.get(key);
  assert(bytes,'Missing verified batch input: '+path);
  const source=bytes.toString('utf8');
  const compact=source.replace(/"(?:\\.|[^"\\])*"|\s+/g,token=>token[0]==='"'?token:'')+'\n';
  assert.deepEqual(JSON.parse(compact),JSON.parse(source),path);
  assert(Buffer.byteLength(compact)<=bytes.length,path);
  content.set(key,Buffer.from(compact));
}
const delivery=buildGuidedDelivery(root,sha,content.get('site/index.html').toString('utf8'),content.get('site/learning/guided-bootstrap.mjs').toString('utf8'));
content.set('site/index.html',delivery.html);
content.set('site/learning/guided-bootstrap.mjs',delivery.bootstrap);
for(const [path,bytes] of delivery.files)content.set('site/'+path,bytes);
const stagedPaths=[...assets,...delivery.files.keys()];
const offline=stagedOfflineManifest(stagedPaths,p=>content.get('site/'+p),content.get('site/sw.js'));
content.set('site/offline-assets.js',offline.bytes);
const files=Array.from(content,([path,bytes])=>({path,bytes:bytes.length,sha256:hash(bytes)})).sort((a,b)=>a.path.localeCompare(b.path,'en'));
const metadata={candidate:'r2-dev',status:'technical-candidate-not-authorized-for-publication',sourceCommit:sha,guidance:delivery.identity,sourceOfflineVersion:sourceVersion,offlineVersion:offline.version,saveSchema:1,activities:2400,offlineAssets:stagedPaths.length,siteFiles:stagedPaths.length+2,files};
const json=JSON.stringify(metadata,null,2)+'\n';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
 const p=join(dir,entry.name);assert.ok(!entry.isSymbolicLink(),p);
 if(entry.isDirectory())return walk(p);
 assert.ok(entry.isFile(),p);return [relative(target,p).split(sep).join('/')];
});}
if(action==='stage'){
 assert.ok(!existsSync(target),'Candidate directory already exists; choose an empty dedicated workspace');
 for(const [p,bytes] of content){const dest=join(target,p);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,bytes);}
 writeFileSync(join(target,'RELEASE_MANIFEST.json'),json);
}
assert.equal(read(join(target,'RELEASE_MANIFEST.json')).toString('utf8'),json);
assert.deepEqual(walk(target).sort(),[...content.keys(),'RELEASE_MANIFEST.json'].sort(),'Missing or unexpected candidate file');
for(const f of files){const bytes=read(join(target,f.path));assert.equal(bytes.length,f.bytes,f.path);assert.equal(hash(bytes),f.sha256,f.path);}
console.log('PASS release candidate '+JSON.stringify({commit:sha,candidate:metadata.candidate,offlineVersion:offline.version,siteFiles:metadata.siteFiles,noticeFiles:notices.length,bytes:files.reduce((n,f)=>n+f.bytes,0),manifestSha256:hash(Buffer.from(json))}));
