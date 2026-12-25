const b=process.env.CANON_URL,h={authorization:`Bearer ${process.env.CANON_TOKEN}`};
for(const state of ["open","taken","done"]) for(const p of ["9g","" ]){ if(p) continue;
 const r=await fetch(`${b}/api/notices?state=${state}`,{headers:h}); const d=await r.json();
 const l=Array.isArray(d)?d:[];console.log(state,r.status,l.length,Object.keys(l[0]??d).join());
 for(let c=null,i=0;i<30;i++){const q=await(await fetch(`${b}/api/notices?limit=100&kind=contract&state=${state}${c?`&cursor=${encodeURIComponent(c)}`:""}`,{headers:h})).json();
  const its=q.items??q.notices??q; if(!Array.isArray(its)){console.log(JSON.stringify(q).slice(0,200));break}
  for(const n of its) if(["n7wcwehw9","n5adq6qny"].includes(n.id)) console.log(JSON.stringify(n).slice(0,1500));
  c=q.next??q.cursor; if(!c)break;}}
