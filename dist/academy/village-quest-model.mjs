import {questSpecs} from './village-quest-data.mjs';
export const questIds=questSpecs.map(x=>x[0]);
export const questPlace=id=>questSpecs.find(x=>x[0]===id)?.[1];
export const questSession=id=>'village-side-'+id;
export function questTasks(id){
 const spec=questSpecs.find(x=>x[0]===id);if(!spec)return [];
 return spec[2].map(([kind,prompt,answer,options,why,extra,normal,slow],i)=>{
 const t={id:questSession(id)+'-'+(i+1),kind,prompt,answers:[answer],options,why,hint:'Consulta la lección de este encargo y vuelve a intentarlo.',feedback:why,grading:options.length?'exact_option':'normalized_exact'};
 if(kind==='speaking')Object.assign(t,{grading:'human_or_self_rubric',rubric:extra.map(criterion=>({criterion,points:1})),passPoints:extra.length,acceptedAlternatives:[]});
 if(kind==='listen')Object.assign(t,{audio:extra,...(normal?{audioFiles:{normal,slow}}:{})});
 if(answer==='sixteen')t.answers.push('16');
 if(answer==='This is a ticket.')t.answers.push("This's a ticket.");
 if(answer==='That is a coin.')t.answers.push("That's a coin.");
 return t;
 });
}
export function questPolicy(id){const ts=questTasks(id),autoTotal=ts.filter(t=>t.grading!=='human_or_self_rubric').length;return {autoTotal,autoCorrectMin:autoTotal,manualRequired:autoTotal!==ts.length};}
export const questDone=(sessions,id)=>sessions?.[questSession(id)]?.passed===true;
