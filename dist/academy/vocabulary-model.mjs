// One search index, three independent review stores; no save-key migration.
const identity=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en');
const search=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export const pairKey=w=>identity(w.en)+'\u0000'+identity(w.es);
export function mergeVocabulary(lessons,expanded=[],lexicon=[]){
 const groups=new Map();
 function add(w,source){
  const key=pairKey(w);
  if(!groups.has(key))groups.set(key,{key,entries:[]});
  groups.get(key).entries.push({w,...source});
 }
 for(const l of lessons)l.words.forEach((w,i)=>add(w,{source:'legacy',id:l.id+'@'+i,lessonId:l.id,index:i}));
 for(const w of expanded)add(w,{source:'batch01',id:w.id,lessonId:w.lessonId});
 for(const w of lexicon)add(w,{source:'bank',id:w.id,lessonId:w.lessonId});
 return [...groups.values()];
}
export function searchVocabulary(groups,query='',source='all'){
 const q=search(query);
 return groups.filter(g=>(source==='all'||g.entries.some(e=>e.source===source))&&(!q||g.entries.some(({w})=>[w.en,w.es,w.gb,w.us,w.pos].some(v=>typeof v==='string'&&search(v).includes(q)))));
}
export function reviewTarget(group,legacyReview={},batchReview={},bankReview={}){
 const active=group.entries.filter(e=>Boolean((e.source==='legacy'?legacyReview:e.source==='batch01'?batchReview:bankReview)?.[e.id]));
 return {active,target:active[0]??group.entries.find(e=>e.source==='legacy')??group.entries[0]};
}
