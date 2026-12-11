import {lessons} from '../curriculum.js';
import {state,save,addReview} from '../store.js';
import {main,esc,icon,crumb,toast} from '../common.js';
import {audioButton} from '../sound.js';
import {mergeVocabulary,searchVocabulary,reviewTarget} from './vocabulary-model.mjs';
import {bankLexicon} from './bank-lexicon.mjs';
const a=(route,label)=>'<a class="btn outline" href="#'+route+'">'+label+'</a>';
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const batchRecords=()=>state.learning?.curriculumBatch01?.words||{};
const bankRecords=()=>state.learning?.curriculumBank?.words||{};
let pending;
function loadWords(){if(!pending){pending=fetch('./curriculum/expansion/batch-01/vocabulary.json').then(r=>{if(!r.ok)throw Error('No se pudo cargar el vocabulario ampliado');return r.json();}).then(rows=>{if(!Array.isArray(rows)||rows.some(w=>!w||typeof w.id!=='string'||typeof w.en!=='string'||typeof w.es!=='string'))throw Error('Índice curricular incompatible');return rows;});pending.catch(()=>{pending=undefined;});}return pending;}
function schedule(e){
 if(e.source==='legacy'){const lesson=lessons.find(l=>l.id===e.lessonId);if(!lesson)return false;addReview(lesson,e.index);return save();}
 const scope=e.source==='bank'?'curriculumBank':'curriculumBatch01',prev=state.learning?.[scope];
 if((prev!==undefined&&!object(prev))||(prev?.words!==undefined&&!object(prev.words))){toast('Registro de vocabulario incompatible: no se sobrescribió.');return false;}
 if(prev?.words&&Object.hasOwn(prev.words,e.id)){const r=prev.words[e.id];if(!object(r)||!Number.isFinite(r.due)||r.due<0||!Number.isInteger(r.box)||r.box<0||r.box>6){toast('Ficha incompatible: no se sobrescribió.');return false;}return true;}
 state.learning??={};state.learning[scope]={...prev,words:{...prev?.words,[e.id]:{box:0,due:0}}};return save();
}
export function unifiedDictionary(){
 let groups=mergeVocabulary(lessons,[],bankLexicon),byId=new Map();
 main().innerHTML='<div class="page-wrap thematic-academy">'+crumb('Diccionario')+'<div class="page-heading"><div class="eyebrow">Vocabulary Academy</div><h1>Diccionario bilingüe</h1><p>Un buscador para el currículo original y su ampliación. Las tarjetas conservan sus identificadores y sus calendarios de repaso.</p></div><section class="panel"><div class="actions">'+a('repaso','Repaso original')+a('expansion/repaso','Repaso del lote 01')+a('banco/repaso','Repaso nuevo')+a('banco/topic-vocabulary','Cursos de vocabulario')+a('irregulares','Verbos irregulares')+'</div><div class="searchbar">'+icon('search')+'<input id="search" type="search" aria-label="Buscar en inglés o español" placeholder="Buscar en inglés o español…"></div><label for="vocab-source">Origen</label><select id="vocab-source"><option value="all">Todos</option><option value="legacy">Original</option><option value="batch01">Lote 01</option><option value="bank">Biblioteca nueva</option></select><p id="vocab-loading" role="status">Cargando vocabulario ampliado…</p><p id="vocab-count" aria-live="polite"></p><div id="entries" class="dict-grid"></div></section></div>';
 const input=document.querySelector('#search'),source=document.querySelector('#vocab-source'),out=document.querySelector('#entries'),status=document.querySelector('#vocab-loading'),count=document.querySelector('#vocab-count');
 function draw(){
  if(!out.isConnected)return;
  const list=searchVocabulary(groups,input.value,source.value);byId=new Map();
  count.textContent=list.length+' expresiones distintas de '+groups.length;
  out.innerHTML=list.map((g,i)=>{
   const {active,target}=reviewTarget(g,state.review,batchRecords(),bankRecords());byId.set(String(i),target);
   const forms=[...new Set(g.entries.flatMap(({w})=>[w[state.locale]||w.en,w.gb,w.us].filter(Boolean)))];
   const examples=[...new Map(g.entries.filter(e=>e.w.example).map(e=>[e.w.example,e.w])).values()];
   return '<article class="panel dict-entry"><small>'+esc([...new Set(g.entries.map(e=>e.source==='legacy'?'Original':e.source==='batch01'?'Lote 01':'Biblioteca · '+e.w.level))].join(' · '))+'</small><h3 lang="en">'+esc(forms[0])+'</h3>'+(forms.length>1?'<small>'+esc(forms.slice(1).join(' / '))+'</small>':'')+'<b>'+esc(g.entries[0].w.es)+'</b>'+examples.map(w=>'<p lang="en">'+esc(w.example)+'</p>'+(w.exampleEs?'<small>'+esc(w.exampleEs)+'</small>':'')).join('')+'<div class="actions">'+audioButton(forms[0])+'<button type="button" class="btn outline" data-vocab="'+i+'"'+(active.length?' disabled':'')+'>'+(active.length?'En tu repaso':'Añadir al repaso')+'</button></div>'+(active.length?'<small>'+active.length+' tarjeta(s) conservada(s) en los mazos existentes.</small>':'')+'</article>';
  }).join('')||'<p>No se han encontrado expresiones.</p>';
 }
 input.oninput=source.onchange=draw;
 out.onclick=e=>{const btn=e.target.closest('[data-vocab]');if(!btn||btn.disabled)return;const target=byId.get(btn.dataset.vocab);if(!target)return;if(schedule(target)){toast('Expresión guardada en su mazo original.');draw();}};
 draw();
 loadWords().then(rows=>{if(!out.isConnected)return;groups=mergeVocabulary(lessons,rows,bankLexicon);status.textContent='Vocabulario original y ampliado disponible.';draw();}).catch(error=>{if(!out.isConnected)return;status.textContent=error.message+'. Puedes seguir usando el diccionario original y las fichas nuevas.';});
}
