exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
sub('tables.ts',[
('''/** The documents from which a document's bytes came once more though no arrival says so. */
export const UNTOLD = table("untold", (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, source TEXT NOT NULL, PRIMARY KEY (document, source))`,
]);
''','''/** The documents from which a document's bytes came, at any depth and still held or not: each archive it was cut from,
 *  and those one of these came from. `untold` says that no arrival tells of it. An arrival names only the nearest, and
 *  goes with its own document, so what lies above that is kept here. */
export const ABOVE = table("above", (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, above TEXT NOT NULL, untold INTEGER NOT NULL, PRIMARY KEY (document, above))`,
  sql`CREATE INDEX ${t}_by_above ON ${t} (above)`,
]);
'''),
('  UNTOLD,\n','  ABOVE,\n'),
('''`graded`, with the letter it then had and `because`;
 *  `released`; or `retired`.''','''`graded`, with the letter it then had, `because`
 *  and, of a second sighting, whose `arrival` it was, the document's own or one of an archive it was cut from;
 *  `released`; or `retired`.'''),
('because TEXT, classification','because TEXT, arrival TEXT, classification'),
('''Of one that has its letter from a
 *    document (`from_document`) they are that document's as it was at the filing, with `lowered` and `unprotected`; they
 *    are read once that one is held no more, and its forgetting writes them anew. So it is with `from_copy`.''','''Of one that has its letter from a
 *    document (`from_document`) they are that document's, with `lowered` and `unprotected`, as it was at the filing, as
 *    another arrival of it changed them, or as it was removed; they are read once that one is held no more. So it is
 *    with `from_copy`.'''),
('''`said` is a digest of all that its receipt states.''','''`said` is a digest of all that is
 *    stated of it.'''),
('''Of one made
 *    from a document that one says the first while it is held, and its forgetting writes it here.''','''Of one made
 *    from a document that one says the first while it is held, and it is kept here as `letter` is.'''),
])
sub('grade.ts',[
('''import type { CallContext } from "@civicsmith/kernel-ops";
''','''import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
'''),
('import { documentRow, limitOf, State, seesDocument }','import { documentRow, State, seesDocument }'),
('''/** What of a grade note rests on arrivals alone. */
export type Graded = Pick<C.GradeNote, "letter" | "rests" | "by" | "lowered" | "unprotected">;
''','''/** What of a grade note rests on arrivals alone; and the archives whose letter it is, the nearest first, none for one
 *  that is its own. */
export type Graded = Pick<C.GradeNote, "letter" | "rests" | "by" | "lowered" | "unprotected"> & {
  readonly archives: readonly string[];
};
'''),
('''until somebody keeps such marks, whatever came signed in is. */''','''until somebody keeps such marks, whatever came signed in is. Nobody sent a file cut from an archive, or a page's part, so
 *  what it has of the other is asked of that one alone. */'''),
('''(one.signedIn === true && one.fetched && one.came !== "with_page");''','''(one.signedIn === true && one.fetched && one.came !== "with_page" && one.came !== "unpacked");'''),
('''/** One arrival's own letter. An archive may''','''/** What a call may be told of the document that another one it sees was cut from: what it sees of that one, or, where it
 *  sees none of it, all, since the receipt of the one it sees tells it (`Unpacked` of `kernel/provenance`). */
const callAbove = (state: State, ctx: CallContext | null, document: string): CallContext | null =>
  ctx !== null && seesDocument(state, ctx, document) ? ctx : null;
/** One arrival's own letter, as the call may be told of it, or for no call. An archive may'''),
('''export function gradeOfArrival(state: State, one: ArrivalRow, within: ReadonlySet<string> = NONE): Graded | null {
  const rests = restsOf(one);
  if (one.came === "cited") return { letter: "C", rests, by: null, lowered: false, unprotected: false };''','''export function gradeOfArrival(
  state: State,
  ctx: CallContext | null,
  one: ArrivalRow,
  within: ReadonlySet<string> = NONE,
): Graded | null {
  const rests = restsOf(one);
  if (one.came === "cited") return { letter: "C", rests, by: null, lowered: false, unprotected: false, archives: [] };'''),
('''    const archive = bestOf(state, null, source, within);
    return archive === null ? null : { ...archive, rests };''','''    const archive = bestOf(state, callAbove(state, ctx, source), source, within);
    return archive === null ? null : { ...archive, rests, archives: [source, ...archive.archives] };'''),
('''    unprotected: one.unprotected,
  };
  if (one.came === "with_page"''','''    unprotected: one.unprotected,
    archives: [],
  };
  if (one.came === "with_page"'''),
('''gradeOfArrival(state, page, within);
      if (whole === null) return null;
      own = { ...whole, unprotected: whole.unprotected || one.unprotected };''','''gradeOfArrival(state, callAbove(state, ctx, source), page, within);
      if (whole === null) return null;
      own = { ...whole, unprotected: whole.unprotected || one.unprotected, archives: [] };'''),
('''/** Whether a call may see the receipt of one arrival of a document it sees: a file cut from an archive, or served with a
 *  page, that is kept away from the call is not told of. */
export const isReceiptSeen = (state: State, ctx: CallContext, one: ArrivalRow): boolean =>
  one.from === null ||
  (one.came !== "unpacked" && one.came !== "with_page") ||
  !(limitOf(state, one.from) ?? []).some((project) => ctx.sight.keptAway?.includes(project) === true);

/** The arrivals of a document that a call which sees it is told of; all of them where that would be none, which tells of
 *  none of them. */''','''/** Whether a call may see the receipt of one arrival of a document it sees. It is `kernel/provenance`'s to say, which
 *  withholds only that of a file cut from an archive, or served with a page, whose material is kept from the caller; and
 *  it is asked of no other, nor once the archive is held no more. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function isReceiptSeen(state: State, ctx: CallContext, one: ArrivalRow): boolean {
  if (one.from === null || (one.came !== "unpacked" && one.came !== "with_page")) return true;
  if ((ctx.sight.keptAway ?? []).length === 0 || documentRow(state, one.from) === null) return true;
  const capture = String(documentRow(state, one.document)?.capture) as Sha256Hex;
  return receiptsOf(state.given.provenance, ctx, capture).some(
    ({ document, at }) => document === one.document && at === one.receiptAt,
  );
}
/** Whether a call that sees a document is told of an arrival by which its letter became better: one of its own, or of an
 *  archive it was cut from, at any depth. One that is held no more is told of as what it left is. */
export function isSightingTold(
  state: State,
  ctx: CallContext | null,
  document: string,
  arrival: string,
  within: ReadonlySet<string> = NONE,
): boolean {
  const [held] = state.rows(sql`SELECT document FROM ${ARRIVAL} WHERE arrival = ${arrival}`);
  if (held === undefined) return true;
  const inside = new Set([...within, document]);
  return arrivalRows(state, document)
    .filter((one) => ctx === null || isReceiptSeen(state, ctx, one))
    .some(({ arrival: own, came, from }) => {
      if (own === arrival) return true;
      if (came !== "unpacked" || from === null || inside.has(from)) return false;
      return isSightingTold(state, callAbove(state, ctx, from), from, arrival, inside);
    });
}

/** The arrivals of a document that a call which sees it is told of; all of them where that would be none, since what it
 *  is called is the document's own. */'''),
(''' *  not lowered goes first, then the one that the system measured, then the first to come. Where the call may see the
 *  document and none of its receipts it has the grade by all, which tells of none of them. */''',''' *  not lowered goes first, then the one that the system measured, then the first to come. Where the call may see the
 *  document and none of its receipts, nothing it may see supports more than C, and nobody is named. */'''),
('''flatMap((one) => gradeOfArrival(state, one, inside) ?? []);''','''flatMap((one) => gradeOfArrival(state, ctx, one, inside) ?? []);'''),
('''  const best = graded.reduce<Graded | null>((held, one) => (held === null || isFirst(one, held) ? one : held), null);
  if (best === null) return null;
''','''  const strongest = graded.reduce<Graded | null>((held, one) => (held === null || isFirst(one, held) ? one : held), null);
  if (strongest === null) return null;
  const best: Graded =
    seen.length > 0 ? strongest : { ...strongest, letter: "C", by: null, lowered: false, archives: [] };
'''),
('''type Shown = Pick<C.GradeNote, "coAttested" | "owed">;
function attested(state: State, ctx: CallContext, capture: string): Shown {
  const held = attestationsOf(state.given.attesting, ctx, capture as Sha256Hex);
  return held.ok ? { coAttested: held.value.coAttested, owed: held.value.owed } : { coAttested: false, owed: [] };
}
/** The archive a file was cut from, as far as the call may see one that is held. */
function archiveOf(state: State, ctx: CallContext, document: string): string | null {
  const cut = arrivalRows(state, document).find(
    (one) => one.came === "unpacked" && one.from !== null && seesDocument(state, ctx, one.from),
  );
  return cut?.from ?? null;
}
''','''type Shown = Pick<C.GradeNote, "coAttested" | "owed">;
/** What is attested and owed over a document's own capture, as far as the call may see. */
function attested(state: State, ctx: CallContext, document: string): Shown {
  const none: Shown = { coAttested: false, owed: [] };
  const capture = textOrNull(documentRow(state, document)?.capture);
  if (capture === null || !seesDocument(state, ctx, document)) return none;
  const held = attestationsOf(state.given.attesting, ctx, capture as Sha256Hex);
  if (!held.ok) return none;
  const { coAttested, owed, attempts, carried } = held.value;
  if (!coAttested || !carried.some((one) => one.coAttested)) return { coAttested, owed };
  // An archive it was cut from is co-attested, which is that one's: the capture itself is by what is held over it.
  const isHeld = (kind: string) => attempts.some((one) => one.kind === kind && one.outcome === "held");
  const isFetched = arrivalRows(state, document).some(({ fetched, address }) => fetched && address !== null);
  return { coAttested: isHeld("timestamp") && (!isFetched || isHeld("archive_save")), owed };
}
'''),
('''  const graded = gradeHeld(state, ctx, document);
  const captures: string[] = [];
  const looked = new Set<string>();
  for (let at: string | null = document, { rests } = graded; at !== null && !looked.has(at); ) {
    looked.add(at);
    const capture = textOrNull(documentRow(state, at)?.capture);
    if (capture !== null) captures.push(capture);
    at = rests === "container" ? archiveOf(state, ctx, at) : null;
    if (at !== null) rests = gradeHeld(state, ctx, at).rests;
  }
  const shown = captures.map((capture) => attested(state, ctx, capture));
  return {
    ...graded,
    coAttested: shown.some(({ coAttested }) => coAttested),
    owed: [...new Set(shown.flatMap(({ owed }) => owed))],
    gap: "no_replayable_archive",
  };''','''  const { archives, ...graded } = gradeHeld(state, ctx, document);
  // The archive that gives the letter gives the attestations, and the outermost is the one that came by itself.
  return { ...graded, ...attested(state, ctx, archives.at(-1) ?? document), gap: "no_replayable_archive" };'''),
('gradeOfArrival(state, page);','gradeOfArrival(state, null, page);'),
('''import { accept, refuse, textOrNull }''','''import { ARRIVAL } from "./tables.ts";
import { accept, refuse, textOrNull }'''),
('import type { Actor } from "@civicsmith/kernel-store";','import { type Actor, sql } from "@civicsmith/kernel-store";'),
])
s=open('ways.ts').read()
i=s.index("/** From which documents a document's bytes came though"); j=s.index("export const arrivalsUntold")
s=s[:i]+'''/** From which documents a document's bytes came though no arrival says so: those that brought it in itself, and those
 *  that so brought in an archive it was cut from, or one of the documents found here. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const arrivalsUntold: typeof C.arrivalsUntold = (capturing, document) =>
  State.of(capturing)
    .rows(sql`SELECT above FROM ${ABOVE} WHERE document = ${document} AND untold = 1`)
    .map(({ above }) => String(above) as C.InformationId);
'''+s[s.index("\n",j)+1:]
s=s.replace('import { ARRIVAL, GONE, UNTOLD }','import { ABOVE, ARRIVAL, GONE }')
open('ways.ts','w').write(s)
s=open('forgetting.ts').read()
i=s.index("/** Writes to what was cut or made"); j=s.index("// canon:2tmbhk")
s=s[:i]+s[j:]
for a,b in [('  UNTOLD,\n','  ABOVE,\n'),('import { arrivalOf, cutFromCopy } from "./arrivals.ts";\nimport { gradeOfArrival } from "./grade.ts";\nimport { isPublic } from "./holding.ts";\nimport { Hold, heldRow, runIn, type State }','import { keepForOthers } from "./below.ts";\nimport { Hold, heldRow, runIn }'),
 ('import { ARRIVAL, CHANGED, COURSE, DOCUMENT, DUE, GONE, HOLDING, NOTE, PURPOSE, UNTOLD }','import { ABOVE, ARRIVAL, CHANGED, COURSE, DOCUMENT, DUE, GONE, HOLDING, NOTE, PURPOSE }'),
 ('import { untoldOf } from "./ways.ts";\n',''),('type TableDeclaration, type Transaction }','type TableDeclaration }')]:
    assert s.count(a)==1,a
    s=s.replace(a,b)
open('forgetting.ts','w').write(s)
sub('brought.ts',[
('''  const { first, by, onBehalfOf } = captorOf(arrivalRows(state, document));
  return state
    .rows(sql`SELECT * FROM ${COURSE} WHERE document = ${document} ORDER BY n`)
''','''  const { first, by, onBehalfOf } = captorOf(arrivalRows(state, document));
  return state
    .rows(sql`SELECT * FROM ${COURSE} WHERE document = ${document} ORDER BY n`)
    .filter(({ arrival }) => arrival === null || isSightingTold(state, ctx, document, String(arrival)))
'''),
('''          return { did: "captured", at: first.at, by, onBehalfOf, letter };''','''          // As the grade note has it, where the call is told of no such arrival.
          return { did: "captured", at: first.at, by, onBehalfOf, letter: isReceiptSeen(state, ctx, first) ? letter : "C" };'''),
('import { documentsAfter,','import { isReceiptSeen, isSightingTold } from "./grade.ts";\nimport { documentsAfter,'),
])
