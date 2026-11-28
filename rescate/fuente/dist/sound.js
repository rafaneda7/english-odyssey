import {state} from './store.js';
import {icon,esc,toast} from './common.js';
const library=fetch('./audio/index.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
let current=null,nonce=0;
export function silence(){nonce++;if(current){current.pause();current=null}window.speechSynthesis?.cancel();}
export function audioButton(sentence,slow=false){return '<button type="button" class="audio-btn" data-say="'+esc(sentence)+'" data-slow="'+slow+'">'+icon('sound',17)+(slow?'Lento':'Escuchar')+'</button>';}
export async function speak(sentence,slow=false){silence();const id=nonce;const key=String(sentence).normalize('NFKC').toLowerCase().replace(/[‘’ʼ]/g,"'").replace(/[^a-z0-9']+/g,' ').replace(/(?<![a-z0-9])'|'(?![a-z0-9])/g,'').trim().replace(/\s+/g,' ');const lib=await library;if(nonce!==id)return;
 const file=lib[state.locale]?.[key];
 if(file){const audio=new Audio(new URL('./audio/'+file,location.href));current=audio;audio.playbackRate=slow?.75:1;try{await audio.play();return}catch{if(nonce!==id)return;}}
 if(!window.speechSynthesis){toast('Este dispositivo no puede reproducir la frase. Puedes consultar su transcripción.');return;}
 const u=new SpeechSynthesisUtterance(sentence);u.lang=state.locale==='gb'?'en-GB':'en-US';const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()===u.lang.toLowerCase());if(voice)u.voice=voice;u.rate=slow?.73:.94;u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')toast('No se ha podido reproducir la voz en este dispositivo.');};speechSynthesis.speak(u);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)speak(b.dataset.say,b.dataset.slow==='true');});
