// A common result contract, not a replacement for the existing scoring policies.
import {normalize} from '../common.js';
import {gradeControlled,scoreRubric} from '../academy/expansion-model.mjs';
const sharedSpelling = {
  colour:'color', colours:'colors', coloured:'colored', favourite:'favorite',
  favourites:'favorites', neighbour:'neighbor', neighbours:'neighbors',
  centre:'center', centres:'centers', theatre:'theater', grey:'gray',
  travelled:'traveled', travelling:'traveling', traveller:'traveler',
  travellers:'travelers', organise:'organize', organised:'organized'
};
function writtenKey(value) {
  return normalize(value).split(' ').map(word => Object.hasOwn(sharedSpelling, word)
    ? sharedSpelling[word] : word).join(' ');
}
const automatic=met=>({mode:'automatic',met,points:met?1:0,max:1});
export function assessActivity(task,response,policy){
 switch(policy){
 case 'legacy-normalized':{
  const key=task.kind==='write'?writtenKey:normalize;
  return automatic(task.answers.some(accepted=>key(accepted)===key(response)));
 }
 case 'legacy-exact':return automatic(task.answers.includes(response));
 case 'controlled':return automatic(gradeControlled(task,response));
 case 'self-rubric':return {mode:'self-rubric',...scoreRubric(task,response)};
 default:throw Error('Unsupported assessment policy: '+policy);
 }
}
// There is no human-assessment workflow in the existing application. Self-rubric
// results are declarations by the learner, never independently rated performance.
