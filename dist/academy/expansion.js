import {loadBatchJson as json} from './batch-data.mjs';
import {questIds,questPlace,questSession,questTasks,questPolicy,questDone} from './village-quest-model.mjs';
import {main,esc,crumb,bar,toast} from '../common.js';
import {state,save} from '../store.js';
import {lessons as legacyLessons} from '../curriculum.js';
import {audioButton} from '../sound.js';
import {mountSpeakingRecorder,clearSpeakingRecorder} from './speaking-recorder.js';
import {passAssessment,nextReview,shuffledChoices} from './expansion-model.mjs';
import {activityRecordStatus,writeScopedRecord,mergeTaskRecord,mergeRichSession,mergeReviewRecord} from '../learning/learning-records.mjs';
import {assessActivity} from '../learning/assessment-engine.mjs';
const ROOT='./curriculum/expansion/batch-01/';
const ns='curriculumBatch01';
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const asObject=v=>object(v)?v:{};
const read=(scope=ns)=>asObject(state.learning?.[scope]);
function write(area,id,value,scope=ns){
 writeScopedRecord(state,scope,area,id,value);
 if(!save())throw Error('No se pudo persistir el resultado; exporta tu partida.');
}
const rec=(area,id,scope=ns)=>read(scope)[area]?.[id];
const a=(route,label)=>'<a class="btn outline" href="#'+esc(route)+'">'+esc(label)+'</a>';
const p=(title,body)=>'<section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';
const ul=items=>'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
const wrap=(title,html,eyebrow='English Foundations · Lote 01')=>{main().innerHTML='<div class="page-wrap thematic-academy">'+crumb(title,'Academia','academia')+'<div class="page-heading"><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1></div>'+html+'</div>';main().querySelector('.thematic-academy')?.addEventListener('play',e=>{if(e.target instanceof HTMLAudioElement)main().querySelectorAll('audio').forEach(el=>{if(el!==e.target)el.pause();});},true);};
let nonce=0;
function pauseMedia(){clearSpeakingRecorder();main()?.querySelectorAll('audio').forEach(el=>{el.pause();});}
export function leaveExpansion(){nonce++;pauseMedia();}
function audio(path,label){if(!/^audio\/(?:alphabet\/)?[a-z0-9-]+\.mp3$/.test(path??''))return '<p>Audio no disponible.</p>';return '<label>'+esc(label)+'</label><audio aria-label="'+esc(label)+'" controls preload="none" src="'+esc(ROOT+path)+'"></audio>';}
function bilingual(ex){return ex.map(x=>'<div class="example"><div><strong lang="en">'+esc(x.en)+'</strong><small>'+esc(x.es)+'</small></div>'+audioButton(x.en)+'</div>').join('');}
const wordKey=w=>w.en.toLocaleLowerCase('en').trim()+'\u0000'+w.es.toLocaleLowerCase('es').trim();
const legacyPairs=new Set(legacyLessons.flatMap(l=>l.words.map(wordKey)));
const wordFor=w=>w[state.locale]||w.en;
const variants=w=>w.gb&&w.us&&w.gb!==w.us?'<small>UK: '+esc(w.gb)+' · US: '+esc(w.us)+'</small>':'';
const status=id=>rec('sessions',id)?.passed===true?'Autoevaluación superada':rec('sessions',id)?'En práctica':'No iniciado';
function catalogList(c,filter){
 const items=c.lessons.filter(filter);
 return items.length?'<div class="lesson-list">'+items.map(l=>'<a class="lesson-row" href="#expansion/'+esc(l.id)+'"><span class="row-number">'+(rec('sessions',l.id+'-check')?.passed?'✓':'→')+'</span><span><strong>'+esc(l.title)+'</strong><small>Etapa '+l.stage+' · '+esc(l.topics.join(' / '))+'</small></span></a>').join('')+'</div>':'<p>No hay lecciones nuevas en esta selección.</p>';
}
export async function expansion(id='',mode=''){
 const token=++nonce;wrap('Cargando recursos','<p role="status">Abriendo el currículo…</p>');
 try{
  const c=await json('catalog.json');if(token!==nonce)return;
  if(c.batchId!=='eo-batch-01'||!Array.isArray(c.lessons)||!Array.isArray(c.assessments))throw Error('Catálogo incompatible.');
  if(id==='vocabulario'||id==='repaso'){const words=await json('vocabulary.json');if(token!==nonce)return;return id==='vocabulario'?vocabulary(words):review(words);}
  if(id==='evaluaciones'){wrap('Evaluaciones de unidad',p('Comprueba lo aprendido',c.assessments.map(x=>'<div class="example"><div><b>'+esc(x.title)+'</b><small>'+esc(status(x.id))+'</small></div>'+a('expansion/'+x.id,'Empezar')+'</div>').join(''))+a('expansion','Volver al lote'));return;}
  if(id.startsWith('topic-')||id.startsWith('stage-')){const key=id.slice(id.indexOf('-')+1);wrap('Lecciones relacionadas',catalogList(c,l=>id.startsWith('stage-')?l.stage===Number(key):l.topics.includes(key))+a('expansion','Todas las lecciones del lote'));return;}
  if(id==='misiones'){const entries=await Promise.all(c.lessons.filter(l=>questIds.includes(l.id)&&(!mode||questPlace(l.id)===mode)).map(l=>json(l.path)));if(token!==nonce)return;wrap('Encargos de la aldea',p('Misiones secundarias','<p>Ayuda a Lina y Milo. Cada encargo tiene tres pasos; la recompensa es una insignia de aprendizaje independiente de la campaña y sus XP. Puedes repetirlos sin penalización.</p>'+entries.map(l=>'<article class="example"><div><h3>'+esc(l.quest.title)+'</h3><p>'+esc(l.quest.npc)+' · '+esc(l.quest.contextEs)+'</p><small>'+esc(questDone(read().sessions,l.id)?'Insignia conseguida: '+l.quest.reward.label:'Pendiente')+'</small></div>'+a('expansion/'+l.id+'/mision','Aceptar encargo')+a('expansion/'+l.id,'Estudiar')+'</article>').join(''))+a('aventura','Volver a la plaza'));return;}
  const entry=c.lessons.find(x=>x.id===id)||c.assessments.find(x=>x.id===id);
  if(entry){
   const data=await json(entry.path);if(token!==nonce)return;
   if(data.id!==id)throw Error('Identificador curricular no coincide.');
   if(c.assessments.includes(entry))return run(data.tasks,data.title,data.id,'expansion/evaluaciones',data.pass);
   if(mode==='mision'&&questIds.includes(id))return run(questTasks(id),data.quest.title,questSession(id),'expansion/misiones',questPolicy(id),data.quest);
   if(mode==='practica')return run(data.tasks,data.title+' · práctica',id+'-practice','expansion/'+id);
   if(mode==='comprobar')return run(data.assessment.tasks,data.title+' · comprobación',data.assessment.id,'expansion/'+id,data.assessment.pass);
   return showLesson(data);
  }
  wrap('English Foundations — Lote 01',p('Seis lecciones','<p>Alfabeto, deletreo, números, colores, artículos y demostrativos. Acceso libre; las recomendaciones no bloquean la navegación.</p>'+catalogList(c,()=>true))+p('Práctica complementaria',a('expansion/evaluaciones','Evaluaciones de unidad')+a('expansion/vocabulario','Vocabulario del lote')+a('expansion/repaso','Repasar fichas')+a('expansion/misiones','Encargos de la aldea')));
 }catch(error){if(token!==nonce)return;wrap('Recurso no disponible','<p role="alert">'+esc(error.message)+'</p>'+a('academia','Volver a la academia'));}
}
function showLesson(l){
 const theory=l.theory.map(t=>'<article><h3>'+esc(t.title)+'</h3><p>'+esc(t.explanationEs)+'</p></article>').join('');
 const words=l.words.map(w=>'<div class="example"><div><strong lang="en">'+esc(wordFor(w))+'</strong><small>'+esc(w.es)+'</small>'+variants(w)+'<small>'+esc(w.example)+' — '+esc(w.exampleEs)+'</small></div>'+audioButton(wordFor(w))+'</div>').join('');
 const quest=l.quest?'<h3>'+esc(l.quest.title)+'</h3><p>'+esc(l.quest.contextEs)+'</p><p>'+esc(l.quest.objective)+'</p>'+a('expansion/'+l.id+'/mision','Aceptar encargo en la aldea'):'';
 let alphabet='';
 if(l.alphabetAudio?.length){alphabet=p('Escucha el alfabeto','<p>Grabaciones sintéticas de referencia (en-US), pendientes de revisión humana.</p><label for="alphabet-letter">Letra</label><select id="alphabet-letter">'+[...new Set(l.alphabetAudio.map(x=>x.letter))].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select><div id="alphabet-player"></div>');}
 wrap(l.title,p('Objetivos','<p>'+esc(l.goal)+'</p>'+ul(l.objectives)+'<p>Duración orientativa: '+esc(l.durationMinutes)+' min. Prerrequisitos sugeridos: '+esc(l.prerequisites.join(', '))+'</p>')+p('Teoría',theory)+alphabet+p('Ejemplos bilingües',bilingual(l.examples))+p('Vocabulario',words)+p('Practica','<p>'+l.tasks.length+' actividades de distintos tipos.</p>'+a('expansion/'+l.id+'/practica','Empezar práctica')+a('expansion/'+l.id+'/comprobar','Comprueba tu comprensión')+'<p>'+esc(status(l.assessment.id))+'</p>')+p('Aventura',quest)+a('expansion','Volver a las lecciones'));
 if(alphabet){const select=document.querySelector('#alphabet-letter'),target=document.querySelector('#alphabet-player');const render=()=>{target.querySelectorAll('audio').forEach(el=>el.pause());target.innerHTML=l.alphabetAudio.filter(x=>x.letter===select.value).map(x=>audio(x.path,x.mode==='normal'?'Velocidad normal':'Velocidad lenta')).join('');};select.onchange=render;render();}
}
export function runCurriculumPractice(tasks,title,sessionId,back){return run(tasks,title,sessionId,back,null,null,'curriculumBank');}
export function runCurriculumAssessment(tasks,title,sessionId,back,policy){return run(tasks,title,sessionId,back,policy,null,'curriculumBank');}
export function runGuidedControlledItem(task, source, title, back, guided) {
 if (!['batch01','sideQuests','bank'].includes(source) || task.grading==='human_or_self_rubric') throw Error('Actividad no disponible.');
 return run([task],title,'',back,null,null,source==='bank'?'curriculumBank':ns,guided);
}
function run(tasks,title,sessionId,back,policy=null,quest=null,scope=ns,guided=null){
 const show=(title,html)=>wrap(title,html,scope===ns?'English Foundations · Lote 01':'English Curriculum · Practice Library');
 const getRecord=(area,id)=>rec(area,id,scope),setRecord=(area,id,value)=>write(area,id,value,scope);
 let index=0,done=false,incompatibleEvidence=false,totals={autoCorrect:0,autoTotal:0,manualMet:0,manualTotal:0};
 const checkpoint=scope==='curriculumBank'&&sessionId.startsWith('checkpoint-')&&!!policy,skillResults={};
 if(!tasks.length){show(title,'<p>No hay actividades.</p>'+a(back,'Volver'));return;}
 const advance=()=>{index++;if(index===tasks.length)finish();else draw();};
 function finish(){
  if(done)return;done=true;pauseMedia();
  const passed=policy?passAssessment(policy,totals,tasks.filter(t=>t.grading==='human_or_self_rubric').length):false;
  const previous=getRecord('sessions',sessionId);
  let notice='',saved=false;
  try{if(incompatibleEvidence)throw Error('No se guardó la sesión: contiene evidencias incompatibles. Conserva tu partida o recupera una copia anterior.');setRecord('sessions',sessionId,mergeRichSession(previous,totals,passed,checkpoint?skillResults:undefined));saved=true;}catch(e){notice='<p role="alert">'+esc(e.message)+'</p>';}
  const names={reading:'Reading',listening:'Listening',grammar:'Gramática',vocabulary:'Vocabulario',writing:'Writing',speaking:'Speaking'};
  const diagnostic=checkpoint?'<section aria-labelledby="checkpoint-diagnostic"><h3 id="checkpoint-diagnostic">Resultado por destreza en esta sesión</h3><ul>'+Object.entries(skillResults).map(([skill,r])=>'<li>'+esc(names[skill]||skill)+': '+r.met+'/'+r.total+(r.manual?' · autoevaluación':' · controladas')+(r.met===0?' · requiere refuerzo':'')+'</li>').join('')+'</ul><p>El umbral global no compensa la falta de evidencia en una destreza. Repasa las áreas con dificultades antes de avanzar; no es una acreditación MCER.</p>'+a('banco/itinerario','Volver al itinerario recomendado')+'</section>':'';
  show(title,p('Resultados','<p>Respuestas controladas: '+totals.autoCorrect+' / '+totals.autoTotal+'</p><p>Criterios de producción autoevaluados: '+totals.manualMet+' / '+totals.manualTotal+' tareas completas.</p>'+(policy?'<p><b>'+(passed?(checkpoint?'Umbral global alcanzado':'Autoevaluación superada'):'Necesitas reforzar algunos criterios')+'</b></p><p>El resultado manual es declarado por el estudiante, no una calificación fonética o semántica automática.</p>':'<p>Práctica finalizada; no equivale a dominio certificado.</p>')+(quest?'<p>'+esc(passed&&saved?'Insignia conseguida: '+quest.reward.label:'Puedes repetir el encargo. '+quest.failureRecovery)+'</p>'+a('aventura','Volver a la plaza'):'')+diagnostic+notice+a(back,'Volver')+'<button class="btn primary" id="batch-again">Repetir</button>'));
  const resultsHeading=main().querySelector('h2');if(resultsHeading){resultsHeading.tabIndex=-1;resultsHeading.focus();}
  document.querySelector('#batch-again').onclick=()=>run(tasks,title,sessionId,back,policy,quest,scope);
 }
 function draw(){
  pauseMedia();const t=tasks[index],manual=t.grading==='human_or_self_rubric';let chosen=[],input='';
  const opts=shuffledChoices(t.options??[]);
  if(manual){input=(t.kind==='writing'?'<label for="manual-text">Tu texto (no se guarda)</label><textarea id="manual-text" required rows="5" maxlength="4000" lang="en"></textarea>':'<p>Realiza la producción en voz alta. Puedes pedir a otra persona que te escuche o usar una grabadora externa.</p>')+'<label><input type="checkbox" id="attempted" required> He realizado mi intento antes de consultar el modelo.</label>';}
  else if(opts.length){input='<div class="answers" role="radiogroup" aria-labelledby="batch-prompt">'+opts.map(x=>'<label><input name="answer" type="radio" value="'+esc(x)+'" required><span>'+esc(x)+'</span></label>').join('')+'</div>';}
  else if(t.grading==='all_pairs'){input=t.leftItems.map((left,i)=>'<label for="match-'+i+'">'+esc(left)+'</label><select id="match-'+i+'" required><option value="">Selecciona</option>'+t.rightOptions.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select>').join('');}
  else if(t.grading==='token_sequence'){input='<p>Selecciona las fichas en el orden correcto.</p><div id="batch-tokens" class="actions">'+t.tokens.map((x,i)=>'<button type="button" class="btn outline" data-token="'+i+'">'+esc(x)+'</button>').join('')+'</div><p id="chosen" role="status" aria-atomic="true"></p><button type="button" id="clear-tokens" class="text-btn">Reiniciar orden</button>';}
  else {input='<label for="batch-answer">Escribe en inglés</label><input id="batch-answer" lang="en" required autocomplete="off" autocapitalize="off" spellcheck="false">';}
  const listening=t.kind==='listen'?'<div class="batch-audio">'+(t.audioFiles?audio(t.audioFiles.normal,'Velocidad normal')+audio(t.audioFiles.slow,'Velocidad lenta'):audioButton(t.audio)+audioButton(t.audio,true))+'</div>':'';
  const passage=t.passage?'<section class="panel" aria-labelledby="batch-source-heading"><h3 id="batch-source-heading">'+(manual?'Texto de referencia':'Texto de lectura')+'</h3><div lang="en" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(t.passage)+'</div></section>':'';
  const modeLabel=guided?'Sesión guiada':esc(t.kind);
  show(title,'<article class="panel exercise"><div class="line-info"><span>'+modeLabel+'</span><b>'+(guided?guided.position:index+1)+' / '+(guided?.total??tasks.length)+'</b></div>'+bar(guided?guided.position-1:index,guided?.total??tasks.length)+'<h2 id="batch-prompt" tabindex="-1">'+esc(t.prompt)+'</h2>' +passage+(t.supportEs?'<p>'+esc(t.supportEs)+'</p>':'')+listening+'<form id="batch-form">'+input+(!policy?'<details class="hint"><summary>Ver pista</summary>'+esc(t.hint)+'</details>':'')+'<button class="btn primary" type="submit">'+(manual?'Revisar con rúbrica':'Comprobar respuesta')+'</button></form>'+(manual&&t.kind==='speaking'?'<div id="speaking-recorder"></div>':'')+'<div id="batch-feedback" aria-live="polite"></div></article>');
  if(manual&&t.kind==='speaking')mountSpeakingRecorder(document.querySelector('#speaking-recorder'));
  document.querySelector('#batch-prompt').focus();const form=document.querySelector('#batch-form'),feedback=document.querySelector('#batch-feedback');
  if(t.grading==='token_sequence'){
   const redraw=()=>{document.querySelector('#chosen').textContent=chosen.map(i=>t.tokens[i]).join(' ');form.querySelectorAll('[data-token]').forEach(b=>b.disabled=chosen.includes(Number(b.dataset.token)));};
   form.querySelectorAll('[data-token]').forEach(b=>b.onclick=()=>{chosen.push(Number(b.dataset.token));redraw();(form.querySelector('[data-token]:not(:disabled)')||document.querySelector('#clear-tokens')).focus();});
   document.querySelector('#clear-tokens').onclick=()=>{chosen=[];redraw();form.querySelector('[data-token]:not(:disabled)')?.focus();};redraw();
  }
  let answered=false;
  const record=(ok,manualMode)=>{
   if(manualMode){totals.manualTotal++;if(ok)totals.manualMet++;}else{totals.autoTotal++;if(ok)totals.autoCorrect++;}
   if(checkpoint){const s=skillResults[t.skill]??={total:0,met:0,manual:manualMode};s.total++;if(ok)s.met++;}
   let warning='';try{if(scope==='curriculumBank'&&activityRecordStatus(state,{id:t.id,source:'bank',assessmentMode:manualMode?'self-rubric':'automatic'}).status==='incompatible'){incompatibleEvidence=true;throw Error('Evidencia incompatible; no se guardó el intento. Exporta tu partida o recupera una copia anterior.');}setRecord('tasks',t.id,mergeTaskRecord(getRecord('tasks',t.id),ok,manualMode));}catch(e){warning='<p role="alert">'+esc(e.message)+'</p>';}
   return warning;
  };
  const showNext=html=>{feedback.innerHTML=html+'<button class="btn primary" id="batch-next">'+(guided?guided.nextLabel:index===tasks.length-1?'Ver resultado':'Continuar')+'</button>';const b=document.querySelector('#batch-next'),summary=feedback.querySelector('.feedback strong');if(summary){summary.tabIndex=-1;summary.focus();}else b.focus();b.onclick=()=>{if(b.disabled)return;b.disabled=true;if(guided)guided.next();else advance();};};
  form.onsubmit=e=>{
   e.preventDefault();if(answered)return;
   let response;
   if(!manual){
    if(opts.length)response=new FormData(form).get('answer');
    else if(t.grading==='all_pairs')response=Object.fromEntries(t.leftItems.map((x,i)=>[x,document.querySelector('#match-'+i).value]));
    else if(t.grading==='token_sequence'){if(chosen.length!==t.tokens.length){toast('Ordena todas las fichas antes de comprobar.');return;}response=chosen.map(i=>t.tokens[i]);}
    else response=document.querySelector('#batch-answer').value;
   }
   if(manual&&t.kind==='writing'&&!document.querySelector('#manual-text').value.trim()){toast('Escribe tu intento antes de revisar.');return;}
   if(manual&&t.kind==='speaking')document.querySelector('#record-stop')?.click();
   answered=true;form.querySelectorAll('input,select,button,textarea').forEach(el=>el.disabled=true);
   if(manual){
    feedback.innerHTML='<div class="feedback"><h3 id="rubric-model" tabindex="-1">Modelo de referencia</h3><p lang="en">'+esc(t.answers[0])+'</p>'+(t.kind==='speaking'?(t.answers[0]==='E / I'?audio('audio/alphabet/e-normal.mp3','E')+audio('audio/alphabet/i-normal.mp3','I'):audioButton(t.answers[0])):'')+'<p>'+esc(t.why)+'</p><p>'+esc(t.feedback)+'</p><p>Alternativas: '+esc(t.acceptedAlternatives?.length?t.acceptedAlternatives.join(' · '):'Otras respuestas pueden ser válidas si cumplen los criterios de la rúbrica.')+'</p></div><form id="rubric-form" aria-labelledby="rubric-heading"><h3 id="rubric-heading">Autoevaluación</h3><p>Marca solo los criterios que realmente cumple tu intento. Esta rúbrica no comprueba el contenido automáticamente.</p>'+t.rubric.map((c,i)=>'<label><input type="checkbox" name="criterion" value="'+i+'"> '+esc(c.criterion)+' ('+c.points+')</label>').join('')+'<button class="btn primary" type="submit">Guardar autoevaluación</button></form>';
    const rubric=document.querySelector('#rubric-form');document.querySelector('#rubric-model').focus();let submitted=false;
    rubric.onsubmit=ev=>{ev.preventDefault();if(submitted)return;submitted=true;const r=assessActivity(t,new FormData(rubric).getAll('criterion').map(Number),'self-rubric');const warning=record(r.met,true);showNext('<div class="feedback '+(r.met?'good':'retry')+'"><strong>Autoevaluación: '+r.points+' / '+r.max+'</strong><p>'+esc(t.feedback)+'</p></div>'+warning);};return;
   }
   const evaluateAndRecord=guard=>{
    const ok=assessActivity(t,response,'controlled').met;
    guard?.();
    const warning=record(ok,false);
    return {ok,persisted:!warning,warning};
   };
   if(guided)void guided.submit(evaluateAndRecord,showFeedback);
   else showFeedback(evaluateAndRecord());
  };
  function showFeedback({ok,warning}){
   const answer=t.answers[0];
   const shown=Array.isArray(answer)?answer.join(' '):typeof answer==='object'?Object.entries(answer).map(([k,v])=>k+' → '+v).join(' · '):answer;
   const detail=guided && t.why===t.feedback?'':'<p>'+esc(t.feedback)+'</p>';
   showNext('<div class="feedback '+(ok?'good':'retry')+'"><strong>'+(ok?'Respuesta correcta':'Repasa este concepto')+'</strong><p>Respuesta: '+esc(shown)+'</p><p>'+esc(t.why)+'</p>'+detail+(t.audio?'<p lang="en">'+esc(t.audio)+'</p>':'')+'</div>'+warning);
  }
 }
 draw();
}
function vocabulary(words){
 const seen=new Set(legacyPairs),unique=words.filter(w=>{const k=wordKey(w);if(seen.has(k))return false;seen.add(k);return true;});
 wrap('Vocabulario del lote',p('Diccionario complementario','<p>Índice derivado de las seis lecciones originales. Las expresiones idénticas que ya existen en el diccionario histórico no se duplican en esta vista.</p><label for="batch-search">Buscar</label><input id="batch-search" type="search" placeholder="Inglés o español"><div id="batch-words" class="dict-grid"></div>')+a('diccionario','Diccionario unificado')+a('expansion/repaso','Repasar'));
 const render=()=>{const q=document.querySelector('#batch-search').value.toLocaleLowerCase();document.querySelector('#batch-words').innerHTML=unique.filter(w=>[w.en,w.es,w.pos,w.gb,w.us].some(s=>typeof s==='string'&&s.toLocaleLowerCase().includes(q))).map(w=>'<article class="panel dict-entry"><small>'+esc(w.pos)+'</small><h3 lang="en">'+esc(wordFor(w))+'</h3><b>'+esc(w.es)+'</b>'+variants(w)+'<p>'+esc(w.example)+' — '+esc(w.exampleEs)+'</p>'+audioButton(wordFor(w))+'<button class="btn outline" data-word="'+esc(w.id)+'">'+(rec('words',w.id)?'En tu repaso':'Añadir al repaso')+'</button></article>').join('')||'<p>No se han encontrado expresiones.</p>';};
 document.querySelector('#batch-search').oninput=render;document.querySelector('#batch-words').onclick=e=>{const b=e.target.closest('[data-word]');if(!b||!unique.some(w=>w.id===b.dataset.word)||rec('words',b.dataset.word))return;try{write('words',b.dataset.word,{box:0,due:0});b.textContent='En tu repaso';}catch(err){toast(err.message);}};render();
}
export function runCurriculumReview(words){return review(words,'curriculumBank','diccionario');}
function review(words,scope=ns,back='expansion/vocabulario'){
 const title=scope===ns?'Repaso del lote':'Repaso de vocabulario ampliado';
 const show=html=>wrap(title,html,scope===ns?'English Foundations · Lote 01':'Vocabulary Academy');
 const queue=words.filter(w=>{const x=rec('words',w.id,scope);return x&&Number.isFinite(x.due)&&x.due<=Date.now();});let i=0;
 const draw=()=>{const w=queue[i];if(!w){show(p('Repaso terminado','<p>No quedan tarjetas pendientes en esta sesión.</p>'+a(back,'Vocabulario')));return;}
 show(p('Recuperación activa','<p>'+(i+1)+' / '+queue.length+'</p><h3>¿Cómo dirías «'+esc(w.es)+'»?</h3><button class="btn primary" id="batch-reveal">Revelar</button><div id="batch-back"></div>'));
 document.querySelector('#batch-reveal').onclick=e=>{e.currentTarget.disabled=true;document.querySelector('#batch-back').innerHTML='<h3 lang="en">'+esc(wordFor(w))+'</h3><p>'+esc(w.example)+'</p>'+audioButton(wordFor(w))+'<button class="btn outline" id="batch-hard">Me costó</button><button class="btn primary" id="batch-easy">La recordé</button>';let answered=false;for(const k of ['hard','easy'])document.querySelector('#batch-'+k).onclick=()=>{if(answered)return;answered=true;try{write('words',w.id,mergeReviewRecord(rec('words',w.id,scope),nextReview(rec('words',w.id,scope),k==='easy')),scope);i++;draw();}catch(err){toast(err.message);}};};};draw();
}
export function expansionProgress(){
 const sessions=Object.entries(asObject(read().sessions));
 const count=sessions.filter(([id,v])=>/^eo-pre-a1-u0[123]-assessment$/.test(id)&&v?.passed===true).length;
 const checks=sessions.filter(([id,v])=>/^eo-pre-a1-(?:u01-l0[23]|u02-l0[23]|u03-l0[12])-check$/.test(id)&&v?.passed===true).length;
 return p('Currículo ampliado','<p>Resultados de prácticas, comprobaciones y evaluaciones del lote 01. Las producciones son autoevaluadas; no alteran XP ni sellos históricos.</p><p>'+sessions.length+' sesiones distintas con resultados guardados. '+checks+' / 6 comprobaciones y '+count+' / 3 evaluaciones de unidad registradas como superadas.</p>'+a('expansion','Ver lecciones')+a('expansion/evaluaciones','Evaluaciones')+a('expansion/repaso','Repaso'));
}
