import fs from 'fs';
const parse=f=>{const t=fs.readFileSync(f,'utf8');const L=t.split('\n');const m=new Map();let c=[],i=0;const canon=l=>l.startsWith('// canon:');let b={doc:[],canon:[]};
while(i<L.length){const l=L[i];if(canon(l)){b.canon.push(l.slice(9,15));i++;continue}
if(/^(\/\*\*| \*)/.test(l)){b.doc.push(l);i++;continue}
const x=l.match(/^(export )?(declare )?(const|type) (\w+)/);if(x){let body=[l];i++;while(i<L.length&&!/^(\/\*\*|\/\/|export |type )/.test(L[i])){body.push(L[i]);i++}m.set(x[4],{...b,body:body.join('\n').trim(),doc:b.doc.join(' ').replace(/\s*\/?\*+\/?\s*/g,' ').replace(/\s+/g,' ')});b={doc:[],canon:[]};continue}
if(l.startsWith('//'))b={doc:[],canon:[]};i++}return m};
const [s,d,u]=process.argv.slice(2).map(parse);
for(const [k,v] of s){const inn=[['D',d.get(k)],['S',u.get(k)]].filter(x=>x[1]);if(!inn.length){console.log('GONE',k);continue}
for(const [w,n] of inn){const lost=v.canon.filter(c=>!n.canon.includes(c)),add=n.canon.filter(c=>!v.canon.includes(c));const ch=[v.doc!==n.doc&&'doc',v.body!==n.body&&'body',lost.length&&'LOSTCANON '+lost,add.length&&'add '+add].filter(Boolean);if(ch.length)console.log(w,k,ch.join('; '))}}
for(const [w,m] of [['D',d],['S',u]])for(const k of m.keys())if(!s.has(k))console.log('NEW',w,k);
