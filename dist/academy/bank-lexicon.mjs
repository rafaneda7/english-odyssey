import {lexicalPacks} from './bank-lexicon-data.mjs';
export const lexicalId=(key,i)=>'lex-'+key+'-'+String(i+1).padStart(2,'0');
export const bankLexicon=lexicalPacks.flatMap(([key,level,title,goal,rows])=>rows.map(([en,es,cloze,b,c,exampleEs,why],i)=>({id:lexicalId(key,i),lessonId:'lex-'+key,level,topic:title,en,es,example:cloze.replace('___',cloze.startsWith('___')?en.charAt(0).toUpperCase()+en.slice(1):en),exampleEs,why})));
