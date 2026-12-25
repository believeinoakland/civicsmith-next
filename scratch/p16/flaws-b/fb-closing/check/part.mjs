import { DatabaseSync } from "node:sqlite";
for (const n of [2000,4000,8000,16000]) {
 const d=new DatabaseSync(":memory:");
 d.exec("CREATE TABLE t (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, event TEXT NOT NULL, entity TEXT NOT NULL, attestation TEXT NOT NULL, replaced_by TEXT)");
 d.exec(`WITH RECURSIVE c(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM c WHERE i<${n}) INSERT INTO t SELECT i,'PART-'||hex(randomblob(8)),'EV-'||(i/10),'ENT-'||i,'AT-'||i,NULL FROM c`);
 d.exec("ALTER TABLE t ADD COLUMN stated TEXT NOT NULL DEFAULT ''");
 const q="WITH RECURSIVE line (id, stated) AS (SELECT id, entity FROM t WHERE id NOT IN (SELECT replaced_by FROM t WHERE replaced_by IS NOT NULL) UNION ALL SELECT p.replaced_by, line.stated FROM line JOIN t p ON p.id = line.id WHERE p.replaced_by IS NOT NULL) UPDATE t SET stated = (SELECT line.stated FROM line WHERE line.id = t.id)";
 if(n==2000) console.log(d.prepare("EXPLAIN QUERY PLAN "+q).all().map(r=>r.detail));
 const s=performance.now(); d.exec(q); console.log(n, Math.round(performance.now()-s),"ms");
}
