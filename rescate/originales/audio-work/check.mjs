import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const base='/workspace/sites/english-odyssey/dist';
const { availableAudio, speak, stopSpeech, marketDialogueAudio }=await import(base+'/js/audio.js');
const { lessons,exams }=await import(base+'/js/content.js');
const {clips}=await import(base+'/assets/audio/clips.js');
const tasks=[...lessons.flatMap(l=>l.tasks),...Object.values(exams).flat()].filter(t=>t.type==='listen');
const recordings=[...tasks.map(t=>t.audio),...lessons.flatMap(l=>l.examples.map(e=>e.en)),...lessons.flatMap(l=>l.words.flatMap(w=>[w.en,w.example])),marketDialogueAudio,"Good morning! Are you new here?"];
let decoded=0,starts=0,stops=0;
let lastFetch;
globalThis.AudioContext=class {
 state="suspended"; destination={};
 async resume(){this.state='running';}
 async decodeAudioData(data){
  assert.ok(data.byteLength>=512);
  let b=new Uint8Array(data);
  assert.ok(b[0]===255 && (b[1]&224)===224, 'valid MPEG sync');
  decoded++;return {duration:1};
 }
 createBufferSource(){return {connect(){},disconnect(){},start(){starts++;},stop(){stops++;}};}
};
globalThis.fetch = async url => {
 let file = fileURLToPath(url);lastFetch=file;let b=fs.readFileSync(file);
 return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
};
for(const loc of ['gb','us']){
 const used=new Set();
 for(const phrase of recordings) assert.equal(availableAudio(phrase,loc),true,phrase);
 for(const [phrase,rec] of Object.entries(clips[loc])){
   const [bank,start,count,slow]=rec;
   let file=path.join(base,'assets','audio',bank+'.pack');
   assert.ok(start>=0);
   assert.ok(start+count+slow<=fs.statSync(file).size,phrase);
   if(used.has([bank,start].join())) continue;
   used.add([bank,start].join());
   assert.ok(await speak(phrase,{variant:loc}));
   assert.ok(await speak(phrase,{variant:loc,slow:true}));
 }
}
assert.equal(availableAudio('unlisted phrase'),false);
assert.equal(availableAudio('constructor'),false);
let message=null;
assert.equal(await speak('unlisted phrase',{onError:x=>message=x}),false);
assert.ok(message);
const a=speak(marketDialogueAudio,{variant:'gb'});
const b=speak(marketDialogueAudio,{variant:'us',slow:true});
assert.deepEqual(await Promise.all([a,b]),[false,true]);
stopSpeech();
console.log(JSON.stringify({listeningTasks:tasks.length,validatedPromptReferences:recordings.length,decoded,started:starts,stopped:stops,locs:Object.values(clips).map(x=>Object.keys(x).length)}));
