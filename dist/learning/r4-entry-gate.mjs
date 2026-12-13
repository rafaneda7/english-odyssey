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
// Exact R4.0-1 producer profile; additions/removals require an explicit contract version.
const payloadPaths=Object.freeze(['R34_AUDIO.json','R34_EXPRESSIONS.json','R34_FOCUSED_INCIDENTAL.json','R34_GRAMMAR_VOCABULARY.jsonl','R34_INCIDENTAL_CANDIDATES.jsonl','R34_IRREGULAR.json','R34_LEXICAL_COVERAGE.jsonl','R34_PREREQUISITES.json','R34_RECONCILIATION.json','R34_TENSE_PLAN.json','R36_COMMUNICATIVE_REVIEW.jsonl','R36_R4_CONTRACT.json','R36_RECOVERY_RELATIONS.jsonl','R3_ACTIVITY_MATRIX.csv','R3_ACTIVITY_MATRIX.jsonl','R3_CORRECTION_PROPOSALS.json','R3_COVERAGE_SUMMARY.json','R3_LANGUAGE_PREREQUISITES.json','R3_MODULE_MAP.json','R3_THEMATIC_PLAN.json','R3_UNBANDED.jsonl']);
const relationStatus=Object.freeze({'thematic-preparation':'suggestion-only','pending-relation':'pending-validation','specific-recovery':'targeted-editorial-justification'});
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
  // Capture identity before awaiting any more untrusted bytes. The serialization is a
  // comparison token, never a task source. Entry references detect replacement/reordering.
  const entries=registry.entries;
  const identity=entries.map(e=>({entry:e,task:e.task,serialized:JSON.stringify(e),taskSerialized:JSON.stringify(e.task)}));
  const identityById=new Map(identity.map(x=>[x.entry.id,x]));
  const identityIntact=()=>registry.size===2400&&registry.entries===entries&&entries.length===2400&&identity.every((x,i)=>entries[i]===x.entry&&registry.get(x.entry.id)===x.entry&&x.entry.task===x.task&&JSON.stringify(x.entry)===x.serialized);
  need(identityById.size===2400&&identityIntact(),'canonical identity unavailable');
  const rawManifest=bytes(manifestBytes);
  need(rawManifest&&await sha(rawManifest)===expectedManifestSha256,'manifest integrity');
  const manifest=parse(rawManifest);
  need(manifest.sourceCommit===expectedCommit&&manifest.activities===2400&&Array.isArray(manifest.files)&&files instanceof Map,'manifest provenance');
  need(manifest.files.length===payloadPaths.length&&files.size===payloadPaths.length,'manifest profile');
  const snapshots=new Map();
  for(const item of manifest.files){
   need(item&&payloadPaths.includes(item.path)&&!snapshots.has(item.path)&&validHash(item.sha256)&&Number.isSafeInteger(item.bytes)&&item.bytes>=0,'manifest entry');
   const b=bytes(files.get(item.path));need(b&&b.byteLength===item.bytes&&await sha(b)===item.sha256,'payload integrity: '+item.path);snapshots.set(item.path,b);
  }
  need(files.size===snapshots.size&&payloadPaths.every(p=>snapshots.has(p)),'unexpected payload');
  need(identityIntact(),'canonical identity changed during opening');
  const contract=parse(snapshots.get('R36_R4_CONTRACT.json'));
  need(contract.schemaVersion===schemaVersion&&contract.sourceCommit===expectedCommit&&contract.normativeDecision===normativeDecision&&contract.catalogueOnly===true&&contract.automaticGuidedSelectionAuthorized===false&&contract.automaticRecoveryAuthorized===false&&same(contract.selfRubricPolicy,selfRubricPolicy),'contract version or policy');
  need(same(contract.exclusions,excludedIds.map(id=>({id,...restrictionFor(id)}))),'normative exclusions');
  const matrix=jsonl(snapshots.get('R3_ACTIVITY_MATRIX.jsonl')),policies=new Map();
  need(matrix.length===2400,'matrix count');
  for(const row of matrix){
   const entry=registry.get(row.id);
   need(entry&&!policies.has(row.id)&&entry.source===row.source&&entry.moduleId===row.moduleId&&same(entry.reference,row.reference)&&entry.assessmentMode===row.assessment?.mode&&entry.isAssessment===row.assessment?.isAssessment&&entry.task.prompt===row.objective?.prompt,'canonical ID/reference mismatch: '+row.id);
   const token=identityById.get(row.id);
   need(token&&entry===token.entry&&JSON.stringify(entry)===token.serialized,'canonical identity changed during opening: '+row.id);
   need(await sha(enc.encode(token.taskSerialized))===row.taskSha256,'canonical object mismatch: '+row.id);
   need(registry.get(row.id)===entry&&entry.task===token.task&&JSON.stringify(entry)===token.serialized,'canonical identity changed during opening: '+row.id);
   const policy=eligibilityFor(row,entry);
   need(row.automation?.catalogueOnly===true&&row.automation.automaticGuidedSelection===false&&row.automation.automaticRecovery===false&&same(row.automation.restriction,restrictionFor(row.id))&&same(row.automation.eligibility,policy),'missing or incompatible eligibility: '+row.id);
   policies.set(row.id,Object.freeze(policy));
  }
  need(registry.entries.every(e=>policies.has(e.id)),'incomplete canonical coverage');
  const relations=jsonl(snapshots.get('R36_RECOVERY_RELATIONS.jsonl')),pairs=new Set();
  need(relations.length===11600,'recovery relation count');
  for(const rel of relations){
   need(rel&&typeof rel.originId==='string'&&typeof rel.targetId==='string'&&policies.has(rel.originId)&&policies.has(rel.targetId)&&rel.originId!==rel.targetId&&rel.eligibleForAutomaticRecovery===false&&typeof rel.targetIsAssessment==='boolean'&&registry.get(rel.targetId).isAssessment===rel.targetIsAssessment,'unvalidated recovery relation');
   const pair=JSON.stringify([rel.originId,rel.targetId]);
   need(!pairs.has(pair),'duplicate recovery relation');pairs.add(pair);
   need(Object.hasOwn(relationStatus,rel.relationType)&&Array.isArray(rel.provenance)&&rel.provenance.length>0&&rel.provenance.every(x=>typeof x==='string'&&x.trim())&&typeof rel.justification==='string'&&rel.justification.trim(),'invalid recovery metadata');
   const excluded=rel.targetIsAssessment||isExcluded(rel.originId)||isExcluded(rel.targetId);
   need(rel.validationStatus===(excluded?'excluded':relationStatus[rel.relationType]),'invalid recovery status');
  }
  need(identityIntact(),'canonical identity changed during opening');
  // Sticky invalidation: check all inputs to the canonical ranking, not just returned IDs.
  // The R2 dependencies are trusted, synchronous functions. No production bootstrap here.
  let invalidReason=null;
  const verifyIdentity=()=>{
   if(invalidReason!==null)return false;
   try{if(identityIntact())return true;}catch{/* non-serializable or inaccessible identity */}
   invalidReason='canonical identity changed; reopen with trusted candidate';return false;
  };
  const isolated=fn=>{
   if(!verifyIdentity())return [];
   const result=fn();
   if(!verifyIdentity())return [];
   // v1 is JSON data; structuredClone also preserves nested arrays and metadata.
   return structuredClone(result);
  };
  // Restrict only the R4 view. Preserve canonical R2 ordering and do not write state.
  const allowed=(id,key)=>policies.get(id)?.[key]===true;
  const previewRecommendations=(state,options={},ids=null)=>isolated(()=>{
   if(!options||typeof options!=='object'||Array.isArray(options)||(ids!==null&&!Array.isArray(ids)))return [];
   const scope=ids===null?null:new Set(ids);
   const limit=Number.isSafeInteger(options.limit)?Math.max(0,Math.min(2400,options.limit)):12;
   const plan=recommendActivities(registry,state,{...options,limit:2400});
   return plan.recommendations.filter(x=>allowed(x.id,'eligibleForAutomaticSelection')&&(!scope||scope.has(x.id))&&activityEvidence(state,registry.get(x.id)).recordStatus!=='incompatible').slice(0,limit);
  });
  const previewEvidence=(state,ids)=>isolated(()=>{
   if(!Array.isArray(ids))return [];
   return [...new Set(ids)].filter(id=>allowed(id,'eligibleForObjectiveProgress')).map(id=>activityEvidence(state,registry.get(id))).filter(e=>e.recordStatus==='valid'&&e.mode==='automatic'&&e.record&&e.completed);
  });
  return Object.freeze({get ready(){return verifyIdentity();},get reason(){verifyIdentity();return invalidReason;},automationEnabled:false,manualAccessUnaffected:true,previewRecommendations,previewEvidence,previewRecovery:()=>[],select:()=>[],advance:()=>false});
 }catch(error){return closed(String(error?.message??error));}
}
