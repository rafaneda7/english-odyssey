import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync,lstatSync,existsSync} from 'node:fs';
import {resolve,dirname,join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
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
const {EO_OFFLINE_VERSION:version,EO_OFFLINE_ASSETS:paths,EO_OFFLINE_HASHES:hashes}=manifest.self;
assert.equal(paths.length,494,'Approved R2 runtime assets plus dormant R4.0 entry gate');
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
const files=Array.from(allowed,([path,source])=>{
 const info=lstatSync(source);assert.ok(info.isFile()&&!info.isSymbolicLink(),source);
 const bytes=read(source);
 // Only committed bytes may enter the candidate; avoid accidentally packaging local edits.
 assert.deepEqual(bytes,execFileSync('git',['show',sha+':'+relative(root,source).split(sep).join('/')],{cwd:root,maxBuffer:32*1024*1024}),path+' differs from committed source');
 return {path,bytes:bytes.length,sha256:hash(bytes)};
}).sort((a,b)=>a.path.localeCompare(b.path,'en'));
const metadata={candidate:'r2-dev',status:'technical-candidate-not-authorized-for-publication',sourceCommit:sha,offlineVersion:version,saveSchema:1,activities:2400,offlineAssets:assets.length,siteFiles:payload.length,files};
const json=JSON.stringify(metadata,null,2)+'\n';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
 const p=join(dir,entry.name);assert.ok(!entry.isSymbolicLink(),p);
 if(entry.isDirectory())return walk(p);
 assert.ok(entry.isFile(),p);return [relative(target,p).split(sep).join('/')];
});}
if(action==='stage'){
 assert.ok(!existsSync(target),'Candidate directory already exists; choose an empty dedicated workspace');
 for(const [p,source] of allowed){const dest=join(target,p);mkdirSync(dirname(dest),{recursive:true});copyFileSync(source,dest);}
 writeFileSync(join(target,'RELEASE_MANIFEST.json'),json);
}
assert.equal(read(join(target,'RELEASE_MANIFEST.json')).toString('utf8'),json);
assert.deepEqual(walk(target).sort(),[...allowed.keys(),'RELEASE_MANIFEST.json'].sort(),'Missing or unexpected candidate file');
for(const f of files){const bytes=read(join(target,f.path));assert.equal(bytes.length,f.bytes,f.path);assert.equal(hash(bytes),f.sha256,f.path);}
console.log('PASS release candidate '+JSON.stringify({commit:sha,candidate:metadata.candidate,offlineVersion:version,siteFiles:payload.length,noticeFiles:notices.length,bytes:files.reduce((n,f)=>n+f.bytes,0),manifestSha256:hash(Buffer.from(json))}));
