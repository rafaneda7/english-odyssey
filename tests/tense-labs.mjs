import assert from 'node:assert/strict';
import {labModes,labTasks,tasksFor,labKey} from '../dist/academy/tense-lab-model.mjs';
import {pillarDepth} from '../dist/academy/tense-lab-data.mjs';
const all=Object.values(labTasks).flat();
assert.equal(labModes.length,4);assert.equal(all.length,87);assert.equal(new Set(all.map(t=>t.id)).size,all.length);
assert.equal(labTasks.identifier.length,12);assert.equal(new Set(labTasks.identifier.map(t=>t.tense)).size,12);
assert.equal(labTasks.selector.length,27);assert.equal(labTasks.mistakes.length,24);assert.equal(labTasks.machine.length,24);
for(const t of all){assert.ok(t.prompt&&t.why&&t.hint&&t.answers.every(Boolean),t.id);if(t.kind==='choice'){assert.equal(new Set(t.options).size,3);assert.ok(t.options.includes(t.answers[0]));}else assert.equal(t.options.length,0);}
assert.equal(labTasks.machine[0].answers[0],'She worked at the inn last Monday.');
assert.equal(labTasks.machine[1].answers[0],'He did not study English last Monday.');
assert.equal(labTasks.machine[2].answers[0],'Did they go to the market last Friday?');
assert.equal(labTasks.machine[3].answers[0],'I was ready yesterday.');
assert.equal(labTasks.machine[7].answers[0],'He will not be ready tomorrow.');
assert.equal(labTasks.machine[11].answers[0],'Are they ready now?');
assert.equal(labTasks.machine[22].answers[0],'I will have been working at the inn for two hours by noon tomorrow.');
assert.equal(tasksFor('selector','present-simple').length,6);
assert.equal(tasksFor('machine','unknown').length,0);
assert.notEqual(labKey('machine'),labKey('machine','past-simple'));
assert.equal(Object.keys(pillarDepth).length,3);assert.ok(Object.values(pillarDepth).every(x=>x.length===4));
console.log('PASS 87 tense lab tasks, stable IDs, four modes, seven transformation references and three deeper pillar sections');

assert.equal(labTasks.mistakes[2].answers[0],'I do not understand this word.');
assert.equal(labTasks.mistakes[7].answers[0],'He did not bring his book.');
assert.equal(labTasks.mistakes[14].answers[0],'When the shop opens, I will go inside.');
