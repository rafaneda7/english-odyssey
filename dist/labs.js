import {lessons, levels} from './curriculum.js';
import {transfer} from './transfer.js';
import {state, save} from './store.js';
import {main, esc, icon, go, crumb} from './common.js';
import {audioButton, silence} from './sound.js';
import {difficulty, exercise, listening, recordAnswer, review} from './academy.js';
import {assessActivity} from './learning/assessment-engine.mjs';

let cleanup = () => {};
export function leaveLab() { cleanup(); cleanup = () => {}; }

export function lab(kind, requestedLevel) {
  const level = levels.find(item => item.id === requestedLevel)?.id || state.level;
  const unit = lessons.filter(lesson => lesson.level === level);
  if (kind === 'oral') return speaking(unit, level);
  if (kind === 'escucha') return listening(level);
  if (kind === 'repaso') return review(level);
  if (kind === 'escritura') return readingAndWriting(level);
  if (kind !== 'gramatica' && kind !== 'arena') return go('academia/' + level);
  const arena = kind === 'arena';
  let tasks = unit.flatMap(lesson => lesson.tasks.filter(task => arena || task.kind === 'choice'));
  if (arena) {
    // Limit a practice round and start with individual errors, then less successful lessons.
    const mastery = lesson => {
      const result = state.attempts?.[lesson.id];
      return result?.total ? result.right / result.total : 0.5;
    };
    tasks = [...unit].sort((a, b) => mastery(a) - mastery(b))
      .flatMap(lesson => lesson.tasks).sort((a, b) => difficulty(b) - difficulty(a)).slice(0, 6);
  }
  exercise(tasks, {
    label: (arena ? 'Practice Arena' : 'Grammar Lab') + ' · ' + level,
    back: 'academia/' + level, practice: true,
    onFinish: (right, total) => Math.round(right * 100 / total), next: () => 'academia/' + level
  });
}

function readingAndWriting(level) {
  const scene = transfer[level];
  if (!scene) return go('academia/' + level);
  const task = scene.reading;
  const writing = scene.writing;
  state.learning ??= {};
  const records = state.learning.writing ??= {};
  const item = records[level] ??= {};
  const checks = writing.checklist.map((_, index) => item.checks?.[index] === true);
  let readingAnswer = task.options.includes(item.readingAnswer) ? item.readingAnswer : '';
  const draft = typeof item.draft === 'string' ? item.draft : '';
  const reviewed = !!item.reviewed && !!draft.trim();
  const modelShown = !!draft.trim() && (item.modelShown || reviewed);
  const label = 'Reading & Writing · ' + level;
  const readingLang = (level === 'B1+' || level === 'B2') ? ' lang="en"' : '';
  const options = task.options.map((answer, index) =>
    '<label><input required type="radio" name="reading-choice" value="' + esc(answer) + '"' +
    (answer === readingAnswer ? ' checked' : '') + '><span' + readingLang + '>' + esc(answer) +
    '</span><i aria-hidden="true">' + String.fromCharCode(65 + index) + '</i></label>').join('');
  const checklist = writing.checklist.map((criterion, index) =>
    '<label><input type="checkbox" value="' + index + '"' + (checks[index] ? ' checked' : '') +
    '><span>' + esc(criterion) + '</span></label>').join('');
  main().innerHTML = '<div class="page-wrap">' + crumb(label, 'Academia', 'academia/' + level) +
    '<article class="panel exercise reading-studio"><div class="eyebrow">' + icon('feather', 15) + ' ' + esc(label) +
    '</div><h1>' + esc(scene.title) + '</h1><h2 class="studio-subtitle">' + esc(scene.genre) +
    '</h2><blockquote class="reading-passage" lang="en">' + esc(scene.text) + '</blockquote>' +
    '<section aria-labelledby="reading-heading"><h2 class="studio-subtitle" id="reading-heading">Comprueba tu lectura</h2>' +
    '<form id="reading-form"><fieldset><legend' + readingLang + '>' + esc(task.prompt) +
    '</legend><div class="answers">' + options + '</div></fieldset><details class="hint"><summary>Ver pista</summary>' +
    esc(task.hint) + '</details><button class="btn dark" type="submit">Comprobar lectura</button></form>' +
    '<div id="reading-feedback" aria-live="polite"></div></section>' +
    '<section aria-labelledby="writing-heading"><h2 class="studio-subtitle" id="writing-heading">Escribe tu respuesta</h2>' +
    '<form id="writing-form"><label for="writing-draft">' + esc(writing.prompt) +
    '</label><textarea id="writing-draft" lang="en" maxlength="1800" rows="6" required></textarea>' +
    '<details class="hint"><summary>Una forma de empezar</summary><span lang="en">' + esc(writing.starter) +
    '</span></details><button class="btn dark" type="submit" id="writing-review">Comparar con un modelo</button></form>' +
    '<div id="writing-comparison"' + (modelShown ? '' : ' hidden') + '><h3 tabindex="-1">Una respuesta posible</h3>' +
    '<blockquote lang="en">' + esc(writing.model) + '</blockquote><form id="writing-checks"><fieldset>' +
    '<legend>Marca los criterios que cumple tu texto. Puedes editarlo y volver a comprobarlo.</legend>' + checklist +
    '</fieldset><button class="btn primary" type="submit" id="writing-finish">Guardar mi revisión</button></form></div>' +
    '<p id="writing-status" role="status"></p></section><a class="link" href="#academia/' + level +
    '">Volver a la unidad ' + icon('chevron', 15) + '</a></article></div>';

  const readingForm = document.querySelector('#reading-form');
  const feedback = document.querySelector('#reading-feedback');
  const writingForm = document.querySelector('#writing-form');
  const input = document.querySelector('#writing-draft');
  const comparison = document.querySelector('#writing-comparison');
  const compare = document.querySelector('#writing-review');
  const rubric = document.querySelector('#writing-checks');
  const finish = document.querySelector('#writing-finish');
  const status = document.querySelector('#writing-status');
  input.value = draft;

  function readingFeedback() {
    const correct = assessActivity(task,readingAnswer,'legacy-exact').met;
    readingForm.querySelector('fieldset').disabled = true;
    readingForm.querySelector('button').disabled = true;
    feedback.innerHTML = '<div class="feedback ' + (correct ? 'good' : 'retry') + '"><strong>' +
      (correct ? 'Respuesta correcta' : 'Revisa el pasaje') + '</strong><p>' + esc(task.why) +
      '</p></div><button class="text-btn" type="button" id="reading-retry">Volver a intentar la lectura</button>';
    feedback.querySelector('button').onclick = () => {
      readingAnswer = '';
      delete item.readingAnswer;
      save();
      readingForm.reset();
      readingForm.querySelector('fieldset').disabled = false;
      readingForm.querySelectorAll('input').forEach(radio => { radio.checked = false; });
      readingForm.querySelector('button').disabled = false;
      feedback.replaceChildren();
      readingForm.querySelector('input').focus();
    };
  }
  if (readingAnswer) readingFeedback();
  readingForm.onsubmit = event => {
    event.preventDefault();
    if (readingAnswer) return;
    const value = new FormData(readingForm).get('reading-choice');
    if (!task.options.includes(value)) return;
    readingAnswer = value;
    item.readingAnswer = value;
    recordAnswer(task, assessActivity(task,value,'legacy-exact').met, 'read');
    readingFeedback();
    document.querySelector('#reading-retry').focus();
  };

  function showReviewStatus() {
    const amount = checks.filter(Boolean).length;
    status.textContent = 'Revisión guardada. Has marcado ' + amount + ' de ' + checks.length + ' criterios.';
  }
  if (reviewed) showReviewStatus();
  compare.disabled = !comparison.hidden;
  finish.disabled = reviewed;
  input.oninput = () => {
    item.draft = input.value.slice(0, input.maxLength);
    item.reviewed = false;
    finish.disabled = false;
    status.textContent = '';
    input.setCustomValidity('');
    if (!input.value.trim()) {
      item.modelShown = false;
      comparison.hidden = true;
      compare.disabled = false;
    }
    save();
  };
  writingForm.onsubmit = event => {
    event.preventDefault();
    if (!comparison.hidden) return;
    if (!input.value.trim()) {
      input.setCustomValidity('Escribe tu respuesta antes de compararla con el modelo.');
      input.reportValidity();
      return;
    }
    item.draft = input.value.slice(0, input.maxLength);
    item.modelShown = true;
    save();
    comparison.hidden = false;
    compare.disabled = true;
    comparison.querySelector('h3').focus();
  };
  rubric.onchange = event => {
    const box = event.target;
    if (box.type !== 'checkbox') return;
    checks[Number(box.value)] = box.checked;
    item.checks = [...checks];
    item.reviewed = false;
    finish.disabled = false;
    status.textContent = '';
    save();
  };
  rubric.onsubmit = event => {
    event.preventDefault();
    if (finish.disabled || comparison.hidden || !input.value.trim()) return;
    finish.disabled = true;
    item.draft = input.value.slice(0, input.maxLength);
    item.checks = [...checks];
    item.reviewed = true;
    save();
    showReviewStatus();
  };
}

function speaking(unit,level) {
  const examples=unit.flatMap(l=>l.examples);
  let index=0, recorder=null, stream=null, recordingUrl=null, gone=false, pending=false;
  function release() {
    if(recorder?.state==='recording') recorder.stop();
    stream?.getTracks().forEach(t=>t.stop());
    if(recordingUrl)URL.revokeObjectURL(recordingUrl);
    recordingUrl=null;
  }
  cleanup=()=>{gone=true;release();};
  function draw(){
    const ex=examples[index];
    main().innerHTML='<div class="page-wrap">'+crumb('Speaking Lab','Academia','academia/'+level)+'<article class="panel exercise"><div class="eyebrow">'+icon('mic',15)+' Speaking Lab · '+esc(level)+'</div><h2>Escucha y repite</h2><p>Escucha la frase, graba tu voz y compara el ritmo de ambas. Tu grabación se conserva solo mientras estás en esta actividad.</p><blockquote lang="en">'+esc(ex.en)+'</blockquote><p>'+esc(ex.es)+'</p><div class="audio-row">'+audioButton(ex.en)+audioButton(ex.en,true)+'</div><div class="actions"><button id="record" class="btn primary">Grabar mi voz</button><button id="stop-mic" class="btn outline" disabled>Detener grabación</button></div><div id="record-result" aria-live="polite"></div><button id="other-phrase" class="text-btn">Siguiente frase '+icon('chevron',14)+'</button></article></div>';
    const record=document.querySelector('#record'),stop=document.querySelector('#stop-mic'),slot=document.querySelector('#record-result'),other=document.querySelector('#other-phrase');
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){record.disabled=true;slot.textContent='Puedes repetir la frase en voz alta. Este navegador no ofrece grabación de audio.';}
    record.onclick=async()=>{
      if(pending||recorder?.state==='recording')return;
      pending=true;record.disabled=true;other.disabled=true;silence();release();
      slot.textContent='Esperando acceso al micrófono…';
      try{
        const capture=await navigator.mediaDevices.getUserMedia({audio:true});
        if(gone){capture.getTracks().forEach(t=>t.stop());return;}
        stream=capture;recorder=new MediaRecorder(stream);const chunks=[];
        recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        recorder.onstop=()=>{
          capture.getTracks().forEach(t=>t.stop());if(gone)return;
          recordingUrl=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||'audio/webm'}));
          slot.innerHTML='<p>Tu grabación</p><audio controls aria-label="Escuchar mi grabación"></audio>';
          slot.querySelector('audio').src=recordingUrl;
          stop.disabled=true;record.disabled=false;other.disabled=false;
        };
        recorder.start();stop.disabled=false;slot.textContent='Grabando…';
      }catch{stream?.getTracks().forEach(t=>t.stop());if(!gone){record.disabled=false;other.disabled=false;slot.textContent='El micrófono no está disponible. Puedes escuchar el modelo y repetirlo en voz alta.';}}
      finally{pending=false;}
    };
    stop.onclick=()=>{if(recorder?.state==='recording')recorder.stop();};
    other.onclick=()=>{silence();release();index=(index+1)%examples.length;draw();};
  }
  draw();
}
