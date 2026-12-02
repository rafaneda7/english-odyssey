import assert from 'node:assert/strict';
import { levels, lessons, assessments } from '../dist/curriculum.js';
import * as original from '../rescate/fragmentos/curriculum-pre-a1.mjs';

assert.deepEqual(levels, original.levels);
assert.deepEqual(lessons.slice(0, 3), original.lessons);
assert.equal(new Set(lessons.map(l => l.id)).size, 14);
assert.deepEqual(levels.map(v => lessons.filter(l => l.level === v.id).length), [4, 2, 2, 2, 2, 2]);
assert.deepEqual(lessons.slice(0, 4).map(l => l.id), ['first-hello', 'colours-and-numbers', 'find-the-well', 'market-please']);
assert.ok(lessons.some(l => l.id === 'valley-footprints' && l.level === 'A2'));
for (const lesson of lessons) {
  assert.ok(lesson.goal && lesson.tip && lesson.title, lesson.id);
  assert.equal(lesson.words.length, 3);
  assert.equal(lesson.examples.length, 2);
  assert.equal(lesson.tasks.length, 4);
  assert.ok(lesson.tasks.some(t => t.kind === 'listen') && lesson.tasks.some(t => t.kind === 'write'));
}
assert.deepEqual(levels.map(l => assessments[l.id].length), Array(6).fill(4));
for (const t of [...lessons.flatMap(l => l.tasks), ...Object.values(assessments).flat()]) {
  assert.ok(t.prompt && t.why && t.hint && t.answers.length);
  assert.ok(!t.options || (new Set(t.options).size === t.options.length && t.options.includes(t.answers[0])), t.prompt);
  assert.ok(t.kind !== 'listen' || t.audio);
}
console.log('PASS 6 regiones, 14 lecciones, 56 actividades, 42 fichas, 28 ejemplos y 24 preguntas; tres lecciones transcritas intactas.');
