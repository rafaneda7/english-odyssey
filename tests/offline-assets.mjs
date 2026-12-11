import assert from 'node:assert/strict';
import {readFileSync,statSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {posix} from 'node:path';
const root=new URL('../dist/',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const sandbox={self:{}};
runInNewContext(read('offline-assets.js'),sandbox);
const assets=Array.from(sandbox.self.EO_OFFLINE_ASSETS),set=new Set(assets);
assert.equal(set.size,assets.length);
assert.ok(sandbox.self.EO_OFFLINE_VERSION);
let bytes=0;
const digest=createHash('sha256'),hashes=[];
for(const path of assets){
 assert.ok(!path.startsWith('/')&&!path.includes('..'),path);
 const info=statSync(new URL(path,root));assert.ok(info.isFile()&&info.size>0,path);bytes+=info.size;
 const raw=readFileSync(new URL(path,root));
 digest.update(path+'\\0').update(raw).update('\\0');
 hashes.push(createHash('sha256').update(raw).digest('hex'));
 if(/\.(js|mjs)$/.test(path)){
  const source=read(path);
  for(const match of source.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)){
   if(match[1].startsWith('.'))assert.ok(set.has(posix.normalize(posix.join(posix.dirname(path),match[1]))),path+' -> '+match[1]);
  }
  for(const match of source.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?:[^\n]*?\sfrom\s*)?['"]([^'"]+)['"]/g)){
   if(match[1].startsWith('.'))assert.ok(set.has(posix.normalize(posix.join(posix.dirname(path),match[1]))),path+' -> '+match[1]);
  }
 }
}
const audio=JSON.parse(read('audio/index.json'));
for(const file of Object.values(audio).flatMap(v=>Object.values(v)))assert.ok(set.has('audio/'+file),file);
const batch='curriculum/expansion/batch-01/',index=JSON.parse(read(batch+'audio-index.json')),catalog=JSON.parse(read(batch+'catalog.json'));
for(const item of [...index.taskAudio,...index.alphabetAudio,...catalog.lessons,...catalog.assessments])assert.ok(set.has(batch+item.path),item.path);
console.log('PASS offline asset manifest: '+assets.length+' existing resources, '+bytes+' bytes, import and indexed media closure');

digest.update('sw.js\\0').update(readFileSync(new URL('sw.js',root)));
const fingerprint='sha256-'+digest.digest('hex').slice(0,24);
console.log('OFFLINE RELEASE FINGERPRINT '+fingerprint);
 if(sandbox.self.EO_OFFLINE_VERSION!==fingerprint||!sandbox.self.EO_OFFLINE_HASHES){for(let i=0;i<hashes.length;i+=40)console.log('OFFLINE HASH CHUNK '+i+' '+JSON.stringify(hashes.slice(i,i+40)));}
if(process.argv.includes('--write')){
 const manifest='// Explicit offline asset list. Version derived from content by npm run offline:version.\nself.EO_OFFLINE_VERSION = '+JSON.stringify(fingerprint)+';\nself.EO_OFFLINE_ASSETS = '+JSON.stringify(assets,null,2)+';\nself.EO_OFFLINE_HASHES = '+JSON.stringify(hashes,null,2)+';\n';
 writeFileSync(new URL('offline-assets.js',root),manifest);
}else{
 assert.equal(sandbox.self.EO_OFFLINE_VERSION,fingerprint,'Offline cache version is stale: npm run offline:version');
 assert.deepEqual(Array.from(sandbox.self.EO_OFFLINE_HASHES),hashes,'Offline asset hashes are stale');
}
