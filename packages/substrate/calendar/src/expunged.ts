// What calendar does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). No reader
// is told anything of that: the day, the basis or the recurrence that the document gave, and what was raised by its day, left
// every reader's sight with the document itself, whose deletion the record told what cites it; no id of calendar's can
// be cited; and a stage the document excuses stays excused. Where the document stays and its file gave way, the same goes
// of what was read before that, hidden from everybody since then by the reads themselves; what was read in the copy
// stays; and whoever may see the document is told that something read there went (`src/removed.ts`). Under a hold, the package that keeps the holds is told of
// what the hold on the document didn't cover.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  append,
  expunge,
  type Row,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { Calendar, CalendarExpungedDespiteHold, CalendarUnderHoldPosition } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { takeDays } from "./observed.ts";
import { must } from "./outcome.ts";
import { WITHHELD } from "./progressions.ts";
import { keepBasisNote, keepRecurrenceNote } from "./removed.ts";
import { text, textOrNull } from "./shapes.ts";
import { CalendarState, runIn } from "./state.ts";
import { DEFINITION, DISCHARGE, EXPUNGED, RAISED, RECURRENCE } from "./tables.ts";

/** Before time's own (35), and after that of every package that rests on calendar. */
const PHASE = 30;

type Went = DocumentWent | FileWent;

/** Whether what was read of a document at that instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way, `null` being before any did. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: string | null): boolean =>
  went.went === "document" || at === null || Date.parse(at) <= Date.parse(went.until);

/** The stages with a row of what was raised in which a day rests on one of the documents, each with which, and when that
 *  day was read. */
const stagesOn = (tx: Transaction, documents: readonly string[]): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT DISTINCT r.progression, r.entity, r.stage, d.value AS document, json_extract(a.value, '$.read') AS at FROM ${RAISED} r JOIN json_each(r.observed, '$.anchors') a JOIN json_each(a.value, '$.documents') d WHERE d.value IN (SELECT value FROM json_each(${canonicalJson(documents)}))`,
  );

/** Of what went, what calendar holds anything of. */
function heldOf(tx: Transaction, asked: readonly Went[]): readonly Went[] {
  const documents = asked.map(({ document }) => document);
  const named = canonicalJson(documents);
  const held = runIn(
    tx,
    sql`SELECT document, made_at AS at FROM ${RECURRENCE} WHERE document IN (SELECT value FROM json_each(${named})) UNION SELECT json_extract(document, '$.document'), made_at FROM ${DISCHARGE} WHERE json_extract(document, '$.document') IN (SELECT value FROM json_each(${named})) UNION SELECT json_extract(basis, '$.cites.document'), made_at FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') IN (SELECT value FROM json_each(${named}))`,
  ).concat(stagesOn(tx, documents));
  return asked.filter((went) =>
    held.some((row) => row.document === went.document && goesWith(went, textOrNull(row.at))),
  );
}

/** Takes out of the rows that stay where the document excuses a stage, and the days it gave, and marks each recurrence
 *  that goes with its row. That it excuses the stage,
 *  who said so, when and why stay. */
// canon:2fvj3r — Expunging
// canon:7t12ha — A skipped stage is a finding only without an exception document
function takeWords(state: CalendarState, tx: Transaction, ctx: CallContext, went: Went): void {
  const { document } = went;
  if (went.went === "file")
    for (const row of runIn(tx, sql`SELECT * FROM ${RECURRENCE} WHERE document = ${document}`))
      if (goesWith(went, text(row.made_at))) keepRecurrenceNote(state, tx, row);
  const excuses = sql`SELECT seq, made_at FROM ${DISCHARGE} WHERE json_extract(document, '$.document') = ${document}`;
  for (const { seq, made_at } of runIn(tx, excuses))
    if (goesWith(went, text(made_at)))
      runIn(
        tx,
        sql`UPDATE ${DISCHARGE} SET document = ${canonicalJson(document)}, unchecked = NULL WHERE seq = ${Number(seq)}`,
      );
  const stages = stagesOn(tx, [document]).filter(({ at }) => goesWith(went, textOrNull(at)));
  takeDays(
    state,
    tx,
    ctx,
    stages,
    ({ documents, read }) => documents?.includes(document) === true && goesWith(went, read ?? null),
  );
}

/** The versions of definitions whose basis goes with what went. */
const basedOn = (rows: (statement: Statement) => readonly Row[], went: Went): readonly Row[] =>
  rows(
    sql`SELECT * FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') = ${went.document} ORDER BY progression, version`,
  ).filter(({ made_at }) => goesWith(went, text(made_at)));

/** The document's rows of a table that were read in the copy. */
const readSince = (tx: Transaction, table: TableDeclaration, went: FileWent): readonly Row[] =>
  runIn(tx, sql`SELECT * FROM ${table} WHERE document = ${went.document} ORDER BY seq`).filter(
    ({ made_at }) => !goesWith(went, text(made_at)),
  );

/** Writes each version based on the document anew under its own key without its basis: the version, who wrote it and when
 *  stand, and what is counted by it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:eqp3bt — The earlier version stands and reads back, and a re-definition that changes nothing writes nothing
function takeBases(state: CalendarState, tx: Transaction, went: ExpungedDocument): void {
  const { ground, by, hold } = went;
  const based = basedOn((statement) => runIn(tx, statement), went);
  for (const held of based) {
    const { progression, version, name, follows, stages, author, made_at } = held;
    if (went.went === "file") keepBasisNote(state, tx, held);
    must(
      expunge(tx, DEFINITION, { progression, version } as Row, ground, by, hold),
      "an expunging of a definition's version",
    );
    const basis = canonicalJson(WITHHELD);
    must(
      append(tx, DEFINITION, { progression, version, name, follows, stages, basis, author, made_at } as Row),
      "a definition's version without its basis",
    );
  }
}

/** The consumer `calendar-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const calendarExpunged = (state: CalendarState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "calendar-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: true,
    tables: EXPUNGED,
    held: (tx, _ctx, went) => heldOf(tx, went),
    remove: (tx, ctx, went) => takeWords(state, tx, ctx, went),
    under: [RECURRENCE],
    stays: readSince,
    // A version belongs to no document, so it goes only by the hold's answer for the whole store.
    elsewhere: (went) =>
      basedOn((statement) => state.rows(statement), went).length === 0
        ? []
        : [{ over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeBases(state, tx, expunged) }],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const calendarExpungedUnderHold = (
  calendar: Calendar,
  after: CalendarUnderHoldPosition | null,
  limit: number,
): {
  readonly expunged: readonly CalendarExpungedDespiteHold[];
  readonly next: CalendarUnderHoldPosition | null;
} => despiteHold(CalendarState.of(calendar).serve().store, PACKAGE_NAME, [DEFINITION, EXPUNGED.gaveWay], after, limit);
