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
if __name__=='__main__':
  for sid in (49,50,52):
    gen('你好！我叫王開文。你要不要喝茶？這是我的老師。',sid,f'/tmp/ttsw/s{sid}.wav',0.9)
