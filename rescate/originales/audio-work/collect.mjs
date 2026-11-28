import fs from 'node:fs';
const base = '/workspace/sites/english-odyssey/dist';
let source = fs.readFileSync(base + '/js/content.js','utf8');
if (!source.includes('export const exams')) source += '\n];\nexport const exams = {};';
const {lessons, exams} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const path = '/workspace/scratch/30475f95be81/audio-work';
const items = [];
function add(text, bank, options={}) {
  if (typeof text === 'string' && text.trim()) items.push({text, bank, ...options});
}
for(const lesson of lessons) {
 const bank = lesson.level.replace('Pre-A1','pre').replace('+','plus').toLowerCase();
 for(const [i,task] of lesson.tasks.entries()) if(task.audio) add(task.audio, bank, {person: i%2});
 for(const [i,example] of lesson.examples.entries()) add(example.en, bank, {person: i%2});
 for(const w of lesson.words) {
   add(w.en,bank, {us:w.us,gb:w.gb});
   add(w.example,bank);
 }
}
for(const [level,tasks] of Object.entries(exams)) {
 const bank=level.replace('Pre-A1','pre').replace('+','plus').toLowerCase();
 for(const [i,task] of tasks.entries()) if(task.audio) add(task.audio,bank,{person:i%2});
}
const {marketDialogue,marketDialogueAudio} = await import(base + '/js/audio.js');
items.unshift({text:marketDialogueAudio,bank:'market',dialogue:marketDialogue});
for (const [i,line] of marketDialogue.entries()) add(line.text,'market',{person:i%2});
if (fs.existsSync(path+'/world.json')) for (const [i,line] of JSON.parse(fs.readFileSync(path+'/world.json')).entries()) add(line,'village',{person:i%2});
console.log(JSON.stringify(items));
