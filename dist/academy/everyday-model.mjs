import {scenes} from './everyday-data.mjs';
import {assessActivity} from '../learning/assessment-engine.mjs';
export const skills=[['reading','Reading'],['listening','Listening'],['writing','Writing'],['speaking','Speaking']];
const make=(scene,kind,i,prompt,answers,why,options=[],audio)=>({id:'ev-'+scene.id+'-'+kind+'-'+(i+1),kind,prompt,answers,why,options,hint:'Lee o escucha los detalles concretos; revisa las expresiones de la escena.',...(audio?{audio}:{})});
export function controlledTasks(scene,skill){
 if(skill==='reading')return scene.reading.map(([q,a,b,c,why],i)=>make(scene,'read',i,scene.passage+' — '+q,[a],why,[a,b,c]));
 if(skill==='listening')return scene.listening.map(([audio,q,a,b,c,why],i)=>make(scene,'listen',i,q,[a],why,[a,b,c],audio));
 if(skill==='writing')return scene.writing.map(([q,answers,why],i)=>make(scene,'write',i,q,answers,why));
 return [];
}
export function productionTask(scene,skill){
 const row=skill==='writing'?scene.write:skill==='speaking'?scene.speak:null;
 if(!row)return null;
 const [prompt,model,criteria]=row;
 return {id:'ev-'+scene.id+'-'+skill+'-production',grading:'human_or_self_rubric',prompt,model,rubric:criteria.map(criterion=>({criterion,points:1})),passPoints:3};
}
export function sceneInventory(){return scenes.flatMap(s=>[...skills.flatMap(([k])=>controlledTasks(s,k)),...['writing','speaking'].map(k=>productionTask(s,k))]);}
export function evaluateProduction(task,indices){const {points,max,met}=assessActivity(task,indices,'self-rubric');return {points,max,met};}
