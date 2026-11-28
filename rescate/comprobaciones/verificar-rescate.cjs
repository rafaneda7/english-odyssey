// Verificación de lógica con DOM, almacenamiento, sonido y reloj simulados.
// Ejecuta en Node: node comprobaciones/verificar-rescate.cjs
function verifyRecovery(files) {
  const get = name => files[name];
  const moduleBody = name => get(name).replace(/^import [^\n]+;\n/gm,'').replace(/^export /gm,'');
  const checks=[];
  const check=(name, ok)=>{ if(!ok)throw new Error(name); checks.push(name); };
  const curriculum=Function(moduleBody('fragmentos/curriculum-pre-a1.mjs')+'\nreturn {levels,lessons};')();
  check('Tres lecciones y doce tareas con respuesta, pista y explicación',curriculum.lessons.length===3 && curriculum.lessons.every(l=>l.tasks.length===4 && l.tasks.every(t=>t.prompt&&t.answers.length&&t.hint&&t.why&&(!t.options||t.options.includes(t.answers[0])))));
  const {esc,normalize}=Function(moduleBody('fuente/dist/common.js')+'\nreturn {esc,normalize};')();
  const memory=new Map(), storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
  const loadSave=()=>Function('lessons','levels','toast','localStorage',moduleBody('fuente/dist/store.js')+'\nreturn {state,restore,save,finishLesson,markCard,dueCards,xp};')(curriculum.lessons,curriculum.levels,()=>{},storage);
  let s=loadSave();s.state.name='Ari';s.finishLesson(curriculum.lessons[0],3);
  check('Una práctica con tres aciertos de cuatro conserva el 75 %',s.state.completed['first-hello']===75);
  s.markCard('first-hello@0',true);
  check('La palabra recordada deja las tarjetas pendientes',s.dueCards().length===2);
  s.state.quest=2;s.state.pos={x:.74,y:.51};s.save();s=loadSave();
  check('Una segunda carga conserva viajero, misión, posición, lección y repaso',s.state.name==='Ari'&&s.state.quest===2&&s.state.pos.x===.74&&s.state.completed['first-hello']===75&&s.state.review['first-hello@0'].box===1);
  let incompatible=false;try{s.restore({version:99});}catch{incompatible=true;}
  check('La importación rechaza una versión incompatible',incompatible);
  class Element {
    constructor(){this.children=new Map();this.style={};this.events={};this.open=false;this.innerHTML='';this.disabled=false;}
    querySelector(q){if(!this.children.has(q))this.children.set(q,new Element());return this.children.get(q);}
    addEventListener(e,cb){this.events[e]=cb;}
    close(){this.open=false;const cb=this.events.close;delete this.events.close;if(cb)cb();}
    focus(){}
  }
  const html=new Element(), modal=new Element(), doc=new Element(), win=new Element();
  doc.querySelector('#modal');doc.children.set('#modal',modal);
  const icons=()=>'',pins=['lina','market','well','bell'].map(place=>({dataset:{place}}));html.querySelectorAll=()=>pins;
  let callback;let tick=0;
  function show(body){modal.children.clear();modal.innerHTML=body;modal.open=true;return modal;}
  const noop=()=>{}, abort=class{abort(){}};
  const game=Function('state','save','main','icon','esc','crumb','openModal','normalize','toast','go','audioButton','speak','silence','document','window','AbortController','requestAnimationFrame','cancelAnimationFrame','location',moduleBody('fuente/dist/world.js')+'\nreturn {world,leaveWorld,routeTo,points};')(s.state,s.save,()=>html,icons,esc,()=>'',show,normalize,noop,noop,x=>'<i>'+esc(x)+'</i>',noop,noop,doc,win,abort,cb=>{callback=cb;return 1;},()=>{callback=undefined;},{hash:'#aventura'});
  function walk(place){const pin=pins.find(item=>item.dataset.place===place);pin.onclick();for(let n=0;n<100&&!modal.open;n++){tick+=50;callback(tick);}if(!modal.open)throw new Error('Ruta no completada: '+place);}
  const clickChoice=(field,i)=>{const b={dataset:{[field]:String(i)},disabled:false};modal.querySelector('.choices').onclick({target:{closest:()=>b}});return b;};
  game.world();walk('well');check('La ruta desde el mercado abre el encuentro del pozo',modal.innerHTML.includes('Guardiana del pozo')&&modal.innerHTML.includes('Go north to the well.'));
  const wrong=clickChoice('opt',0);check('El error del pozo muestra una explicación y conserva la misión',wrong.disabled&&s.state.quest===2&&modal.querySelector('.choices').querySelector('p').textContent.includes('South'));
  clickChoice('opt',1);check('La respuesta norte/pozo concede el mapa y guarda la misión 3',s.state.quest===3&&modal.innerHTML.includes('Mapa de la aldea')&&JSON.parse(storage.getItem('englishOdyssey.save.v1')).quest===3);
  modal.querySelector('#world-next').onclick();walk('bell');check('La ruta desde el pozo abre el duelo de tres turnos',modal.innerHTML.includes('Turno 1 / 3'));
  const hint=modal.querySelector('#echo-hint');hint.onclick({target:hint});check('La pista del mapa se usa una vez',hint.disabled&&modal.querySelector('#echo-text').textContent.length>0);
  clickChoice('n',0);clickChoice('n',2);check('Dos errores agotan la energía y permiten reintentar',modal.innerHTML.includes('Reintentar duelo')&&s.state.quest===3);
  modal.querySelector('#retry-duel').onclick();clickChoice('n',1);check('Segundo turno del campanario',modal.innerHTML.includes('Turno 2 / 3'));clickChoice('n',0);check('Tercer turno del campanario',modal.innerHTML.includes('Turno 3 / 3'));clickChoice('n',2);
  check('El duelo concede la campana y persiste el capítulo terminado',modal.innerHTML.includes('Campana de las palabras')&&s.state.quest===4&&loadSave().state.quest===4);
  modal.querySelector('#world-next').onclick();walk('bell');check('Una segunda visita no duplica la recompensa',s.state.quest===4&&s.xp()===150&&!modal.innerHTML.includes('Misión completada'));
  return checks;
}
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const inputs=['fragmentos/curriculum-pre-a1.mjs','fuente/dist/common.js','fuente/dist/store.js','fuente/dist/world.js'];
const files=Object.fromEntries(inputs.map(k=>[k,fs.readFileSync(path.join(root,k),'utf8')]));
for (const result of verifyRecovery(files)) console.log('OK',result);
