// Local, opt-in practice only. No uploads, persistence, speech recognition or phonetic scores.
import {silence} from '../sound.js';
let dispose=null;
export function clearSpeakingRecorder(){const fn=dispose;dispose=null;fn?.();}
export function mountSpeakingRecorder(host){
 clearSpeakingRecorder();
 if(!host)return;
 if(!globalThis.isSecureContext||!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder){
  host.textContent='Grabación local no disponible en este navegador. Puedes practicar en voz alta o usar una grabadora externa.';return;
 }
 host.innerHTML='<details><summary>Grabadora opcional de práctica</summary><p>El audio solo permanece en memoria durante esta actividad. No se envía ni se guarda en la partida. Máximo 60 segundos.</p><div class="actions"><button type="button" class="btn outline" id="record-start">Grabar</button><button type="button" class="btn outline" id="record-stop" disabled>Detener</button><button type="button" class="btn outline" id="record-delete" disabled>Borrar audio</button></div><p id="record-status" role="status">Sin grabación.</p><audio id="record-playback" controls hidden preload="none"></audio></details>';
 const start=host.querySelector('#record-start'),stop=host.querySelector('#record-stop'),del=host.querySelector('#record-delete'),status=host.querySelector('#record-status'),play=host.querySelector('#record-playback');
 let active=true,stream=null,rec=null,url=null,timer=null,pending=false,generation=0;
 function releaseStream(){stream?.getTracks().forEach(t=>t.stop());stream=null;}
 function clearPreview(){play.pause();play.removeAttribute('src');play.hidden=true;if(url){URL.revokeObjectURL(url);url=null;}del.disabled=true;}
 function idle(message){pending=false;start.disabled=false;stop.disabled=true;status.textContent=message;}
 function stopNow(){if(timer){clearTimeout(timer);timer=null;}if(rec?.state==='recording'){stop.disabled=true;rec.stop();}}
 function discard(){
  generation++;pending=false;if(timer){clearTimeout(timer);timer=null;}
  const old=rec;rec=null;if(old&&old.state!=='inactive'){old.ondataavailable=null;old.onstop=null;old.onerror=null;try{old.stop();}catch{}}
  releaseStream();clearPreview();
 }
 dispose=()=>{active=false;discard();};
 start.onclick=async()=>{
  if(!active||pending||rec?.state==='recording')return;
  discard();const request=++generation;pending=true;start.disabled=true;stop.disabled=true;del.disabled=false;status.textContent='Solicitando permiso para el micrófono…';
  silence();
  try{
   const acquired=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!active||request!==generation){acquired.getTracks().forEach(t=>t.stop());return;}
   stream=acquired;const capture=new MediaRecorder(stream);rec=capture;const chunks=[];
   capture.ondataavailable=e=>{if(active&&request===generation&&e.data.size)chunks.push(e.data);};
   capture.onerror=()=>{if(!active||request!==generation)return;discard();idle('No se pudo grabar. Puedes practicar en voz alta.');};
   capture.onstop=()=>{
    if(!active||request!==generation)return;
    if(timer){clearTimeout(timer);timer=null;}releaseStream();rec=null;
    const blob=new Blob(chunks,{type:capture.mimeType||chunks[0]?.type||'audio/webm'});
    if(blob.size){url=URL.createObjectURL(blob);play.src=url;play.hidden=false;del.disabled=false;idle('Grabación lista. Escúchala y compárala con el modelo.');}
    else idle('No se recibió audio. Puedes intentarlo de nuevo.');
   };
   capture.start();pending=false;stop.disabled=false;del.disabled=false;status.textContent='Grabando…';timer=setTimeout(stopNow,60000);
  }catch{if(active&&request===generation){discard();idle('Micrófono no disponible o permiso denegado. Puedes practicar sin grabar.');}}
 };
 stop.onclick=stopNow;
 del.onclick=()=>{discard();idle('Audio borrado.');};
 // Prevent model playback from contaminating an active microphone recording.
 const onModel=e=>{if(e.target.closest('[data-say]')&&rec?.state==='recording')stopNow();};
 const onMedia=e=>{if(e.target!==play&&e.target instanceof HTMLAudioElement&&rec?.state==='recording')stopNow();};
 document.addEventListener('click',onModel,true);document.addEventListener('play',onMedia,true);
 const clean=dispose;dispose=()=>{document.removeEventListener('click',onModel,true);document.removeEventListener('play',onMedia,true);clean();};
}
