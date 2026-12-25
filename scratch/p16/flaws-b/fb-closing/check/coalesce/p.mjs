import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { mkdtempSync } from "node:fs";
const mf = new Miniflare(convertV4MiniflareOptions({ modules: true, compatibilityDate: "2026-12-01", durableObjects: { O: { className: "O", useSQLite: true } },
script: `import {DurableObject} from "cloudflare:workers";
export class O extends DurableObject {
  async fetch(r){ const q=new URL(r.url).pathname; const s=this.ctx.storage;
    if(q=="/init"){ s.sql.exec("CREATE TABLE t(x)"); return new Response("ok"); }
    if(q=="/n") return new Response(JSON.stringify(s.sql.exec("SELECT x FROM t").toArray()));
    s.transactionSync(()=>s.sql.exec("INSERT INTO t VALUES (?)", q+"1"));
    if(q=="/await") await scheduler.wait(20);
    s.transactionSync(()=>s.sql.exec("INSERT INTO t VALUES (?)", q+"2"));
    this.ctx.abort("broken off");
    return new Response("x"); } }
export default { async fetch(r,e){ try { return await e.O.get(e.O.idFromName("a")).fetch(r);} catch(x){ return new Response(String(x)); } } }` }));
for (const p of ["init","sync","n","await","n"]) console.log(p, await (await mf.dispatchFetch("http://x/"+p)).text());
await mf.dispose();
