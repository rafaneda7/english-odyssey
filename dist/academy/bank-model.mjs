import {tenseUnitsRaw} from './bank-tense-data.mjs';
import {skillUnitsRaw} from './bank-skills-data.mjs';
import {lexicalPacks} from './bank-lexicon-data.mjs';
import {extendedUnitsRaw} from './bank-extended-data.mjs';
import {contrastPacks} from './bank-contrast-data.mjs';
import {checkpointRaw} from './bank-checkpoint-data.mjs';
import {productionPacks} from './bank-production-data.mjs';
import {dialoguePacks} from './bank-dialogue-data.mjs';
import {pronunciationPacks} from './bank-pronunciation-data.mjs';
import {tenseWorkshopPacks} from './bank-tense-workshop-data.mjs';
import {cultureUnits} from './bank-culture-data.mjs';
import {grammarApplicationPacks,capstone} from './bank-application-data.mjs';
import {lexicalId,bankLexicon} from './bank-lexicon.mjs';
export const levelsBank=['Pre-A1','A1','A2','B1','B1+','B2'];
export const skillsBank=[['grammar','Gramática'],['vocabulary','Vocabulario'],['reading','Reading'],['listening','Listening'],['writing','Writing'],['speaking','Speaking']];
const base=(id,skill,kind,prompt,answers,why,extra={})=>({id,skill,kind,prompt,answers,why,feedback:why,hint:'Vuelve a los modelos de la unidad y localiza la pista relevante.',grading:'normalized_exact',options:[],...extra});
const choice=(id,skill,kind,[prompt,answer,b,c,why],extra={})=>base(id,skill,kind,prompt,[answer],why,{grading:'exact_option',options:[answer,b,c],...extra});
const production=(id,skill,[prompt,model,criteria])=>base(id,skill,skill==='writing'?'writing':'speaking',prompt,[model],'Compara el modelo con tu intento; no es la única respuesta válida.',{grading:'human_or_self_rubric',rubric:criteria.map(criterion=>({criterion,points:1})),passPoints:criteria.length,acceptedAlternatives:[]});
function tenseUnit([tense,level,title,goal,theory,examples,choices,writes,open]){
 const id='deep-'+tense,skill=open[0].includes('oralmente')||open[0].includes('voz alta')?'speaking':'writing';
 return {id,level,title,goal,theory,examples,topics:['grammar',tense],tasks:[...choices.map((q,i)=>choice(id+'-g'+(i+1),'grammar','choice',q)),...writes.map(([prompt,answers,why],i)=>base(id+'-w'+(i+1),'grammar','write',prompt,answers,why)),production(id+'-p1',skill,open)]};
}
// Source-dependent production must be usable from a standalone skill route.
const skillSources=new Set(['evidence-opinion','digital-check','evidence-argument','public-debate','formal-resolution']);
const extendedSources=new Set(['repair-brief','school-exchange','energy-choice','volunteer-conflict','data-privacy','news-framing']);
const cultureSources=new Set(['workshop-board','sports-centre','train-options','photo-exhibition','community-garden','oral-history','nature-trail','heritage-display','repair-cafe','music-review','unreliable-narrator','urban-shade','science-communication']);
const updateSources=new Set(['repair-brief','school-exchange','volunteer-conflict','sports-centre','train-options','photo-exhibition','community-garden','nature-trail']);
function withSource(task,source){return source?{...task,passage:source}:task;}
function skillUnit([key,level,title,goal,theory,examples,passage,reading,listening,language,order,writing,speaking]){
 const id='skills-'+key;
 const [prompt,tokens,why]=order;
 const shuffled=[...tokens.slice(2),...tokens.slice(0,2)].reverse();
 return {id,level,title,goal,theory,examples,topics:['everyday','vocabulary','reading','listening','writing','speaking','grammar',...(level==='Pre-A1'?['foundations']:[])],tasks:[
 ...reading.map((q,i)=>choice(id+'-r'+(i+1),'reading','read',q,{passage})),
 ...listening.map(([audio,...q],i)=>choice(id+'-l'+(i+1),'listening','listen',q,{audio})),
 ...language.map(([skill,...q],i)=>choice(id+'-v'+(i+1),skill,'choice',q)),
 base(id+'-o1','grammar','order',prompt,[tokens],why,{grading:'token_sequence',tokens:shuffled}),
 withSource(production(id+'-p1','writing',writing),skillSources.has(key)?passage:null),withSource(production(id+'-p2','speaking',speaking),skillSources.has(key)?passage:null)]};
}
function lexicalUnit([key,level,title,goal,rows]){
 const id='lex-'+key,cards=bankLexicon.filter(w=>w.lessonId===id);
 return {id,level,title,goal,theory:['Estudia las expresiones dentro de frases completas, no como traducciones aisladas.','Recupera la expresión inglesa a partir de la frase y su significado; añade al repaso las que te cuesten.'],examples:cards.map(w=>[w.example,w.exampleEs]),topics:['vocabulary',...(level==='Pre-A1'?['foundations']:[])],tasks:rows.map(([en,es,cloze,b,c,exampleEs,why],i)=>choice(lexicalId(key,i)+'-practice','vocabulary','choice',['Completa según la traducción: '+cloze,en,b,c,why],{supportEs:exampleEs}))};
}
function extendedUnit(u,prefix='extended-'){
 const id=prefix+u.id;
 return {id,level:u.level,title:u.title,goal:u.goal,theory:u.theory,examples:u.examples,topics:['reading','listening','writing','speaking','grammar','vocabulary','everyday',...(u.level==='Pre-A1'?['foundations']:[])],tasks:[
 ...u.reading.map((q,i)=>choice(id+'-r'+(i+1),'reading','read',[u.title+' — '+q[0],...q.slice(1)],{passage:u.passage})),
 ...u.listening.map((q,i)=>choice(id+'-l'+(i+1),'listening','listen',[u.title+' — '+q[0],...q.slice(1)],{audio:u.audio})),
 ...u.language.map(([skill,...q],i)=>choice(id+'-g'+(i+1),skill,'choice',q)),
 ...['writing','speaking'].map((skill,i)=>{const sourceSet=prefix==='culture-'?cultureSources:extendedSources;const source=sourceSet.has(u.id)?u.passage+(updateSources.has(u.id)?'\n\nUpdate / additional information:\n'+u.audio:''):null;return withSource(production(id+(i?'-s1':'-w1'),skill,u[skill]),source);})]};
}
function contrastUnit([key,level,title,goal,theory,a,b,rows]){
 const id='contrast-'+key;
 return {id,level,title,goal,theory:[theory,'Comprueba la función comunicativa de la estructura antes de elegir una forma. Explica por qué las alternativas no encajan en el contexto.'],examples:[a,b],topics:['grammar'],tasks:rows.map((q,i)=>choice(id+'-g'+(i+1),'grammar','choice',[title+' — '+q[0],...q.slice(1)]))};
}
function checkpointUnit(c){
 const id='checkpoint-'+c.level;
 return {id,level:c.level,title:'Comprobación '+c.level,goal:c.goal,assessment:true,policy:{autoTotal:8,autoCorrectMin:6,manualRequired:true},theory:['Resuelve situaciones nuevas sin consultar las respuestas de las lecciones. Recibirás explicación inmediata y podrás repetir.','La comprobación orienta el repaso; no equivale a una certificación MCER. Los ocho ítems controlados y las dos producciones autoevaluadas se registran por separado.'],examples:[['Check your answers.','Revisa tus respuestas.'],['Explain your choice.','Explica tu elección.']],topics:['assessment'],tasks:[
 ...c.reading.map(([passage,...q],i)=>choice(id+'-r'+(i+1),'reading','read',['Comprobación '+c.level+' — '+q[0],...q.slice(1)],{passage})),
 ...c.listening.map(([audio,...q],i)=>choice(id+'-l'+(i+1),'listening','listen',['Comprobación '+c.level+' — '+q[0],...q.slice(1)],{audio})),
 ...c.language.map(([skill,...q],i)=>choice(id+'-g'+(i+1),skill,'choice',['Comprobación '+c.level+' — '+q[0],...q.slice(1)])),
 withSource(production(id+'-w1','writing',c.writing),c.productionSources?.writing),withSource(production(id+'-s1','speaking',c.speaking),c.productionSources?.speaking)]};
}
function productionUnit([key,level,title,goal,theory,a,b,rows]){
 const id='production-'+key;
 return {id,level,title,goal,theory:[theory,'Realiza primero tu intento. Usa el modelo como referencia, no como una respuesta única. Revisa los tres criterios y repite si detectas una dificultad.'],examples:[a,b],topics:['writing','speaking','production','everyday',...(level==='Pre-A1'?['foundations']:[])],tasks:rows.map(([skill,prompt,answer,criteria,source],i)=>withSource(production(id+'-p'+(i+1),skill,[title+' — '+prompt,answer,criteria]),source))};
}
function dialogueUnit([key,level,title,goal,theory,a,b,turns,oral]){
 const id='dialogue-'+key;
 return {id,level,title,goal,theory:[theory,'Escucha el turno de tu interlocutor antes de seleccionar una respuesta. Los últimos turnos son simulaciones guiadas con autoevaluación, no conversaciones libres con IA.'],examples:[a,b],topics:['dialogue','everyday','listening','speaking',...(level==='Pre-A1'?['foundations']:[])],tasks:[...turns.map(([audio,prompt,answer,b,c,why],i)=>choice(id+'-l'+(i+1),'listening','listen',[title+' · Turno '+(i+1)+' — '+prompt,answer,b,c,why],{audio})),...oral.map((q,i)=>withSource(production(id+'-s'+(i+1),'speaking',[title+' — '+q[0],q[1],q[2]]),q[3]))]};
}
function pronunciationUnit([key,level,title,goal,theory,a,b,rows,oral]){
 const id='pronunciation-'+key;
 return {id,level,title,goal,theory:[theory,'Escucha el audio antes de elegir. La voz depende de tu navegador y variante seleccionada; estos ejercicios son de percepción y producción guiada, no una prueba clínica ni una puntuación fonética.'],examples:[a,b],topics:['pronunciation','listening','speaking',...(level==='Pre-A1'?['foundations']:[])],tasks:[...rows.map(([word,answer,b,c,why,context],i)=>choice(id+'-l'+(i+1),'listening','listen',[title+' · '+(i+1)+' — ¿Qué palabra escuchas'+(context?' en la frase':'')+'?',answer,b,c,why],{audio:context||word})),...oral.map((q,i)=>production(id+'-s'+(i+1),'speaking',[title+' — '+q[0],q[1],q[2]]))]};
}
function tenseWorkshopUnit([key,level,title,goal,theory,a,b,rows]){
 const id='workshop-'+key;
 return {id,level,title,goal,theory:[theory,'En las transformaciones, respeta la indicación de escribir una forma concreta. En las elecciones, interpreta el contexto antes de seleccionar una respuesta.'],examples:[a,b],topics:['grammar',key,'tense-workshop'],tasks:rows.map((q,i)=>q.length===3?base(id+'-w'+(i+1),'grammar','write',title+' — '+q[0],[q[1]],q[2]):choice(id+'-c'+(i+1),'grammar','choice',[title+' — '+q[0],...q.slice(1)]))};
}
// Explicit, reviewed variants only: never normalize unrelated words globally.
const applicationVariants={
 'application-phrasal-syntax-w3':['out'],
 'application-participle-clauses-w1':['Realizing']
};
function applicationUnit([key,level,title,goal,theory,a,b,rows]){
 const id='application-'+key;
 return {id,level,title,goal,theory:[theory,'Escribe la forma indicada o elige la opción que mejor expresa el propósito especificado. Comprueba el significado y no solo la terminación.'],examples:[a,b],topics:['grammar',...(level==='Pre-A1'?['foundations']:[])],tasks:rows.map((q,i)=>q.length===3?base(id+'-w'+(i+1),'grammar','write',title+' — '+q[0],[q[1],...(applicationVariants[id+'-w'+(i+1)]??[])],q[2]):choice(id+'-c'+(i+1),'grammar','choice',[title+' — '+q[0],...q.slice(1)]))};
}
function capstoneUnit(c){return {id:c.id,level:c.level,title:c.title,goal:c.goal,theory:c.theory,examples:c.examples,topics:['writing','reading','production','capstone'],tasks:[{...production(c.id+'-w1','writing',[c.prompt,c.answer,c.criteria]),passage:c.passage}]};}
export const bankUnits=[...tenseUnitsRaw.map(tenseUnit),...skillUnitsRaw.map(skillUnit),...lexicalPacks.map(lexicalUnit),...extendedUnitsRaw.map(u=>extendedUnit(u)),...contrastPacks.map(contrastUnit),...checkpointRaw.map(checkpointUnit),...productionPacks.map(productionUnit),...dialoguePacks.map(dialogueUnit),...pronunciationPacks.map(pronunciationUnit),...tenseWorkshopPacks.map(tenseWorkshopUnit),...cultureUnits.map(u=>extendedUnit(u,'culture-')),...grammarApplicationPacks.map(applicationUnit),capstoneUnit(capstone)];
export const bankTasks=bankUnits.flatMap(u=>u.tasks);
export const byTopic=topic=>bankUnits.filter(u=>u.topics.includes(topic));
export const bankSession=(id,skill='all')=>id+':'+skill;
export function bankSelection(unit,skill='all'){return skill==='all'?unit.tasks:unit.tasks.filter(t=>t.skill===skill);}
export function bankStats(records={}){
 const completed=bankTasks.filter(t=>Number.isSafeInteger(records?.[t.id]?.attempts)&&records[t.id].attempts>0);
 return {total:bankTasks.length,attempted:completed.length,controlledCorrect:completed.filter(t=>t.grading!=='human_or_self_rubric'&&records[t.id].last===true).length,selfMet:completed.filter(t=>t.grading==='human_or_self_rubric'&&records[t.id].last===true).length};
}
