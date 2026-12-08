// Stable-ID grading for the original rich curriculum. No automatic speaking or free-writing scoring.
function normalized(value,caseSensitive=false){
 let v=String(value??'').normalize('NFKC').replace(/[‘’]/g,"'").trim().replace(/\s+/g,' ');
 v=v.replace(/[.!?]+$/,'').trim();
 return caseSensitive?v:v.toLocaleLowerCase('en');
}
export function gradeControlled(task,response){
 switch(task.grading){
 case 'exact_option':return typeof response==='string'&&task.answers.some(a=>a===response);
 case 'normalized_exact':return typeof response==='string'&&task.answers.some(a=>{const sensitive=/^[A-Za-z]$/.test(a)||/mayúscula|minúscula/i.test(task.prompt);return normalized(a,sensitive)===normalized(response,sensitive);});
 case 'token_sequence':return Array.isArray(response)&&task.answers.some(a=>a.length===response.length&&a.every((v,i)=>v===response[i]));
 case 'all_pairs':return !!response&&typeof response==='object'&&!Array.isArray(response)&&task.answers.some(a=>Object.keys(a).length===Object.keys(response).length&&Object.keys(a).every(k=>Object.hasOwn(response,k)&&a[k]===response[k]));
 default:throw new Error('Production requires a human or self-assessment rubric');
 }
}
export function scoreRubric(task,selected){
 if(task.grading!=='human_or_self_rubric'||!Array.isArray(selected))throw new Error('Invalid rubric');
 const indices=new Set(selected.filter(i=>Number.isInteger(i)&&i>=0&&i<task.rubric.length));
 const points=task.rubric.reduce((sum,c,i)=>sum+(indices.has(i)?c.points:0),0);
 return {points,max:task.rubric.reduce((sum,c)=>sum+c.points,0),met:points>=task.passPoints};
}
export function shuffledChoices(options,random=Math.random){
 const out=[...options];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;
}
export function passAssessment(policy,result,expectedManualTotal){
 if(!policy||!result)return false;
 const {autoTotal,autoCorrect,manualTotal,manualMet}=result;
 if(![autoTotal,autoCorrect,manualTotal,manualMet].every(n=>Number.isSafeInteger(n)&&n>=0)||autoCorrect>autoTotal||manualMet>manualTotal)return false;
 return autoTotal===policy.autoTotal&&autoCorrect>=policy.autoCorrectMin&&(expectedManualTotal===undefined||manualTotal===expectedManualTotal)&&(!policy.manualRequired||(manualTotal>0&&manualMet===manualTotal));
}
export function nextTaskRecord(old,ok,manual,now=Date.now()){
 const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const attempts=valid(old?.attempts),correct=Math.min(valid(old?.correct),attempts);
 return {attempts:Math.min(Number.MAX_SAFE_INTEGER,attempts+1),correct:Math.min(Number.MAX_SAFE_INTEGER,correct+(ok?1:0)),last:!!ok,mode:manual?'self':'auto',at:now};
}
export function nextReview(old,remembered,now=Date.now()){
 const box=Number.isInteger(old?.box)&&old.box>=0&&old.box<=6?old.box:0;
 const newBox=remembered?Math.min(box+1,6):0;
 return {box:newBox,due:now+[1,3,7,14,30,60,60][newBox]*86400000};
}
