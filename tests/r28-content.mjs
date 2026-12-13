import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url);
const registry=await buildActivityRegistry(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')));
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const rows=registry.entries.map(e=>[e.id,e.task]).sort((a,b)=>a[0]<b[0]?-1:1);
// Derived independently from both original verified rc.2 and R2 ZIPs, not from this candidate.
assert.equal(hash(rows),'75995931c0af728611568e9b8b62ca6150269ca304c322e4ab7febf6db350670');
assert.equal(hash(registry.legacyExams),'fdbfc97f77aa462cdbdff325fb40e16503da0c41ecd6a7ab40cb199c473a3dd3');
assert.equal(rows.length,2400);assert.equal(Object.values(registry.legacyExams).flat().length,24);
console.log('PASS R2.8 exact frozen activity objects and historical exams (independent rc.2/r2-dev baseline hashes)');
