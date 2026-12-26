// What calendar does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). No reader
// is told anything: the day, the basis or the recurrence that the document gave, and what was raised by its day, left
// every reader's sight with the document itself, whose deletion the record told what cites it; no id of calendar's can
// be cited; and a stage the document excuses stays excused. Under a hold, the package that keeps the holds is told of
// what the hold on the document didn't cover.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Calendar, CalendarExpungedDespiteHold, CalendarUnderHoldPosition, DefinitionBasis } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { takeDays } from "./observed.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { CalendarState, runIn } from "./state.ts";
import { DEFINITION, DISCHARGE, EXPUNGED, RAISED, RECURRENCE } from "./tables.ts";

/** Before time's own (35), and after that of every package that rests on calendar. */
const PHASE = 30;

/** What stands in place of a basis whose document is gone: what each reader was answered already, since the document was
 *  held no more. */
const WITHHELD: DefinitionBasis = { withheld: true };

/** The stages with a row of what was raised in which a day rests on one of the documents, each with which. */
const stagesOn = (tx: Transaction, documents: readonly string[]): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT DISTINCT r.progression, r.entity, r.stage, d.value AS document FROM ${RAISED} r JOIN json_each(r.observed, '$.anchors') a JOIN json_each(a.value, '$.documents') d WHERE d.value IN (SELECT value FROM json_each(${canonicalJson(documents)}))`,
  );

/** Of the documents named, those that calendar holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  const asked = canonicalJson(documents);
  const held = runIn(
    tx,
    sql`SELECT document FROM ${RECURRENCE} WHERE document IN (SELECT value FROM json_each(${asked})) UNION SELECT json_extract(document, '$.document') FROM ${DISCHARGE} WHERE json_extract(document, '$.document') IN (SELECT value FROM json_each(${asked})) UNION SELECT json_extract(basis, '$.cites.document') FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') IN (SELECT value FROM json_each(${asked}))`,
  );
  return [...new Set([...held, ...stagesOn(tx, documents)].map((row) => text(row.document) as Id<string>))];
}

/** Takes out of the rows that stay where the document excuses a stage, and the days it gave. That it excuses the stage,
 *  who said so, when and why stay. */
// canon:2fvj3r — Expunging
// canon:7t12ha — A skipped stage is a finding only without an exception document
function takeWords(state: CalendarState, tx: Transaction, ctx: CallContext, document: string): void {
  runIn(
    tx,
    sql`UPDATE ${DISCHARGE} SET document = ${canonicalJson(document)}, unchecked = NULL WHERE json_extract(document, '$.document') = ${document}`,
  );
  takeDays(state, tx, ctx, stagesOn(tx, [document]), ({ documents }) => documents?.includes(document) === true);
}

/** The versions of definitions whose basis cites the document. */
const basedOn = (document: string) =>
  sql`SELECT * FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') = ${document} ORDER BY progression, version`;

/** Writes each version based on the document anew under its own key without its basis: the version, who wrote it and when
 *  stand, and what is counted by it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:eqp3bt — The earlier version stands and reads back, and a re-definition that changes nothing writes nothing
function takeBases(tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  for (const { progression, version, name, follows, stages, author, made_at } of runIn(tx, basedOn(document))) {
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
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    remove: (tx, ctx, { document }) => takeWords(state, tx, ctx, document),
    under: [RECURRENCE],
    // A version belongs to no document, so it goes only by the hold's answer for the whole store.
    elsewhere: (document) =>
      state.rows(basedOn(document)).length === 0
        ? []
        : [{ over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeBases(tx, expunged) }],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const calendarExpungedUnderHold = (
  calendar: Calendar,
  after: CalendarUnderHoldPosition | null,
  limit: number,
): {
  readonly expunged: readonly CalendarExpungedDespiteHold[];
  readonly next: CalendarUnderHoldPosition | null;
} => despiteHold(CalendarState.of(calendar).serve().store, PACKAGE_NAME, [DEFINITION], after, limit);
