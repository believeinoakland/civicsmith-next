import { Miniflare, convertV4MiniflareOptions } from "miniflare";
const mf = new Miniflare(convertV4MiniflareOptions({ modules: true, compatibilityDate: "2026-12-01", durableObjects: { O: { className: "O", useSQLite: true } },
script: `import {DurableObject} from "cloudflare:workers";
export class O extends DurableObject {
  async fetch(r){ const s=this.ctx.storage.sql; const out=[]; const t=(l,...q)=>{try{ out.push([l, s.exec(...q).toArray()]);}catch(e){out.push([l,String(e)])}};
   t("log","CREATE TABLE lg(e)");
   t("ft","CREATE VIRTUAL TABLE w USING fts5(body, doc UNINDEXED)");
   for(const e of ["insert","update","delete"]) t("tr "+e,"CREATE TRIGGER w_content__restoring_"+e+" AFTER "+e+" ON w_content BEGIN INSERT INTO lg VALUES('"+e+"'); END");
   t("ins","INSERT INTO w VALUES('quay','d'),('...','x')"); t("lg","SELECT e FROM lg");
   t("upd","UPDATE w SET doc='forged' WHERE rowid=1"); t("upd2","UPDATE w SET body='$$$' WHERE rowid=2"); t("lg","SELECT e FROM lg");
   t("rowid","UPDATE w SET rowid=9 WHERE rowid=2"); t("lg","SELECT e FROM lg");
   t("del","DELETE FROM w WHERE rowid=1"); t("lg","SELECT e FROM lg");
   t("rebuild","INSERT INTO w(w) VALUES('rebuild')"); t("opt","INSERT INTO w(w) VALUES('optimize')"); t("lg","SELECT e FROM lg");
   t("content direct","UPDATE w_content SET c1='z'");
   t("drop","DROP TRIGGER w_content__restoring_insert"); t("dt","DROP TABLE w"); t("left","SELECT name FROM sqlite_master");
   return new Response(out.map(x=>JSON.stringify(x)).join("\\n")); } }
export default { async fetch(r,e){ return e.O.get(e.O.idFromName("a")).fetch(r) } }` }));
console.log(await (await mf.dispatchFetch("http://x/")).text());
await mf.dispose();
