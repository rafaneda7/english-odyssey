// R3.4 read-only join: source records remain authoritative; Markdown audits are existing editorial sources.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {courses} from '../dist/academy/tense-courses.mjs';
import {scenes} from '../dist/academy/everyday-data.mjs';
import {irregularVerbs} from '../dist/academy/irregular-verbs.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(join(root,p));
const json=p=>JSON.parse(read(p));
const g=read('docs/r3/R3_2_GRAMMAR_AUDIT.md').toString(),v=read('docs/r3/R3_3_VOCABULARY_AUDIT.md').toString();
const uniq=a=>[...new Set(a)];
const hash=b=>createHash('sha256').update(b).digest('hex');
const norm=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const soundKey=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[‘’ʼ]/g,"'").replace(/[^a-z0-9']+/g,' ').replace(/(?<![a-z0-9])'|'(?![a-z0-9])/g,'').trim().replace(/\s+/g,' ');
function section(s,a,b){const start=s.indexOf(a),end=b?s.indexOf(b,start+1):s.length;assert.ok(start>=0&&end>start,a);return s.slice(start,end);}
function table(s,n){const lines=s.split('\n').filter(l=>l.startsWith('|')).slice(2);return lines.map(l=>{const cells=l.slice(1,-1).split(/(?<!\\)\|/).map(x=>x.trim());assert.equal(cells.length,n,l.slice(0,100));return cells;});}
const grammarRows=table(section(g,'## Apéndice — inventario exacto'),4);
const lexRows=table(section(v,'## 2. Inventario','## 3. Mapa'),13);
const irrRows=table(section(v,'## 4. Matriz irregular','## 5. Matriz de expresiones'),9);
const exprRows=table(section(v,'## 5. Matriz de expresiones','### Everyday English'),5);
const sceneRows=table(section(v,'### Everyday English','## 6. Pronunciación'),5);
const batchRows=table(section(v,'### Referencias batch','## 7–8.'),5);
const grammarProposals=table(section(g,'## 7. Alternativas','## 8. Prerrequisitos'),5);
const tenseRows=table(section(g,'## 3. Doce formas','### Present Simple'),9);
const sessionRows=table(section(g,'## 4. Plan intensivo','## 5. Contrastes'),4);
const audio=json('dist/audio/index.json'),batchRoot='dist/curriculum/expansion/batch-01/',batch=json(batchRoot+'audio-index.json');
const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(d,e.name)):[join(d,e.name)]);
const mp3=walk(join(root,'dist')).filter(p=>p.endsWith('.mp3')).map(p=>p.slice(root.length).replaceAll('\\','/')).sort();
const mainRefs=Object.entries(audio).flatMap(([locale,entries])=>Object.entries(entries).map(([key,file])=>({locale,key,path:'dist/audio/'+file})));
const batchRefs=[...batch.taskAudio,...batch.alphabetAudio];
assert.equal(mp3.length,394);assert.equal(mainRefs.length,299);assert.equal(uniq(mainRefs.map(x=>x.path)).length,294);
assert.equal(Object.keys(audio.us).length,152);assert.equal(Object.keys(audio.gb).length,147);assert.equal(batch.taskAudio.length,48);assert.equal(batch.alphabetAudio.length,52);
assert.equal(batchRows.length,100);
 for(const [id,mode,declared,path,sha] of batchRows){const entry=batchRefs.find(x=>x.path===path);assert.ok(entry,path);assert.equal(entry.taskId??entry.letter,id);assert.equal(entry.mode,mode);assert.equal(entry.text??entry.letter,declared);assert.equal(entry.sha256,sha);}
const allPaths=uniq([...mainRefs.map(x=>x.path),...batchRefs.map(x=>batchRoot+x.path)]).sort();
assert.deepEqual(allPaths,mp3,'MP3 inventory/index mismatch');
for(const a of batchRefs)assert.equal(hash(read(batchRoot+a.path)),a.sha256,'Batch MP3 hash '+a.path);
const offline={self:{}};runInNewContext(read('dist/offline-assets.js').toString(),offline);
assert.equal(offline.self.EO_OFFLINE_VERSION,'sha256-bd73d2afcc14b1348aff8080');
const offlineHashes=new Map(Array.from(offline.self.EO_OFFLINE_ASSETS,(p,i)=>['dist/'+p,offline.self.EO_OFFLINE_HASHES[i]]));
const audioFiles=mp3.map(path=>{const bytes=read(path),sha256=hash(bytes);assert.equal(sha256,offlineHashes.get(path),path);return {path,bytes:bytes.length,sha256,references:mainRefs.filter(x=>x.path===path),batchReference:batchRefs.find(x=>batchRoot+x.path===path)??null,acousticReview:'pending'};});
const audioByPath=new Map(audioFiles.map(x=>[x.path,x]));
function indexed(text){
 if(typeof text!=='string'||!text.trim())return [];
 const key=soundKey(text);
 return ['us','gb'].flatMap(locale=>{const file=audio[locale]?.[key];if(!file)return [];const path='dist/audio/'+file;return [{locale,key,path,aliasGroup:audioByPath.get(path).references.map(r=>r.key)}];});
}
const explicit=(t)=>Object.entries(t.audioFiles??{}).map(([mode,path])=>{const full=batchRoot+path;assert.ok(audioByPath.has(full),full);return {mode,path:full};});
const matchTokens=(text,term)=>(' '+soundKey(text)+' ').includes(' '+soundKey(term)+' ');
const targets=(t)=>[...(typeof t.passage==='string'?[['passage',t.passage]]:[]),...(typeof t.audio==='string'?[['audio',t.audio]]:[]),['prompt',t.prompt],...(t.answers??[]).filter(x=>typeof x==='string').map(x=>['answer-or-model',x]),...(typeof t.model==='string'?[['model',t.model]]:[])];
const moduleKey=(e)=>e.source+':'+e.moduleId;
export function reconcile({registry,rows,dictionary,plan,language,proposals}){
 const byId=new Map(registry.entries.map(e=>[e.id,e])), rowById=new Map(rows.map(r=>[r.id,r]));
 const modules=new Map();for(const e of registry.entries){const k=moduleKey(e);if(!modules.has(k))modules.set(k,[]);modules.get(k).push(e);}
 const moduleIds=new Set(registry.entries.map(e=>e.moduleId));
 const grammarIds=new Set(), grammarAudit=[];
 for(const [source,module,n,ids] of grammarRows){const list=ids.split(',').map(x=>x.trim());assert.equal(list.length,+n,module);for(const id of list){const e=byId.get(id);assert.ok(e&&e.source===source,id);assert.equal(source==='tenseLabs'?e.moduleId+' / '+e.task.tense:e.moduleId,module,id);assert.ok(!grammarIds.has(id),id);grammarIds.add(id);grammarAudit.push({id,source,module,scope:source==='grammar'||source==='tenses'?'R3.2 prompt-answer-feedback inspected':'R3.2 structural/context sample'});}}
 assert.equal(grammarIds.size,879);
 const familyCounts=Object.fromEntries(['grammar','tenses','tenseLabs','bank'].map(s=>[s,grammarAudit.filter(x=>x.source===s).length]));assert.deepEqual(familyCounts,{grammar:137,tenses:117,tenseLabs:87,bank:538});
 const dedicated=grammarAudit.filter(x=>x.source==='bank'&&/^(deep|workshop|contrast|application)-/.test(x.module));assert.equal(dedicated.length,424);
 const dict=dictionary.flatMap(g=>g.entries),dictById=new Map(dict.map(e=>[e.id,e]));
 assert.equal(dictById.size,491);assert.equal(lexRows.length,491);
 const auditByLex=new Map(lexRows.map(c=>[c[0],c]));assert.equal(auditByLex.size,491);
 const themeIndex=new Map(plan.themes.map(t=>[t.id,t]));
 const lexical=dict.map(e=>{const c=auditByLex.get(e.id);assert.ok(c,e.id);assert.equal(norm(c[3]),norm(e.w.en),e.id);assert.equal(norm(c[4]),norm(e.w.es),e.id);const activityId=e.source==='bank'?e.id+'-practice':null;if(activityId){const task=byId.get(activityId);assert.ok(task,activityId);assert.equal(task.task.answers[0],e.w.en,activityId);}assert.ok(themeIndex.has(c[6]),e.id);return {id:e.id,source:e.source,moduleId:e.lessonId,activityId,en:e.w.en,es:e.w.es,example:e.w.example??null,exampleEs:e.w.exampleEs??null,canonicalPos:e.w.pos??null,variants:{us:e.w.us??null,gb:e.w.gb??null},editorial:{level:c[2],pos:c[5],theme:c[6],priority:c[7],register:c[8],variantNote:c[9],suggestedGrammar:themeIndex.get(c[6]).grammar,suggestedTenses:themeIndex.get(c[6]).tenses,prerequisiteThemes:themeIndex.get(c[6]).requires,basis:'R3.3 audit; theme links not necessity or corpus frequency'},audio:indexed(e.w.en),tts:'device-dependent fallback',review:'pending-human'};});
 const lexById=new Map(lexical.map(x=>[x.id,x]));
 const expressions=exprRows.map(([id,text,type,example,note])=>{const e=lexById.get(id);assert.ok(e,id);assert.equal(norm(text),norm(e.en),id);return {id,kind:'existing-dictionary-reference',text,type,example,note,theme:e.editorial.theme};});
 assert.equal(expressions.length,167);assert.equal(uniq(expressions.map(x=>x.id)).length,167);
 const everyday=sceneRows.map(([key,en,es,goal,register])=>{const [id,i]=key.split(' / '),s=scenes.find(x=>x.id===id);assert.ok(s);assert.deepEqual(s.phrases[+i-1],[en,es]);return {id:'scene:'+id+':'+i,moduleId:id,kind:'existing-scene-reference-not-save-key',text:en,es,goal,register,audio:indexed(en),tts:'device-dependent'};});
 assert.equal(everyday.length,18);
 const irregular=irregularVerbs.map(e=>{const c=irrRows.find(x=>x[0]===e.id);assert.ok(c,e.id);assert.equal(c[5],e.priority,e.id);assert.equal(c[1],e.past.join(' / '),e.id);assert.equal(c[2],e.participle.join(' / '),e.id);return {...e,audio:[e.id,e.example,e.perfectExample].map(text=>({text,files:indexed(text),tts:'device-dependent'})),editorialPriority:e.id==='write'?'suggested-basic-pending-PM':e.priority,relatedForms:['present-simple','past-simple','future-simple','present-perfect','past-perfect','future-perfect'],formLinkBasis:'base/past/participle morphology reference, not item necessity'};});
 assert.equal(irregular.length,110);assert.equal(irregular.filter(e=>e.priority==='core').length,75);
 const exprIds=new Set(expressions.map(e=>e.id));
 const homographs=[...new Set(lexical.map(e=>norm(e.en)))].map(en=>({en,ids:lexical.filter(e=>norm(e.en)===en).map(e=>e.id)})).filter(e=>e.ids.length>1);
 assert.deepEqual(homographs.map(e=>e.en).sort(),['harbour','light','orange']);
 const pronunciation=registry.entries.filter(e=>e.moduleId.startsWith('pronunciation-'));
 assert.equal(pronunciation.length,120);assert.equal(pronunciation.filter(e=>e.skill==='listening').length,96);assert.equal(pronunciation.filter(e=>e.skill==='speaking').length,24);
 const batchTextMatches=batch.taskAudio.map(a=>{const e=byId.get(a.taskId);assert.ok(e,a.taskId);assert.equal(e.task.audioFiles?.[a.mode],a.path,a.taskId);return {id:a.taskId,mode:a.mode,path:a.path,declaredText:a.text,taskText:e.task.audio??null,textExact:a.text===e.task.audio};});
 const tensePlan=tenseRows.map(c=>{const [id,priority,...counts]=c,course=courses.find(x=>x.id===id);assert.ok(course,id);const groups=[registry.entries.filter(e=>e.source==='tenses'&&e.moduleId===id),...['identifier','selector','mistakes','machine'].map(m=>registry.entries.filter(e=>e.source==='tenseLabs'&&e.moduleId===m&&e.task.tense===id)),...['deep-','workshop-'].map(p=>registry.entries.filter(e=>e.moduleId===p+id))];assert.deepEqual(groups.map(x=>x.length),counts.map(Number),id);const header=g.split('\n').find(l=>l.startsWith('### ')&&l.endsWith('('+id+')'));assert.ok(header,id);const audit=section(g,header,'\n##').split('\n').filter(l=>l.startsWith('- '));return {id,priority,definition:course.definition,uses:course.uses,rules:course.rules,markers:course.markers,contrast:course.contrast,examples:course.examples,errors:course.errors,pronunciation:course.pronunciation,prerequisites:language.tenses.find(x=>x.id===id).requires,activityGroups:Object.fromEntries(['masterclass','identifier','selector','mistakes','machine','deep','workshop'].map((k,i)=>[k,groups[i].map(e=>e.id)])),audit,transfer:groups[5].filter(e=>e.assessmentMode==='self-rubric').map(e=>e.id)};});
 assert.equal(tensePlan.length,12);assert.equal(tensePlan.find(x=>x.id==='present-perfect-continuous').activityGroups.machine.length,0);
 // Expand the exact shorthand from R3.2 session table, checking every resolved identifier.
 function expand(raw){
  const found=[];for(const part of raw.replace(/\([^)]*\)/g,'').split(';').map(s=>s.trim())){
   if(!part||part.startsWith('repetir'))continue;
   let prefix='';
   for(const chunk of part.split('/').map(s=>s.trim())){
    const m=/^(.*?)(\d+)(?:…(\d+))?$/.exec(chunk);if(!m){continue;}
    if(m[1].includes('-'))prefix=m[1];else if(m[1])prefix=prefix.replace(/[a-z]+$/i,'')+m[1];
    const start=+m[2],end=m[3]?+m[3]:start;
    for(let i=start;i<=end;i++)found.push(prefix+String(i).padStart(m[2].length,'0'));
   }
  }return uniq(found);
 }
 const rejected=[];
 const valid=(ids,label)=>ids.filter(id=>{if(byId.has(id))return true;rejected.push({id,source:label,action:'excluded from executable references; review shorthand'});return false;});
 const sessions=sessionRows.map(([n,goal,anchors,transfer])=>({number:+n,goal,originalAnchors:anchors,originalTransfer:transfer,practiceIds:valid(expand(anchors),'session '+n),transferIds:valid(+n===9?['deep-present-simple-p1','deep-past-simple-p1','deep-future-simple-p1']:expand(transfer),'session '+n+' transfer'),transferBasis:+n===9?'R3.4 resolved R3.2 repeat-deep instruction to three existing core models':'R3.2 explicit transfer anchors',nonblocking:true}));
 assert.equal(sessions.length,9);assert.ok(sessions.every(s=>s.practiceIds.length&&s.transferIds.length));
 const grammById=new Map(grammarAudit.map(x=>[x.id,x]));
 const targetEvidence=new Map();
 const addTarget=(id,grammar,why)=>{assert.ok(byId.has(id),id);targetEvidence.set(id,{grammar,why});};
 for(const [id,form,why] of [
 ['present-simple-practice-1','present-simple','Third-person agreement required by the supplied subject and gap.'],['present-simple-practice-3','present-simple','Negative auxiliary explicitly elicited.'],['present-simple-practice-4','present-simple','Question auxiliary explicitly elicited.'],['past-simple-practice-1','past-simple','Past form requested in a completed event.'],['past-simple-practice-2','past-simple','Did plus base form elicited.'],['future-simple-practice-1','future-simple','Will construction plus base form.'],['future-simple-practice-3','future-simple','Contraction of will not requested.'],['future-simple-practice-4','future-simple','Question auxiliary elicited.'],['future-simple-practice-6','to-be','Explicit going to construction, not will.'],['future-simple-practice-10','present-simple','Timetable context; choice of present simple.'],['to-be-g1','to-be','Concordance of am with I.'],['skills-family-card-v2','to-be','Concordance of is with she.'],['skills-home-routine-v3','present-simple','Third-person starts is the elicited form.'],['skills-home-routine-p1','present-simple','Prompt and rubric explicitly require a routine in present simple.'],['skills-daily-schedule-v2','present-simple','Third-person finishes is the elicited form.'],['skills-daily-schedule-p1','present-simple','Rubric explicitly requires comprehensible present forms.'],['skills-event-invitation-v2','verb-patterns','How about + -ing is elicited.']])addTarget(id,form,why);
 const incidental=new Map();
 const focusedTerms=[
 ['skills-family-card-r1','sister','hermana','reading','Kinship recognition is required by the question.'],['skills-family-card-l1','mother','madre','listening','Identify Rita as the mother.'],['skills-family-card-l2','brother','hermano','listening','Context of the age question; not necessary to retrieve the word independently.'],['skills-family-card-v1','sister','hermana','explicit-answer','English lexical target explicitly requested.'],['skills-family-card-v2','aunt','tía','context','Grammar item, aunt is contextual rather than the answer.'],['skills-family-card-p1','sister','hermana','model','Example only; equivalent family relationships allowed.'],['skills-family-card-p1','brother','hermano','model','Example only; equivalent family relationships allowed.'],['skills-family-card-p2','mother','madre','model','Example only; not obligatory.'],['skills-daily-schedule-v1','weekdays','días de lunes a viernes','explicit-meaning','Prompt asks the meaning of weekdays.'],['skills-event-invitation-r2','before Thursday','antes del jueves','explicit-answer','Time limit in the notice and correct option.'],['skills-event-invitation-v1','make it','poder asistir','explicit-meaning','Meaning is requested in arranging a meeting context.'],['skills-event-invitation-p2','see you at the entrance','nos vemos en la entrada','model','Model formula, not required exact wording.'],['skills-event-invitation-p1',"if it rains",'si llueve','model','Example of alternative plan; rubric requires the alternative, not this exact form.'],['skills-project-status-l2','assuming','suponiendo que','listening','Conditional cue in the listening stimulus.']
 ].map(([activityId,term,es,relation,reason])=>{const e=byId.get(activityId);assert.ok(e,activityId);const matches=targets(e.task).filter(([k,text])=>matchTokens(text,term)).map(([k])=>k);assert.ok(matches.length,activityId+' '+term);return {activityId,term,es,relation,reason,fields:matches,dictionaryIds:lexical.filter(c=>norm(c.en)===norm(term)).map(c=>c.id),status:'targeted-assisted-inspection-not-new-card'};});
 const focusedByTask=new Map();for(const f of focusedTerms){if(!focusedByTask.has(f.activityId))focusedByTask.set(f.activityId,[]);focusedByTask.get(f.activityId).push(f);}
 const cardActivities=new Map(lexical.filter(x=>x.activityId).map(x=>[x.activityId,x]));
 const byTheme=new Map(plan.themes.map(t=>[t.id,t]));
 const incidence=new Map(lexical.map(e=>[e.id,[]]));
 const taskAudio=[];
 for(const r of rows){
  const e=byId.get(r.id),t=e.task,fields=targets(t),ga=grammById.get(r.id);
  const hits=lexical.flatMap(c=>{const hitFields=fields.filter(([k,x])=>matchTokens(x,c.en)).map(([k])=>k);return hitFields.length?[{id:c.id,fields:uniq(hitFields),relation:'surface-occurrence-sense-unverified'}]:[];});
  for(const hit of hits)incidence.get(hit.id).push({id:r.id,fields:hit.fields});
  const direct=cardActivities.get(r.id);
  const contextCards=lexical.filter(c=>c.moduleId===r.moduleId&&c.source===e.source).map(c=>c.id);
  const tense=e.task.tense??(e.source==='tenses'?e.moduleId:/^(deep|workshop)-(.+)$/.exec(e.moduleId)?.[2])??null;
  const theme=byTheme.get(r.theme.id),secondary=uniq(hits.map(h=>lexById.get(h.id).editorial.theme)).filter(k=>k!==r.theme.id&&byTheme.has(k));
  const isModelPlayback=e.assessmentMode==='self-rubric'&&(e.source==='everyday'||e.kind==='speaking');
  const audioEvidence={stimulus:typeof t.audio==='string'?t.audio:null,explicit:explicit(t),indexedStimulus:indexed(t.audio),modelIndexMatches:e.assessmentMode==='self-rubric'?indexed(t.answers?.[0]??t.model):[],tts:typeof t.audio==='string'&&!t.audioFiles?'browser-fallback-device-dependent':null,modelPlayback:isModelPlayback?'browser audioButton; indexed match or device-dependent TTS':'not established',acousticReview:'pending'};
  if(r.id==='village-side-eo-pre-a1-u01-l02-3')audioEvidence.explicitModel=['e','i'].map(letter=>({path:batchRoot+'audio/alphabet/'+letter+'-normal.mp3'}));
  if(audioEvidence.stimulus||audioEvidence.explicit.length||audioEvidence.explicitModel||audioEvidence.modelIndexMatches.length)taskAudio.push({id:r.id,...audioEvidence});
  const own=registry.entries.filter(x=>moduleKey(x)===moduleKey(e)&&x.id!==r.id&&x.assessmentMode==='automatic'&&(e.source!=='tenseLabs'||x.task.tense===t.tense));
  const rec=uniq([...((theme?.recover??[]).flatMap(id=>registry.entries.filter(x=>x.moduleId===id&&x.id!==r.id&&x.assessmentMode==='automatic').slice(0,2).map(x=>x.id))),...own.slice(0,2).map(x=>x.id)]);
  const specific=targetEvidence.get(r.id),explicitTense=e.source==='tenseLabs'?t.tense:null;
  if(e.source==='bank'&&!e.moduleId.startsWith('lex-')){
   const englishFields=fields.filter(([k])=>['passage','audio','answer-or-model','model'].includes(k));
   for(const [field,text] of englishFields){for(const token of new Set(soundKey(text).split(' ').filter(x=>/^[a-z]{5,}$/.test(x)))){
    if(lexical.some(c=>soundKey(c.en)===token))continue;
    if(!incidental.has(token))incidental.set(token,{token,activityIds:new Set(),fields:new Set()});const item=incidental.get(token);item.activityIds.add(r.id);item.fields.add(field);
   }}
  }
  r.reconciliation={grammar:{audit:ga??null,form:tense,relation:tense?'explicit-module-or-lab-target':ga?'selected-grammar-practice':'suggested-or-pending',necessary:specific?[{id:specific.grammar,evidence:specific.why}]:[],explicitLabTarget:explicitTense,suggested:r.grammar.moduleIds,limitation:'Form/module labels do not establish every item prerequisite.'},
   vocabulary:{directTarget:direct?{id:direct.id,relation:'explicit-canonical-lexical-answer'}:null,necessary:direct?[{id:direct.id,basis:'lexical answer target, not proof of prerequisite mastery'}]:[],focusedIncidental:focusedByTask.get(r.id)??[],modulePreparation:contextCards,themePreparation:r.vocabulary.basis==='suggested-theme-domain'?r.vocabulary.items:[],surfaceMatches:hits,expressions:hits.filter(h=>exprIds.has(h.id)).map(h=>h.id),incidentalReview:'Surface matches are not sense matches; unmatched tokens not automatically gaps.'},
   secondaryThemes:secondary.map(id=>({id,relation:'lexical-surface-association-not-objective'})),complementarySkills:[],complementarySkillStatus:'pending item-specific validation; no automatic inference from response format',situation:{theme:r.theme.id,goal:r.objective.moduleGoal,scope:'module-context-not-independent-performance'},
   pronunciation:{module:e.moduleId.startsWith('pronunciation-')?e.moduleId:null,related:tense==='present-simple'?['pronunciation-endings-plural']:tense==='past-simple'?['pronunciation-endings-past']:[],basis:'suggested-practice-not-verified-prerequisite',audio:audioEvidence},
   recovery:{ids:rec,basis:'nonblocking-theme-anchors-and-same-module-controlled-practice-not-adaptive-ranking',status:rec.length?'suggested':'pending-specific-recovery'},review:'item-specific demand and incidental vocabulary still pending except explicit targets'};
  for(const id of [...r.reconciliation.grammar.suggested,...r.reconciliation.pronunciation.related])assert.ok(moduleIds.has(id),id);
  for(const id of rec)assert.ok(byId.has(id),id);
 }
 const lexicalCoverage=lexical.map(e=>({...e,occurrences:incidence.get(e.id),occurrenceLimitation:'literal normalized token sequence; no sense or necessity inference'}));
 const themeGaps={identity:'Confirmación real con interlocutor; reconocimiento y modelos no prueban conversación espontánea.',relations:'Parentesco incidental en family-card; poca recepción/producción y ninguna interacción o mediación identificada.',routines:'Faltan intercambio imprevisible y mediación; reutilizar preguntas de rutina en producción guiada.',shopping:'Pedidos simulados y comprensión; no se ha identificado mediación independiente.',work:'Coordinación y plazos: falta observación de conversación real y colaboración.',travel:'Avisos y cambios: recepción amplia; falta respuesta espontánea a imprevistos.',health:'Citas y síntomas sencillos; confirmar comprensión con interlocutor, sin consejos médicos.',past:'Predomina práctica de forma; faltan narraciones e interacción reales observadas.',future:'Solo cuatro recepciones y una interacción guiada identificadas; priorizar invitación y acuerdo frente a repetición de will.',argument:'Mayor variedad, pero síntesis y negociación permanecen simuladas/autoevaluadas.'};
 const integratedThemes=plan.themes.map(t=>({...t,firstContact:t.id==='identity'?'Alphabet/letters and first greetings share identity; health remains separate.':null,theoryModules:t.anchors,coreForms:t.tenses.filter(x=>['present-simple','past-simple','future-simple'].includes(x)),additionalForms:t.tenses.filter(x=>!['present-simple','past-simple','future-simple'].includes(x)),pronunciationRelated:t.id==='identity'?['alphabet-phonics','pronunciation-short-long-i','pronunciation-initial-consonants']:t.id==='routines'?['pronunciation-endings-plural']:t.id==='past'?['pronunciation-endings-past']:[],recoveryIds:uniq(t.recover.flatMap(id=>registry.entries.filter(x=>x.moduleId===id&&x.assessmentMode==='automatic').map(x=>x.id))),controlledIds:rows.filter(r=>r.theme.id===t.id&&r.assessment.mode==='automatic').map(r=>r.id),selfRubricIds:rows.filter(r=>r.theme.id===t.id&&r.assessment.mode==='self-rubric').map(r=>r.id),evidence:{representativeReferences:rows.filter(r=>r.theme.id===t.id&&r.cefr.status==='representative-reviewed').map(r=>r.id),learnerEvidence:'not-collected',gap:themeGaps[t.id]},taskIds:rows.filter(r=>r.theme.id===t.id).map(r=>r.id),lexicalIds:lexical.filter(e=>e.editorial.theme===t.id).map(e=>e.id),expressions:expressions.filter(e=>e.theme===t.id).map(e=>e.id),sceneExpressions:everyday.filter(x=>rows.some(r=>r.moduleId===x.moduleId&&r.theme.id===t.id)).map(e=>e.id),grammarEssential:t.grammar.filter(id=>['alphabet-phonics','to-be','pronouns','sentence-order','numbers-dates-time','nouns-plurals','articles-determiners','auxiliaries-short-answers','prepositions','modals','questions-there-have','writing-basics'].includes(id)),grammarComplementary:t.grammar.filter(id=>!['alphabet-phonics','to-be','pronouns','sentence-order','numbers-dates-time','nouns-plurals','articles-determiners','auxiliaries-short-answers','prepositions','modals','questions-there-have','writing-basics'].includes(id)),practiceByMode:Object.fromEntries(['language-support','reception','production','interaction','mediation'].map(mode=>[mode,rows.filter(r=>r.theme.id===t.id&&r.communicativeMode.mode===mode).map(r=>r.id)]))}));
 const proposalTargets=[['kingdom-timetable@2','lex-travel-landmarks-01'],['eo-pre-a1-u02-l03-v04','eo-pre-a1-u03-l01-v09'],['eo-pre-a1-u02-l03-v09','lex-basic-descriptions-06','irregular:light'],['irregular:write'],['be','get','hang','lay','lie','read','shine','show','fit','light','prove'].map(x=>'irregular:'+x),['irregular:be','irregular:get'],['lex-travel-phrasals-03','lex-travel-phrasals-04','lex-travel-phrasals-05','lex-travel-phrasals-06','lex-travel-phrasals-07'],['lex-formal-register-08'],['pronunciation-short-long-i-l7'],['pronunciation-endings-plural','pronunciation-endings-past'],lexical.filter(x=>x.activityId).map(x=>x.activityId),lexical.map(x=>x.id)];
 const sourceValue=id=>id.startsWith('irregular:')?irregularVerbs.find(x=>x.id===id.slice(10)):lexById.get(id)??byId.get(id)?.task??(moduleIds.has(id)?{moduleId:id,activityIds:registry.entries.filter(x=>x.moduleId===id).map(x=>x.id)}:null);
 for(const list of proposalTargets)for(const id of list)assert.ok(sourceValue(id),'Proposal target '+id);
 const allProposals=[
 ...proposals.map(p=>({...p,source:'R3.0/1',severity:p.id.endsWith('002')?'P3':'P3',severityReason:'Prompt/rubric consistency; no demonstrated persistence failure',owner:'02/01',authorization:'pending-specific-approval',evidence:'frozen before value checked by original generator'})),
 ...grammarProposals.map(([key,before,after,reason,test])=>{const [id,taskId]=key.split(' / ');assert.ok(byId.has(taskId),taskId);return {id,taskId,before,after,reason,test,source:'R3.2',severity:id.endsWith('003')?'editorial':'P3',severityReason:'Potential ambiguity or near repetition; no measured learner harm',owner:'03/01',authorization:'pending-specific-approval',evidence:byId.get(taskId).task,impact:{evaluation:id.endsWith('003')?'answer key changes; separate approved rebaseline':'prompt/feedback changes, key remains',history:'historical attempts retained; no regrading',audio:'no task-specific audio change proposed',persistence:'unchanged ID/XP/save keys'}};}),
 ...Array.from({length:12},(_,i)=>{const id='R33-PROP-'+String(i+1).padStart(3,'0'),part=section(v,'## 7–8.','## 9.').split(new RegExp(id+':'))[1];assert.ok(part,id);const description=part.split(/R33-PROP-\d{3}:|\n/)[0].trim().replace(/[- ]+$/,'');return {id,source:'R3.3',targets:proposalTargets[i],description,before:proposalTargets[i].length>20?{scope:proposalTargets[i],reference:'R34_LEXICAL_COVERAGE.jsonl / canonical registry'}:proposalTargets[i].map(id=>({id,sourceValue:sourceValue(id)})),after:description,evidence:'R3.3 proposal text; targets resolved; not applied',severity:'editorial',severityReason:'Sense, support, audit or presentation proposal; no reproduced blocking failure',owner:'05/01',authorization:'pending-review-or-specific-approval',impact:'No changes to frozen cards/answers, history, audio or keys; verify before any authorized edit',test:'Resolve targets and review contextual meaning; rerun vocabulary/irregular and save tests if approved'};})
 ];
 assert.equal(allProposals.length,17);assert.equal(uniq(allProposals.map(x=>x.id)).length,17);
 const graphNodes=new Map();const addNode=(id,kind,requires)=>{assert.ok(!graphNodes.has(id),id);graphNodes.set(id,{id,kind,requires:uniq(requires)});};
 for(const t of plan.themes)addNode('theme:'+t.id,'theme',t.requires.map(x=>'theme:'+x));
 for(const t of [...language.grammar,...language.tenses])addNode('language:'+t.id,'language',t.requires.map(x=>'language:'+x));
 for(const [k,entries] of modules){const refs=uniq(entries.flatMap(e=>e.prerequisites??[]));const deps=refs.map(id=>{const match=[...modules.keys()].filter(k=>k===('legacy:'+id)||k===('batch01:'+id));assert.equal(match.length,1,id);return 'module:'+match[0];});addNode('module:'+k,'module',deps);}
 for(const c of lexical)addNode('lex:'+c.id,'lexical-card',c.editorial.prerequisiteThemes.map(x=>'theme:'+x));
 const done=new Set(),visiting=new Set();function visit(id){assert.ok(graphNodes.has(id),'Unknown dependency '+id);assert.ok(!visiting.has(id),'Cycle '+id);if(done.has(id))return;visiting.add(id);for(const d of graphNodes.get(id).requires)visit(d);visiting.delete(id);done.add(id);}for(const id of graphNodes.keys())visit(id);
 const graph={status:'nonblocking-editorial-and-source-declarations-separate-from-runtime',nodes:[...graphNodes.values()],sourceDeclaredModuleEdges:[...graphNodes.values()].filter(n=>n.kind==='module').reduce((n,x)=>n+x.requires.length,0),suggestedLinks:integratedThemes.map(t=>({theme:t.id,languageModules:t.grammar,forms:t.tenses,anchors:t.anchors,recover:t.recover})),cycles:0,invalidReferences:0};
 assert.ok(rows.every(r=>r.reconciliation.recovery.ids.length));
 assert.equal(rejected.length,0,'Invalid shorthand anchors');
 assert.equal(batchTextMatches.filter(x=>x.textExact).length,48);
 for(const t of integratedThemes){assert.ok(t.recoveryIds.length);for(const id of t.pronunciationRelated)assert.ok(moduleIds.has(id),id);assert.equal(t.controlledIds.length+t.selfRubricIds.length,t.taskIds.length);}
 const expressionOverlap=everyday.flatMap(s=>expressions.filter(e=>norm(e.text)===norm(s.text)).map(e=>({sceneId:s.id,dictionaryId:e.id,relation:'exact-normalized-string-not-sense-equivalence'})));
 const irregularOverlap=irregular.flatMap(v=>lexical.filter(c=>norm(c.en)===norm(v.id)).map(c=>({irregularId:v.id,lexicalId:c.id,relation:'same-surface-base-not-merge'})));
 const byMode=mode=>rows.filter(r=>r.communicativeMode.mode===mode).length;
 const summary={activities:rows.length,grammarSelection:familyCounts,grammarDedicated:dedicated.length,grammarMixed:538-dedicated.length,lexical:lexical.length,irregular:irregular.length,irregularCore:75,expressions:expressions.length,sceneExpressions:everyday.length,homographs,expressionOverlap,irregularOverlap,phonology:{modules:uniq(pronunciation.map(e=>e.moduleId)).length,perception:96,production:24},audio:{files:audioFiles.length,main:294,batch:100,mainReferences:299,aliases:5,lexicalWithIndex:lexical.filter(e=>e.audio.length).length,irregularButtonsWithIndex:irregular.flatMap(e=>e.audio).filter(e=>e.files.length).length,phonologyStimuliWithIndex:pronunciation.filter(e=>indexed(e.task.audio).length).length,sceneExpressionsWithIndex:everyday.filter(e=>e.audio.length).length},directLexicalTargets:rows.filter(r=>r.reconciliation.vocabulary.directTarget).length,rowsWithSurfaceMatches:rows.filter(r=>r.reconciliation.vocabulary.surfaceMatches.length).length,bankMixedRowsWithSurfaceMatches:rows.filter(r=>r.source==='bank'&&!r.moduleId.startsWith('lex-')&&r.reconciliation.vocabulary.surfaceMatches.length).length,rowsWithoutSurfaceMatches:rows.filter(r=>!r.reconciliation.vocabulary.surfaceMatches.length).length,rowsWithoutSpecificNecessaryLexicon:rows.filter(r=>!r.reconciliation.vocabulary.necessary.length).length,rowsWithoutSpecificNecessaryGrammar:rows.filter(r=>!r.reconciliation.grammar.necessary.length).length,rowsWithoutRecovery:rows.filter(r=>!r.reconciliation.recovery.ids.length).length,orphanModules:[...modules.keys()].filter(k=>!rows.some(r=>moduleKey(r)===k&&r.theme.id!==null)),excludedShorthand:rejected,batchTextMatches:{total:batchTextMatches.length,exact:batchTextMatches.filter(x=>x.textExact).length},incidentalTokens:incidental.size,focusedIncidental:focusedTerms.length,graphNodes:graph.nodes.length,sourceDeclaredModuleEdges:graph.sourceDeclaredModuleEdges,proposalCount:allProposals.length,modes:Object.fromEntries(['language-support','reception','production','interaction','mediation'].map(m=>[m,byMode(m)]))};
 assert.equal(summary.directLexicalTargets,384);assert.equal(summary.orphanModules.length,0);assert.equal(summary.audio.lexicalWithIndex,43);assert.equal(summary.audio.irregularButtonsWithIndex,0);assert.equal(summary.audio.phonologyStimuliWithIndex,0);assert.equal(summary.audio.sceneExpressionsWithIndex,0);
 assert.equal(rows.filter(r=>r.theme.id===null).length,0);
 const grammarVocabulary=rows.map(r=>({id:r.id,source:r.source,moduleId:r.moduleId,grammar:r.reconciliation.grammar,vocabulary:r.reconciliation.vocabulary}));
 const incidentalCandidates=[...incidental.values()].map(x=>({token:x.token,activityIds:[...x.activityIds],fields:[...x.fields],status:'candidate-surface-form-not-lemmatized-or-sense-validated'})).sort((a,b)=>b.activityIds.length-a.activityIds.length||a.token.localeCompare(b.token));
 return {summary,grammarVocabulary,lexicalCoverage,irregular,expressions,everyday,audioFiles,taskAudio,batchTextMatches,tensePlan,sessions,integratedThemes,allProposals,incidentalCandidates,focusedTerms,graph};
}
