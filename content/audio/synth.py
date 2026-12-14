import numpy as np, onnxruntime as ort, soundfile as sf, sys
sys.path.insert(0,'/tmp/ttsw')
from front import phones_for, TOK
D='/tmp/tts/kokoro-multi-lang-v1_0/'
so=ort.SessionOptions();so.intra_op_num_threads=4
sess=ort.InferenceSession(D+'model.onnx',so,providers=['CPUExecutionProvider'])
V=np.fromfile(D+'voices.bin',dtype=np.float32).reshape(54,510,256)
def synth_sents(sents,sid,speed=0.9,gap=0.22):
  out=[]
  for ph in sents:
    ids=[TOK[p] for p in ph][:500]
    style=V[sid][len(ids)][None,:]
    a=sess.run(None,{'tokens':np.array([[0]+ids+[0]],dtype=np.int64),'style':style,'speed':np.array([speed],dtype=np.float32)})[0]
    out.append(a.reshape(-1));out.append(np.zeros(int(24000*gap),dtype=np.float32))
  return np.concatenate(out[:-1]) if out else None
def synth(h,py,sid,speed=0.9):
  r=phones_for(h,py,spaces=True)
  if r is None: return None
  return synth_sents(r[0],sid,speed)
if __name__=='__main__':
  h,p='你好！我叫王開文。你要不要喝茶？這是我的老師。','Nǐ hǎo! Wǒ jiào Wáng Kāiwén. Nǐ yào bú yào hē chá? Zhè shì wǒ de lǎoshī.'
  for sid in (49,50,51,52):
    sf.write(f'/tmp/ttsw/n{sid}.wav',synth(h,p,sid),24000)
