import {readFileSync as r, writeFileSync as w} from 'node:fs';
import {execFileSync as x} from 'node:child_process';
const P='/home/user/w8-following-contracts/docs/engineering/slices/splits/';
function parse(t,strip){const L=t.split('\n');const items={};let buf=[],sec='';let i=0;
 // skip head & imports
 while(i<L.length&&!/^\/\/ ---- /.test(L[i]))i++;
 let cur=null;
 for(;i<L.length;i++){const l=L[i];
  const s=l.match(/^\/\/ ---- (.*) ----/);if(s){sec=s[1];cur=null;buf=[];continue}
  const m=l.match(/^export (?:declare )?(?:const|type|function) (\w+)/);
  if(m){cur=m[1];if(items[cur])console.log('DUP',cur);items[cur]={sec,c:buf,d:[l]};buf=[];continue}
  if(/^export (type )?\{/.test(l)){console.log('  reexport',l);buf=[];cur=null;continue}
  if(/^(\/\*\*|\/\/ canon| \* )/.test(l)||(/^ \*/.test(l))){buf.push(l);cur=null;continue}
  if(cur&&l!=='')items[cur].d.push(l); }
 return items}
const norm=it=>{const c=it.c.filter(l=>!l.startsWith('// canon')).join(' ').replace(/\/\*\*|\*\//g,'').replace(/\s\*\s/g,' ').replace(/\s+/g,' ').trim();
 let d=it.d.join('\n').replace(/export (declare )?const/,'export const').replace(/ = \(?[\s\S]*Impl;?$|\s*=\s*\w+Impl;$/,'').replace(/;$/,'');
 return {c,can:it.c.filter(l=>l.startsWith('// canon')),d}};
const src=parse(r('../source.ts','utf8'));
const papers={rows:'found-row-changes',readings:'slice-follow-readings',following:'slice-following',watches:'slice-watches'};
const where={};const P2={};
for(const[k,f]of Object.entries(papers)){console.log(k);const t=r(P+'contracts/'+f+'.ts','utf8');P2[k]=parse(t);for(const n in P2[k])(where[n]??=[]).push(k);console.log(k,Buffer.byteLength(t),Object.keys(P2[k]).length)}
const dr=r(P+'following.md','utf8');const draw={};let pc=null;for(const l of dr.split('\n')){const m=l.match(/^### `slice\/([\w-]+)`/);if(m)pc={'follow-readings':'readings',following:'following',watches:'watches'}[m[1]];if(pc&&/^- /.test(l))for(const q of l.replace(/^[^:]*:/,'').matchAll(/`(\w+)` \d+/g))draw[q[1]]=pc}
console.log('src',Object.keys(src).length,'drawn',Object.keys(draw).length);
for(const n in src){if(!draw[n])console.log('not drawn',n);if(!where[n])console.log('MISSING',n);else if(where[n].length>1)console.log('TWICE',n,where[n]);if(where[n]&&where[n][0]!==draw[n])console.log('MOVED',n,where[n],draw[n])}
for(const n in draw)if(!src[n])console.log('drawn no src',n);
let out='';
for(const n in src){if(!where[n])continue;const a=norm(src[n]),b=norm(P2[where[n][0]][n]);
 const parts=[];
 if(a.c!==b.c){w('/tmp/a.txt',a.c.replace(/ /g,'\n')+'\n');w('/tmp/b.txt',b.c.replace(/ /g,'\n')+'\n');let o='';try{x('git',['diff','--no-index','--word-diff=plain','--word-diff-regex=[^ ]+','-U14','/tmp/a.txt','/tmp/b.txt'])}catch(e){o=e.stdout.toString()}parts.push(o.split('\n').slice(4).join(' '))}
 if(a.can.join()!==b.can.join())parts.push('CANON -'+a.can.filter(z=>!b.can.includes(z)).join('|')+' +'+b.can.filter(z=>!a.can.includes(z)).join('|'));
 if(a.d!==b.d)parts.push('DECL\n<<'+a.d+'\n>>'+b.d);
 if(parts.length)out+='\n=== '+n+' ['+where[n]+']\n'+parts.join('\n')+'\n'}
console.log('NEW');for(const n in where)if(!src[n])console.log(' ',where[n][0],n);
w('diff.txt',out);
