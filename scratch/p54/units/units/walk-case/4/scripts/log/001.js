for (const n of ["gil","dan","cleo"]) {const h=await who(n); const o=await snap(h,n+"-0",ALL); if(n==="gil") for(const a of ALL.slice(4,8)) say(a,flat(o[a]).slice(0,500));}
const c=await who("cleo"); await c.go("/app/notes"); await see(c,"01-notes",{most:3500});
