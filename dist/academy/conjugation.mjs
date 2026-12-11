// Curated lexical forms; this is not an unrestricted natural-language generator.
export const verbs=[["work","works","worked","worked","working","trabajar","at the inn"],["study","studies","studied","studied","studying","estudiar","English"],["be","is","was","been","being","ser / estar","ready"],["go","goes","went","gone","going","ir","to the market"],["eat","eats","ate","eaten","eating","comer","lunch"],["have","has","had","had","having","tomar / tener","lunch"],["write","writes","wrote","written","writing","escribir","a letter"],["read","reads","read","read","reading","leer","a book"],["live","lives","lived","lived","living","vivir","in Valencia"],["play","plays","played","played","playing","jugar","chess"],["know","knows","knew","known","knowing","saber","the answer"],["do","does","did","done","doing","hacer","the task"],["walk","walks","walked","walked","walking","caminar","to school"],["stop","stops","stopped","stopped","stopping","parar","the game"],["make","makes","made","made","making","hacer","a plan"]];
export const subjects=["I","you","he","she","it","we","they"];
export const tenseIds=["present-simple","past-simple","future-simple","present-continuous","past-continuous","future-continuous","present-perfect","past-perfect","future-perfect","present-perfect-continuous","past-perfect-continuous","future-perfect-continuous"];
export function conjugate(id,subject,verb,kind='affirmative',complement='',time=''){
 if(!subjects.includes(subject)||!tenseIds.includes(id)||!verbs.some(v=>v[0]===verb)||!['affirmative','negative','question'].includes(kind))throw new Error('Unsupported grammar input');
 const [base,third,past,part,ing]=verbs.find(v=>v[0]===verb);
 if(id.includes('continuous')&&['be','know'].includes(base))return null;
 const singular=['he','she','it'].includes(subject);
 const am=subject==='I'?'am':singular?'is':'are';
 const was=(subject==='I'||singular)?'was':'were';
 const has=singular?'has':'have';
 let aux='',tail='',plain='';
 switch(id){
 case 'present-simple': if(base==='be'){aux=am;plain=am;}else{aux=singular?'does':'do';tail=base;plain=singular?third:base;}break;
 case 'past-simple':if(base==='be'){aux=was;plain=was;}else{aux='did';tail=base;plain=past;}break;
 case 'future-simple':aux='will';tail=base;break;
 case 'present-continuous':aux=am;tail=ing;break;
 case 'past-continuous':aux=was;tail=ing;break;
 case 'future-continuous':aux='will';tail='be '+ing;break;
 case 'present-perfect':aux=has;tail=part;break;
 case 'past-perfect':aux='had';tail=part;break;
 case 'future-perfect':aux='will';tail='have '+part;break;
 case 'present-perfect-continuous':aux=has;tail='been '+ing;break;
 case 'past-perfect-continuous':aux='had';tail='been '+ing;break;
 case 'future-perfect-continuous':aux='will';tail='have been '+ing;break;
 }
 const words=kind==='question'?[aux,subject,tail]:kind==='negative'?[subject,aux,'not',tail]:[subject,plain||aux,plain?'':tail];
 const raw=[...words,complement,time].filter(Boolean).join(' ');
 return raw[0].toUpperCase()+raw.slice(1)+(kind==='question'?'?':'.');
}
