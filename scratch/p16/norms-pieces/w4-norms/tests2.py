exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/edit.py').read().split("ed('cited.ts'")[0])
N='norms/test/workers/';B='norm-binding/test/workers/'
def cut(p,a,b,incl=False,put=''):
    s=open(p).read(); i=s.index(a); j=s.index(b,i)+(len(b) if incl else 0)
    x=s[i:j]; open(p,'w').write(s[:i]+put+s[j:]); return x
def addcase(p,body):
    s=open(p).read(); assert s.rstrip().endswith('});'); s=s.rstrip()[:-3].rstrip()+'\n\n'+body.strip('\n')+'\n});\n'; open(p,'w').write(s)
# ---- cited
c=N+'cited.cases.ts'
cut(c,'      "an adoption": () =>','      "a known-through record"')
cut(c,'const proposed = (doc: string)','/** How many norms Ann')
ed(c,[
('''        assert.deepEqual(await act(w, proposeToNorms, proposed(doc), w.ctx.assistant), refusal, "a proposal");
''',''),
('"every act and proposal that takes a passage is refused','"every act that takes a passage is refused'),
('// A passage newly cited, judged by the record: refused by every act and proposal where','// A passage newly cited, judged by the record: refused by every act where'),
('''    const proposal = value(await act(w, proposeToNorms, proposed(doc))).proposal;
''',''),
('''    assert.deepEqual(value(await act(w, readProposal, { proposal })).placeUndetermined, [
      { ...page(doc, 0), ...UNCHECKED },
    ]);
''',''),
('  acceptNormsProposal,\n',''),('  proposeToNorms,\n',''),('  readProposal,\n',''),('  recordAdoption,\n',''),('  recordImposition,\n',''),('  requestId,\n',''),
('  const board = await entity(w);\n  const law = await norm(w, { issuer: { entity: board } }, doc);\n','  const law = await norm(w, {}, doc);\n'),
('  const standard = await norm(w, { kind: "standard", citation: "MHS 101" }, own);\n',''),
('  entity,\n',''),
])
# ---- declare
ed(N+'declare.cases.ts',[('import { declareNorm, readNorm } from','import { declareNorm, normOf } from'),('refusedWith(await act(w, readNorm, { norm: policy.id }, w.ctx.bo), "norm_unknown");','refusedWith(normOf(w.norms, w.ctx.bo, policy.id), "norm_unknown");')])
ed(N+'file.cases.ts',[('import { acceptNormsProposal, declareNorm, type Norm, proposeToNorms, readNorm } from','import { declareNorm, type Norm } from'),('  requestId,\n',''),('// norm and inquiry it names, that may read the norm\'s text, and that sees the proposal it came from.','// norm and inquiry it names, and that may read the norm\'s text.')])
ed(N+'named.cases.ts',[('withheld, "readNorm")','withheld, "withNewerCaptures")'),('  acceptNormsProposal,\n',''),('  proposeToNorms,\n',''),('  recordAdoption,\n',''),('  requestId,\n',''),('  entity,\n',''),
('"a relation\'s and an adoption\'s validator are shown each norm\'s detail as the caller may read it"','"a relation\'s validator is shown each norm\'s detail as the caller may read it"')])
s=open(N+'named.cases.ts').read(); i=s.index('    assert.deepEqual((await relation()).detail, { from: { lone: null'); j=s.index('    const board = await entity(w);',i); k=s.index('  },\n',j)
half=s[j:k]; s=s[:j]+s[k:]; open(N+'named.cases.ts','w').write(s)
addcase(B+'named.cases.ts','''  "an adoption's validator is shown the adopted norm's detail as the caller may read it": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const n = await released(w, whole(doc), { detail: { lone: whole(hidden), words: "kept" } });
'''+half+'  },')
ed(N+'named-relations.cases.ts',[('  proposals,\n',''),('  proposeToNorms,\n',''),('  readProposal,\n',''),('  requestId,\n','')])
cut(N+'named-relations.cases.ts','/** A relation from one norm to another proposed','/** Writes, as the caller given')
# ---- facts
f=N+'facts.cases.ts'
half=cut(f,'    const imposed = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });\n    const imposition = {','  },\n')
ed(f,[('"a force cites its own provision\'s words, and an imposition its portion\'s, never another provision\'s": async (s) => {\n    const w = await world(s);\n    const board = await entity(w);\n','"a force cites its own provision\'s words, never another\'s": async (s) => {\n    const w = await world(s);\n'),
('''    const board = await entity(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    await portion(w, n, "1");
''','''    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    await portion(w, n, "1");
'''),
('    const benchmark = await wrote(w, declareBenchmark, { norm: n.id, body: board, reason: "Compared." });\n','    const force = { norm: n.id, path: "1", force: "requires", cites: whole(hidden), detail: null, reason: "Shall." };\n    const held = await wrote(w, recordForce, force);\n    refusedWith(await act(w, withdrawFact, { fact: held.id, reason: "x" }, w.ctx.bo), "fact_unknown");\n'),
('{ fact: benchmark.id','{ fact: held.id',3),
('  declareBenchmark,\n',''),('  recordAdoption,\n',''),('  recordImposition,\n',''),
('// The facts a member records beside a norm: portions, forces per provision, adoptions, impositions, benchmark\n// declarations, known-through records, and their withdrawal;','// The facts a member records beside a norm: portions, forces per provision, known-through records, and their withdrawal;'),
('import { FACT, PORTION, TABLES }','import { FACT, NORM, PORTION, TABLES }'),
('''    const tables = TABLES.map((one) => (one === PORTION ? first : one));
''','''    // The norm table as its first step made it too, so this release adds to it what is held of a proposal's project.
    const norms = value(
      declareTable({
        name: "norm",
        mode: "append-only",
        key: ["id"],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: NORM.migrations.slice(0, 1),
      }),
    );
    const tables = TABLES.map((one) => (one === PORTION ? first : one === NORM ? norms : one));
'''),
])
addcase(B+'facts.cases.ts','''  // canon:fgppdq — A portion's passage must be part of the norm's held text
  "an imposition cites its portion's words, never another provision's": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const law = await wrote(w, declareNorm, declaration([page(doc, 0), page(doc, 1)], { kind: "statute" }));
    await portion(w, law, "1");
'''+half+'''  },

  "a withdrawal is refused for a fact unknown or unseen, a blank reason, and a caller not a member": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    const benchmark = await wrote(w, declareBenchmark, { norm: n.id, body: board, reason: "Compared." });
    refusedWith(await act(w, withdrawFact, { fact: "NRF-nothing", reason: "x" }), "fact_unknown");
    refusedWith(await act(w, withdrawFact, { fact: benchmark.id, reason: "" }), "text_malformed");
    refusedWith(await act(w, withdrawFact, { fact: benchmark.id, reason: "x" }, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, withdrawFact, { fact: benchmark.id }), "arguments_malformed");
  },''')
# ---- find
f=N+'find.cases.ts'
ed(f,[('    const school = await entity(w, "institution", "Port Ellery School Committee");\n    const doc = captured(w);\n    const enacted','    const doc = captured(w);\n    const enacted'),
('    await wrote(w, declareBenchmark, { norm: n.id, body: school, reason: "Compared against it." });\n',''),
('      concerns: [board, school],\n','      concerns: [board],\n'),
('''    await wrote(w, recordImposition, {
      norm: (value(find(w, { terms: word("MHS") })).items[0] as FindItem).record,
      body: board,
      by: { norm: law.id, path: null },
      cites: whole(one),
      reason: "It says so.",
    });
''',''),
('[{ entities: [board] }, ["P.E.B.L. § 12", "MHS 101"]]','[{ entities: [board] }, ["P.E.B.L. § 12"]]'),
('[{ entities: [board], fields: [{ field: "kind", is: "=", value: "standard" }] }, ["MHS 101"]]','[{ entities: [board], fields: [{ field: "kind", is: "=", value: "standard" }] }, []]'),
('  declareBenchmark,\n',''),('  recordImposition,\n','')])
open(B+'find.cases.ts','w').write('''// What a search is told of what stands beside a norm: the bodies that its adoptions, impositions and benchmark
// declarations name, and who recorded one at a passage.
import { findIn } from "@civicsmith/kernel-dimension";
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { captured, entity, norm, value, whole, world, wrote } from "./support.ts";

const NOTHING = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "a search finds a norm by a body it was declared a benchmark for, or imposed on": async (s) => {
    const w = await world(s);
    const [board, school] = [await entity(w), await entity(w, "institution", "Port Ellery School Committee")];
    const doc = captured(w);
    const law = await norm(w, { kind: "statute" }, doc);
    const standard = await norm(w, { kind: "standard", citation: "MHS 101" });
    await wrote(w, declareBenchmark, { norm: law.id, body: school, reason: "Compared against it." });
    await wrote(w, recordImposition, {
      norm: standard.id,
      body: board,
      by: { norm: law.id, path: null },
      cites: whole(doc),
      reason: "It says so.",
    });
    const found = (body: string) =>
      value(
        findIn(w.reader, w.ctx.ann, NORMS_PACKAGE.name, {
          ...NOTHING,
          entities: [body as never],
          order: null,
          after: null,
          limit: 50,
        }),
      ).items.map((one) => [one.record, one.concerns]);
    assert.deepEqual(found(school), [[law.id, [school]]]);
    assert.deepEqual(found(board), [[standard.id, [board]]]);
  },
});
''')
# ---- sight
s=open(N+'sight.cases.ts').read(); i=s.index('    const board = await entity(w);\n    const doc = captured(w);\n    const actDoc'); j=s.index('    const old = await norm(\n',i)
half=s[i:j]
s=s[:i]+'    const doc = captured(w);\n    const secret = await hiddenEvent(w, "2026-03-01");\n'+s[j:]
s=s.replace('  binds,\n','',1).replace('  recordAdoption,\n','',1).replace('  entity,\n','',1); open(N+'sight.cases.ts','w').write(s)
src=__import__('subprocess').check_output(['git','show','HEAD:./norms/test/workers/sight.cases.ts'],text=True)
open(B+'sight.cases.ts','w').write('''// An adoption resting on an event the viewer may not see, answered as if it were not held.
'''+src[src.index('import assert'):src.index('const at = (w: World')]+src[src.index('/** Whether a fact\'s id'):src.index('export const Cases')]+'''export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an adoption resting on an event the viewer may not see is not held to them, read or withdrawn by them": async (s) => {
    const w = await world(s);
'''+half.rstrip()+'\n  },\n});\n')
# ---- start
ed(N+'start.cases.ts',[('  NORMS_WORK_KIND,\n',''),('  readNorm,\n',''),('  registerCommitmentsReader,\n','  registerBesideNorms,\n'),
('// dimension `openNorms` registers, and the commitments slot closing at the first call served.','// dimension `openNorms` registers, and the one slot.'),
('its bundle type, its work kind, the roles','its bundle type, the roles'),
('    assert.equal(NORMS_WORK_KIND.name, "norms_proposal");\n    assert.equal(NORMS_WORK_KIND.vouches, false);\n',''),
('  act,\n','  act,\n'),
])
addcase(N+'start.cases.ts','''  "the slot for what stands beside norms takes one filler, and closes at the first call served": async (s) => {
    const w = await world(s);
    const beside = { bodiesOf: () => [], recordedOf: () => [] };
    value(registerBesideNorms(w.norms, beside));
    refusedWith(registerBesideNorms(w.norms, beside), "slot_closed");
  },
''')
# ---- support
ed(N+'support.ts',[('''import { bindWorkPackage, createWork, type WorkRequestId } from''','''import { bindWorkPackage, createWork } from'''),
('  NORMS_WORK_KIND,\n',''),('    work: value(bindWorkPackage(work, NORMS_PACKAGE.name, [NORMS_WORK_KIND as never])),\n',''),
('''
/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

/** A proposal's id in the form work makes, under which nothing is held. */
export const UNHELD_PROPOSAL = `proposal-${"0".repeat(32)}`;
''',''),
('''/** Holds a portion of the norm at the path,''','''/** A norm as the viewer reads it, by each read the core has of one: with whether a newer capture is held, its portions,
 *  its provisions' forces and the days it was recorded as known in force. */
export async function readOf(w: World, norm: string, ctx: CallContext = w.ctx.ann) {
  const id = norm as NormId;
  return {
    norm: value(await withNewerCaptures(w.norms, ctx, id)),
    portions: value(portionsOf(w.norms, ctx, id)),
    forces: value(forcesOf(w.norms, ctx, id)),
    knownThrough: value(knownThroughOf(w.norms, ctx, id)),
  };
}

/** Holds a portion of the norm at the path,'''),
('  declareNorm,\n  holdPortion,\n','  declareNorm,\n  forcesOf,\n  holdPortion,\n'),
('  type KindRegistration,\n  type LayerHold,','  type KindRegistration,\n  knownThroughOf,\n  type LayerHold,'),
('  type Norm,\n  type Norms,','  type Norm,\n  type NormId,\n  type Norms,'),
('  openNorms,\n  registerLayer,\n','  openNorms,\n  portionsOf,\n  registerLayer,\n'),
('  startNorms,\n} from "../../contract.ts";','  startNorms,\n  withNewerCaptures,\n} from "../../contract.ts";'),
])
s=open('norms/test/workers.test.ts').read()
s=s.replace('workersSuite(new URL("./workers/binding.cases.ts", import.meta.url));\n','').replace('workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));\n','').rstrip()+'\nworkersSuite(new URL("./workers/beside.cases.ts", import.meta.url));\nworkersSuite(new URL("./workers/feed.cases.ts", import.meta.url));\n'
open('norms/test/workers.test.ts','w').write(s)
