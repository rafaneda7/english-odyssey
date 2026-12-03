// Enumerate the strings that the player receives from the current curriculum.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { epilogueLines } from '../dist/village-epilogue.mjs';

const [curriculumPath, villagePath] = process.argv.slice(2);
const { lessons, assessments } = await import(pathToFileURL(resolve(curriculumPath)));
const items = [];
function add(source, ref, text, variants = {}) {
  if (typeof text !== 'string' || !text.trim()) throw new Error(`Missing audio text at ${ref}`);
  items.push({ source, ref, text, ...variants });
}
for (const lesson of lessons) {
  const source = ['first-hello', 'colours-and-numbers', 'find-the-well'].includes(lesson.id) ? 'fragment' : 'curriculum';
  const ref = `lessons/${lesson.id}`;
  lesson.tasks.forEach((task, i) => {
    if (task.audio) add(source, `${ref}/tasks/${i}/audio`, task.audio);
  });
  lesson.examples.forEach((example, i) => add(source, `${ref}/examples/${i}/en`, example.en));
  lesson.words.forEach((word, i) => {
    add(source, `${ref}/words/${i}/en`, word.en, { us: word.us, gb: word.gb });
    add(source, `${ref}/words/${i}/example`, word.example);
  });
}
for (const [level, tasks] of Object.entries(assessments)) {
  tasks.forEach((task, i) => {
    if (task.audio) add('curriculum', `assessments/${level}/${i}/audio`, task.audio);
  });
}
const village = JSON.parse(readFileSync(villagePath, 'utf8'));
village.forEach((line, i) => add('village', `village/${i}`, line));
for (const [place, line] of Object.entries(epilogueLines)) add('epilogue', `epilogue/${place}`, line);
console.log(JSON.stringify(items));
