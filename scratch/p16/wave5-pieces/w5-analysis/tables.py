import re
p="src/tables.ts"; s=open(p).read()
# split into declarations
head,rest=s.split("/** Every declaration of a table,",1)
rest="/** Every declaration of a table,"+rest
blocks=re.split(r'\n\n(?=/\*\*|export const TABLES)',rest)
by={}
for b in blocks:
    m=re.search(r'export const (\w+)',b); by[m.group(1)]=b
drop="DATA_TABLE TABLE_ROW ROSTER_MATCH MONEY_BINDING INGEST INGEST_OUTCOME FROZEN_SET DRAW VISIT PATTERN_GATE PATTERN_SWITCH PATTERN_RESULT PATTERNS_RUN".split()
for d in drop: del by[d]
out='''// Analysis's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. A record
// keeps the document whose sight it follows, or the records it rests on, so each read applies the call's sight; a
// record is never changed in place but by what is written beside it (a staling, an acceptance, a withdrawal), and a
// note or a check is never changed at all. What may be too long for one row is in `HELD_JSON`.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  statements: Migration["statements"],
) =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );
'''
names=[n for n in by if n!="TABLES"]
def conv(b):
    b=re.sub(r'table\(\n\s*("\w+"),\n\s*"exported",\n\s*("[\w-]+"),\n\s*(\[.*?\]),\n\s*created\(\(t\) => \[',r'table(\1, \2, \3, (t) => [',b)
    b=re.sub(r'\]\)(\.concat\((.|\n)*)?,?\n\);$',']);',b)
    return b
for n in names: out+="\n"+conv(by[n])+"\n"
out+='''
/** What may be too long for one value of a row, which the store refuses past about 2 MB, each a JSON text in runs: whose
 *  part of what it is (`held.ts` says), the run's place in the text, and the run. */
export const HELD_JSON = table("held_json", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (holder TEXT NOT NULL, seq INTEGER NOT NULL, run TEXT NOT NULL, PRIMARY KEY (holder, seq))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
'''+"".join(f"  {n},\n" for n in names+["HELD_JSON"])+"]);\n"
open(p,"w").write(out)
