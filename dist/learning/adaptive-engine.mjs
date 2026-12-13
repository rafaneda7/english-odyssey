import {activityEvidence} from './mastery-model.mjs';
import {taskReviewStatus} from './review-scheduler.mjs';
const priority={retry:0,review:1,new:2};
function prerequisites(state,entry){
 return (entry.prerequisites??[]).map(id=>({id,met:state?.completed?.[id]>=75||state?.learning?.curriculumBatch01?.sessions?.[id+'-check']?.passed===true}));
}
export function recommendActivities(registry,state,{level=state?.level??'all',skill='all',limit=12,now=Date.now(),includeUnknown=false}={}){
 const candidates=[];
 for(const entry of registry.entries){
  if(entry.isAssessment||skill!=='all'&&entry.skill!==skill||level!=='all'&&entry.level!==level&&!(includeUnknown&&entry.level===null))continue;
  const evidence=activityEvidence(state,entry);
  if(evidence.recordStatus==='incompatible'&&!evidence.historicalError)continue;
  const review=taskReviewStatus(evidence.record,now),status=evidence.historicalError?'retry':review.status;
  if(status==='recent')continue;
  const requirements=prerequisites(state,entry);
  candidates.push({id:entry.id,source:entry.source,moduleId:entry.moduleId,level:entry.level,skill:entry.skill,status,reason:evidence.historicalError?'historical-error':status==='retry'?'last-attempt-incorrect':status==='review'?'scheduled-review':'insufficient-item-evidence',due:evidence.record?review.due:null,at:evidence.record?review.at:null,prerequisites:requirements});
 }
 candidates.sort((a,b)=>priority[a.status]-priority[b.status]||Number(b.prerequisites.every(x=>x.met))-Number(a.prerequisites.every(x=>x.met))||(a.status==='retry'?(b.at??-1)-(a.at??-1):(a.due??0)-(b.due??0))||(a.id<b.id?-1:a.id>b.id?1:0));
 return {counts:Object.fromEntries(Object.keys(priority).map(k=>[k,candidates.filter(c=>c.status===k).length])),recommendations:candidates.slice(0,Math.max(0,Math.min(2400,Number.isSafeInteger(limit)?limit:12))),level,skill,includeUnknown,now};
}
