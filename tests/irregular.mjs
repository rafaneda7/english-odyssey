import assert from 'node:assert/strict';
import {irregularVerbs,gradeVerb,pattern} from '../dist/academy/irregular-verbs.mjs';
assert.ok(irregularVerbs.length>=100);assert.equal(new Set(irregularVerbs.map(v=>v.id)).size,irregularVerbs.length);for(const v of irregularVerbs){assert.ok(v.ipa&&v.example&&v.translation&&v.es);assert.ok(gradeVerb(v,v.id==='be'?'was/were':v.past[0],v.participle[0]).ok);assert.equal(gradeVerb(v,'nonsense','nonsense').ok,false);assert.ok(['AAA','ABB','ABA','Otros'].includes(pattern(v)));}assert.ok(gradeVerb(irregularVerbs.find(v=>v.id==='get'),'got','gotten').ok);assert.equal(gradeVerb(irregularVerbs.find(v=>v.id==='be'),'was','been').ok,false);console.log('Irregular verbs:',irregularVerbs.length,'verified records');

assert.equal(irregularVerbs.length,110);
for(const v of irregularVerbs){assert.ok(v.ipaPast&&v.ipaParticiple&&v.perfectExample&&v.perfectTranslation);assert.ok(['core','extension'].includes(v.priority));for(const p of v.past)for(const pp of v.participle)assert.ok(gradeVerb(v,v.id==='be'?'was/were':p,pp).ok,v.id);}
assert.equal(irregularVerbs.find(v=>v.id==='read').ipaPast,'red');
assert.equal(gradeVerb(irregularVerbs.find(v=>v.id==='go'),'went','went').participleOK,false);
console.log('PASS enhanced IPA, participle examples and accepted variants for 110 entries.');
