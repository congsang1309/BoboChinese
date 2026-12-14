import json, os, subprocess, sys
sys.path.insert(0,'/tmp/ttsw')
import soundfile as sf
from synth import synth
SID=int(sys.argv[1]) if len(sys.argv)>1 else 49
OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/ttsw/out2'
texts=json.load(open('/tmp/ttsw/texts.json'))
os.makedirs(OUT,exist_ok=True);man={};fallback=[]
def enc(a,fn):
  sf.write('/tmp/ttsw/tmp2.wav',a,24000)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/ttsw/tmp2.wav','-ac','1','-ar','24000','-b:a','40k',fn],check=True)
for i,(h,py) in enumerate(texts):
  fn=f'{i:04d}';man[h]=fn
  if os.path.exists(f'{OUT}/{fn}.mp3'): continue
  a=synth(h,py,SID)
  if a is None: fallback.append(i);continue
  enc(a,f'{OUT}/{fn}.mp3')
  if i%100==0: print(i,flush=True)
# sherpa frontend for the few mixed-script texts
exec(open('/tmp/ttsw/gen.py').read().split("if __name__")[0])
for i in fallback:
  h=texts[i][0];s=cc.convert(h).replace('KTV','K T V')
  a=tts.generate(s,sid=SID,speed=0.9);enc(a.samples,f'{OUT}/{i:04d}.mp3')
json.dump(man,open(f'{OUT}/index.json','w'),ensure_ascii=False,separators=(',',':'))
print('done',fallback)
