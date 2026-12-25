exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
sub('src/observed.ts',[('''    if (!isPlace(from) || changed.length === 0 || changed.some(({ was, now }) => was === now)) return false;''','''    const isNoChange = changed.some(({ was, now }) => isBlank(was) || isBlank(now) || was === now);
    if ((directedBy.kind as string) !== "run" || !isPlace(from) || changed.length === 0 || isNoChange) return false;''')])
sub('test/workers/removed.cases.ts',[('[{ was: "find/jane+doe?page=2", now: "" }]','[{ was: "jane+doe", now: "roe" }]')])
s=open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/p.cases.ts').read()
i=s.index('  const v=(retr')
s=s[:i]+'''  const j=(o:any)=>{const r:any=judgeFiling(w.hold,ann,given({observed:o} as any)); return r.ok?"ok":r.code;};
  const jf=(o:any)=>{const r:any=judgeFiling(w.hold,ann,{...fetched(w,"ann","https://a.org/x"),observed:o}); return r.ok?"ok":r.code;};
  const abc=["u","@",":","/","\\\\","//","https:","a.org","?","&","#","%40","%2F","%3A","%2540"," ","x",";","%zz","http://","[","]","%C3","%25"];
  let n=0;
  const all=[...A]; for(let i=0;i<4000;i+=1){ all.push((i%2?"https://a.org/x?u=":"")+Array.from({length:2+Math.floor(Math.random()*6)},()=>abc[Math.floor(Math.random()*abc.length)]).join("")); }
  for (const a of all) { const o={...f,fetch:{...f.fetch,retrievedFrom:a}}; const [x,y]=[rec(o),jf(o)]; if(x!==y){n+=1; if(out.length<40) out.push("ok|prov "+x+" mine "+y+" "+JSON.stringify(a));} }
  throw new Error("\\nok|differ "+n+"\\n"+out.join("\\n"));
}});
'''
s=s.replace('import { CAPTURE_PACKAGE }','import { CAPTURE_PACKAGE, judgeFiling }')
open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/p.cases.ts','w').write(s)
