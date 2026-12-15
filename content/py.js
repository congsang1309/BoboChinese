// Pinyin for new example sentences: textbook word readings first (Taiwan readings), pinyin-pro for the rest.
const P=require('pinyin-pro'),O=require('opencc-js');
const t2s=O.Converter({from:'tw',to:'cn'});
const DICT={};let MAXW=1;
// names and common words that the lesson word lists don't have (Taiwan readings, textbook style)
const EXTRA={明華:'Mínghuá',月美:'Yuèměi',開文:'Kāiwén',怡君:'Yíjūn',田中:'Tiánzhōng',誠一:'Chéngyī',陳:'Chén',李:'Lǐ',王:'Wáng',林:'Lín',張:'Zhāng',
還是:'háishi',十一:'shíyī',男生:'nánshēng',女生:'nǚshēng',客氣:'kèqi',那個:'nàge',這個:'zhège',哪個:'nǎge',看看:'kànkan',試試:'shìshi',聽聽:'tīngting',
什麼時候:'shénme shíhòu',時候:'shíhòu',東西:'dōngxi',衣服:'yīfú',朋友:'péngyǒu',學生:'xuéshēng',意思:'yìsi',知道:'zhīdào',大家:'dàjiā',
一下:'yíxià',一點:'yìdiǎn',一起:'yìqǐ',一樣:'yíyàng',一定:'yídìng',一直:'yìzhí',一共:'yígòng',明天:'míngtiān',昨天:'zuótiān',
老闆:'lǎobǎn',店員:'diànyuán',同學:'tóngxué',房東:'fángdōng',醫生:'yīshēng',媽媽:'māma',每天:'měi tiān',沒問題:'méi wèntí',
為什麼:'wèishénme',因為:'yīnwèi',所以:'suǒyǐ',覺得:'juéde',現在:'xiànzài',台北:'Táiběi',臺北:'Táiběi',越南人:'Yuènán rén',越南菜:'Yuènán cài',
星期:'xīngqí',學校:'xuéxiào',上課:'shàngkè',下課:'xiàkè',工作:'gōngzuò',喜歡:'xǐhuān',生日:'shēngrì',好的:'hǎo de',哥哥:'gēge',弟弟:'dìdi',姐姐:'jiějie',妹妹:'mèimei',爸爸:'bàba',
地方:'dìfāng',先生:'xiānshēng',孩子:'háizi',桌子:'zhuōzi',椅子:'yǐzi',房子:'fángzi',杯子:'bēizi',兒子:'érzi',女兒:'nǚ\'ér',早上:'zǎoshàng',晚上:'wǎnshàng',上班:'shàngbān',下班:'xiàbān',
對不對:'duì bú duì',是不是:'shì bú shì',要不要:'yào bú yào',好不好:'hǎo bù hǎo',有沒有:'yǒu méi yǒu',去不去:'qù bú qù',會不會:'huì bú huì',喜不喜歡:'xǐ bù xǐhuān',想不想:'xiǎng bù xiǎng'};
const VERBS='做說唱跑寫住睡吃玩笑過學考來走打穿長講念讀游開煮洗起站算記賣買拍下彈畫';
const clean=p=>p.split(' / ')[0].trim();
function addWord(h,p){if(!h||!p||/[a-zA-Z]/.test(h))return;DICT[h]=clean(p);MAXW=Math.max(MAXW,[...h].length)}
const PUN={'，':',','。':'.','？':'?','！':'!','、':',','：':':','；':';','「':'"','」':'"','…':'…','（':'(','）':')'};
function py(text){
 const chars=[...text];const simp=[...t2s(text)];
 const arr=simp.length===chars.length?P.pinyin(simp.join(''),{type:'array',toneSandhi:true,nonZh:'consecutive'}):null;
 // pinyin-pro array merges non-Chinese runs; rebuild per-char index
 const per=[];if(arr){let k=0;for(let i=0;i<chars.length;i++){if(/[一-鿿]/.test(chars[i])){per[i]=arr[k++]}else{per[i]=null;if(!(i+1<chars.length&&!/[一-鿿]/.test(chars[i+1])))k++}}}
 const out=[];let i=0;
 while(i<chars.length){
  const c=chars[i];
  if(PUN[c]){out.push({p:PUN[c]});i++;continue}
  if(!/[一-鿿]/.test(c)){let j=i;while(j<chars.length&&!/[一-鿿]/.test(chars[j])&&!PUN[chars[j]])j++;const s=chars.slice(i,j).join('').trim();if(s)out.push({w:s});i=j;continue}
  let m=0;for(let L=Math.min(MAXW,chars.length-i);L>=2;L--){if(DICT[chars.slice(i,i+L).join('')]){m=L;break}}
  if(m){out.push({w:DICT[chars.slice(i,i+m).join('')]});i+=m;continue}
  let s=DICT[c]||(per[i]??P.pinyin(t2s(c)));
  if(c==='得')s=VERBS.includes(chars[i-1]||'')?'de':'děi';
  if(c==='個')s='ge';
  if(c==='和')s='hé';
  if(c==='了')s='le';
  if(c==='著')s='zhe';
  // 不 / 一 tone change before 4th tone, using the next reading we will output
  out.push({w:s,c});i++;
 }
 // tone sandhi for single 不/一 using following syllable
 for(let k=0;k<out.length;k++){const o=out[k];if(!o.c||(o.c!=='不'&&o.c!=='一'))continue;const n=out[k+1];const nx=n&&n.w?n.w:'';
  const m=nx.match(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/);const t4=(m&&/[àèìòùǜ]/.test(m[0]))||/^ge\b/.test(nx);
  if(o.c==='不'&&nx)o.w=t4?'bú':'bù';
  if(o.c==='一'&&nx&&!/^[A-Z]/.test(nx)&&!/[十第]/.test(chars_prev(out,k)))o.w=t4?'yí':'yì';
 }
 let s='';for(const o of out){if(o.p){s=s.replace(/ $/,'')+o.p+(o.p==='"'?'':' ')}else s+=o.w+' '}
 s=s.trim().replace(/\s+/g,' ');
 s=s.replace(/(^|[.?!] |")([a-zāáǎàēéěèīíǐìōóǒòūúǔù])/g,(m,a,b)=>a+b.toUpperCase());
 return s;
}
for(const k in EXTRA)addWord(k,EXTRA[k]);
const setExtra=()=>{for(const k in EXTRA)addWord(k,EXTRA[k])};
function chars_prev(out,k){const p=out[k-1];return p&&p.c?p.c:''}
module.exports={py,addWord,DICT,setExtra};
