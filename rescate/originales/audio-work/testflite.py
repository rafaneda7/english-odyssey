from ctypes import *
from pathlib import Path
import time
flite=CDLL('libflite.so.1',mode=RTLD_GLOBAL)
flite.flite_init()
voice=CDLL('libflite_cmu_us_awb.so.1').register_cmu_us_awb
voice.argtypes=[c_char_p];voice.restype=c_void_p
v=voice(b'')
flite.flite_text_to_wave.argtypes=[c_char_p,c_void_p];flite.flite_text_to_wave.restype=c_void_p
flite.cst_wave_save_riff.argtypes=[c_void_p,c_char_p]
flite.delete_wave.argtypes=[c_void_p]
s=time.time()
for t in ["Say each letter. Em. Eye. Ay.", "The market opens at nine."]:
 w=flite.flite_text_to_wave(t.encode(),v)
 flite.cst_wave_save_riff(w,b'/workspace/scratch/30475f95be81/audio-work/demo.wav');flite.delete_wave(w)
print(time.time()-s)
