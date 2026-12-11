// Retrieval recommendations, not a model of CEFR mastery. Reuse original task IDs.
import {activityRecordStatus} from '../learning/learning-records.mjs';
import {validAttempt,taskReviewStatus} from '../learning/review-scheduler.mjs';
// Runtime projection retains the distinction between absent and incompatible; legacy pure callers keep their historical API.
export function bankEvidenceView(state,units){
 const statuses=new Map(),records={};let incompatible=0;
 for(const t of units.flatMap(u=>u.tasks)){
  const result=activityRecordStatus(state,{id:t.id,source:'bank',assessmentMode:t.grading==='human_or_self_rubric'?'self-rubric':'automatic'});
  statuses.set(t.id,result.status);if(result.status==='valid')records[t.id]=result.record;else if(result.status==='incompatible')incompatible++;
 }
 return {records,incompatible,classify:t=>statuses.get(t.id)??'incompatible'};
}
export function recoveryCandidates(units,records={},level='all',skill='all',now=Date.now(),classify){
 const candidates=units.filter(u=>!u.assessment&&(level==='all'||u.level===level)).flatMap(u=>u.tasks.filter(t=>(skill==='all'||t.skill===skill)&&classify?.(t)!=='incompatible').map(t=>({task:t,unit:u})));
 return candidates.map(c=>{
  return {...c,...taskReviewStatus(records?.[c.task.id],now)};
 }).filter(c=>c.status!=='recent');
}
export function recoveryPlan(units,records,level='all',skill='all',mode='mixed',limit=12,now=Date.now(),classify){
 const priority={retry:0,review:1,new:2};
 const candidates=recoveryCandidates(units,records,level,skill,now,classify).filter(c=>mode==='mixed'||c.status===mode);
 candidates.sort((a,b)=>priority[a.status]-priority[b.status]||a.at-b.at||a.task.id.localeCompare(b.task.id));
 // Interleave modules so a new session is not merely one long repeated lesson.
 const result=[],remaining=[...candidates];const n=Math.max(1,Math.min(24,Number.isSafeInteger(limit)?limit:12));
 while(remaining.length&&result.length<n){
  const best=priority[remaining[0].status],i=remaining.findIndex(c=>priority[c.status]===best&&c.unit.id!==result.at(-1)?.unit.id);
  result.push(remaining.splice(i<0?0:i,1)[0]);
 }
 return result;
}
export function evidenceSummary(units,records={},level='all',classify){
 const tasks=units.filter(u=>level==='all'||u.level===level).flatMap(u=>u.tasks);
 const bySkill={};
 for(const t of tasks){const r=records?.[t.id],manual=t.grading==='human_or_self_rubric',entry=bySkill[t.skill]??={total:0,attempted:0,controlledTotal:0,controlledCorrect:0,selfTotal:0,selfMet:0};entry.total++;if(manual)entry.selfTotal++;else entry.controlledTotal++;if(classify?.(t)==='incompatible'){entry.incompatible=(entry.incompatible??0)+1;continue;}if(validAttempt(r)){entry.attempted++;if(r.last){if(manual)entry.selfMet++;else entry.controlledCorrect++;}}}
 return bySkill;
}
