import re
D='/home/user/w5-analysis/packages/substrate/datasets/test/workers/'
A='/home/user/w5-analysis/packages/substrate/analysis/test/workers/'
def load(p): return open(p).read()
def save(p,s): open(p,'w').write(s)
def cases(s):
    m="export const Cases = casesObject({\n"
    i=s.index(m)+len(m); lines=s[i:s.rindex("});")].split("\n"); chunks=[]; cur=[]
    for l in lines:
        cur.append(l); t="\n".join(cur)
        if l=="  }," or (l=="    }," and re.search(r'^  "[^\n]*":\n    async|^  "[^\n]*":$',t,flags=re.M)):
            if t.count("{")==t.count("}"): chunks.append(t); cur=[]
    assert not "\n".join(cur).strip()
    return s[:i],chunks
name=lambda c: re.search(r'^  "([^\n]*)":',c,flags=re.M).group(1)
def pick(f,starts,frm=D,keep=True):
    h,c=cases(load(frm+f)); return h,[x for x in c if any(name(x).startswith(s) for s in starts)==keep]
def out(p,h,c): save(p,h+"\n".join(c).lstrip("\n")+"\n});\n")
def sub(c,*prs):
    for a,b in prs:
        assert a in c,a[:100]; c=c.replace(a,b,1)
    return c
# analysis keeps the rest
gone={"slots.cases.ts":["a roster valid","a roster whose","a roster resolved"],"fence.cases.ts":["the same draw made","a binding adopted","a roster made"],"resting.cases.ts":["an ingest goes"]}
for f,st in gone.items():
    h,c=pick(f,st,A,False); out(A+f,h,c)

# ---- slots
h,c=pick("slots.cases.ts",["a roster valid","a roster whose","a roster resolved","a start whose"])
h=h.replace('''// What analysis fills the slots of lower packages with: organisations' roster source and obligations' measured
// evidence; and the start's registrations.''','''// What datasets fills organisations' slot of rosters with, and the start's registration.''')
h=re.sub(r'import \{\n  acceptCalculation.*?contract.ts";','import { rosterSource, startDatasets } from "../../contract.ts";',h,flags=re.S)
h=re.sub(r'import \{\n  act,.*?support.ts";','import { capture, column, day, entity, identifier, table, value, world } from "./support.ts";',h,flags=re.S)
c=[x.replace("w.analysis","w.datasets") for x in c]
c[3]=sub(c[3],("(_analysis, start)","(_datasets, start)"),("startAnalysis(start)","startDatasets(start)"),('kernel: "record"','kernel: "scheduler"'),('"row_kind_taken"','"@@"'))
out(D+"slots.cases.ts",h,c)

# ---- citations
h,c=pick("citations.cases.ts",["every act","until the record","what was held"])
h=h.replace("What analysis newly cites is asked of the record: each document's release for use, and whether it holds the passage;\n// and what is held already is read, accepted and exported whatever becomes of its document.","What is newly cited here is asked of the record: whether each document is released for use; and what is held already is\n// read and estimated over whatever becomes of its document.")
h=re.sub(r'import \{\n  acceptAnalysisProposal.*?contract.ts";','import {\n  declareTable,\n  freezeSet,\n  readTable,\n  recordDraw,\n  recordVisit,\n  spotCheck,\n} from "../../contract.ts";',h,flags=re.S)
h=re.sub(r'import \{\n  act,.*?support.ts";','import { act, capture, captured, column, looked, refusedWith, type World, world, wrote } from "./support.ts";',h,flags=re.S)
i=h.index("const TERMS"); j=h.index("const CSV"); h=h[:i]+h[j:]
i=h.index("const extent = "); j=h.index("const items ="); h=h[:i]+h[j:]
i=h.index("/** A spreadsheet with one constant"); j=h.index("export const Cases"); h=h[:i]+h[j:]
a,b,d=c
a=sub(a,('    w.fakes.suggesting.add("ann");\n',''),('''    const book = await workbook(w);
    const held = value(await book.add()).written.calculation;
''',''),('''    const structure = { structure: { capture: csv, extent: { whole: "file" }, header: ["office", "closed"] } };
''',''),('''      "an input's figure": [waiting, () => act(w, createCalculation, created(waiting))],
      "a threshold's value": [waiting, () => act(w, createCalculation, created(clear, waiting))],
      "a trial": [waiting, () => act(w, trialEvaluation, asked(waiting))],
''',''),('''      "a workbook's capture": [documentOf(w, book.address), book.add],
      "a workbook's bound figure": [waiting, () => act(w, bindWorkbookInput, binding(held, waiting))],
''',''),('''      "a proposed table's capture": [
        documentOf(w, csv),
        () => act(w, proposeToAnalysis, { request: requestId(1), proposal: structure }, w.ctx.assistant),
      ],
''',''))
b=b[:b.index("  // canon")]+'''  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until the record can say whether documents are released, nothing captured is cited": async (s) => {
    const w = await world(s, { useReader: false });
    refusedWith(await act(w, declareTable, tableOf(capture(w, CSV))), "document_not_in_use");
    refusedWith(await act(w, freezeSet, { query: "q", ids: [captured(w)], focus: null }), "document_not_in_use");
  },'''
i=d.index("      const structure = "); j=d.index("      for (const one of [document, documentOf"); d=d[:i]+d[j:]
i=d.index("      assert.equal((await looked(w, readCalculation"); j=d.index("      assert.equal((await looked(w, readTable"); d=d[:i]+d[j:]
i=d.index("      // An open proposal is still read"); d=d[:i]+"    },"
d=sub(d,('      w.fakes.suggesting.add("ann");\n',''),("      const made = await wrote(w, createCalculation, created(document));\n",""),("still read, accepted, exported and estimated over","still read and estimated over"))
out(D+"citations.cases.ts",h,[a,b,d])

# ---- fence
h,c=pick("fence.cases.ts",["a table, a workbook","the same draw made","a project is named","a table declared in","bytes a hidden","a binding adopted","a roster made"])
h=h.replace("every read, list, count, input and slot answers a caller outside it","every read, list, draw and slot answers a caller outside it")
h=h.replace('import { findIn } from "@civicsmith/kernel-dimension";\nimport { heldAndVisible } from "@civicsmith/kernel-record";\n','')
h=re.sub(r'import \{\n  ANALYSIS_PACKAGE.*?contract.ts";','''import {
  adoptBinding,
  bindingResolver,
  countedOf,
  declareTable,
  freezeSet,
  freezeUses,
  readMoneyIngest,
  readTable,
  recordDraw,
  recordVisit,
  rosterSource,
  setWhole,
  spotCheck,
  supersessionSeen,
  supersessionsOf,
  type TableKey,
  tableValidOn,
  tablesHeld,
  writeMoneyFromTable,
} from "../../contract.ts";''',h,flags=re.S)
i=h.index("const counting ="); j=h.index("const VALID"); h=h[:i]+h[j:]
i=h.index("/** An hour on, with the staleness"); j=h.index("export const Cases"); h=h[:i]+h[j:]
c=[x.replace("w.analysis","w.datasets") for x in c]
a,dr,foc,sup,byt,bind,ros=c
a=sub(a,("a table, a workbook, a set and a draw","a table, a set and a draw"),
('    refusedWith(await count(w, { table: t.key }, {}, w.ctx.bo), "input_unknown");\n','    refusedWith(countedOf(w.datasets, w.ctx.bo, { table: t.key }), "table_unknown");\n'),
('    refusedWith(await count(w, { set: set.key }, {}, w.ctx.bo), "input_unknown");\n','    refusedWith(setWhole(w.datasets, w.ctx.bo, set.key), "set_unknown");\n    refusedWith(countedOf(w.datasets, w.ctx.bo, { set: set.key }), "set_unknown");\n'),
('    refusedWith(await read(frozen.table.key), "table_unknown");\n','''    refusedWith(await read(frozen.table.key), "table_unknown");
    // The tables are listed and paged without a word of those the call may not see.
    const list = async (after: unknown, limit: number, ctx = w.ctx.bo) => {
      const page = await looked(w, tablesHeld, { after, limit }, ctx);
      return [page.items.map((one) => one.key), page.next];
    };
    assert.deepEqual(await list(null, 1), [[old.key], null]);
    assert.deepEqual(await list(null, 2, w.ctx.ann), [[frozen.table.key, t.key], t.key]);
    assert.deepEqual(await list(t.key, 2, w.ctx.ann), [[old.key], null]);
    refusedWith(await act(w, tablesHeld, { after: t.key, limit: 1 }, w.ctx.bo), "position_malformed");
'''))
i=a.index("    const bytes = spreadsheet"); j=a.index("    const ids = [captured"); a=a[:i]+a[j:]
foc=sub(foc,("    const t = value(await table(w, CSV, COLUMNS)).written;\n",""),('    const bytes = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);\n    const book = { capture: capture(w, bytes), question: "What is it?", period: YEAR, focus: PROJECT_A };\n',""),
("      await count(w, { table: t.key }, { focus: PROJECT_A }, w.ctx.ada),\n",""),("      await act(w, addWorkbook, book, w.ctx.ada),\n",""),
('''    const made = value(await count(w, { table: t.key }, { focus: PROJECT_A })).written;
    assert.equal((await looked(w, readCalculation, { calculation: made.id }, w.ctx.ada)).focus, PROJECT_A);
''','''    const made = value(await table(w, LATER_CSV, COLUMNS, HIDDEN)).written;
    const read = await looked(w, readTable, { table: made.key, after: null, limit: 1 }, w.ctx.ada);
    assert.equal(read.table.focus, PROJECT_A);
'''))
sup='''
  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a table declared in a hidden project supersedes nothing for a caller outside it, and an open one still does": async (
    s,
  ) => {
    const w = await world(s);
    const { bo, ann } = w.ctx;
    const vintage = { key: "closed", valid: VALID };
    const t = value(await table(w, CSV, COLUMNS, { vintage }, bo)).written;
    const standing = async (ctx = bo) => ({
      seen: supersessionsOf(w.datasets, t.key).map((one) => supersessionSeen(w.datasets, ctx, one)),
      by: (await looked(w, readTable, { table: t.key, after: null, limit: 1 }, ctx)).table.supersededBy,
    });
    assert.deepEqual(await standing(), { seen: [], by: null });
    const hidden = value(await table(w, LATER_CSV, COLUMNS, { ...HIDDEN, vintage })).written;
    assert.deepEqual(await standing(), { seen: [false], by: null });
    assert.deepEqual(await standing(ann), { seen: [true], by: hidden.key });
    // An open table of the same vintage supersedes for everyone, though the hidden one came first.
    const open = value(await table(w, `${LATER_CSV}Roads,no\\r\\n`, COLUMNS, { vintage }, bo)).written;
    assert.deepEqual(await standing(), { seen: [false, true], by: open.key });
    assert.deepEqual(await standing(ann), { seen: [true, true], by: hidden.key });
  },'''
i=byt.index("      const letters = async"); byt=byt[:i]+'''      const told = (ctx: typeof bo) => {
        const { fingerprint, grade, why } = value(countedOf(w.datasets, ctx, { table: t.key as TableKey }));
        return [fingerprint, grade, why];
      };
      assert.deepEqual(
        [told(bo), told(ann)],
        [
          [t.key, { scale: "capture", letter: "C" }, "derivation_cap"],
          [t.key, { scale: "capture", letter: null }, "capture"],
        ],
      );
    },'''
out(D+"fence.cases.ts",h,[a,dr,foc,sup,byt,bind,ros])

# ---- resting
h,c=pick("resting.cases.ts",["a table and what","a table another","what a project","a set rests","a frozen table","a table resolved","an ingest"])
