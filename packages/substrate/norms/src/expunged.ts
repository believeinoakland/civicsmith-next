// What norms do once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). Each passage
// in the document keeps the document's id alone, by which every read judges its sight: what rested on it stays hidden
// from everybody, as it has been since the document was deleted, and whoever could see it as it went is told so. That deletion moved what is read of a norm, so the feed
// tells once of each fact that went and of each norm whose own bounds did (`tellGone`). A norm stands in its row and in
// its bundle; the bundle gets a version without the passages, and those before it go. What tells the text again without
// its words stays (`src/marks.ts`). Where the document stays and its file gave way, the same goes of what was read before
// that, by when each row was made: every read hides it from then on (`seesPassage`) and whoever may see the document is
// told that something went (`src/removed.ts`), before it is removed and after alike; what is read in the copy stays.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { bundleHeld, expungeHistory, promote, readBundle, readFile, readOwnFile } from "@civicsmith/kernel-record";
import { parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import {
  append,
  expunge,
  type Row,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { type FactKind, namedBy, TABLE_OF } from "./facts.ts";
import { tell } from "./feed.ts";
import { materialConsumer } from "./follow-material.ts";
import { marksConsumer } from "./marks.ts";
import type { PartHeld } from "./named.ts";
import { factIndex } from "./norms.ts";
import { accept, must, refuse } from "./outcome.ts";
import { canonical, isObject, json, text } from "./shapes.ts";
import { madeAt, NormsState, placeOf, runIn } from "./state.ts";
import {
  CHANGE,
  DETAIL_NAMES,
  EXPUNGED,
  FORCE,
  KNOWN,
  LIMIT_READ,
  NORM,
  OVERRIDE,
  PLACE_UNDETERMINED,
  PORTION,
  RELATION,
  REWRITING,
  WITHDRAWAL,
} from "./tables.ts";

/** Before time's own (35), on which norms rest, and after that of every package that rests on norms. */
const PHASE = 32;

type Went = DocumentWent | FileWent;

/** Whether what a row made at that instant says of the document goes with what went: all of it with the document; with a
 *  file, what was read up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: string): boolean =>
  went.went === "document" || Date.parse(at) <= Date.parse(went.until);

// ---- a passage without its words ----

/** Whether the value is a passage of the document that still says where it stands. */
const isWorded = (value: unknown, document: string): boolean =>
  isObject(value) && value.document === document && value.extent !== undefined;

/** The value with each passage of the document cut to the document's id, and without a date that one of them states. */
// canon:2fvj3r — Expunging
function bared(value: JsonValue, document: string): JsonValue {
  if (Array.isArray(value)) return (value as readonly JsonValue[]).map((one) => bared(one, document));
  if (!isObject(value)) return value;
  if (value.document === document) return { document };
  const isDated = isObject(value.cites) && value.cites.document === document;
  return Object.fromEntries(
    Object.entries(value as { readonly [key: string]: JsonValue })
      .filter(([key]) => !(isDated && key === "date"))
      .map(([key, one]) => [key, bared(one, document)]),
  );
}

/** Where what a passage states stands: in the part that names it, or, where that part is one field of a list's member,
 *  in the whole member, whose other fields say what the passage does. */
const statedAt = (at: C.DetailPath): C.DetailPath =>
  typeof at.at(-1) === "string" && typeof at.at(-2) === "number" ? at.slice(0, -1) : at;

/** The detail with `null` in the place that a path leads to; as it is where a part holding that place went before. */
function emptied(detail: JsonValue, [step, ...rest]: C.DetailPath): JsonValue {
  if (step === undefined) return null;
  if (Array.isArray(detail))
    return (detail as readonly JsonValue[]).map((one, at) => (at === step ? emptied(one, rest) : one));
  if (!isObject(detail) || !Object.hasOwn(detail, step)) return detail;
  const held = detail as { readonly [key: string]: JsonValue };
  return { ...held, [step]: emptied(held[step] ?? null, rest) };
}

// ---- the rows ----

/** A table whose rows hold passages: its rows with the documents asked that a passage there still has words of, each as
 *  `key` and `document`; the row of a key; the columns that hold passages; and whether the place its rows were written
 *  in orders what a reader is answered. */
type Holder = {
  readonly table: TableDeclaration;
  readonly holding: (asked: string) => Statement;
  readonly row: (key: string) => Statement;
  readonly columns: readonly string[];
  readonly ordered: boolean;
};

const HOLDERS: readonly Holder[] = [
  {
    table: NORM,
    holding: (asked) =>
      sql`SELECT DISTINCT r.id AS key, json_extract(t.value, '$.document') AS document FROM ${NORM} r, json_tree(json_array(json(r.held), json(r.copy), json(r.period), json(r.basis))) t WHERE t.type = 'object' AND json_type(t.value, '$.extent') IS NOT NULL AND json_extract(t.value, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${NORM} WHERE id = ${key}`,
    columns: ["held", "copy", "period", "basis"],
    ordered: true,
  },
  {
    table: PORTION,
    holding: (asked) =>
      sql`SELECT DISTINCT r.id AS key, json_extract(t.value, '$.document') AS document FROM ${PORTION} r, json_tree(json_array(json(r.passage), json(r.requires))) t WHERE t.type = 'object' AND json_type(t.value, '$.extent') IS NOT NULL AND json_extract(t.value, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${PORTION} WHERE id = ${key}`,
    columns: ["passage", "requires"],
    ordered: false,
  },
  {
    table: FORCE,
    holding: (asked) =>
      sql`SELECT id AS key, json_extract(cites, '$.document') AS document FROM ${FORCE} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${FORCE} WHERE id = ${key}`,
    columns: ["cites"],
    ordered: true,
  },
  {
    table: RELATION,
    holding: (asked) =>
      sql`SELECT id AS key, json_extract(cites, '$.document') AS document FROM ${RELATION} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${RELATION} WHERE id = ${key}`,
    columns: ["cites"],
    ordered: true,
  },
  {
    table: OVERRIDE,
    holding: (asked) =>
      sql`SELECT id AS key, json_extract(cites, '$.document') AS document FROM ${OVERRIDE} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${OVERRIDE} WHERE id = ${key}`,
    columns: ["cites"],
    ordered: false,
  },
  {
    table: KNOWN,
    holding: (asked) =>
      sql`SELECT id AS key, json_extract(source, '$.document') AS document FROM ${KNOWN} WHERE json_type(source, '$.extent') IS NOT NULL AND json_extract(source, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${KNOWN} WHERE id = ${key}`,
    columns: ["source"],
    ordered: false,
  },
  {
    table: LIMIT_READ,
    holding: (asked) =>
      sql`SELECT id AS key, json_extract(cites, '$.document') AS document FROM ${LIMIT_READ} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${LIMIT_READ} WHERE id = ${key}`,
    columns: ["cites"],
    ordered: false,
  },
  {
    table: DETAIL_NAMES,
    holding: (asked) =>
      sql`SELECT DISTINCT r.subject AS key, json_extract(t.value, '$.document') AS document FROM ${DETAIL_NAMES} r, json_tree(r.names) t WHERE t.type = 'object' AND json_type(t.value, '$.extent') IS NOT NULL AND json_extract(t.value, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${DETAIL_NAMES} WHERE subject = ${key}`,
    columns: ["names"],
    ordered: false,
  },
  {
    table: PLACE_UNDETERMINED,
    holding: (asked) =>
      sql`SELECT DISTINCT r.subject AS key, json_extract(t.value, '$.document') AS document FROM ${PLACE_UNDETERMINED} r, json_tree(r.passages) t WHERE t.type = 'object' AND json_type(t.value, '$.extent') IS NOT NULL AND json_extract(t.value, '$.document') IN (SELECT value FROM json_each(${asked}))`,
    row: (key) => sql`SELECT * FROM ${PLACE_UNDETERMINED} WHERE subject = ${key}`,
    columns: ["passages"],
    ordered: false,
  },
];

const documentsOf = (asked: readonly Went[]): string => canonicalJson([...new Set(asked.map((one) => one.document))]);

/** When the row of a key was made: a norm's or a fact's own; and of what a detail names, and of places undetermined, when
 *  the norm or the fact they are of was. */
function madeOf(state: NormsState, tx: Transaction, { table, row }: Holder, key: string): string {
  if (table !== DETAIL_NAMES && table !== PLACE_UNDETERMINED) return madeAt(runIn(tx, row(key))[0] ?? {});
  const [norm] = runIn(tx, sql`SELECT declared_at FROM ${NORM} WHERE id = ${key}`);
  if (norm !== undefined) return madeAt(norm);
  const fact = factIndex(state, key);
  if (fact === null) throw new TypeError("norms: what a detail names is of no norm and of no fact");
  return madeAt(runIn(tx, sql`SELECT * FROM ${TABLE_OF[fact.kind]} WHERE id = ${key}`)[0] ?? {});
}

/** Of what went, what a row holds words of, each norm whose declaration does being noted, since its bundle says the same
 *  and goes by a hold of its own. One whose bundle a purge took has nothing left but its row. */
function heldOf(state: NormsState, tx: Transaction, asked: readonly Went[]): readonly Went[] {
  const held = new Set<Went>();
  for (const holder of HOLDERS)
    for (const { key, document } of runIn(tx, holder.holding(documentsOf(asked)))) {
      const at = madeOf(state, tx, holder, text(key));
      const going = asked.filter((went) => went.document === document && goesWith(went, at));
      for (const went of going) held.add(went);
      if (going.length === 0 || holder.table !== NORM || !bundleHeld(state.record, text(key) as Id<string>)) continue;
      runIn(
        tx,
        sql`INSERT INTO ${REWRITING} (document, bundle) VALUES (${text(document)}, ${text(key)}) ON CONFLICT DO NOTHING`,
      );
    }
  return [...held];
}

/** The standing facts of each kind that go with a document they cite, though nobody withdrew them, and that bear on when
 *  a norm is in force or on whom it binds. A portion, a force and a reading of a limit bear on neither. */
const GOING: readonly { readonly kind: FactKind; readonly citing: (asked: string) => Statement }[] = [
  {
    kind: "relation",
    citing: (asked) =>
      sql`SELECT * FROM ${RELATION} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${asked})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id`,
  },
  {
    kind: "override",
    citing: (asked) =>
      sql`SELECT * FROM ${OVERRIDE} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${asked})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id`,
  },
  {
    kind: "known_through",
    citing: (asked) =>
      sql`SELECT * FROM ${KNOWN} WHERE json_type(source, '$.extent') IS NOT NULL AND json_extract(source, '$.document') IN (SELECT value FROM json_each(${asked})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id`,
  },
];
/** The norms whose period, copy or basis rests on some of the documents, once with each of those. */
const boundBy = (asked: string): Statement =>
  sql`SELECT DISTINCT r.id, r.declared_at, json_extract(t.value, '$.document') AS document FROM ${NORM} r, json_tree(json_array(json(r.copy), json(r.period), json(r.basis))) t WHERE t.type = 'object' AND json_type(t.value, '$.extent') IS NOT NULL AND json_extract(t.value, '$.document') IN (SELECT value FROM json_each(${asked})) ORDER BY r.id, document`;

/** Whether the feed told already that a norm or a fact lost what it said of the document: as an earlier file of it gave
 *  way, where a hold keeps the words still, or in a copy put back, which reads what went from the start. */
const isTold = (tx: Transaction, subject: string, document: string): boolean =>
  runIn(
    tx,
    sql`SELECT 1 AS told FROM ${CHANGE} WHERE subject = ${subject} AND expunged IS NOT NULL AND EXISTS (SELECT 1 FROM json_each(expunged) e WHERE e.value = ${document}) LIMIT 1`,
  ).length > 0;

/** Tells the feed of each such fact, as withdrawn, and of each such norm, as expunged, with the document it went by: a
 *  norm that lost something by two of them was changed twice. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: NormsState, tx: Transaction, went: readonly Went[]): void {
  const asked = documentsOf(went);
  const isGoing = (row: Row, document: string) =>
    went.some((one) => one.document === document && goesWith(one, madeAt(row))) && !isTold(tx, text(row.id), document);
  for (const { kind, citing } of GOING)
    for (const row of runIn(tx, citing(asked))) {
      const { norms, passages } = namedBy(kind, row);
      const expunged = passages.map(({ document }) => document);
      if (!expunged.some((document) => isGoing(row, document))) continue;
      tell(tx, state.now(), { fact: text(row.id), is: kind, norms, did: "withdrawn", expunged });
    }
  for (const row of runIn(tx, boundBy(asked))) {
    const [id, document] = [text(row.id), text(row.document)];
    if (isGoing(row, document)) tell(tx, state.now(), { norm: id, did: "expunged", expunged: [document] });
  }
}

/** The row without what it says of the document; the paths are those of its detail's parts that rest on it. */
function without(row: Row, { columns }: Holder, document: string, parts: readonly C.DetailPath[]): Row {
  const now: { [column: string]: Row[string] } = { ...row };
  for (const column of columns) {
    const held = row[column] ?? null;
    if (held !== null) now[column] = canonical(bared(json(held), document));
  }
  // A detail's part stands from then on where what it stated went, so that every reader is told nothing is there; and what
  // was found of a target's limit goes with the target.
  if (row.names !== undefined)
    now.names = canonical(
      json<readonly PartHeld[]>(row.names).map(({ inText, ...part }) => {
        const isGone = part.rests.some((one) => isWorded(one, document));
        return {
          ...part,
          ...(isGone ? { at: statedAt(part.at) } : inText !== undefined && { inText }),
          rests: bared(part.rests as never, document),
        };
      }) as never,
    );
  if (parts.length > 0) now.detail = canonical(parts.reduce(emptied, json<JsonValue>(row.detail)));
  const rested = (column: string) => row[column] !== undefined && isWorded(json(row[column]), document);
  // The day a relation takes effect, and the one a version is known in force through, were read from its passage.
  if (rested("cites") && typeof row.effective === "string") {
    const { date: _, ...effective } = json<{ readonly date?: string }>(row.effective);
    now.effective = canonical(effective);
  }
  if (rested("source")) now.through = "";
  // Which version of the document a passage was read from is told by a digest of it.
  if (typeof row.text_versions === "string") {
    const held = json<C.Held>(row.held);
    const texts = held.state === "text" ? held.text : [];
    const versions = json<readonly (string | null)[]>(row.text_versions);
    now.text_versions = canonical(versions.map((one, at) => (texts[at]?.document === document ? null : one)));
  }
  return now;
}

/** Takes out of every row what it says of what went: each goes by an expunging and is added again under its own key,
 *  in the place it was written in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
function takeRows(state: NormsState, tx: Transaction, went: ExpungedDocument): void {
  const { document, ground, by, hold } = went;
  const keysOf = (holder: Holder) =>
    runIn(tx, holder.holding(documentsOf([went])))
      .map(({ key }) => text(key))
      .filter((key) => goesWith(went, madeOf(state, tx, holder, key)));
  const keys = new Map(HOLDERS.map((holder) => [holder, new Set(keysOf(holder))]));
  const parts = new Map<string, readonly C.DetailPath[]>();
  for (const [{ table, row }, subjects] of keys)
    if (table === DETAIL_NAMES)
      for (const subject of subjects) {
        const names = json<readonly PartHeld[]>(runIn(tx, row(subject))[0]?.names);
        const resting = names.filter(({ rests }) => rests.some((one) => isWorded(one, document)));
        parts.set(
          subject,
          resting.map(({ at }) => statedAt(at)),
        );
      }
  for (const [holder, own] of keys) {
    const { table, row, ordered } = holder;
    const [column = "id"] = table.key;
    const detailed = ordered ? parts.keys() : [];
    for (const key of new Set([...own, ...detailed])) {
      const [held] = runIn(tx, row(key));
      // A detail's subject is a row of one of the tables that hold details.
      if (held === undefined) continue;
      must(expunge(tx, table, { [column]: key }, ground, by, hold), `an expunging of a row of ${table.name}`);
      const { write_order: _, ...stays } = without(held, holder, document, ordered ? (parts.get(key) ?? []) : []);
      if (table !== PLACE_UNDETERMINED) {
        must(append(tx, table, ordered ? { ...stays, place: placeOf(held) } : stays), `a row of ${table.name} again`);
        continue;
      }
      const left = json<C.PlaceUndetermined>(held.passages).filter((one) => one.document !== document);
      if (left.length > 0)
        must(append(tx, table, { ...stays, passages: canonical(left) }), "undetermined places again");
    }
  }
}

// ---- the bundles ----

/** Writes the norm's bundle anew without what it says of what went, by the core's own operation and in nobody's name, and
 *  takes each version before that which says it out of its history. Of one document a declaration was read in one file,
 *  so what waits for a later file has nothing of it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function takeFromBundle(
  state: NormsState,
  tx: Transaction,
  ctx: CallContext,
  bundle: Id<string>,
  went: ExpungedDocument,
): void {
  const { record } = state;
  const { document, ground, by, hold } = went;
  const follows = went.went === "file" ? { follows: document, until: went.until } : { follows: document };
  const held = must(readOwnFile(record, ctx, bundle, "norm.json"), "a norm's file").text;
  const now = canonicalJson(bared(json(held), document));
  must(expunge(tx, REWRITING, { document, bundle }, ground, by, hold), "the mark of a norm to be written anew");
  if (now === held) return;
  const base = must(readBundle(record, ctx, bundle), "a norm's bundle").version;
  const cover = must(readFile(record, ctx, bundle, "bundle.md"), "a norm's document").text;
  must(
    promote(record, tx, ctx, {
      target: { bundle, base, ...follows },
      writer: { writer: "mechanical", operation: state.taking() },
      files: [
        { held: "inline", path: "bundle.md", text: cover, sha256: null },
        { held: "inline", path: "norm.json", text: now, sha256: null },
      ],
      resolves: [],
    }),
    "a norm without what its document said",
  );
  must(expungeHistory(record, tx, ctx, { bundle, ...follows, hold }), "a norm's earlier versions");
}

/** The norms' bundles still to be written anew without what went; one declared from a later file waits for that. */
const rewriting = (state: NormsState, went: Went): readonly Id<string>[] =>
  state
    .rows(
      sql`SELECT r.bundle, n.declared_at FROM ${REWRITING} r JOIN ${NORM} n ON n.id = r.bundle WHERE r.document = ${went.document} ORDER BY r.bundle`,
    )
    .filter((row) => goesWith(went, madeAt(row)))
    .map(({ bundle }) => text(bundle) as Id<string>);

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function normsFollowExpunged(
  norms: C.Norms,
  scheduler: SchedulerHold,
): Outcome<true, C.RegistrationRefused, { readonly kernelCode?: string }> {
  const state = NormsState.of(norms);
  for (const consumer of [marksConsumer(state), materialConsumer(state)]) {
    const marking = registerConsumer(scheduler, consumer);
    if (!marking.ok) return refuse("registration_refused", { kernelCode: marking.code });
  }
  const registered = registerConsumer(
    scheduler,
    whenExpunged({
      store: state.given.store,
      record: state.record,
      clock: state.given.clock,
      producedBy: PRODUCED_BY,
      name: "norms-expunged",
      phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
      files: true,
      tables: EXPUNGED,
      held: (tx, _ctx, went) => heldOf(state, tx, went),
      marks: (tx, _ctx, went) => tellGone(state, tx, went),
      // No row here is of one document alone, so none goes by the hold's answer for the document.
      remove: () => {},
      under: [],
      stays: () => [],
      elsewhere: (went) => [
        { over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeRows(state, tx, expunged) },
        ...rewriting(state, went).map((bundle) => ({
          over: { form: "bundle", bundle } as const,
          remove: (tx: Transaction, ctx: CallContext, expunged: ExpungedDocument) =>
            takeFromBundle(state, tx, ctx, bundle, expunged),
        })),
      ],
    }),
  );
  return registered.ok ? accept(true) : refuse("registration_refused", { kernelCode: registered.code });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const normsExpungedUnderHold = (
  norms: C.Norms,
  after: C.NormsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<C.NormsUnderHold>> =>
  despiteHold(
    NormsState.of(norms).serve().given.store,
    PACKAGE_NAME,
    [...HOLDERS.map(({ table }) => table), REWRITING, EXPUNGED.gaveWay],
    after,
    limit,
  );
