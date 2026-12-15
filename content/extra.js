// Merges the extra practice (x1-x4.js) into the lessons and adds pinyin.
const {py,addWord,setExtra}=require('./py.js');
const X=Object.assign({},require('./x1.js'),require('./x2.js'),require('./x3.js'),require('./x4.js'));
function parse(txt){const o={};let cur=null;for(const raw of txt.split('\n')){const s=raw.trim();if(!s)continue;if(s[0]==='@'){cur=s.slice(1);o[cur]=[];continue}o[cur].push(s.split('|'))}return o}
module.exports=function(L){
 let err=0;const warn=(...a)=>{err++;console.log('!',...a)};
 L.forEach(l=>[...l.v1,...l.v2].forEach(w=>addWord(w[0],w[1])));setExtra();
 for(const l of L){
  const x=X[l.id];if(!x){warn('no extra for',l.id);continue}const p=parse(x);
  l.wx={};const words=[...l.v1,...l.v2].map(w=>w[0]);
  for(let [h,zh,en] of p.ex||[]){zh=zh.replace(/[AB]：/g,'');if(!words.includes(h))warn(l.id,'ex for unknown word',h);
   const core=h.replace('…','');if(!zh.includes(h.split('…')[0]))warn(l.id,'example lacks word',h,zh);
   l.wx[h]=[zh,py(zh),en]}
  for(const w of words)if(!l.wx[w])warn(l.id,'no example for',w);
  for(const k of ['1','2']){const d=l['d'+k];
   for(const [who,zh,en] of p['d'+k]||[]){if(!en)warn(l.id,'bad line',zh);d.lines.push([who,zh,py(zh),en])}
   for(const f of p['q'+k]||[]){const [q,en,o,why]=f;const opts=o.split(';');if(opts.length<3||f.length!==4)warn(l.id,'bad q',f.join('|'));d.qs.push({q,en,o:opts,a:0,why})}}
  l.grammar.forEach((g,i)=>{for(const f of p['g'+i]||[]){
   if(f[0]==='mc'){const q=f[1],en=f[2],why=f[f.length-1];const opts=f.slice(3,-1).join(';').split(';').map(s=>s.trim()).filter(Boolean);
    if(opts.length<3||!why)warn(l.id,'bad mc',f.join('|'));g.quiz.push({t:'mc',q,en,o:opts,a:0,why})}
   else if(f[0]==='b'){const w=f[2].split(/\s+/);g.quiz.push({t:'build',en:f[1],w,p:py(w.join(''))})}
   else warn(l.id,'bad g line',f.join('|'))}});
  for(const k of Object.keys(p))if(!/^(ex|d[12]|q[12]|g[0-3])$/.test(k))warn(l.id,'unknown section',k);
 }
 return err;
};
