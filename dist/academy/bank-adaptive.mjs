// Retrieval recommendations, not a model of CEFR mastery. Reuse original task IDs.
import {validAttempt,taskReviewStatus} from '../learning/review-scheduler.mjs';
export function recoveryCandidates(units,records={},level='all',skill='all',now=Date.now()){
 const candidates=units.filter(u=>!u.assessment&&(level==='all'||u.level===level)).flatMap(u=>u.tasks.filter(t=>skill==='all'||t.skill===skill).map(t=>({task:t,unit:u})));
 return candidates.map(c=>{
  return {...c,...taskReviewStatus(records?.[c.task.id],now)};
 }).filter(c=>c.status!=='recent');
}
export function recoveryPlan(units,records,level='all',skill='all',mode='mixed',limit=12,now=Date.now()){
 const priority={retry:0,review:1,new:2};
 const candidates=recoveryCandidates(units,records,level,skill,now).filter(c=>mode==='mixed'||c.status===mode);
 candidates.sort((a,b)=>priority[a.status]-priority[b.status]||a.at-b.at||a.task.id.localeCompare(b.task.id));
 // Interleave modules so a new session is not merely one long repeated lesson.
 const result=[],remaining=[...candidates];const n=Math.max(1,Math.min(24,Number.isSafeInteger(limit)?limit:12));
 while(remaining.length&&result.length<n){
  const best=priority[remaining[0].status],i=remaining.findIndex(c=>priority[c.status]===best&&c.unit.id!==result.at(-1)?.unit.id);
  result.push(remaining.splice(i<0?0:i,1)[0]);
 }
 return result;
}
export function evidenceSummary(units,records={},level='all'){
 const tasks=units.filter(u=>level==='all'||u.level===level).flatMap(u=>u.tasks);
 const bySkill={};
 for(const t of tasks){const r=records?.[t.id],manual=t.grading==='human_or_self_rubric',entry=bySkill[t.skill]??={total:0,attempted:0,controlledTotal:0,controlledCorrect:0,selfTotal:0,selfMet:0};entry.total++;if(manual)entry.selfTotal++;else entry.controlledTotal++;if(validAttempt(r)){entry.attempted++;if(r.last){if(manual)entry.selfMet++;else entry.controlledCorrect++;}}}
 return bySkill;
}
