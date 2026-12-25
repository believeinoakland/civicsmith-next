import { Miniflare, convertV4MiniflareOptions } from "miniflare";
const mf = new Miniflare(convertV4MiniflareOptions({ modules: true, compatibilityDate: "2026-12-01", durableObjects: { O: { className: "O", useSQLite: true } },
script: `import {DurableObject} from "cloudflare:workers";
export class O extends DurableObject {
  async fetch(r){ const s=this.ctx.storage.sql; const out=[]; const t=(l,...q)=>{try{ out.push([l, s.exec(...q).toArray()]);}catch(e){out.push([l,String(e)])}};

   const w=(l,...q)=>{const c=s.exec(...q);c.toArray();out.push([l,c.rowsWritten]);t("changes","SELECT changes() AS n, total_changes() AS t")};
   w("x","CREATE TABLE x(a)");w("ft","CREATE VIRTUAL TABLE w USING fts5(body, doc UNINDEXED)");
   w("trg","CREATE TRIGGER x_w AFTER UPDATE ON x BEGIN INSERT INTO w VALUES(NEW.a,'d'); END");
   w("ins","INSERT INTO w VALUES('quay','d'),('...','x')");
   w("upd","UPDATE w SET doc='forged' WHERE rowid=1");w("upd0","UPDATE w SET doc='forged' WHERE rowid=77");w("del0","DELETE FROM w WHERE rowid=77");
   w("insx","INSERT INTO x VALUES(1)");w("updx","UPDATE x SET a=2");w("updx0","UPDATE x SET a=2 WHERE a=9");w("optimize","INSERT INTO w(w) VALUES('optimize')");
   w("ignore","INSERT INTO x SELECT 1 WHERE 0");w("del","DELETE FROM w");
   return new Response(out.map(x=>JSON.stringify(x)).join("\\n")); } }
export default { async fetch(r,e){ return e.O.get(e.O.idFromName("a")).fetch(r) } }` }));
console.log(await (await mf.dispatchFetch("http://x/")).text());
await mf.dispose();
