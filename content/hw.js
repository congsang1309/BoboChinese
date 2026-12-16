// Copies stroke data for every character the app asks Sang to write (lesson words + taught radicals)
// into ../hw/, and the Hanzi Writer library into ../vendor/. Run after build.js: npm i && node hw.js
const fs=require('fs'),path=require('path');
const L=JSON.parse(fs.readFileSync('../lessons.json','utf8'));
const D=path.dirname(require.resolve('hanzi-writer-data/package.json'));
const han=c=>/[⺀-⿟㐀-鿿豈-﫿]/.test(c);
const want=new Set();
L.lessons.forEach(l=>[...l.v1,...l.v2].forEach(w=>[...w[0]].filter(han).forEach(c=>want.add(c))));
L.radicals.filter(r=>r.full).forEach(r=>[...r.r,...(r.v||'').replace(/\(.*\)/,'')].filter(han).forEach(c=>want.add(c)));
fs.rmSync('../hw',{recursive:true,force:true});fs.mkdirSync('../hw');
const miss=[];let n=0,bytes=0;
for(const c of want){const f=path.join(D,c+'.json');if(!fs.existsSync(f)){miss.push(c);continue}fs.copyFileSync(f,'../hw/'+c+'.json');n++;bytes+=fs.statSync(f).size}
fs.copyFileSync(path.join(D,'ARPHICPL.TXT'),'../hw/ARPHICPL.TXT');
const HW=path.dirname(require.resolve('hanzi-writer/package.json'));
fs.copyFileSync(path.join(HW,'dist/hanzi-writer.min.js'),'../vendor/hanzi-writer.min.js');
fs.copyFileSync(path.join(HW,'LICENSE'),'../vendor/hanzi-writer.LICENSE.txt');
console.log('stroke files',n,'bytes',bytes,'no data for:',miss.join(' ')||'none');
