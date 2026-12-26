// What calendar does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). Nobody
// is told anything: the day, the basis or the recurrence that the document gave left every reader's sight with the
// document itself, a stage it excuses stays excused, and what was raised by its day stays raised for whoever could see it.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { attestationSeen } from "@civicsmith/substrate-time";
import type { DefinitionBasis } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { type Anchor, foundFor, holds, withoutDays } from "./observed.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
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

/** The stages with a row raised before it was held which documents its days rest on. */
const stagesUntold = (tx: Transaction): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT DISTINCT progression, entity, stage FROM ${RAISED} r WHERE observed IS NULL OR EXISTS (SELECT 1 FROM json_each(r.observed, '$.anchors') a WHERE json_type(a.value, '$.documents') IS NULL)`,
  );

/** Whether a day so raised rests on a document that is gone, whichever: the scheduler, which sees whatever is held, sees
 *  the attestation that gave it no more, or no such day where that one is not known. */
const isUntold =
  (state: CalendarState, ctx: CallContext) =>
  ({ documents, when, item, governing }: Anchor): boolean => {
    if (documents !== undefined || when === null) return false;
    return governing === null ? !holds(state, ctx, item, when) : !attestationSeen(state.time, ctx, governing);
  };

const rowsOf = (state: CalendarState, { progression, entity, stage }: Row) =>
  foundFor(state, text(progression), text(entity), text(stage));

/** Of the documents named, those that calendar holds anything of: all of them where a day raised rests on a document
 *  that is gone and it is not held which. */
function heldOf(
  state: CalendarState,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly Id<string>[] {
  const untold = isUntold(state, ctx);
  if (stagesUntold(tx).some((row) => rowsOf(state, row).some(({ observed }) => observed.anchors.some(untold))))
    return documents;
  const asked = canonicalJson(documents);
  const held = runIn(
    tx,
    sql`SELECT document FROM ${RECURRENCE} WHERE document IN (SELECT value FROM json_each(${asked})) UNION SELECT json_extract(document, '$.document') FROM ${DISCHARGE} WHERE json_extract(document, '$.document') IN (SELECT value FROM json_each(${asked})) UNION SELECT json_extract(basis, '$.cites.document') FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') IN (SELECT value FROM json_each(${asked}))`,
  );
  return [...new Set([...held, ...stagesOn(tx, documents)].map((row) => text(row.document) as Id<string>))];
}

/** Takes the days that the document alone gave out of what was raised, wherever a row holds one: what it was counted from
 *  and to, and the day it was found, unless another event left in the row tells the stage by that. */
function takeDays(state: CalendarState, tx: Transaction, ctx: CallContext, document: string): void {
  const [others] = runIn(tx, sql`SELECT count(*) AS n FROM ${EXPUNGED.gone} WHERE document <> ${document}`);
  // A day of which it isn't held what it rests on may be that of a document which a hold keeps.
  const untold = Number(others?.n) === 0 ? isUntold(state, ctx) : () => false;
  const goes = (anchor: Anchor) => anchor.documents?.includes(document) === true || untold(anchor);
  const stages = [...stagesOn(tx, [document]), ...stagesUntold(tx)];
  const once = new Map(
    stages.map((row) => [canonicalJson([row.progression, row.entity, row.stage] as JsonValue), row]),
  );
  for (const stage of once.values())
    for (const { position, observed, emptied } of withoutDays(state, ctx, rowsOf(state, stage), goes)) {
      const told = emptied.length === 0 || observed.anchors.some(({ passed, when }) => passed && when !== null);
      const from = canonicalJson(emptied);
      runIn(
        tx,
        sql`UPDATE ${RAISED} SET observed = ${canonicalJson(observed as unknown as JsonValue)}, counted = coalesce(id, 'gone:' || position), day = CASE WHEN ${told ? 1 : 0} THEN day ELSE '' END, derivation = CASE WHEN json_extract(derivation, '$.from') IN (SELECT value FROM json_each(${from})) THEN 'null' ELSE derivation END WHERE position = ${position}`,
      );
    }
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
  takeDays(state, tx, ctx, document);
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
    tables: EXPUNGED,
    held: (tx, ctx, documents) => heldOf(state, tx, ctx, documents),
    remove: (tx, ctx, { document }) => takeWords(state, tx, ctx, document),
    under: [RECURRENCE],
    // A version belongs to no document, so it goes only by the hold's answer for the whole store.
    elsewhere: (document) =>
      state.rows(basedOn(document)).length === 0
        ? []
        : [{ over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeBases(tx, expunged) }],
  });
