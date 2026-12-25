s=open('p.cases.ts').read()
i=s.index('  const out:string[]=[];')
s=s[:i]+'''  const out:string[]=[];
  const v=(retrieved:any,locator:any,from:any,changed:any)=>rec({...f,locator:place(locator),fetch:{...f.fetch,retrievedFrom:retrieved,directedBy:{directed:"act",kind:"run",act:"RUN-1",varied:{from,changed}}}});
  const a="https://a.org/x?p=2", b="https://a.org/x?p=1";
  out.push("ok|"+v(a,a,b,[{was:"1",now:"2"}])+" plain");
  out.push("ok|"+v(a,a,b,[{was:"1",now:""}])+" now empty");
  out.push("ok|"+v(a,a,b,[{was:"",now:"2"}])+" was empty");
  out.push("ok|"+v(a,a,b,[{was:" ",now:"2"}])+" was space");
  out.push("ok|"+v(a,a,b,[{was:"7",now:"8"}])+" not in it");
  out.push("ok|"+v(a,a,a,[{was:"1",now:"2"}])+" from same");
  out.push("ok|"+v(a,a,b,[])+" none");
  out.push("ok|"+v(a,a,b,[{was:"1",now:"1"}])+" same");
  out.push("ok|"+v(a,b,b,[{was:"1",now:"2"}])+" locator is from");
  out.push("ok|"+v(a,a,b,[{was:"1",now:"2\\n"}])+" control");
  out.push("ok|"+v(b,a,b,[{was:"1",now:"2"}])+" retrieved is from");
  const act=(o:any)=>rec({...f,fetch:{...f.fetch,...o}});
  out.push("ok|"+act({directedBy:{directed:"act",kind:"run",act:"RUN-1"}})+" run");
  out.push("ok|"+act({directedBy:{directed:"act",kind:"request",act:"REQ-1",varied:{from:b,changed:[{was:"1",now:"2"}]}}})+" request varied");
  for (const s of ["request","run","sweep","follow","import","register"]) out.push("ok|"+act({signedInAs:"member",directedBy:{directed:"act",kind:s,act:"X-1"}})+" signed "+s);
  const o=given().observed as any;
  for (const g of ["x\\ny","x\\u0000"]) out.push("ok|"+rec({...o,source:{source:"stated",giver:g}})+" giver "+JSON.stringify(g));
  out.push("ok|"+rec({...o,locator:{locator:"in_hand",custody:""}})+" custody empty");
  throw new Error("\\n"+out.join("\\n"));
}});
'''
open('p.cases.ts','w').write(s)
