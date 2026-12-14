import json
from pypinyin import pinyin, Style
from collections import Counter, defaultdict
M=defaultdict(Counter)
ARR='→↗↓↘'
for line in open('/tmp/tts/kokoro-multi-lang-v1_0/lexicon-zh.txt',encoding='utf8'):
  p=line.split()
  if len(p)<2 or len(p[0])!=1: continue
  ph=[x for x in p[1:] if x not in ARR]
  py=pinyin(p[0],style=Style.NORMAL,heteronym=False,v_to_u=True)[0][0]
  M[py][' '.join(ph)]+=1
S={k:v.most_common(1)[0][0] for k,v in M.items()}
json.dump(S,open('/tmp/ttsw/sylmap.json','w'),ensure_ascii=False,indent=0)
print(len(S)); 
for k in ['zhe','shi','ri','zi','si','ci','er','yu','lü','nü','yuan','xue','jiong','wen','weng','you','wo','e','ai','ang','ou','n','ng','m','hm','jiu','dui','gui','lun','xun','zhi','chi']: print(k,S.get(k))
