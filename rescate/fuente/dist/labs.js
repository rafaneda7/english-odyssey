import {lessons, levels} from './curriculum.js';
import {state} from './store.js';
import {main,esc,icon,go,crumb,toast} from './common.js';
import {audioButton,silence} from './sound.js';
import {exercise} from './academy.js';

let cleanup = () => {};
export function leaveLab() { cleanup(); cleanup = () => {}; }

export function lab(kind, requestedLevel) {
  const level = levels.some(l => l.id === requestedLevel) ? requestedLevel : state.level;
  const unit = lessons.filter(l => l.level === level);
  if (kind === 'oral') { speaking(unit, level); return; }
  const names = {gramatica:'Grammar Lab', escritura:'Reading & Writing', arena:'Practice Arena'};
  if (!names[kind]) { go('academia'); return; }
  const proficiency = lesson => {
    const record = state.attempts[lesson.id];
    return record?.total ? record.right / record.total : .5;
  };
  let tasks;
  if (kind === 'arena') {
    const ranked = [...unit].sort((a,b) => proficiency(a)-proficiency(b));
    tasks = ranked.slice(0,2).flatMap(l=>l.tasks.filter((_,i)=>i!==1));
  } else {
    tasks = unit.flatMap(l=>l.tasks.filter(t=>kind==='escritura' ? t.kind==='write' : t.kind==='choice'));
  }
  exercise(tasks,{label:names[kind]+' · '+level,back:'academia/'+level,practice:true,
    onFinish:(n,total)=>Math.round(n*100/total),next:()=>'academia/'+level});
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
