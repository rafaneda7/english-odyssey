// Presentation choices only. Historical exports and imports continue to use Store v1.
const key = 'englishOdyssey.guidance.ui.v1';
export const goals = [
  {id:'start', title:'Empezar desde cero', hint:'Saludos, nombres y primeras frases', theme:'identity'},
  {id:'daily', title:'Hablar en mi día a día', hint:'Rutinas, familia y horarios', theme:'routines'},
  {id:'work', title:'Usar el inglés en el trabajo', hint:'Instrucciones, tareas y responsabilidades', theme:'work'},
  {id:'travel', title:'Preparar un viaje', hint:'Indicaciones, billetes y cambios de planes', theme:'travel'},
  {id:'grammar', title:'Entender la gramática', hint:'Del presente a las historias y los planes', theme:'routines', skill:'grammar'},
  {id:'listen', title:'Comprender lo que escucho', hint:'Reconocer información en situaciones cotidianas', theme:'identity', skill:'listening'},
  {id:'words', title:'Ampliar mi vocabulario', hint:'Palabras para comprar y pedir lo que necesito', theme:'shopping'}
];
const cleanGoals = list => Array.isArray(list) ? [...new Set(list.filter(id => goals.some(g => g.id === id)))] : [];
const initial = () => ({version:1, goals:[], draft:null, confirmed:false, theme:''});
function clean(value) {
  if (value?.version !== 1) return initial();
  return {version:1, goals:cleanGoals(value.goals), draft:Array.isArray(value.draft) ? cleanGoals(value.draft) : null,
    confirmed:value.confirmed === true, theme:typeof value.theme === 'string' && /^[a-z-]{1,24}$/.test(value.theme) ? value.theme : ''};
}
let current;
let memoryOnly = false;
export function preferences() {
  if (!memoryOnly) {
    try { current = clean(JSON.parse(localStorage.getItem(key))); }
    catch { memoryOnly = true; }
  }
  return structuredClone(current ?? initial());
}
export function remember(changes) {
  current = clean({...preferences(), ...changes});
  try { localStorage.setItem(key, JSON.stringify(current)); memoryOnly = false; }
  catch { memoryOnly = true; }
  return !memoryOnly;
}
export const temporaryPreferences = () => memoryOnly;
