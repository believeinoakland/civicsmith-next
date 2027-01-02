const h=await who("cleo"); const r=await op(h,"runs",{over:null,open:false,after:null,limit:10}); const it=r.value?.items??r.value?.written?.items??[]; say(JSON.stringify(it[1]??r).slice(0,1800));
for(const i of it){ say(i.run, JSON.stringify(await op(h,"run_log",{run:i.run,after:null,limit:20})).slice(0,600)); }
