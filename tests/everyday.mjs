import assert from 'node:assert/strict';
import {scenes} from '../dist/academy/everyday-data.mjs';
import {sceneInventory,controlledTasks,productionTask,evaluateProduction} from '../dist/academy/everyday-model.mjs';
const all=sceneInventory();assert.equal(scenes.length,6);assert.equal(all.length,48);assert.equal(new Set(all.map(t=>t.id)).size,48);
for(const s of scenes){assert.equal(s.dialogue.length,3);assert.equal(s.phrases.length,3);for(const k of ['reading','listening','writing']){const ts=controlledTasks(s,k);assert.equal(ts.length,2);for(const t of ts){assert.ok(t.prompt&&t.why&&t.answers.length);if(t.options.length){assert.equal(new Set(t.options).size,3);assert.ok(t.options.includes(t.answers[0]));}if(k==='listening'){assert.ok(t.audio);assert.ok(!t.prompt.includes(t.audio));}if(k==='writing')assert.equal(t.kind,'write');}}for(const k of ['writing','speaking']){const t=productionTask(s,k);assert.equal(evaluateProduction(t,[0,1,2]).met,true);assert.equal(evaluateProduction(t,[0,0,1]).met,false);assert.equal(evaluateProduction(t,[]).points,0);}}
assert.equal(controlledTasks(scenes[0],'speaking').length,0);
console.log('PASS 6 everyday scenes, 36 controlled tasks, 12 self-assessment rubrics and unique IDs');
