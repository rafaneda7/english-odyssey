import assert from 'node:assert/strict';
import {learningAnalytics} from '../dist/learning/learning-analytics.mjs';
const m=Number.MAX_SAFE_INTEGER;
const entry=(id,self=false)=>({id,source:'bank',level:'A1',skill:'grammar',competency:'fixture',pedagogicalReference:{scale:'fixture'},assessmentMode:self?'self-rubric':'automatic'});
const entries=[entry('a'),entry('b'),entry('c',true),entry('d',true)],registry={entries};
const rec=(attempts,correct,mode='auto')=>({attempts,correct,last:correct>0,mode,at:10});
const analyse=tasks=>learningAnalytics(registry,{learning:{curriculumBank:{tasks}}},100);
const groups=x=>[x.overall,x.bySource.bank,x.bySkill.grammar,x.byCompetency.fixture,x.byScale.fixture];
const ordinary=analyse({a:rec(3,2),b:rec(2,1),c:rec(2,1,'self')});
for(const g of groups(ordinary)){assert.equal(g.attempts,7);assert.equal(g.precision,3/5);assert.equal(g.selfMetRate,.5);assert.deepEqual(g.overflowFields,[]);}
const boundary=analyse({a:rec(m-2,m-2),b:rec(2,1)});
for(const g of groups(boundary)){assert.equal(g.attempts,m);assert.equal(g.automaticCorrect,m-1);assert.equal(g.precision,(m-1)/m);assert.equal(g.precisionUnavailable,false);}
const records={a:rec(m,m),b:rec(2,1),c:rec(m,m,'self'),d:rec(2,1,'self')},before=JSON.stringify(records);
for(const g of groups(analyse(records))){assert.equal(g.attempts,'18014398509481986');assert.equal(g.automaticAttempts,'9007199254740993');assert.equal(g.automaticCorrect,'9007199254740992');assert.equal(g.selfAttempts,'9007199254740993');assert.equal(g.selfMet,'9007199254740992');assert.equal(g.precision,null);assert.equal(g.selfMetRate,null);assert.equal(g.precisionUnavailable,true);assert.equal(g.selfMetRateUnavailable,true);assert.equal(g.overflowFields.length,5);assert.doesNotThrow(()=>JSON.stringify(g));}
assert.equal(JSON.stringify(records),before);
const mixed=analyse({a:rec(m,m),c:rec(2,1,'self')});for(const g of groups(mixed)){assert.equal(g.attempts,'9007199254740993');assert.equal(g.automaticAttempts,m);assert.equal(g.precision,1);assert.equal(g.selfMetRate,.5);assert.deepEqual(g.overflowFields,['attempts']);}
const auto=analyse({a:records.a,b:records.b,c:records.c});assert.equal(auto.overall.precision,null);assert.equal(auto.overall.selfMetRate,1);
console.log('PASS R28-AN-009 exact serializable counts, ordinary/boundary/overflow rates, auto/self and five grouping levels, unchanged input');
