// What this package does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). A parameter loses its value and the passage, both read there, and stands as
// one that states nothing: a check or a detector that goes by it is undetermined for want of a threshold, and of a
// document expunged, whoever could see it is told that the source is gone. What was stated from the copy that took a
// file's place stays. What a detector noticed goes by its next run, which the mark brings on here, and money's facts of
// the document do.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { MoneySums, MoneySumsUnderHold } from "../contract.ts";
import { goneOf, type HeldCites } from "./citations.ts";
import { MONEY_SUMS_PACKAGE, PRODUCED_BY } from "./declare.ts";
import type { HeldParameter } from "./detectors.ts";
import { must } from "./outcome.ts";
import { json, text } from "./shapes.ts";
import { runIn, SumsState } from "./state.ts";
import { CHECK_PARAMETER, DETECTOR_VERSION, DETECTORS_RUN, EXPUNGED } from "./tables.ts";

/** Before money's own (33) and time's (35), and after that of every package that rests on this one. */
const PHASE = 31;

type Went = DocumentWent | FileWent;
type Rows = (statement: Statement) => readonly Row[];

/** Whether what a parameter cites, stated at that instant, goes with what went: with its document, whatever of it is
 *  left; with a file, a passage that still says where it was read, stated up to when the file gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, { cites, at }: { readonly cites: HeldCites; readonly at: string }): boolean =>
  "passage" in cites &&
  cites.passage.document === went.document &&
  (went.went === "document" || (cites.passage.extent !== undefined && Date.parse(at) <= Date.parse(went.until)));

/** The statements of checks' parameters that go with what went. */
const statedBy = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT seq, cites, made_at FROM ${CHECK_PARAMETER} WHERE json_extract(cites, '$.passage.document') = ${went.document}`,
  ).filter((row) => goesWith(went, { cites: json<HeldCites>(row.cites), at: text(row.made_at) }));

/** The versions of detectors with a parameter that goes with what went. */
const citedBy = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT * FROM ${DETECTOR_VERSION} v WHERE EXISTS (SELECT 1 FROM json_each(v.parameters) p WHERE json_extract(p.value, '$.cites.passage.document') = ${went.document}) ORDER BY detector, version`,
  ).filter((row) => json<readonly HeldParameter[]>(row.parameters).some((one) => goesWith(went, one)));

/** What stands for a passage that goes: its document's id alone, where that stays, or what tells that it is gone. */
const leftOf = (state: SumsState, { document, went }: Went): HeldCites =>
  went === "file" ? { passage: { document } } : goneOf(state, document);

/** Makes another run of the detectors due. */
const runAnew = (tx: Transaction): unknown => runIn(tx, sql`UPDATE ${DETECTORS_RUN} SET defined = 1`);

/** Writes each such version anew under its own key without the passage and what was read there: who defined it, when, and
 *  its other parameters stand. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
function takeFromVersions(state: SumsState, tx: Transaction, went: ExpungedDocument): void {
  const { ground, by, hold } = went;
  for (const { write_order: _, ...row } of citedBy((statement) => runIn(tx, statement), went)) {
    const key = { detector: row.detector, version: row.version } as Row;
    must(expunge(tx, DETECTOR_VERSION, key, ground, by, hold), "an expunging of what a parameter cites");
    const parameters = json<readonly HeldParameter[]>(row.parameters).map((one) =>
      goesWith(went, one) ? { ...one, value: null, cites: leftOf(state, went) } : one,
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
    files: true,
    tables: EXPUNGED,
    held: (tx, _ctx, asked) =>
      asked.filter((went) =>
        [statedBy, citedBy].some((held) => held((statement) => runIn(tx, statement), went).length > 0),
      ),
    // What was found by a threshold that is no more is found anew.
    marks: (tx, _ctx, asked) => {
      if (asked.some((went) => citedBy((statement) => runIn(tx, statement), went).length > 0)) runAnew(tx);
    },
    remove: (tx, _ctx, went) => {
      const left = canonicalJson(leftOf(state, went) as never);
      for (const { seq } of statedBy((statement) => runIn(tx, statement), went))
        runIn(tx, sql`UPDATE ${CHECK_PARAMETER} SET value = 'null', cites = ${left} WHERE seq = ${Number(seq)}`);
    },
    under: [],
    stays: () => [],
    // A version belongs to no document, so it goes only by the hold's answer for the whole store.
    elsewhere: (went) =>
      citedBy((statement) => state.rows(statement), went).length === 0
        ? []
        : [{ over: { form: "whole" }, remove: (tx, _ctx, gone) => takeFromVersions(state, tx, gone) }],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const moneySumsExpungedUnderHold = (
  sums: MoneySums,
  after: MoneySumsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<MoneySumsUnderHold>> =>
  despiteHold(
    SumsState.of(sums).serve().store,
    MONEY_SUMS_PACKAGE.name,
    [DETECTOR_VERSION, EXPUNGED.gaveWay],
    after,
    limit,
  );
