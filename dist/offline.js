// No offline download until the learner explicitly requests it.
const supported=()=>window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window;
const registration=()=>navigator.serviceWorker.getRegistration(new URL('./',location.href));
function ask(worker,type,timeout=300000){
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();reject(Error('No se recibió confirmación del paquete.'));},timeout);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};
  try{worker.postMessage({type},[channel.port2]);}catch(error){clearTimeout(timer);channel.port1.close();reject(error);}
 });
}
function activated(reg){
 if(!reg.installing&&!reg.waiting&&reg.active?.state==='activated')return Promise.resolve(reg.active);
 return new Promise((resolve,reject)=>{
  const worker=reg.installing||reg.waiting||reg.active;
  if(!worker){reject(Error('No se inició la instalación.'));return;}
  const timer=setTimeout(()=>finish(null,Error('La descarga no ha terminado. Comprueba el espacio y la conexión.')),300000);
  const finish=(value,error)=>{clearTimeout(timer);worker.removeEventListener('statechange',check);error?reject(error):resolve(value);};
  const check=()=>{if(worker.state==='activated'||worker.state==='installed'&&reg.active)finish(worker);else if(worker.state==='redundant')finish(null,Error('No se pudo instalar el paquete.'));};
  worker.addEventListener('statechange',check);check();
 });
}
export function offlinePanel(){
 return '<article class="panel"><h3>Estudiar sin conexión</h3><p>Prepara una copia local de la academia, las imágenes y los audios incluidos. La síntesis de voz del dispositivo puede necesitar internet. El navegador puede liberar espacio: exporta tu partida por separado.</p><button id="offline-prepare" type="button" class="btn outline">Preparar o verificar paquete offline</button><p id="offline-status" role="status" aria-live="polite">Comprobando disponibilidad…</p></article>';
}
export function mountOffline(){
 const button=document.querySelector('#offline-prepare'),note=document.querySelector('#offline-status');
 if(!button||!note)return;
 if(!supported()){button.disabled=true;note.textContent='Disponible desde HTTPS o localhost con un navegador compatible.';return;}
 const display=data=>{note.textContent=data.ready?'Paquete offline preparado: '+data.count+'/'+data.total+' recursos. No incluye una garantía de voz sintética sin red.':data.error||'Paquete incompleto: '+data.count+'/'+data.total+' recursos. Pulsa Preparar para repararlo.';};
 async function check(){
  try{const reg=await registration();if(reg?.waiting){note.textContent='Hay una actualización preparada. Cierra las pestañas de English Odyssey y vuelve a abrirla.';return;}
   if(reg?.active)display(await ask(reg.active,'EO_STATUS',10000));else note.textContent='Todavía no se ha preparado el paquete offline.';
  }catch{note.textContent='No se pudo verificar el paquete. Puedes volver a intentarlo.';}
 }
 button.onclick=async()=>{
  button.disabled=true;note.textContent='Preparando recursos. Mantén esta página abierta.';
  try{const existing=await registration();const reg=existing||await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
   if(existing&&reg.active&&!reg.waiting&&!reg.installing&&navigator.onLine)await reg.update();
   if(!reg.waiting)await activated(reg);
   if(reg.waiting||reg.installing?.state==='installed'){note.textContent='Actualización preparada. Cierra las pestañas de English Odyssey y vuelve a abrirla.';return;}
   const worker=await activated(reg);display(await ask(worker,'EO_PREPARE'));
  }catch(error){note.textContent=error.message||'No se pudo preparar el paquete offline.';}
  finally{button.disabled=false;}
 };
 check();
}
