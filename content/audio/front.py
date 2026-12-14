import json, unicodedata, re, numpy as np
from pypinyin import pinyin, Style
S=json.load(open('/tmp/ttsw/sylmap.json'))
VALID=set(S)|{'r'}
TOK={}
for line in open('/tmp/tts/kokoro-multi-lang-v1_0/tokens.txt',encoding='utf8'):
  p=line.rstrip('\n').rsplit(' ',1)
  TOK[p[0] if p[0] else ' ']=int(p[1])
ARR={1:'→',2:'↗',3:'↓',4:'↘'}
TM={'̄':1,'́':2,'̌':3,'̀':4}
PUN={'，':',','、':',','；':',','：':',','。':'.','？':'?','！':'!','…':'…',',':',','.':'.','?':'?','!':'!'}
def is_han(c): return '一'<=c<='鿿'
def letters(py):
  d=unicodedata.normalize('NFD',py.lower()).replace('ü','ü').replace('v','ü')
  L=[];T=[]
  for c in d:
    if c in TM:
      if T: T[-1]=TM[c]
    elif 'a'<=c<='z' or c=='ü': L.append(c);T.append(0)
    else: L.append(' ');T.append(0)   # boundary
  return ''.join(L),T
def align(h,py):
  chars=[c for c in h if is_han(c)]
  L,T=letters(py)
  het=[set(x) for x in pinyin(chars,style=Style.NORMAL,heteronym=True,v_to_u=True)]
  n=len(chars);INF=10**9
  from functools import lru_cache
  import sys;sys.setrecursionlimit(10000)
  @lru_cache(None)
  def best(i,pos):
    while pos<len(L) and L[pos]==' ': pos+=1
    if i==n: return (0,()) if pos==len(L) else (INF,())
    res=(INF,())
    for ln in range(1,7):
      s=L[pos:pos+ln]
      if ' ' in s or len(s)<ln: break
      if s=='r' and chars[i]!='兒': continue
      if s in VALID or (chars[i]=='兒' and s=='r'):
        cost=0 if s in het[i] or (s=='r') else 1
        c,path=best(i+1,pos+ln)
        if c+cost<res[0]: res=(c+cost,((s,max(T[pos:pos+ln]),pos),)+path)
    return res
  c,path=best(0,0)
  if c>=INF: return None
  return chars,path,L
def phones_for(h,py,sandhi=True,spaces=False):
  if ' / ' in py: py=py.split(' / ')[0]
  a=align(h,py)
  if a is None: return None
  chars,path,L=a
  syl=[[s,t] for s,t,_ in path]
  bnd=[k>0 and ' ' in L[path[k-1][2]+len(path[k-1][0]):path[k][2]] for k in range(len(path))]
  # 3-3 sandhi within phrases
  # build sequence with punctuation markers from hanzi text
  seq=[];k=0
  for c in h:
    if is_han(c): seq.append(('S',k));k+=1
    elif c in PUN: seq.append(('P',PUN[c]))
  if sandhi:
    run=[]
    def flush():
      for j in run[:-1]: syl[j][1]=2
    for typ,v in seq:
      if typ=='S' and syl[v][1]==3: run.append(v)
      else:
        flush();run=[]
    flush()
  out=[];sents=[];cur=[]
  for typ,v in seq:
    if typ=='S':
      s,t=syl[v]
      ph=['ɻ'] if s=='r' else S[s].split()
      if spaces and bnd[v] and cur and cur[-1] not in ',.?!…': cur.append(' ')
      if t in ARR: ph.append(ARR[t])
      cur+=ph
    else:
      cur.append(v)
      if v in '.?!…': sents.append(cur);cur=[]
  if cur: sents.append(cur)
  return sents,syl
if __name__=='__main__':
  for h,p in [('謝謝你。我很好，你呢？','Xièxie nǐ. Wǒ hěn hǎo, nǐ ne?'),('你要不要喝茶？','Nǐ yào bú yào hē chá?'),('那是教室。教室旁邊有游泳池。','Nà shì jiàoshì. Jiàoshì pángbiān yǒu yóuyǒngchí.')]:
    print(phones_for(h,p))
