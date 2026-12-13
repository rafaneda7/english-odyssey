import assert from 'node:assert/strict';
import {grammarCourses,grammarTasks} from '../dist/academy/grammar-courses.mjs';
assert.equal(grammarCourses.length,23);assert.equal(new Set(grammarCourses.map(c=>c.id)).size,grammarCourses.length);assert.ok(grammarCourses.every(c=>c.sections.length>=4&&c.examples.length>=4));const tasks=grammarCourses.flatMap(grammarTasks);assert.equal(tasks.length,137);assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);assert.ok(tasks.every(t=>t.why&&t.options.length===3&&new Set(t.options).size===3&&t.options.includes(t.answers[0])));console.log('PASS '+grammarCourses.length+' grammar topics and '+tasks.length+' task records');

assert.ok(grammarCourses.find(c=>c.id==='writing-basics').stage===1);assert.ok(grammarCourses.find(c=>c.id==='auxiliaries-short-answers').stage===2);assert.equal(new Set(tasks.map(t=>t.prompt)).size,tasks.length);console.log('PASS 9 additional foundation/advanced grammar units, 54 new activities');
