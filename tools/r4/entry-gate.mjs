// R4.0 policy and consumption boundary; no route, storage or scoring writes.
// This module is deliberately dormant: preview results are not executable sessions.
export const schemaVersion='R4.0-1';
export const normativeDecision='https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7551637595';
const records=Object.freeze({
 'production-personal-card-p7':['PM-R3-EX-003','R35-QA-003','open-temporary-exception','Thanks is not requested but required by rubric.'],
 'dialogue-hotel-issue-s1':['PM-R3-EX-004','R36-OBS-001','open-temporary-exception','Room number is not requested but required by rubric.'],
 'dialogue-gate-check-s2':['PM-R3-EX-005','R36-QA-001','open-temporary-exception','Thanks is not requested.'],
 'dialogue-hall-locations-s1':['PM-R3-EX-005','R36-QA-001','open-temporary-exception','Thanks is not requested.'],
 'dialogue-library-help-s2':['PM-R3-EX-005','R36-QA-001','open-temporary-exception','Thanks is not requested.'],
 'dialogue-appointment-change-s2':['PM-R3-EX-005','R36-QA-001','open-temporary-exception','Delay duration is not requested.'],
 'production-evidence-summary-p6':['PM-R3-EX-006','R36-QA-001','preventive-contextual-restriction','Causal caution need not require temporal order; individual adjudication pending.'],
 'production-team-handover-p3':['PM-R3-EX-006','R36-QA-001','preventive-contextual-restriction','Reason for postponement is not supplied; individual adjudication pending.'],
 'production-formal-resolution-p7':['PM-R3-EX-006','R36-QA-001','preventive-contextual-restriction','Additional condition and no independent source; individual adjudication pending.']
});
export const excludedIds=Object.freeze(Object.keys(records));
export const isExcluded=id=>Object.hasOwn(records,id);
export function restrictionFor(id){
 if(!isExcluded(id))return null;
 const [exceptionId,finding,status,reason]=records[id];
 return {exceptionId,finding,status,reason,manualDirectAccess:true,reliableComplianceEvidence:false,eligibleForMastery:false,eligibleForObjectiveProgress:false,eligibleForAutomaticSelection:false,eligibleForAutomaticRecovery:false,implementation:'R4.0 consumption boundary; no historical R2 change',deadline:'separate authorized correction or adjudication before student pilot/R5 closure/publication'};
}
export const selfRubricPolicy=Object.freeze({defaultDeny:true,adjudicatedIds:Object.freeze([]),manualDirectAccess:true,reviewRequiredBeforePilotAndR5:true});
export function eligibilityFor(row,entry){
 const restricted=isExcluded(entry.id)||entry.assessmentMode!=='automatic';
 // Task-specific controlled response only. No inference from descriptor, theme, level or surface tokens.
 const traceable=!restricted&&['existing-reviewed-example','targeted-assisted-source-inspection','derived-response-objective','R3.6-explicit-prompt-not-certified-competence'].includes(row.objective?.scope)&&typeof row.objective?.text==='string'&&!!row.objective.text.trim()&&row.objective.prompt===entry.task.prompt&&['language-support','reception'].includes(row.communicativeMode?.mode);
 return {manualDirectAccess:true,reliableComplianceEvidence:traceable,eligibleForMastery:traceable,eligibleForObjectiveProgress:traceable,eligibleForAutomaticSelection:traceable&&!entry.isAssessment,eligibleForAutomaticRecovery:false};
}
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const bytes=v=>typeof v==='string'?enc.encode(v):v instanceof Uint8Array?new Uint8Array(v):null;
const sha=async v=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',v)),n=>n.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const validHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const validCommit=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const need=(condition,reason)=>{if(!condition)throw Error(reason)};
const parse=b=>JSON.parse(dec.decode(b));
const jsonl=b=>dec.decode(b).trimEnd().split('\n').map(s=>JSON.parse(s));
const closed=reason=>Object.freeze({ready:false,reason,automationEnabled:false,manualAccessUnaffected:true,previewRecommendations:()=>[],previewEvidence:()=>[],previewRecovery:()=>[],select:()=>[],advance:()=>false});
/** expectedCommit/expectedManifestSha256 must come from the trusted candidate identity, never from supplied files.
 * registry, recommendActivities and activityEvidence are trusted canonical R2 dependencies, not imported learner data.
 * The only retained index is per-ID policy metadata, not copies of canonical tasks. */
export async function openEntryGate(input={}){
 try{
  const {registry,expectedCommit,expectedManifestSha256,manifestBytes,files,recommendActivities,activityEvidence}=input;
  need(validCommit(expectedCommit)&&validHash(expectedManifestSha256),'missing trusted candidate identity');
  need(typeof recommendActivities==='function'&&typeof activityEvidence==='function'&&registry?.size===2400&&registry.entries.length===2400,'canonical R2 dependencies unavailable');
  const rawManifest=bytes(manifestBytes);
  need(rawManifest&&await sha(rawManifest)===expectedManifestSha256,'manifest integrity');
  const manifest=parse(rawManifest);
  need(manifest.sourceCommit===expectedCommit&&manifest.activities===2400&&Array.isArray(manifest.files)&&files instanceof Map,'manifest provenance');
  const snapshots=new Map();
  for(const item of manifest.files){
   need(typeof item.path==='string'&&/^[A-Za-z0-9_.-]+$/.test(item.path)&&!item.path.includes('..')&&!snapshots.has(item.path)&&validHash(item.sha256),'manifest entry');
   const b=bytes(files.get(item.path));need(b&&b.byteLength===item.bytes&&await sha(b)===item.sha256,'payload integrity: '+item.path);snapshots.set(item.path,b);
  }
  need(files.size===snapshots.size,'unexpected payload');
  const contract=parse(snapshots.get('R36_R4_CONTRACT.json'));
  need(contract.schemaVersion===schemaVersion&&contract.sourceCommit===expectedCommit&&contract.normativeDecision===normativeDecision&&contract.catalogueOnly===true&&contract.automaticGuidedSelectionAuthorized===false&&contract.automaticRecoveryAuthorized===false&&same(contract.selfRubricPolicy,selfRubricPolicy),'contract version or policy');
  need(same(contract.exclusions,excludedIds.map(id=>({id,...restrictionFor(id)}))),'normative exclusions');
  const matrix=jsonl(snapshots.get('R3_ACTIVITY_MATRIX.jsonl')),policies=new Map();
  need(matrix.length===2400,'matrix count');
  for(const row of matrix){
   const entry=registry.get(row.id);
   need(entry&&!policies.has(row.id)&&entry.source===row.source&&entry.moduleId===row.moduleId&&same(entry.reference,row.reference)&&entry.assessmentMode===row.assessment?.mode&&entry.isAssessment===row.assessment?.isAssessment&&entry.task.prompt===row.objective?.prompt,'canonical ID/reference mismatch: '+row.id);
   need(await sha(enc.encode(JSON.stringify(entry.task)))===row.taskSha256,'canonical object mismatch: '+row.id);
   const policy=eligibilityFor(row,entry);
   need(row.automation?.catalogueOnly===true&&row.automation.automaticGuidedSelection===false&&row.automation.automaticRecovery===false&&same(row.automation.restriction,restrictionFor(row.id))&&same(row.automation.eligibility,policy),'missing or incompatible eligibility: '+row.id);
   policies.set(row.id,Object.freeze(policy));
  }
  need(registry.entries.every(e=>policies.has(e.id)),'incomplete canonical coverage');
  for(const rel of jsonl(snapshots.get('R36_RECOVERY_RELATIONS.jsonl'))){
   need(policies.has(rel.originId)&&policies.has(rel.targetId)&&rel.originId!==rel.targetId&&rel.eligibleForAutomaticRecovery===false&&registry.get(rel.targetId).isAssessment===rel.targetIsAssessment,'unvalidated recovery relation');
  }
  // Restrict only the R4 view. Preserve canonical R2 ordering and do not write state.
  const allowed=(id,key)=>policies.get(id)?.[key]===true;
  const previewRecommendations=(state,options={},ids=null)=>{
   if(!options||typeof options!=='object'||Array.isArray(options)||(ids!==null&&!Array.isArray(ids)))return [];
   const scope=ids===null?null:new Set(ids);
   const limit=Number.isSafeInteger(options.limit)?Math.max(0,Math.min(2400,options.limit)):12;
   const plan=recommendActivities(registry,state,{...options,limit:2400});
   return plan.recommendations.filter(x=>allowed(x.id,'eligibleForAutomaticSelection')&&(!scope||scope.has(x.id))&&activityEvidence(state,registry.get(x.id)).recordStatus!=='incompatible').slice(0,limit);
  };
  const previewEvidence=(state,ids)=>{
   if(!Array.isArray(ids))return [];
   return [...new Set(ids)].filter(id=>allowed(id,'eligibleForObjectiveProgress')).map(id=>activityEvidence(state,registry.get(id))).filter(e=>e.recordStatus==='valid'&&e.mode==='automatic'&&e.record&&e.completed);
  };
  return Object.freeze({ready:true,reason:null,automationEnabled:false,manualAccessUnaffected:true,previewRecommendations,previewEvidence,previewRecovery:()=>[],select:()=>[],advance:()=>false});
 }catch(error){return closed(String(error?.message??error));}
}
