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
 return '<article class="panel"><h3>Estudiar sin conexión</h3><p>Preparación voluntaria: puedes continuar en la academia sin descargar el paquete. En la prueba de laboratorio con red limitada, la preparación inicial tardó unos 64 s, transfirió unos 9,49 MB y ocupó unos 9,26 MB de caché; el tiempo y tamaño reales pueden variar. La síntesis de voz del dispositivo puede necesitar internet. El navegador puede liberar espacio: exporta tu partida por separado.</p><button id="offline-prepare" type="button" class="btn outline">Preparar o verificar paquete offline</button><p id="offline-status" role="status" aria-live="polite">Comprobando disponibilidad…</p></article>';
}
export function mountOffline(){
 const button=document.querySelector('#offline-prepare'),note=document.querySelector('#offline-status');
 if(!button||!note)return;
 if(!supported()){button.disabled=true;note.textContent='Disponible desde HTTPS o localhost con un navegador compatible.';return;}
 // The mount check may finish after a more recent explicit prepare. Only the latest operation may write.
 let revision=0;
 const write=(ticket,message)=>{if(ticket===revision&&note.isConnected)note.textContent=message;};
 const temporal=' Resultado de la última comprobación, no una garantía permanente: la caché puede cambiar. Si falla un recurso, vuelve a verificar o reparar con conexión.';
 const update='Cierra las pestañas de English Odyssey y vuelve a abrirla. La disponibilidad se verifica de nuevo al entrar.';
 const display=(ticket,data)=>write(ticket,data.ready?'Paquete offline preparado: '+data.count+'/'+data.total+' recursos verificados.'+temporal+' La voz sintética puede necesitar internet.':data.error||'Paquete incompleto: '+data.count+'/'+data.total+' recursos. Pulsa Preparar para repararlo.');
 async function check(){
  const ticket=++revision;
  try{const reg=await registration();if(reg?.waiting){write(ticket,'Hay una actualización preparada. '+update);return;}
   if(reg?.active)display(ticket,await ask(reg.active,'EO_STATUS',10000));else write(ticket,'Todavía no se ha preparado el paquete offline.');}
  catch{write(ticket,'No se pudo verificar el paquete. Puedes volver a intentarlo.');}
 }
 button.onclick=async()=>{
  const ticket=++revision;
  button.disabled=true;write(ticket,'Preparando recursos. Mantén esta página abierta.');
  try{const existing=await registration();const reg=existing||await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
   if(existing&&reg.active&&!reg.waiting&&!reg.installing&&navigator.onLine)await reg.update();
   if(!reg.waiting)await activated(reg);
   if(reg.waiting||reg.installing?.state==='installed'){write(ticket,'Actualización preparada. '+update);return;}
   const worker=await activated(reg);display(ticket,await ask(worker,'EO_PREPARE'));
  }catch(error){write(ticket,error.message||'No se pudo preparar el paquete offline.');}
  finally{button.disabled=false;}
 };
 check();
}
