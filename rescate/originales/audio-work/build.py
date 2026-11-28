from pathlib import Path
import base64, concurrent.futures, ctypes as c, hashlib, json, re, subprocess, wave, tempfile, os, unicodedata
import numpy as np
root=Path('/workspace/sites/english-odyssey/dist/assets/audio')
work=Path('/workspace/scratch/30475f95be81/audio-work')
cache=work/'encoded'
cache.mkdir(exist_ok=True)
specs=json.loads(subprocess.check_output(['node',str(work/'collect.mjs')]))
levels={'us':{},'gb':{}}
def key(t):
 return re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFKC',t).lower().replace('’','').replace("'",'')).strip()
def local_text(t,loc):
 pairs={'colour':'color','colours':'colors','favourite':'favorite','favourites':'favorites','centre':'center','traveller':'traveler','travellers':'travelers','harbour':'harbor','theatre':'theater','neighbour':'neighbor','neighbours':'neighbors','organisation':'organization','organise':'organize','apologise':'apologize','cancelled':'canceled','kilometres':'kilometers','metres':'meters','grey':'gray','practise':'practice'}
 for gb,us in pairs.items():
  a,b=(gb,us) if loc=='us' else (us,gb)
  t=re.sub(r'\b'+a+r'\b',lambda m: b.capitalize() if m[0][0].isupper() else b,t,flags=re.I)
 return t
def speakable(t,loc):
 t=t.replace('’',"'").replace('…','...')
 # Most single letters are already disambiguated by Flite. 'A' at the end of a
 # spelling sequence must have its letter-name vowel (not the weak article).
 names=['ay','bee','see','dee','ee','eff','jee','aitch','eye','jay','kay','el','em','en','oh','pee','cue','are','ess','tee','you','vee','double you','ex','why','zed' if loc=='gb' else 'zee']
 if re.search(r'\b[A-Z][,.]\s+[A-Z][,.]',t):
  t=re.sub(r'\b([A-Z])(?=[,.])',lambda m:names[ord(m[1])-65],t)
 return t
for sp in specs:
 for loc in levels:
  original=sp['text']
  display=sp.get(loc) or local_text(original,loc)
  lines=sp.get('dialogue') or [{'speaker':None,'text':display}]
  sequence=[]
  for line in lines:
   if sp.get('dialogue'):
    voice=('slt' if loc=='us' else 'awb') if line['speaker']=='Mira' else 'rms'
   else:
    voice=('rms' if sp.get('person') else 'slt') if loc=='us' else 'awb'
   sequence.append((voice,speakable(line['text'],loc)))
  clip_id=hashlib.sha256(json.dumps(sequence).encode()).hexdigest()[:20]
  entry={'key':clip_id,'bank':loc+'-'+sp['bank'],'sequence':sequence}
  for alias in [display,original]:
   levels[loc].setdefault(key(alias),entry)
by_id={sp['key']:sp['sequence'] for group in levels.values() for sp in group.values()}
flite=None
voice_map={}
def init_voice():
 global flite,voice_map
 flite=c.CDLL('libflite.so.1',mode=c.RTLD_GLOBAL)
 flite.flite_init()
 flite.flite_text_to_wave.argtypes=[c.c_char_p,c.c_void_p]
 flite.flite_text_to_wave.restype=c.c_void_p
 flite.cst_wave_save_riff.argtypes=[c.c_void_p,c.c_char_p]
 flite.delete_wave.argtypes=[c.c_void_p]
 for n in ['awb','rms','slt']:
  library=c.CDLL('libflite_cmu_us_'+n+'.so.1')
  fn=getattr(library,'register_cmu_us_'+n)
  fn.argtypes=[c.c_char_p];fn.restype=c.c_void_p
  voice_map[n]=(library,fn(b''))
def synth_work(arg):
 ident,sequence=arg
 outputs=[cache/(ident+ext+'.mp3') for ext in ('','-slow')]
 if all(p.is_file() and p.stat().st_size for p in outputs): return
 with tempfile.TemporaryDirectory(dir=work) as directory:
  tmp=Path(directory); chunks=[]; sr=16000
  for voice,phrase in sequence:
   w=flite.flite_text_to_wave(phrase.encode(),voice_map[voice][1])
   raw=tmp/'voice.wav'
   flite.cst_wave_save_riff(w,str(raw).encode());flite.delete_wave(w)
   with wave.open(str(raw),'rb') as f:
    sr=f.getframerate()
    sig=np.frombuffer(f.readframes(f.getnframes()),np.int16).astype(float)
   peaks=np.where(abs(sig)>25)[0]
   if len(peaks):
    sig=sig[max(0,peaks[0]-int(sr*.045)):min(len(sig),peaks[-1]+int(sr*.115))]
   rms=float(np.sqrt(np.mean(sig**2)))
   sig*=min(1.8,32767*.88/max(1.0,float(np.max(abs(sig)))), 3400/max(1,rms))
   chunks.extend([sig.astype(np.int16).tobytes(),np.zeros(int(sr*.27),dtype=np.int16).tobytes()])
  data=b''.join(chunks[:-1])
  wav=tmp/'master.wav'
  with wave.open(str(wav),'wb') as f:
   f.setnchannels(1); f.setframerate(sr); f.setsampwidth(2); f.writeframes(data)
  common=['-map_metadata','-1','-ac','1','-ar','16000','-c:a','libmp3lame','-b:a','40k','-id3v2_version','0']
  # Audio object types use independent MP3s: CBR/VBR tables are never shared.
  args=['ffmpeg','-cpucount','1','-threads','1','-filter_threads','1','-nostdin','-loglevel','error','-y','-i',str(wav),*common,str(tmp/'a.mp3'),'-af','apad=pad_dur=0.05,atempo=0.76',*common,str(tmp/'b.mp3')]
  subprocess.run(args,check=True,timeout=15)
  for p,d in zip((tmp/'a.mp3',tmp/'b.mp3'),outputs): os.replace(p,d)
with concurrent.futures.ProcessPoolExecutor(max_workers=4,initializer=init_voice) as pool:
 
 for i,_ in enumerate(pool.map(synth_work,by_id.items(),chunksize=2)):
  if (i+1)%100==0: print(f'{i+1}/{len(by_id)} frases generadas.',flush=True)
index={'us':{},'gb':{}}
for loc,group in levels.items():
 buffers={}; locations={}
 for key_name,entry in group.items():
  ident,bank=entry['key'],entry['bank']
  if (bank,ident) not in locations:
   buf=buffers.setdefault(bank,bytearray())
   n=(cache/(ident+'.mp3')).read_bytes();s=(cache/(ident+'-slow.mp3')).read_bytes()
   locations[(bank,ident)]=[bank,len(buf),len(n),len(s)]
   buf.extend(n+s)
  index[loc][key_name]=locations[(bank,ident)]
 for bank,buf in buffers.items():
  tmp=work/(bank+'.pack'); tmp.write_bytes(buf); os.replace(tmp,root/tmp.name)
tmp=work/'clips.js'
tmp.write_text('// Generated audio index. Offsets are byte positions in the corresponding local bank.\nexport const clips = '+json.dumps(index, ensure_ascii=False, indent=None, separators=(',',':'))+';\n')
os.replace(tmp,root/'clips.js')
print(f'{len(by_id)} clips; {len(specs)} source items; {[(k,len(v)) for k,v in index.items()]}; {sum(p.stat().st_size for p in root.glob("*.pack"))/1048576:.2f} MiB',flush=True)
