import json,subprocess,concurrent.futures,re
from pathlib import Path
import numpy as np
root=Path('/workspace/sites/english-odyssey/dist/assets/audio')
clips=json.loads((root/'clips.js').read_text().split('export const clips = ',1)[1].removesuffix(';\n'))
js="import {lessons,exams} from '/workspace/sites/english-odyssey/dist/js/content.js'; console.log(JSON.stringify([...lessons.flatMap(l=>l.tasks),...Object.values(exams).flat()].filter(t=>t.audio).map(t=>t.audio)));"
tasks=json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
tasks+=['At the ribbon stall','M. I. A.','Go north. Find the well to the right of the bell tower.']
def key(s):return re.sub('[^a-z0-9]+',' ',s.lower().replace("'",'').replace('’','')).strip()
def test(arg):
 loc,t=arg
 bank,start,normal,slow=clips[loc][key(t)]
 with (root/(bank+'.pack')).open('rb') as f:
  f.seek(start); array=[f.read(normal),f.read(slow)]
 samples=[]
 for blob in array:
  pcm=subprocess.run(['ffmpeg','-v','error','-f','mp3','-i','pipe:0','-f','s16le','-ac','1','-ar','16000','pipe:1'],input=blob,stdout=subprocess.PIPE,check=True).stdout
  wave=np.frombuffer(pcm,dtype='<i2').astype(float)
  assert (np.mean(wave**2)**.5)>250,(t,loc,'RMS')
  samples.append(len(wave))
 assert samples[1]>samples[0],(t,loc,samples)
 return samples
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 pairs=list(pool.map(test,[(loc,t) for loc in clips for t in tasks]))
print(f'{2*len(pairs)} decoded non-silent assessment/dialogue clips. Durations {min(n for n,s in pairs)/16000:.2f}–{max(s for n,s in pairs)/16000:.2f}s. Slow versions are longer for every pair.')
