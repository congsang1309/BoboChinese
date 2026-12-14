import sys, sherpa_onnx, soundfile as sf, opencc
D='/tmp/tts/kokoro-multi-lang-v1_0/'
cfg=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
 model=D+'model.onnx',voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',dict_dir=D+'dict',
 lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=4),rule_fsts=D+'date-zh.fst,'+D+'phone-zh.fst,'+D+'number-zh.fst')
tts=sherpa_onnx.OfflineTts(cfg)
cc=opencc.OpenCC('t2s')
def gen(text,sid,out,speed=1.0):
  a=tts.generate(cc.convert(text),sid=sid,speed=speed)
  sf.write(out,a.samples,a.sample_rate)
import re
texts=json.load(open('/tmp/ttsw/texts.json'))
FIX=[('照片','照骗'),('星期','星旗'),('成绩','成积'),('微波','唯波'),('肚子','杜子'),('吐','兔'),('喂','唯')]
def prep(h):
  t=h
  if t=='得': t='的'
  t=re.sub(r'(?<=[做說说笑住])得','的',t)
  t=re.sub(r'教(?!室)','交',t)
  t=re.sub(r'(?<!貓)(?<!有)空','控',t)
  s=cc.convert(t)
  for a,b in FIX: s=s.replace(a,b)
  s=s.replace('KTV','K T V')
  return s
os.makedirs('out',exist_ok=True)
man={}
for i,(h,py) in enumerate(texts):
  fn=f'{i:04d}'
  man[h]=fn
  if not os.path.exists(f'out/{fn}.mp3'):
    a=tts.generate(prep(h),sid=52,speed=0.9)
    if len(a.samples)<2400:
      print('EMPTY',i,h,flush=True);del man[h];continue
    sf.write('/tmp/ttsw/tmp.wav',a.samples,a.sample_rate)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/ttsw/tmp.wav','-ac','1','-ar','24000','-b:a','40k',f'out/{fn}.mp3'],check=True)
  if i%50==0: print(i,flush=True)
json.dump(man,open('out/index.json','w'),ensure_ascii=False,separators=(',',':'))
print('done')
