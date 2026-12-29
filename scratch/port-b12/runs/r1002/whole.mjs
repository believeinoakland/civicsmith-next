import fs from "node:fs"; const [,,root,mode,...fs_]=process.argv; const m=await import(`${root}/packages/found/formats-pdf/contract.ts`);
const u=()=>{const c=process.cpuUsage();return (c.user+c.system)/1e6};
for(const f of fs_){const b=new Uint8Array(fs.readFileSync(f));const t=u();let shown=0,pages=0,notes=[],lost=0,ranges=0,act;
const see=r=>{for(const p of r.text.pages){pages++;if(p.text.length)shown++}notes.push(...r.notes.map(n=>n.code+":"+(n.key??"")));act??=r.active};
if(mode==="w"){const r=await m.readPdf(b);if(r.ok)see(r);else notes=[r.code]}else{const d=await m.openPdfRange(b);if(!d.ok){notes=[d.code]}else for(let from=0;from<d.pages;){const r=await d.range({from,count:100,maxBytes:1300000});if(!r.ok){notes.push(r.code);break}see(r);ranges++;from+=r.count||1}}
console.log(root.includes("base")?"main":"new ",mode,f,"cpu",(u()-t).toFixed(1),"pages",pages,"shown",shown,"ranges",ranges,JSON.stringify([...new Set(notes)]),JSON.stringify(act?.filter(a=>a.kind==="unread").map(a=>a.detail)),"rss",Math.round(process.resourceUsage().maxRSS/1024))}
