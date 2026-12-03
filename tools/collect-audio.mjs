// Enumerate the strings that the player receives from the current curriculum.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [curriculumPath, villagePath, ...extraPaths] = process.argv.slice(2);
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
for (const [n, path] of extraPaths.entries()) {
  const lines = JSON.parse(readFileSync(path, 'utf8'));
  lines.forEach((line, i) => {
    if (typeof line === 'string') add(`extra${n + 1}`, `extra${n + 1}/${i}`, line);
    else add(`extra${n + 1}`, line.ref, line.text, { us: line.us, gb: line.gb });
  });
}
console.log(JSON.stringify(items));
