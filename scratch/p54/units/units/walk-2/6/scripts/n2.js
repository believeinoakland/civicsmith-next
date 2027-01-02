// what the program itself answers about others' runs and accounts
const P="PROJ-2027-3wr2mcl60k6bqarn",AC="AIACCT-2027-zqszm7d2o3u1qfz9";
const all={}; for(const n of ["ann","ben","cleo"]){const h=await who(n); const r=await op(h,"runs",{over:null,open:false,after:null,limit:50}); all[n]=(r.value?.items??[]).map(x=>x.run); say(n,all[n].length);}
for(const n of ["gil","fay","ben","cleo"]){const g=await who(n); const r=await op(g,"runs",{over:{kind:"project",item:P},open:false,after:null,limit:50}); say(n,"runs of Pier 7:",JSON.stringify(r).slice(0,500)); for(const k of ["ann","ben","cleo"]) if(k!==n){const s=new Set(); for(const id of all[k]){const x=await op(g,"read_run",{run:id}); s.add(x.ok?"SEEN own="+(x.value.own!==null)+" over="+x.value.over.kind:x.code);} say(n,"reads runs of",k,[...s].join(" ; "));}
 const u=await op(g,"my_ai",{project:null}); say(n,"my_ai",JSON.stringify(u.value?.accounts??u).slice(0,200));}
