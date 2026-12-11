import {questIds,questDone} from './academy/village-quest-model.mjs';
import {state,save,newDuel} from './store.js';
import {epilogueLines} from './village-epilogue.mjs';
import {main,icon,esc,crumb,openModal,normalize,toast,go} from './common.js';
import {audioButton,speak,silence} from './sound.js';
export const quests=[
 {place:'lina',title:'Preséntate a Lina',detail:'Busca a la maestra junto a la academia y dile cómo te llamas.',reward:'Insignia de viajero'},
 {place:'market',title:'Un encargo en el mercado',detail:'Compra dos manzanas rojas para la guardiana del pozo.',reward:'Dos manzanas rojas'},
 {place:'well',title:'Sigue la voz del pozo',detail:'Escucha la indicación del mercader y recupera el mapa perdido.',reward:'Mapa de la aldea'},
 {place:'bell',title:'El eco del campanario',detail:'Usa las palabras que has aprendido para despertar la campana.',reward:'Campana de las palabras'}
];
const points={
 south:[.49,.86],cross:[.49,.64],center:[.50,.55],west:[.34,.55],lina:[.21,.50],east:[.65,.53],market:[.74,.51],upper:[.52,.41],well:[.625,.30],bell:[.50,.32]
};
const paths=[['south','cross'],['cross','center'],['center','west'],['west','lina'],['center','east'],['east','market'],['center','upper'],['upper','well'],['upper','bell']];
const places={lina:{name:'Lina',role:'Maestra de la academia',symbol:'book'},market:{name:'Milo',role:'Mercado de la plaza',symbol:'bag'},well:{name:'El pozo',role:'Guardiana del pozo',symbol:'map'},bell:{name:'Campanario',role:'El guardián del eco',symbol:'spark'}};
const metric=(x,y,a,b)=>Math.hypot(x-a,(y-b)*.667);
function project(x,y,key1,key2){const [a,b]=points[key1],[c,d]=points[key2],dx=c-a,dy=(d-b)*.667,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*.667*dy)/(dx*dx+dy*dy)));return [a+t*dx,b+t*(d-b)];}
function nearestSegment(x,y){return paths.map(edge=>{const p=project(x,y,...edge);return {edge,p,d:metric(x,y,...p)};}).sort((a,b)=>a.d-b.d)[0];}
function routeTo(x,y,target){const {edge,p}=nearestSegment(x,y);const queue=edge.map(n=>({n,path:[p,points[n]],cost:metric(...p,...points[n])}));const seen=new Set();while(queue.length){queue.sort((a,b)=>a.cost-b.cost);const curr=queue.shift();if(curr.n===target)return curr.path;if(seen.has(curr.n))continue;seen.add(curr.n);for(const [a,b] of paths){const n=a===curr.n?b:b===curr.n?a:null;if(n&&!seen.has(n))queue.push({n,path:[...curr.path,points[n]],cost:curr.cost+metric(...points[n],...points[curr.n])});}}return [];}
let stop=()=>{};
export function leaveWorld(){stop();stop=()=>{};}
export function world(onJournal=()=>{}){
 leaveWorld();let pos={...state.pos};if(nearestSegment(pos.x,pos.y).d>.062)pos={x:.49,y:.86};
 let facing=state.facing,animation=0,last=0,timer=0,frame=0,waypoints=[],dest=null,stationary=true,near=null,controller=new AbortController();const keys=new Set();const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const current=quests[state.quest];const sideCount=questIds.filter(id=>questDone(state.learning?.curriculumBatch01?.sessions,id)).length;
 main().innerHTML='<div class="page-wrap world-page">'+crumb('Aventura')+'<div class="world-heading"><div><div class="eyebrow">Capítulo I · Pre-A1</div><h1>The First Village</h1></div><a class="btn outline" href="#atlas">'+icon('map')+' Atlas del mundo</a></div><div class="world-layout"><div><div class="game-field" id="field" role="group" aria-label="Plaza de la aldea. Usa las flechas para moverte y Enter para interactuar." tabindex="0">'+[['lina','lina',-.027],['market','milo',.026],['well','guardiana',.023]].map(([place,file,offset])=>'<img class="field-npc" src="./art/'+file+'.png" alt="" style="left:'+(points[place][0]+offset)*100+'%;top:'+(points[place][1]+.015)*100+'%">').join('')+Object.entries(places).map(([key,v])=>'<button class="map-pin '+(current?.place===key?'active':'')+'" data-place="'+key+'" style="left:'+points[key][0]*100+'%;top:'+points[key][1]*100+'%" aria-label="Caminar hasta '+esc(v.name)+'">'+icon(v.symbol,16)+'<span>'+esc(v.name)+'</span></button>').join('')+'<div id="sprite" aria-hidden="true"></div><span class="field-name">'+icon('compass',15)+' Plaza de la aldea</span></div><div class="game-controls"><span>'+icon('compass',17)+' Toca un destino o usa las flechas.</span><button id="interact" class="btn dark" disabled>Interactuar</button></div></div><aside class="stack"><article class="panel questbox"><div class="panel-label">'+icon('flag')+' Diario de misión</div><h2>'+(current?esc(current.title):'La aldea vuelve a cantar')+'</h2><p>'+(current?esc(current.detail):'Has devuelto la voz a la campana. Puedes volver a visitar a los habitantes.')+'</p><div class="quest-items">'+quests.map((q,i)=>'<div class="'+(state.quest===i?'current':state.quest>i?'done':'')+'"><b>'+(state.quest>i?icon('check',14):i+1)+'</b><span>'+esc(q.title)+'</span></div>').join('')+'</div></article><article class="panel"><div class="panel-label">'+icon('flag')+' Encargos secundarios</div><p>'+sideCount+' / 6 insignias de aprendizaje</p><a class="btn outline" href="#expansion/misiones">Tablón de Lina y Milo</a></article><article class="panel location-list"><div class="panel-label">'+icon('map')+' Destinos accesibles</div>'+Object.entries(places).map(([k,v])=>'<button data-place="'+k+'">'+icon(v.symbol,16)+esc(v.name)+icon('chevron',14)+'</button>').join('')+'</article></aside></div></div>';
 onJournal();
 const sprite=document.querySelector('#sprite'),field=document.querySelector('#field'),interact=document.querySelector('#interact');
 const placeNear=()=>Object.keys(places).find(k=>metric(pos.x,pos.y,...points[k])<.05);
 // Leaving a stationary map is navigation, not a save/migration request.
 // Explicit travel, stopping movement and quest completion keep the original persist().
 const owner=state;
 let anchor={...pos,facing};
 const persist=()=>{if(owner!==state)return;state.pos={...pos};state.facing=facing;anchor={...pos,facing};save();};
 const flushMovement=()=>{if(pos.x!==anchor.x||pos.y!==anchor.y||facing!==anchor.facing)persist();};
 window.addEventListener('pagehide',flushMovement,{signal:controller.signal});
 window.addEventListener('blur',()=>keys.clear(),{signal:controller.signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();last=0;flushMovement();}},{signal:controller.signal});
 const draw=()=>{sprite.style.left=(pos.x*100)+'%';sprite.style.top=(pos.y*100)+'%';sprite.style.backgroundPosition=(frame*100/3)+'% '+(facing*100/3)+'%';const k=placeNear();if(k!==near||interact.disabled===!!k){near=k;interact.disabled=!k;interact.textContent=k?'Interactuar · '+places[k].name:'Interactuar';}};
 function reach(key){stopMotion();goPlace(key);}
 function stopMotion(){waypoints=[];dest=null;keys.clear();frame=0;draw();persist();}
 function travel(key){field.focus({preventScroll:true});keys.clear();if(reduceMotion.matches){pos={x:points[key][0],y:points[key][1]};reach(key);return;}waypoints=routeTo(pos.x,pos.y,key);dest=key;}
 function move(dx,dy,allowed=true){const x=pos.x+dx,y=pos.y+dy;if(!allowed&&nearestSegment(x,y).d>.045)return false;if(x<.10||x>.85||y<.245||y>.925)return false;pos={x,y};if(Math.abs(dx)>Math.abs(dy)*.667)facing=dx>0?2:1;else if(dy)facing=dy>0?0:3;return true;}
 const codes={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};
 field.addEventListener('keydown',e=>{if(codes[e.code]){e.preventDefault();keys.add(e.code);waypoints=[];dest=null;}if((e.key==='Enter'||e.key===' ')&&e.target===field&&placeNear()){e.preventDefault();reach(placeNear());}},{signal:controller.signal});
 window.addEventListener('keyup',e=>keys.delete(e.code),{signal:controller.signal});field.addEventListener('focusout',()=>keys.clear(),{signal:controller.signal});
 main().querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>travel(b.dataset.place));interact.onclick=()=>{const k=placeNear();if(k)reach(k);};
 function tick(t){const dt=last?Math.min(.09,(t-last)/1000||0):0;last=t;let moving=false;
 if(!document.querySelector('#modal').open){if(keys.size){let x=0,y=0;for(const k of keys){x+=codes[k][0];y+=codes[k][1];}const len=Math.hypot(x,y)||1;moving=move(x/len*Math.min(dt,.09)*.24,y/len*Math.min(dt,.09)*.36,false);}
 else if(waypoints.length){const [a,b]=waypoints[0];const d=metric(pos.x,pos.y,a,b);const max=dt*.28;if(d<=max||d<.002){pos={x:a,y:b};waypoints.shift();if(!waypoints.length&&dest){const k=dest;stopMotion();goPlace(k);}}else moving=move((a-pos.x)*max/d,(b-pos.y)*max/d);}}
 if(moving){timer+=dt;frame=reduceMotion.matches?0:[1,0,2,0][Math.floor(timer*8)%4];stationary=false;draw();}else if(!stationary){frame=0;stationary=true;persist();draw();}animation=requestAnimationFrame(tick);}
 stop=()=>{controller.abort();cancelAnimationFrame(animation);flushMovement();};draw();animation=requestAnimationFrame(tick);
 function goPlace(key){const p=places[key],q=state.quest;
 const talk=(body)=>openModal('<div class="npc-tag">'+icon(p.symbol)+esc(p.role)+'</div><h2>'+esc(p.name)+'</h2>'+body+((key==='lina'||key==='market')?'<p><a class="btn outline" href="#expansion/misiones/'+key+'">Encargos secundarios</a></p>':''));
 const finish=()=>{if(state.quest!==q)return;state.quest++;persist();const d=talk('<div class="feedback good"><strong>'+icon('check')+' Misión completada</strong><p>'+esc(quests[q].reward)+' · +25 XP</p></div><p>'+(['Lina te señala el puesto de Milo. Lleva dos manzanas a la guardiana.','Milo dibuja un pozo junto a la campana. Escucha sus indicaciones antes de salir.','El mapa revela una última palabra en la torre. Ya puedes enfrentarte al eco.','La campana suena y todo el pueblo recuerda su saludo. Has completado el capítulo I.'][q])+'</p>'+(q===1?audioButton('Go north to the well.'):'')+'<button class="btn primary" id="world-next">'+(q===3?'Volver a la plaza':'Continuar')+'</button>');d.querySelector('#world-next').onclick=()=>d.close();d.addEventListener('close',()=>{if(!controller.signal.aborted&&location.hash==='#aventura')world(onJournal);},{once:true});};
 if(quests[q]?.place!==key){const msg=q===4?(epilogueLines[key]||'Thank you, friend!'):key==='lina'?'Good morning!':key==='market'?'Two red apples, please.':key==='well'?'Go north to the well.':'Good morning, First Village!';talk('<blockquote lang="en">'+esc(msg)+'</blockquote>'+audioButton(msg)+'<p>'+(q===4?'La campana ha recuperado su voz.':('Tu misión actual es «'+esc(quests[q].title)+'».'))+'</p>');return;}
 const options=(d,answers,valid,reason,onRight)=>{const slot=d.querySelector('.choices');slot.innerHTML=answers.map((a,i)=>'<button class="opt" data-opt="'+i+'">'+esc(a)+'</button>').join('')+'<p class="inline-feedback" role="status"></p>';slot.onclick=e=>{const b=e.target.closest('[data-opt]');if(!b)return;if(+b.dataset.opt===valid)onRight();else{b.disabled=true;slot.querySelector('p').textContent=reason[+b.dataset.opt]||'Inténtalo de nuevo.';}};};
 if(q===0){const d=talk('<blockquote lang="en">Hello! My name is Lina. What is your name?</blockquote>'+audioButton('Hello! My name is Lina.')+audioButton('What is your name?')+'<form id="intro"><label for="sayname">Preséntate en inglés usando tu nombre de viajero.</label><input id="sayname" autocomplete="off" required maxlength="85"><small>Tu nombre de viajero es '+esc(state.name)+'. Puedes empezar con «My name is…».</small><button class="btn dark">Responder</button><p class="inline-feedback" role="status"></p></form>');d.querySelector('#intro').onsubmit=e=>{e.preventDefault();const n=normalize(state.name),v=normalize(d.querySelector('input').value);const prefixes=['my name is ','my names ','i am ','im ','hello my name is ','hi my name is '];if(prefixes.some(p=>v===p+n)||v===n)finish();else d.querySelector('.inline-feedback').textContent='Prueba con «My name is '+state.name+'».';};}
 if(q===1){const d=talk('<p>La guardiana te ha pedido dos manzanas rojas. Elige qué decirle a Milo.</p><blockquote lang="en">Good morning, traveller! What would you like?</blockquote><div class="choices"></div>');options(d,['Two green apples, please.','Two red apples, please.','Three red apples, please.'],1,['Green significa verde. La guardiana te pidió manzanas rojas.','','Three significa tres. Necesitas dos.'],()=>{speak('Two red apples, please.');finish();});}
 if(q===2){const d=talk('<p>La guardiana te recuerda el camino. Escucha para escoger la indicación correcta y recibir el mapa.</p>'+audioButton('Go north to the well.')+audioButton('Go north to the well.',true)+'<details class="hint"><summary>Ver transcripción</summary>Go north to the well.</details><div class="choices"></div>');options(d,['Ve al sur, al mercado.','Ve al norte, al pozo.','Ve al oeste, a la escuela.'],1,['South sería sur. Escucha la primera dirección de nuevo.','','West sería oeste. Well significa pozo.'],finish);}
 if(q===3)boss(talk,finish);
 }
}
const rounds=[
 {line:'What is your name?',scene:'El eco ha olvidado cómo presentarse. ¿Qué respuesta completa el diálogo?',a:['Two apples.','My name is Lina.','Go north.'],good:1,why:'El eco pregunta por un nombre. Busca una presentación.'},
 {line:'Two red apples, please.',scene:'El eco del mercado hace un pedido. Elige qué entregar.',a:['Dos manzanas rojas','Tres manzanas verdes','Dos mapas'],good:0,why:'Two indica dos, red indica el color y apples el objeto.'},
 {line:'Here is your map.',scene:'La guardiana te devuelve el mapa. ¿Qué dices al recibirlo?',a:['My name is Lina.','Go north.','Thank you!'],good:2,why:'Thank you expresa agradecimiento por lo que acabas de recibir.'}
 ];

function boss(talk, finish) {
  if (!state.duel) {
    state.duel = newDuel();
    save();
  }
  const duel = state.duel;
  const active = () => state.quest === 3 && state.duel === duel;

  function draw() {
    const turn = duel.turn;
    const round = rounds[turn];
    if (duel.energy === 0) {
      const dialog = talk('<h3>El eco se ha apagado</h3><p>' + esc(round.why) +
        ' Recupera la energía y vuelve a intentarlo.</p>' +
        '<button class="btn primary" id="retry-duel">Reintentar duelo</button>');
      dialog.querySelector('#retry-duel').onclick = () => {
        if (!active()) return;
        state.duel = newDuel();
        save();
        boss(talk, finish);
      };
      return;
    }
    const feedback = duel.wrong.length || duel.hintTurn === turn ? round.why : '';
    const dialog = talk('<div class="battle-status"><b>Duelo de ecos</b><span></span></div><p>' +
      esc(round.scene) + '</p><blockquote lang="en">' + esc(round.line) + '</blockquote>' +
      audioButton(round.line) + '<div class="choices">' + round.a.map((answer, i) =>
        '<button class="opt" data-n="' + i + '"' +
        (i !== round.good && duel.wrong.includes(i) ? ' disabled' : '') + '>' + esc(answer) + '</button>'
      ).join('') + '</div><button class="text-btn" id="echo-hint"' + (duel.hintUsed ? ' disabled' : '') +
      '>Usar la resonancia del mapa (una pista por duelo)</button><p id="echo-text" role="status">' +
      esc(feedback) + '</p>');
    const status = dialog.querySelector('.battle-status span');
    const syncEnergy = () => { status.textContent = 'Turno ' + (turn + 1) + ' / 3 · Energía ' + duel.energy + '/2'; };
    const hint = dialog.querySelector('#echo-hint');
    const feedbackNode = dialog.querySelector('#echo-text');
    const canAnswer = () => active() && duel.turn === turn && duel.energy > 0;
    syncEnergy();
    hint.onclick = () => {
      if (!canAnswer() || duel.hintUsed) return;
      duel.hintUsed = true;
      duel.hintTurn = turn;
      save();
      hint.disabled = true;
      feedbackNode.textContent = round.why;
    };
    dialog.querySelector('.choices').onclick = event => {
      const button = event.target.closest('[data-n]');
      if (!button || button.disabled || !canAnswer()) return;
      const i = Number(button.dataset.n);
      if (i === round.good) {
        if (turn === rounds.length - 1) {
          state.duel = null;
          finish();
        } else {
          duel.turn++;
          duel.wrong = [];
          save();
          draw();
        }
      } else if (!duel.wrong.includes(i)) {
        duel.wrong.push(i);
        duel.energy--;
        save();
        if (duel.energy === 0) draw();
        else {
          button.disabled = true;
          syncEnergy();
          feedbackNode.textContent = round.why;
        }
      }
    };
  }
  draw();
}
