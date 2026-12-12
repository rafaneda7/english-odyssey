import assert from 'node:assert/strict';
import {saveKey,recorderRoute,summary} from './r46-harness.mjs';

// Replace only the device and encoder. The actual controls, disclosure,
// object URLs, audio element, permission rejection, navigation and Store run.
function syntheticMicrophone(){
  const probe=window.recordProbe={mode:'deny',asked:0,stopped:0,revoked:0,limit:0};
  const get=async()=>{
    probe.asked++;
    if(probe.mode==='deny') throw new DOMException('Denied','NotAllowedError');
    const stream={getTracks:()=>[{stop(){probe.stopped++;}}]};
    if(probe.mode==='wait')return new Promise(done=>{probe.grant=()=>done(stream);});
    return stream;
  };
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:get}});
  // A short, valid PCM WAV lets Chromium exercise the native player.
  const pcm=new Uint8Array(44+8000);
  const view=new DataView(pcm.buffer);
  for(const [offset,label] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])pcm.set(new TextEncoder().encode(label),offset);
  for(const [offset,value] of [[4,pcm.length-8],[16,16],[24,8000],[28,8000],[40,8000]])view.setUint32(offset,value,true);
  for(const [offset,value] of [[20,1],[22,1],[32,1],[34,8]])view.setUint16(offset,value,true);
  pcm.fill(128,44);
  window.MediaRecorder=class {
    state='inactive';mimeType='audio/wav';
    start(){this.state='recording';}
    stop(){this.state='inactive';this.ondataavailable?.({data:new Blob([pcm],{type:this.mimeType})});this.onstop?.();}
  };
  const revoke=URL.revokeObjectURL.bind(URL);URL.revokeObjectURL=url=>{probe.revoked++;revoke(url);};
  const timer=window.setTimeout.bind(window);
  window.setTimeout=(fn,ms,...args)=>{
    if(ms===60000){probe.limit=ms;probe.expire=fn;}
    return timer(fn,ms,...args);
  };
}
export async function testRecorder(lab){
  const {p,c}=await lab.tab({hasTouch:true,viewport:{width:320,height:640}});
  await p.addInitScript(syntheticMicrophone);
  try{
    await lab.go(p,'candidate',recorderRoute,summary);
    const before=await p.evaluate(k=>localStorage.getItem(k),saveKey);
    await p.locator(summary).tap();
    assert.equal(await p.evaluate(()=>recordProbe.asked),0);
    await p.click('#record-start');
    await p.waitForFunction(()=>document.querySelector('#record-status').textContent.includes('denegado'));
    assert(await p.locator('#record-start').isEnabled());
    await p.evaluate(()=>recordProbe.mode='allow');await p.click('#record-start');
    assert(await p.locator('#record-stop').isEnabled());
    assert.equal(await p.evaluate(()=>recordProbe.limit),60000);
    await p.click('#record-stop');
    await p.locator('#record-playback').waitFor();
    await p.locator('#record-playback').evaluate(async el=>{el.muted=true;await el.play();});
    assert.equal(await p.evaluate(()=>recordProbe.stopped),1);
    await p.click('#record-delete');assert(await p.locator('#record-playback').isHidden());
    assert.equal(await p.evaluate(()=>recordProbe.revoked),1);
    await p.click('#record-start');await p.evaluate(()=>recordProbe.expire());
    await p.locator('#record-playback').waitFor();
    await p.click('#record-start');
    await p.evaluate(()=>location.hash='academia');await p.locator('.thematic-academy').waitFor();
    assert.equal(await p.evaluate(()=>recordProbe.stopped),3);
    await p.evaluate(r=>location.hash=r,recorderRoute);await p.locator(summary).tap();
    await p.evaluate(()=>recordProbe.mode='wait');await p.click('#record-start');
    await p.evaluate(()=>location.hash='academia');await p.locator('.thematic-academy').waitFor();
    await p.evaluate(()=>recordProbe.grant());await p.waitForFunction(()=>recordProbe.stopped===4);
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),saveKey),before);
    return await p.evaluate(()=>({asked:recordProbe.asked,tracksStopped:recordProbe.stopped,urlsRevoked:recordProbe.revoked,limitMs:recordProbe.limit,recording:'device and encoder simulated; native PCM playback',denial:true,lateGrant:true,saveUnchanged:true}));
  }finally{await c.close();}
}
