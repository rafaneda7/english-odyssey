import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {posix} from 'node:path';
const root=new URL('../dist/',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const sandbox={self:{}};
runInNewContext(read('offline-assets.js'),sandbox);
const assets=Array.from(sandbox.self.EO_OFFLINE_ASSETS),set=new Set(assets);
assert.equal(set.size,assets.length);
assert.ok(sandbox.self.EO_OFFLINE_VERSION);
let bytes=0;
for(const path of assets){
 assert.ok(!path.startsWith('/')&&!path.includes('..'),path);
 const info=statSync(new URL(path,root));assert.ok(info.isFile()&&info.size>0,path);bytes+=info.size;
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
