import {conjugate} from './conjugation.mjs';
import {courses} from './tense-courses.mjs';
import {identifiers,selectors,mistakes,transformations} from './tense-lab-data.mjs';
export const labModes=[['machine','The Time Machine','Cambia la referencia temporal manteniendo sujeto, significado y tipo de frase.'],['identifier','Tense Identifier','Reconoce las doce estructuras por sus auxiliares y formas verbales.'],['selector','Tense Selector','Elige la frase que encaja con una situación concreta.'],['mistakes','Common Mistakes Lab','Corrige por escrito errores frecuentes de gramática.']];
const names=Object.fromEntries(courses.map(c=>[c.id,c.name]));
const hints=Object.fromEntries(courses.map(c=>[c.id,c.rules]));
const make=(mode,i,tense,prompt,answers,why,options=[])=>({id:'tl-'+mode+'-'+String(i+1).padStart(3,'0'),tense,kind:options.length?'choice':'write',prompt,answers,options,hint:hints[tense],why});
export const labTasks={
 identifier:identifiers.map(([sentence,tense,why],i)=>{const idx=courses.findIndex(c=>c.id===tense),options=[names[tense],names[courses[(idx+3)%12].id],names[courses[(idx+1)%12].id]];return make('identifier',i,tense,'Identifica la estructura: '+sentence,[names[tense]],why,options);}),
 selector:selectors.map(([tense,prompt,answer,b,c,why],i)=>make('selector',i,tense,prompt,[answer],why,[answer,b,c])),
 mistakes:mistakes.map(([tense,bad,good,why],i)=>make('mistakes',i,tense,'Corrige el error sin cambiar el significado. Usa formas completas: '+bad,[good,...(good.includes('travelling')?[good.replace('travelling','traveling')]:[])],why)),
 machine:transformations.map(([subject,verb,kind,comp,from,to,oldTime,newTime],i)=>{const original=conjugate(from,subject,verb,kind,comp,oldTime),answer=conjugate(to,subject,verb,kind,comp,newTime);return make('machine',i,to,'Transforma al '+names[to]+'; marcador: '+(newTime||'ninguno')+'. Conserva sujeto, complemento y tipo de frase. Usa formas completas: '+original,[answer],'Modelo: '+answer+' '+hints[to]);})
};
export function tasksFor(mode,tense=''){const list=labTasks[mode]||[];return tense?list.filter(t=>t.tense===tense):list;}
export function labKey(mode,tense=''){return mode+(tense?':'+tense:'');}
