const L=[...require('./b1.js'),...require('./b2.js'),...require('./b3.js')];
const fs=require('fs');const extraErr=require('./extra.js')(L);let err=0;const seen={};let dups=[];
L.forEach((l,i)=>{if(l.id!==i+1){console.log('id',l.id);err++}
 for(const k of ['v1','v2']){l[k]=l[k].filter(w=>{if(w.length!==3){console.log('bad',l.id,w);err++}if(seen[w[0]]){dups.push(w[0]+'@'+l.id+'(first '+seen[w[0]]+')');return false}seen[w[0]]=l.id;return true})}
 l.grammar.forEach(g=>g.quiz.forEach(q=>{if(q.t==='mc'&&q.a!==0){err++;console.log('a',l.id)}if(q.t==='mc'&&q.o.length<3)err++;if(q.t==='build'&&!q.p)err++}));
 [l.d1,l.d2].forEach(d=>{d.lines.forEach(x=>{if(x.length!==4){err++;console.log('line',l.id,x)}});d.qs.forEach(q=>{if(q.o.length<3)err++})});
});
const RAD=require('./radicals.js')(L);fs.writeFileSync('../lessons.json',JSON.stringify({version:2,book:'當代中文課程 1',lessons:L,radicals:RAD.radicals,rmap:RAD.rmap,links:RAD.links}));
console.log('extra errors',extraErr);console.log('lessons',L.length,'words',Object.keys(seen).length,'errors',err,'bytes',fs.statSync('../lessons.json').size);console.log('dropped dups:',dups.join(' '));
L.forEach(l=>process.stdout.write(l.id+':'+(l.v1.length+l.v2.length)+' '));console.log();
