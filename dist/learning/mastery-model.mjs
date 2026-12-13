// Evidence of practice, not a calibrated or accredited language level.
import {activityRecordStatus} from './learning-records.mjs';
export const consolidationRule=Object.freeze({minAttempts:3,minAccuracy:.8});
function historicalDifficulty(state,entry){
 if(!entry.legacyKey)return false;
 const n=state?.learning?.challenges?.[entry.legacyKey]??state?.challenges?.[entry.legacyKey];
 return Number.isSafeInteger(n)&&n>0;
}
export function activityEvidence(state,entry){
 const {record,status:recordStatus}=activityRecordStatus(state,entry),self=entry.assessmentMode==='self-rubric';
 const practiced=!!record,completed=practiced&&record.correct>0;
 const accuracy=record&&!self?record.correct/record.attempts:null;
 const selfMetRate=record&&self?record.correct/record.attempts:null;
 const historicalError=!record&&historicalDifficulty(state,entry);
 const needsReinforcement=historicalError||record?.last===false;
 const estimatedConsolidation=!!record&&!self&&record.last&&record.attempts>=consolidationRule.minAttempts&&accuracy>=consolidationRule.minAccuracy;
 const status=!record?'insufficient':needsReinforcement?'reinforcement':estimatedConsolidation?'estimated-consolidation':self?'self-reported':'practiced';
 return {id:entry.id,source:entry.source,skill:entry.skill,competency:entry.competency??null,scale:entry.pedagogicalReference?.scale??null,
  mode:entry.assessmentMode,record,recordStatus,practiced,completed,accuracy,selfMetRate,historicalError,needsReinforcement,estimatedConsolidation,insufficient:!record,status};
}
const group=()=>({total:0,practiced:0,completed:0,automaticPracticed:0,selfPracticed:0,automaticCompleted:0,selfCompleted:0,reinforcement:0,estimatedConsolidation:0,insufficient:0});
function add(g,e){
 g.total++;if(e.practiced){g.practiced++;if(e.mode==='self-rubric')g.selfPracticed++;else g.automaticPracticed++;}
 if(e.completed){g.completed++;if(e.mode==='self-rubric')g.selfCompleted++;else g.automaticCompleted++;}
 if(e.needsReinforcement)g.reinforcement++;
 if(e.estimatedConsolidation)g.estimatedConsolidation++;
 if(e.insufficient)g.insufficient++;
}
export function summarizeMastery(registry,state){
 const overall=group(),bySkill=new Map(),byCompetency=new Map(),byScale=new Map();
 const put=(map,key,e)=>{if(!map.has(key))map.set(key,group());add(map.get(key),e);};
 for(const entry of registry.entries){
  const e=activityEvidence(state,entry);add(overall,e);put(bySkill,e.skill??'unclassified',e);
  if(typeof e.competency==='string'&&e.competency)put(byCompetency,e.competency,e);
  if(e.scale)put(byScale,e.scale,e);
 }
 return {overall,bySkill:Object.fromEntries(bySkill),byCompetency:Object.fromEntries(byCompetency),byScale:Object.fromEntries(byScale),
  rule:consolidationRule,certification:false};
}
