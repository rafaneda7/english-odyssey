import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
import {nextLegacyReview,nextRichReview,taskReviewStatus} from '../dist/learning/review-scheduler.mjs';
import {recommendActivities} from '../dist/learning/adaptive-engine.mjs';
const DAY=86400000,now=20*DAY;
for(let box=0;box<=6;box++)for(const ok of [true,false]){
 const n=ok?Math.min(6,box+1):0;
 assert.deepEqual(nextLegacyReview({box},ok,now),{box:n,due:now+(ok?[0,1,3,7,14,30,60][n]*DAY:600000)});
 assert.deepEqual(nextRichReview({box},ok,now),{box:n,due:now+[1,3,7,14,30,60,60][n]*DAY});
}
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url),r=await buildActivityRegistry(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')));
const [a,b,c]=r.entries.filter(e=>e.source==='bank'&&e.level==='A1'&&!e.isAssessment&&e.assessmentMode==='automatic');
const state={level:'A1',learning:{curriculumBank:{tasks:{[a.id]:{attempts:1,correct:0,last:false,mode:'auto',at:now-1},[b.id]:{attempts:1,correct:0,last:false,mode:'auto',at:now-2},[c.id]:{attempts:1,correct:1,last:true,mode:'auto',at:now-4*DAY}}}}};
const plan=recommendActivities(r,state,{now,limit:2400});assert.deepEqual(plan,recommendActivities(r,state,{now,limit:2400}));assert.deepEqual(plan.recommendations.slice(0,3).map(e=>e.id),[a.id,b.id,c.id]);assert.equal(plan.counts.retry,2);assert.equal(plan.counts.review,1);assert.ok(plan.recommendations.every(e=>e.level==='A1'&&!r.get(e.id).isAssessment));assert.equal(plan.recommendations.find(e=>e.status==='new').due,null);assert.equal(taskReviewStatus(state.learning.curriculumBank.tasks[c.id],now).status,'review');
assert.ok(recommendActivities(r,state,{level:'all',now,limit:2400}).recommendations.some(e=>e.level===null));
assert.equal(new Set(plan.recommendations.map(e=>e.id)).size,plan.recommendations.length);
console.log('PASS R2 shared review policies: 28 interval equivalences, deterministic priority, level and assessment filtering, no duplicate IDs');
