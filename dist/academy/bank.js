import {main,esc,crumb} from '../common.js';
import {state,registerEvidenceCatalog} from '../store.js';
import {audioButton} from '../sound.js';
import {runCurriculumPractice,runCurriculumReview,runCurriculumAssessment} from './expansion.js';
import {bankLexicon} from './bank-lexicon.mjs';
import {cefrPath,evidenceLabels,stageEvidence,recommendStage,checkpointDiagnostic} from './cefr-path.mjs';
import {bankEvidenceView,recoveryCandidates,recoveryPlan,evidenceSummary} from './bank-adaptive.mjs';
import {bankUnits,bankTasks,levelsBank,skillsBank,byTopic,bankSession,bankSelection,bankStats} from './bank-model.mjs';
registerEvidenceCatalog(bankTasks.map(t=>({id:t.id,source:'bank',assessmentMode:t.grading==='human_or_self_rubric'?'self-rubric':'automatic'})));
const a=(route,label)=>'<a class="btn outline" href="#'+esc(route)+'">'+esc(label)+'</a>';
const p=(title,body)=>'<section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';
const evidenceView=()=>bankEvidenceView(state,bankUnits);
const recoveryWarning='<p role="alert">Hay evidencias incompatibles conservadas. Exporta tu partida o recupera una copia anterior. Puedes practicar directamente; los registros incompatibles no se sobrescribirán.</p>';
const sessions=()=>state.learning?.curriculumBank?.sessions||{};
const skillNames=Object.fromEntries(skillsBank);
const diagnosticSummary=(session,unit)=>{const d=checkpointDiagnostic(session,unit);return d?'<ul>'+Object.entries(d).map(([skill,r])=>'<li>'+esc(skillNames[skill]||skill)+': '+r.met+'/'+r.total+(r.manual?' · autoevaluación':' · controladas')+(r.met===0?' · requiere refuerzo':'')+'</li>').join('')+'</ul>':session?'<p>La partida conserva el resultado global; no dispone del diagnóstico por destreza de esa sesión. Repite la comprobación para obtenerlo.</p>':'';};
const result=(id,skill='all')=>state.learning?.curriculumBank?.sessions?.[bankSession(id,skill)];
const status=(id,skill='all')=>{const r=result(id,skill);return r?'Última sesión: '+r.autoCorrect+'/'+r.autoTotal+' controladas; '+r.manualMet+'/'+r.manualTotal+' autoevaluadas.':'Sin sesión terminada';};
const links=items=>'<div class="lab-grid">'+items.map(u=>'<a class="panel lab-tile" href="#banco/'+esc(u.id)+'"><b>'+esc(u.title)+'</b><small>'+esc(u.level)+' · '+u.tasks.length+' actividades</small><small>'+esc(u.goal)+'</small></a>').join('')+'</div>';
const wrap=(title,body)=>{main().innerHTML='<div class="page-wrap thematic-academy">'+crumb(title,'Academia','academia')+'<div class="page-heading"><div class="eyebrow">English Curriculum · Practice Library</div><h1>'+esc(title)+'</h1></div>'+body+'</div>';};
export function bankHome(id='',skill=''){
 if(id==='itinerario'){pathHome();return;}
 if(id==='adaptativo'){adaptiveHome();return;}
 if(id==='repaso'){runCurriculumReview(bankLexicon);return;}
 const u=bankUnits.find(u=>u.id===id);
 if(!u){
  const topic=id.startsWith('topic-')?id.slice(6):null,band=id.startsWith('level-')?id.slice(6):null;
  const items=topic?byTopic(topic):band?bankUnits.filter(u=>u.level===band):bankUnits;
  wrap('Biblioteca de práctica',p('Aprende por objetivos','<p>'+bankUnits.length+' módulos y '+bankTasks.length+' actividades de esta ampliación. Las etiquetas MCER son orientativas; B1+ es consolidación. Puedes elegir cualquier contenido sin desbloqueos.</p><div class="actions">'+levelsBank.map(l=>a('banco/level-'+l,l)).join('')+a('banco','Todos')+a('banco/itinerario','Itinerario MCER recomendado')+a('banco/adaptativo','Práctica adaptativa')+a('banco/topic-assessment','Comprobaciones')+a('banco/topic-pronunciation','Pronunciación')+a('banco/topic-dialogue','Conversaciones guiadas')+a('banco/capstone-citadel','Reto final de la Ciudadela')+a('banco/topic-production','Producción escrita y oral')+a('diccionario','Diccionario')+a('banco/repaso','Repasar vocabulario nuevo')+'</div><div class="actions">'+skillsBank.map(([key,label])=>a('banco/topic-'+key,label)).join('')+'</div>')+p('Módulos',items.length?links(items):'<p>No hay módulos en esta selección.</p>'));return;
 }
 if(u.assessment){
  const previous=result(id);
  if(skill==='all'){runCurriculumAssessment(u.tasks,u.title,bankSession(id),'banco/'+id,u.policy);return;}
  wrap(u.title,p('Comprobación orientativa','<p>'+esc(u.goal)+'</p><p>'+u.tasks.length+' tareas: ocho respuestas controladas y dos producciones autoevaluadas. Referencia: al menos seis de ocho respuestas y los criterios declarados de ambas producciones. Sin pistas, con feedback después de cada pregunta. No es un examen oficial ni certificación.</p><p>'+esc(status(id))+'</p>'+(previous?'<p>Última comprobación: '+(previous.lastPassed?'umbral global alcanzado':'umbral global pendiente')+' · Alguna vez alcanzado: '+(previous.passed?'sí':'no')+'</p>':'')+diagnosticSummary(previous,u)+a('banco/'+id+'/all','Iniciar comprobación')+a('banco/topic-assessment','Todas las comprobaciones')));return;
 }
 if(skill==='all'||skillsBank.some(([key])=>key===skill)){
  const ts=bankSelection(u,skill);
  if(ts.length){runCurriculumPractice(ts,u.title,bankSession(id,skill),'banco/'+id);return;}
 }
 wrap(u.title,p('Objetivo · '+u.level,'<p>'+esc(u.goal)+'</p><p>'+esc(status(id))+'</p>'+u.theory.map(t=>'<p>'+esc(t)+'</p>').join(''))+p('Modelos bilingües',u.examples.map(([en,es])=>'<div class="example"><div><strong lang="en">'+esc(en)+'</strong><small>'+esc(es)+'</small></div>'+audioButton(en)+'</div>').join(''))+(id.startsWith('lex-')?p('Vocabulario y repaso',a('diccionario','Añadir expresiones desde el diccionario')+a('banco/repaso','Repasar las fichas guardadas')):'')+p('Practica','<p>Actividades controladas y producción con rúbricas. La escucha nueva usa síntesis del navegador; no se guarda el texto de producción libre. Las rúbricas no certifican dominio.</p>'+a('banco/'+id+'/all','Sesión completa · '+u.tasks.length)+skillsBank.filter(([k])=>bankSelection(u,k).length).map(([k,label])=>'<p>'+a('banco/'+id+'/'+k,label+' · '+bankSelection(u,k).length)+' '+esc(status(id,k))+'</p>').join('')+a('banco','Todos los módulos')));
}
export function bankProgress(){const view=evidenceView(),x=bankStats(view.records);return p('Biblioteca de práctica','<p>'+x.attempted+' / '+x.total+' actividades distintas intentadas. Último intento correcto: '+x.controlledCorrect+' controladas; '+x.selfMet+' producciones autoevaluadas con criterios completos.</p>'+(view.incompatible?'<p>'+view.incompatible+' evidencias incompatibles excluidas.</p>'+recoveryWarning:'')+a('banco','Continuar practicando')+a('banco/itinerario','Itinerario MCER')+a('banco/adaptativo','Práctica adaptativa'));}

function adaptiveHome(){
 wrap('Práctica adaptativa',p('Recuperación activa','<p>Selecciona un tramo y una competencia. Las recomendaciones priorizan errores anteriores, después aciertos antiguos y contenido sin intentar. El resultado se guarda en los mismos registros que la práctica original; repetir no crea nuevas actividades. No es una prueba de dominio MCER.</p><label for="adaptive-level">Tramo orientativo</label><select id="adaptive-level"><option value="all">Todos</option>'+levelsBank.map(l=>'<option>'+esc(l)+'</option>').join('')+'</select><label for="adaptive-skill">Competencia</label><select id="adaptive-skill"><option value="all">Todas</option>'+skillsBank.map(([k,label])=>'<option value="'+esc(k)+'">'+esc(label)+'</option>').join('')+'</select><label for="adaptive-mode">Selección</label><select id="adaptive-mode"><option value="mixed">Mixta: errores, repaso y nuevas</option><option value="retry">Errores anteriores</option><option value="review">Aciertos pendientes de repaso</option><option value="new">Sin intentar</option></select><p id="adaptive-count" role="status"></p><div id="adaptive-warning"></div><button class="btn primary" id="adaptive-start">Empezar hasta 12 actividades</button>')+p('Evidencias por competencia','<p>Los aciertos controlados y las producciones autoevaluadas se muestran por separado. Los totales son cobertura de práctica, no nivel certificado.</p><div id="adaptive-evidence"></div>')+a('banco','Todos los módulos'));
 const level=document.querySelector('#adaptive-level'),skill=document.querySelector('#adaptive-skill'),mode=document.querySelector('#adaptive-mode'),start=document.querySelector('#adaptive-start');
 let plan=[];
 if(levelsBank.includes(state.level))level.value=state.level;
 else level.value='Pre-A1';
 function draw(){
  const view=evidenceView(),now=Date.now(),candidates=recoveryCandidates(bankUnits,view.records,level.value,skill.value,now,view.classify),counts=Object.fromEntries(['retry','review','new'].map(k=>[k,candidates.filter(x=>x.status===k).length]));
  plan=recoveryPlan(bankUnits,view.records,level.value,skill.value,mode.value,12,now,view.classify);
  document.querySelector('#adaptive-count').textContent=counts.retry+' para reforzar · '+counts.review+' para repasar · '+counts.new+' sin intentar. Sesión: '+plan.length+' actividades.';
  start.disabled=!plan.length;
  document.querySelector('#adaptive-warning').innerHTML=view.incompatible?recoveryWarning:'';
  const evidence=evidenceSummary(bankUnits,view.records,level.value,view.classify);
  document.querySelector('#adaptive-evidence').innerHTML=skillsBank.map(([k,label])=>{const e=evidence[k];return e?'<article><h3>'+esc(label)+'</h3><p>'+e.attempted+'/'+e.total+' intentadas · '+e.controlledCorrect+'/'+e.controlledTotal+' último intento correcto · '+e.selfMet+'/'+e.selfTotal+' autoevaluadas con criterios completos.'+(e.incompatible?' · '+e.incompatible+' incompatibles':'')+'</p></article>':'';}).join('');
 }
 level.onchange=skill.onchange=mode.onchange=draw;
 start.onclick=()=>{draw();if(!plan.length)return;runCurriculumPractice(plan.map(c=>c.task),'Recuperación activa','adaptive:'+level.value+':'+skill.value+':'+mode.value,'banco/adaptativo');};
 draw();
}

function pathHome(){
 const view=evidenceView();
 const labels={incompatible:'Evidencia incompatible (no disponible)',new:'Sin intentar',retry:'Por reforzar',correct:'Último intento correcto',self:'Criterios autoevaluados'};
 const cards=cefrPath.map((stage,i)=>{
  const evidence=stageEvidence(stage,bankUnits,view.records,view.classify),next=recommendStage(stage,bankUnits,view.records,sessions(),view.classify);
  const unit=bankUnits.find(u=>u.id===next.id),checkpointUnit=bankUnits.find(u=>u.id==='checkpoint-'+stage.level),checkpoint=result(checkpointUnit.id);
  const reasons={practice:'Practica las tareas pendientes',review:'Refuerza errores del último intento',checkpoint:'Realiza la comprobación orientativa','checkpoint-review':'Refuerza '+(skillNames[next.skill]||'la destreza')+' antes de repetir la comprobación','checkpoint-met':'Umbral alcanzado y evidencia en todas las destrezas de la última sesión; puedes explorar el tramo siguiente sin asumir dominio certificado'};
  const title=stage.level+(stage.level==='B1+'?' · consolidación':'');
  const predecessor=i?'<p>Prerrequisito recomendado: practicar '+esc(cefrPath[i-1].level)+' y revisar su comprobación. No es un bloqueo.</p>':'<p>Sin prerrequisitos. Empieza por los datos personales y las palabras de uso inmediato.</p>';
  return p(title,'<p>'+esc(stage.goal)+'</p>'+predecessor+
   (view.incompatible?'<h3>Secuencia de módulos (acceso libre)</h3>':'<h3>Secuencia recomendada</h3>')+'<ol class="cefr-sequence">'+stage.modules.map(id=>{const u=bankUnits.find(x=>x.id===id);return '<li><a href="#banco/'+esc(id)+'">'+esc(u.title)+'</a></li>';}).join('')+'</ol>'+
   (next.reason==='incompatible'?'<p><strong>Siguiente paso recomendado:</strong> No disponible por evidencias incompatibles.</p>'+recoveryWarning:'<p><strong>Siguiente paso recomendado:</strong> '+esc(unit.title)+' · '+esc(reasons[next.reason])+'</p>'+(view.incompatible?'<p>La recomendación se basa solo en evidencias elegibles. La práctica del módulo sigue siendo de acceso directo.</p>':'')+a('banco/'+next.id+(next.skill?'/'+next.skill:''),next.reason==='checkpoint-met'?'Revisar comprobación':'Continuar en '+stage.level))+
   '<h3>Evidencias representativas</h3><ul>'+evidence.map(e=>'<li><strong>'+esc(evidenceLabels[e.skill])+'</strong>: '+esc(e.description)+' <small>('+esc(labels[e.status])+')</small> '+a('banco/'+e.unitId+'/'+e.taskSkill,e.status==='incompatible'?'Práctica directa':'Practicar')+'</li>').join('')+'</ul>'+
   '<h3>Transferencia al mundo del juego</h3>'+a(stage.transfer[0],stage.transfer[1])+
   '<p>Comprobación: '+esc(checkpoint?(checkpoint.lastPassed?'última sesión con umbral global alcanzado':'última sesión con umbral global pendiente'):'sin sesión terminada')+'.</p>'+diagnosticSummary(checkpoint,checkpointUnit)+a('banco/checkpoint-'+stage.level,'Comprobación '+stage.level));
 }).join('');
 wrap('Itinerario MCER recomendado',p('Cómo utilizarlo','<p>Ruta orientativa desde Pre-A1 hasta B2. B1+ consolida B1. Practica los módulos en orden, revisa las dificultades y realiza la comprobación; puedes acceder libremente a cualquier tramo. Las evidencias son ejemplos, no una evaluación exhaustiva ni una certificación. Interacción simulada y producción autoevaluada requieren validación humana.</p>')+cards+a('banco','Biblioteca completa'));
}
