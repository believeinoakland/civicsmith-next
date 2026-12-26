// What this package does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A
// parameter loses its value and the passage, both read there, and stands as one that states nothing: a check or a detector
// that goes by it is undetermined for want of a threshold, and whoever could see the document is told that its source is
// gone. What a detector noticed goes by its next run, which the mark brings on here, and money's facts of the document do.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { MoneySums, MoneySumsUnderHold } from "../contract.ts";
import { goneOf } from "./citations.ts";
import { MONEY_SUMS_PACKAGE, PRODUCED_BY } from "./declare.ts";
import type { HeldParameter } from "./detectors.ts";
import { must } from "./outcome.ts";
import { json, text } from "./shapes.ts";
import { runIn, SumsState } from "./state.ts";
import { CHECK_PARAMETER, DETECTOR_VERSION, DETECTORS_RUN, EXPUNGED } from "./tables.ts";

/** Before money's own (33) and time's (35), and after that of every package that rests on this one. */
const PHASE = 31;

/** Of the documents named, those that a parameter cites. */
const heldOf = (tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] =>
  runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE d.value IN (SELECT json_extract(cites, '$.passage.document') FROM ${CHECK_PARAMETER} WHERE json_type(cites, '$.passage') IS NOT NULL UNION SELECT json_extract(p.value, '$.cites.passage.document') FROM ${DETECTOR_VERSION} v, json_each(v.parameters) p WHERE json_type(p.value, '$.cites.passage') IS NOT NULL)`,
  ).map((row) => text(row.document) as Id<string>);

/** The versions of detectors with a parameter that cites the document. */
const citedBy = (document: string): Statement =>
  sql`SELECT * FROM ${DETECTOR_VERSION} v WHERE EXISTS (SELECT 1 FROM json_each(v.parameters) p WHERE json_extract(p.value, '$.cites.passage.document') = ${document}) ORDER BY detector, version`;

/** Makes another run of the detectors due. */
const runAnew = (tx: Transaction): unknown => runIn(tx, sql`UPDATE ${DETECTORS_RUN} SET defined = 1`);

/** Writes each such version anew under its own key without the passage and what was read there: who defined it, when, and
 *  its other parameters stand. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
function takeFromVersions(state: SumsState, tx: Transaction, expunged: ExpungedDocument): void {
  const { document, ground, by, hold } = expunged;
  for (const { write_order: _, ...row } of runIn(tx, citedBy(document))) {
    const key = { detector: row.detector, version: row.version } as Row;
    must(expunge(tx, DETECTOR_VERSION, key, ground, by, hold), "an expunging of what a parameter cites");
    const parameters = json<readonly HeldParameter[]>(row.parameters).map((one) =>
      "passage" in one.cites && one.cites.passage.document === document
        ? { ...one, value: null, cites: goneOf(state, document) }
        : one,
    );
    must(
      append(tx, DETECTOR_VERSION, { ...row, parameters: canonicalJson(parameters as never) } as Row),
      "a detector's version without what its parameter cited",
    );
  }
  // One purged by the time it is marked is not asked of as it is.
  runAnew(tx);
}

/** The consumer `money-sums-expunged`. */
// canon:2fvj3r — Expunging
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const moneySumsExpunged = (state: SumsState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "money-sums-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    // What was found by a threshold that is no more is found anew.
    marks: (tx, _ctx, documents) => {
      if (documents.some((document) => runIn(tx, citedBy(document)).length > 0)) runAnew(tx);
    },
    remove: (tx, _ctx, { document }) => {
      runIn(
        tx,
        sql`UPDATE ${CHECK_PARAMETER} SET value = 'null', cites = ${canonicalJson(goneOf(state, document) as never)} WHERE json_extract(cites, '$.passage.document') = ${document}`,
      );
    },
    under: [],
    // A version belongs to no document, so it goes only by the hold's answer for the whole store.
    elsewhere: (document) =>
      state.rows(citedBy(document)).length === 0
        ? []
        : [{ over: { form: "whole" }, remove: (tx, _ctx, gone) => takeFromVersions(state, tx, gone) }],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const moneySumsExpungedUnderHold = (
  sums: MoneySums,
  after: MoneySumsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<MoneySumsUnderHold>> =>
  despiteHold(SumsState.of(sums).serve().store, MONEY_SUMS_PACKAGE.name, [DETECTOR_VERSION], after, limit);
