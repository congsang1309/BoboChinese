// Builds the radical data for lessons.json: all 214 Kangxi radicals (from Unicode Unihan data via
// unicode-han-radical-stroke), the 45 taught in A1 (3 per lesson, r1.js + r2.js), and the
// word links with memory stories (links.js). Pinyin comes from py.js.
const {getRadicalStroke,getRadicalCharacter,getEquivalentIdeograph,getTotalStrokes}=require('unicode-han-radical-stroke');
const P=require('pinyin-pro');
const {py}=require('./py.js');
const NAMES='one|line|dot|slash|second (乙)|hook|two|lid|person|legs|enter|eight|down box|cover|ice|table|open box|knife|power|wrap|spoon|right open box|hiding enclosure|ten|divination|seal|cliff|private|again (right hand)|mouth|enclosure|earth|scholar|go|go slowly|evening|big|woman|child|roof|inch|small|lame|corpse|sprout|mountain|river|work|oneself|cloth, towel|dry|short thread|shelter|long stride|two hands|shoot|bow|snout|bristle|step|heart|halberd|door|hand|branch|tap, strike|script|dipper|axe|square|not|sun|say|moon|tree|lack, yawn|stop|death|weapon|do not|compare|fur|clan|steam|water|fire|claw|father|crossing (爻)|half tree trunk|slice|fang|cow|dog|profound|jade|melon|tile|sweet|life|use|field|bolt of cloth|sickness|footsteps|white|skin|dish|eye|spear|arrow|stone|spirit, altar|track|grain|cave|stand|bamboo|rice|silk|jar|net|sheep|feather|old|and|plough|ear|brush|meat|minister|self|arrive|mortar|tongue|oppose|boat|stopping|colour|grass|tiger|insect|blood|walk|clothes|cover (west)|see|horn|speech|valley|bean|pig|badger|shell|red|run|foot|body|cart|bitter|morning|walk (辶)|city|wine|distinguish|village|metal, gold|long|gate|mound|slave|short-tailed bird|rain|blue|wrong|face|leather|tanned leather|leek|sound|head|wind|fly|eat|head (首)|fragrant|horse|bone|tall|hair|fight|sacrificial wine|cauldron|ghost|fish|bird|salt|deer|wheat|hemp|yellow|millet|black|embroidery|frog|tripod|drum|rat|nose|even|tooth|dragon|turtle|flute'.split('|');
const VAR={9:'亻',18:'刂',26:'㔾',43:'兀',47:'川',58:'彑',61:'忄',64:'扌',66:'攵',71:'旡',78:'歺',85:'氵',86:'灬',87:'爫',93:'牜',94:'犭',96:'王',113:'礻',122:'罒',125:'耂',130:'⺼',140:'艹',145:'衤',146:'覀',157:'⻊',162:'辶',163:'阝(right)',170:'阝(left)',167:'釒',184:'飠',173:'⻗',118:'⺮',42:'⺌',149:'訁'};
const PYFIX={2:'gǔn',3:'zhǔ',4:'piě',6:'jué',8:'tóu',14:'mì',17:'kǎn',22:'fāng',23:'xì',26:'jié',27:'hàn',28:'sī',34:'zhǐ',35:'suī',40:'mián',43:'wāng',53:'yǎn',54:'yǐn',55:'gǒng',60:'chì',66:'pū',104:'nè',105:'bō',114:'róu',146:'yà',153:'zhì',162:'chuò',159:'chē',171:'dài'};
const num={},list=[];
for(let n=1;n<=214;n++){const r=getEquivalentIdeograph(getRadicalCharacter(n).codePointAt(0));num[r]=n;
 list.push({n,r,v:VAR[n]||'',p:PYFIX[n]||P.pinyin(r),en:NAMES[n-1],s:getTotalStrokes(r.codePointAt(0))})}
const radOf=c=>{const x=getRadicalStroke(c.codePointAt(0));return x?x.radical:0};
const wpy=h=>{if([...h].length===1&&!WPY[h])return P.pinyin(h);if(WPY[h])return WPY[h];let p=py(h);p=p.charAt(0).toLowerCase()+p.slice(1);return join(p.toLowerCase())};
const WPY={誰:'shéi',德國:'Déguó',歐洲:'Ōuzhōu',們:'men',嗎:'ma',妻子:'qīzi',孫子:'sūnzi',帽子:'màozi',夾子:'jiázi',褲子:'kùzi',裙子:'qúnzi',袋子:'dàizi',輪子:'lúnzi',鍋子:'guōzi',餃子:'jiǎozi',粽子:'zòngzi',瓜子:'guāzǐ',森林:'sēnlín',行李:'xíngli',奶奶:'nǎinai',休息:'xiūxí',丈夫:'zhàngfū',力氣:'lìqì',認識:'rènshì',得到:'dédào',一隻:'yì zhī',一雙:'yì shuāng',一粒:'yí lì',一頁:'yí yè',還:'huán',朝:'cháo',鑰匙:'yàoshi',風箏:'fēngzhēng',出差:'chūchāi',暖和:'nuǎnhuo',葉子:'yèzi',被子:'bèizi',襪子:'wàzi'};
const join=p=>p.trim().split(/\s+/).reduce((a,x,i)=>a+(i&&/^[aeoāáǎàēéěèōóǒò]/.test(x)?"'":'')+x,'');
function parseRad(txt){let cur;const out=[];for(const raw of txt.split('\n')){const s=raw.trim();if(!s)continue;
 if(s[0]==='@'){const [r,v,em,en,name]=s.slice(1).split('|');cur={n:num[r],em,en,name,g:[]};out.push(cur);continue}
 if(/^(pic|form|tip)\|/.test(s)){const i=s.indexOf('|');cur[s.slice(0,i)]=s.slice(i+1);continue}
 if(s[0]==='#'){cur.g.push({t:s.slice(1),w:[]});continue}
 const [h,en,em,why]=s.split('|');cur.g.at(-1).w.push([h,wpy(h),en,em,why])}return out}
module.exports=function(L){
 let err=0;const warn=(...a)=>{err++;console.log('! radicals:',...a)};
 const taught=parseRad(require('./r1.js')+require('./r2.js'));
 if(taught.length!==L.length*3)warn('need',L.length*3,'got',taught.length);
 taught.forEach((t,i)=>{if(!t.n)return warn('unknown radical',i);const R=list[t.n-1];if(R.full)warn('twice',R.r);
  t.g.forEach(g=>g.w.forEach(w=>{if(![...w[0]].some(c=>radOf(c)===t.n))warn(R.r,'word without radical',w[0])}));
  const day=Math.floor(i/3)+1;Object.assign(R,{day,em:t.em,name:t.name,pic:t.pic,form:t.form,tip:t.tip,g:t.g,full:1});(L[day-1].rads=L[day-1].rads||[]).push(t.n)});
 list.forEach(R=>{if(R.full&&R.en!==taught.find(t=>t.n===R.n).en)R.en=taught.find(t=>t.n===R.n).en});
 // character -> radical number for every character the app shows
 const rmap={};const add=s=>[...s].forEach(c=>{if(/[一-鿿]/.test(c)&&!rmap[c]){const n=radOf(c);if(n)rmap[c]=n}});
 L.forEach(l=>[...l.v1,...l.v2].forEach(w=>add(w[0])));list.forEach(R=>(R.g||[]).forEach(g=>g.w.forEach(w=>add(w[0]))));
 // links for daily words
 const links={};for(const raw of require('./links.js').split('\n')){const s=raw.trim();if(!s)continue;const [c,k,link,story]=s.split('|');
  if(!story||!'ysn'.includes(k))warn('bad link line',s);if(links[c])warn('link twice',c);links[c]=[k,link,story]}
 // every character that meets a learned radical in its lesson needs a link
 const learned=new Set();const seen=new Set();
 L.forEach(l=>{l.rads.forEach(n=>learned.add(n));[...l.v1,...l.v2].forEach(w=>[...w[0]].forEach(c=>{if(learned.has(rmap[c])&&!seen.has(c)){seen.add(c);if(!links[c])warn('lesson',l.id,'no link for',c,'in',w[0])}}))});
 Object.keys(links).forEach(c=>{if(!seen.has(c))warn('unused link',c)});
 console.log('radicals: 214 listed,',taught.length,'taught,',Object.keys(links).length,'word links, errors',err);
 return {radicals:list,rmap,links};
};
