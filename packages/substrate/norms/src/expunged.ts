// What norms do once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). Each passage
// in the document keeps the document's id alone, by which every read judges its sight: what rested on it stays hidden
// from everybody, as it has been since the document was deleted. That deletion moved what is read of a norm, so the feed
// tells once of each fact that went and of each norm whose own bounds did (`tellGone`). A norm stands in its row and in
// its bundle; the bundle gets a version without the passages, and those before it go. What tells the text again without
// its words stays (`src/marks.ts`).
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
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
import { type FactKind, namedBy } from "./facts.ts";
import { tell } from "./feed.ts";
import { marksConsumer } from "./marks.ts";
import { accept, must, refuse } from "./outcome.ts";
import { canonical, isObject, json, text } from "./shapes.ts";
import { NormsState, placeOf, runIn } from "./state.ts";
import {
  DETAIL_NAMES,
  EXPUNGED,
  FORCE,
  KNOWN,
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

/** Of the documents named, those that a row holds words of, each norm whose declaration does being noted, since its
 *  bundle says the same and goes by a hold of its own. One whose bundle a purge took has nothing left but its row. */
function heldOf(state: NormsState, tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  const held = new Set<Id<string>>();
  for (const { table, holding } of HOLDERS)
    for (const { key, document } of runIn(tx, holding(canonicalJson(documents)))) {
      held.add(text(document) as Id<string>);
      if (table !== NORM || !bundleHeld(state.record, text(key) as Id<string>)) continue;
      runIn(
        tx,
        sql`INSERT INTO ${REWRITING} (document, bundle) VALUES (${text(document)}, ${text(key)}) ON CONFLICT DO NOTHING`,
      );
    }
  return [...held];
}

/** The standing facts of each kind that go with a document they cite, though nobody withdrew them, and that bear on when
 *  a norm is in force or on whom it binds. A portion and a force bear on neither. */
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
  sql`SELECT DISTINCT r.id, json_extract(t.value, '$.document') AS document FROM ${NORM} r, json_tree(json_array(json(r.copy), json(r.period), json(r.basis))) t WHERE t.type = 'object' AND json_type(t.value, '$.extent') IS NOT NULL AND json_extract(t.value, '$.document') IN (SELECT value FROM json_each(${asked})) ORDER BY r.id, document`;

/** Tells the feed of each such fact, as withdrawn, and of each such norm, as expunged, with the document it went by: a
 *  norm that lost something by two of them was changed twice. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: NormsState, tx: Transaction, documents: readonly string[]): void {
  const asked = canonicalJson(documents);
  for (const { kind, citing } of GOING)
    for (const row of runIn(tx, citing(asked))) {
      const { norms, passages } = namedBy(kind, row);
      const expunged = passages.map(({ document }) => document);
      tell(tx, state.now(), { fact: text(row.id), is: kind, norms, did: "withdrawn", expunged });
    }
  for (const { id, document } of runIn(tx, boundBy(asked)))
    tell(tx, state.now(), { norm: text(id), did: "expunged", expunged: [text(document)] });
}

/** The row without what it says of the document; the paths are those of its detail's parts that rest on it. */
function without(row: Row, { columns }: Holder, document: string, parts: readonly C.DetailPath[]): Row {
  const now: { [column: string]: Row[string] } = { ...row };
  for (const column of columns) {
    const held = row[column] ?? null;
    if (held !== null) now[column] = canonical(bared(json(held), document));
  }
  // A detail's part stands from then on where what it stated went, so that every reader is told nothing is there.
  if (row.names !== undefined)
    now.names = canonical(
      json<readonly C.DetailPart[]>(row.names).map((part) => {
        const isGone = part.rests.some((one) => isWorded(one, document));
        return { ...part, ...(isGone && { at: statedAt(part.at) }), rests: bared(part.rests as never, document) };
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

/** Takes out of every row what it says of the document: each goes by an expunging and is added again under its own key,
 *  in the place it was written in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
function takeRows(tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  const asked = canonicalJson([document]);
  const keysOf = ({ holding }: Holder) => runIn(tx, holding(asked)).map(({ key }) => text(key));
  const keys = new Map(HOLDERS.map((holder) => [holder, new Set(keysOf(holder))]));
  const parts = new Map<string, readonly C.DetailPath[]>();
  for (const [{ table, row }, subjects] of keys)
    if (table === DETAIL_NAMES)
      for (const subject of subjects) {
        const names = json<readonly C.DetailPart[]>(runIn(tx, row(subject))[0]?.names);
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

/** Writes the norm's bundle anew without what it says of the document, by the core's own operation and in nobody's name,
 *  and takes each version before that which names the document out of its history. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function takeFromBundle(
  state: NormsState,
  tx: Transaction,
  ctx: CallContext,
  bundle: Id<string>,
  { document, ground, by, hold }: ExpungedDocument,
): void {
  const { record } = state;
  const held = must(readOwnFile(record, ctx, bundle, "norm.json"), "a norm's file").text;
  const now = canonicalJson(bared(json(held), document));
  must(expunge(tx, REWRITING, { document, bundle }, ground, by, hold), "the mark of a norm to be written anew");
  if (now === held) return;
  const base = must(readBundle(record, ctx, bundle), "a norm's bundle").version;
  const cover = must(readFile(record, ctx, bundle, "bundle.md"), "a norm's document").text;
  must(
    promote(record, tx, ctx, {
      target: { bundle, base, follows: document },
      writer: { writer: "mechanical", operation: state.taking() },
      files: [
        { held: "inline", path: "bundle.md", text: cover, sha256: null },
        { held: "inline", path: "norm.json", text: now, sha256: null },
      ],
      resolves: [],
    }),
    "a norm without what its document said",
  );
  must(expungeHistory(record, tx, ctx, { bundle, follows: document, hold }), "a norm's earlier versions");
}

/** The norms' bundles still to be written anew without what the document said. */
const rewriting = (state: NormsState, document: string): readonly Id<string>[] =>
  state
    .rows(sql`SELECT bundle FROM ${REWRITING} WHERE document = ${document} ORDER BY bundle`)
    .map(({ bundle }) => text(bundle) as Id<string>);

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function normsFollowExpunged(
  norms: C.Norms,
  scheduler: SchedulerHold,
): Outcome<true, C.RegistrationRefused, { readonly kernelCode?: string }> {
  const state = NormsState.of(norms);
  const marking = registerConsumer(scheduler, marksConsumer(state));
  if (!marking.ok) return refuse("registration_refused", { kernelCode: marking.code });
  const registered = registerConsumer(
    scheduler,
    whenExpunged({
      store: state.given.store,
      record: state.record,
      clock: state.given.clock,
      producedBy: PRODUCED_BY,
      name: "norms-expunged",
      phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
      files: false,
      tables: EXPUNGED,
      held: (tx, _ctx, documents) => heldOf(state, tx, documents),
      marks: (tx, _ctx, documents) => tellGone(state, tx, documents),
      // No row here is of one document alone, so none goes by the hold's answer for the document.
      remove: () => {},
      under: [],
      elsewhere: (document) => [
        { over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeRows(tx, expunged) },
        ...rewriting(state, document).map((bundle) => ({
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
    [...HOLDERS.map(({ table }) => table), REWRITING],
    after,
    limit,
  );
