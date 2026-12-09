import {lessons} from '../curriculum.js';
import {bankLexicon} from '../academy/bank-lexicon.mjs';
import {irregularVerbs} from '../academy/irregular-verbs.mjs';
import {loadBatchJson} from '../academy/batch-data.mjs';
import {loadActivityRegistry} from './activity-registry.mjs';
import {activityEvidence} from './mastery-model.mjs';
import {recommendActivities} from './adaptive-engine.mjs';
import {irregularCardStatus} from './learning-records.mjs';
import {isCardDue} from './review-scheduler.mjs';
const totals=()=>({activities:0,practiced:0,completed:0,attempts:0n,automaticAttempts:0n,automaticCorrect:0n,selfAttempts:0n,selfMet:0n,automaticPracticed:0,selfPracticed:0,reinforcement:0,consolidated:0,insufficient:0,incompatible:0});
function add(g,e){
 g.activities++;if(e.recordStatus==='incompatible')g.incompatible++;if(e.insufficient)g.insufficient++;if(e.needsReinforcement)g.reinforcement++;if(e.estimatedConsolidation)g.consolidated++;
 if(!e.record)return;
 g.practiced++;if(e.completed)g.completed++;g.attempts+=BigInt(e.record.attempts);
 if(e.mode==='self-rubric'){g.selfPracticed++;g.selfAttempts+=BigInt(e.record.attempts);g.selfMet+=BigInt(e.record.correct);}
 else{g.automaticPracticed++;g.automaticAttempts+=BigInt(e.record.attempts);g.automaticCorrect+=BigInt(e.record.correct);}
}
// Exact internal sums. Ordinary counts stay numbers; unsafe counts are decimal strings.
const MAX=BigInt(Number.MAX_SAFE_INTEGER);
const countKeys=['attempts','automaticAttempts','automaticCorrect','selfAttempts','selfMet'];
function rates(g){
 const overflowFields=countKeys.filter(k=>g[k]>MAX);
 const precisionUnavailable=g.automaticAttempts>MAX||g.automaticCorrect>MAX;
 const selfMetRateUnavailable=g.selfAttempts>MAX||g.selfMet>MAX;
 const counts=Object.fromEntries(countKeys.map(k=>[k,g[k]>MAX?g[k].toString():Number(g[k])]));
 return {...g,...counts,overflowFields,precisionUnavailable,selfMetRateUnavailable,
  precision:!precisionUnavailable&&g.automaticAttempts>0n?Number(g.automaticCorrect)/Number(g.automaticAttempts):null,
  selfMetRate:!selfMetRateUnavailable&&g.selfAttempts>0n?Number(g.selfMet)/Number(g.selfAttempts):null};
}
export function learningAnalytics(registry,state,now=Date.now()){
 const overall=totals(),groups={bySource:new Map(),bySkill:new Map(),byCompetency:new Map(),byScale:new Map()};
 const put=(map,key,e)=>{if(!map.has(key))map.set(key,totals());add(map.get(key),e);};
 for(const entry of registry.entries){const e=activityEvidence(state,entry);add(overall,e);put(groups.bySource,e.source,e);put(groups.bySkill,e.skill??'unclassified',e);if(typeof e.competency==='string'&&e.competency)put(groups.byCompetency,e.competency,e);if(e.scale)put(groups.byScale,e.scale,e);}
 const all= recommendActivities(registry,state,{level:'all',now,limit:0});
 return {overall:rates(overall),...Object.fromEntries(Object.entries(groups).map(([k,map])=>[k,Object.fromEntries([...map].map(([key,v])=>[key,rates(v)]))])),pendingActivities:all.counts.review,reinforcementActivities:all.counts.retry,recommendations:recommendActivities(registry,state,{now}),historicalAggregatesExcluded:true,certification:false};
}
export function reviewAnalytics(state,batchWords,now=Date.now()){
 const decks={legacy:[lessons.flatMap(l=>l.words.map((_,i)=>l.id+'@'+i)),state?.review],batch01:[batchWords.map(w=>w.id),state?.learning?.curriculumBatch01?.words],bank:[bankLexicon.map(w=>w.id),state?.learning?.curriculumBank?.words],irregular:[irregularVerbs.map(v=>v.id),state?.learning?.irregularVerbs]};
 const due={},fresh={};let irregularIncompatible=0;
 for(const [scope,[ids,records]] of Object.entries(decks)){
  const unique=[...new Set(ids)];
  if(scope==='irregular'){
   const cards=unique.map(id=>irregularCardStatus(state,id));
   due[scope]=cards.filter(c=>c.status==='valid'&&isCardDue(c.record,now)).length;
   fresh[scope]=cards.filter(c=>c.status==='absent').length;
   irregularIncompatible=cards.filter(c=>c.status==='incompatible').length;continue;
  }
  due[scope]=unique.filter(id=>isCardDue(records?.[id],now)).length;
  fresh[scope]=unique.filter(id=>!Object.hasOwn(records??{},id)).length;
 }
 return {byStore:due,pendingCards:Object.values(due).reduce((a,b)=>a+b,0),newByStore:fresh,newCards:Object.values(fresh).reduce((a,b)=>a+b,0),irregularIncompatible};
}
export async function loadLearningAnalytics(state,now=Date.now()){
 const [registry,words]=await Promise.all([loadActivityRegistry(),loadBatchJson('vocabulary.json')]);
 return {...learningAnalytics(registry,state,now),reviews:reviewAnalytics(state,words,now)};
}
