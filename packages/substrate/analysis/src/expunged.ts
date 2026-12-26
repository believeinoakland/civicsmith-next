// What analysis does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A
// calculation that rests on it, by whatever way, is seen by nobody from its deletion on. It stays under its id for what
// cites it, with its question, terms, method, who made it and who accepted it, when and why; and whoever rested on it is
// told once, by the feed of those gone stale. All that it was computed over and came to goes, for no part of it can be
// told from the others.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  allocateId,
  append,
  expunge,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { obligationRests } from "@civicsmith/substrate-obligations";
import type { Analysis, AnalysisProposal, AnalysisUnderHold } from "../contract.ts";
import { keepLimits, namesOf } from "./behind.ts";
import { PACKAGE_NAME, PRODUCED_BY, STALING_ID } from "./declare.ts";
import { WORKBOOK_NAME } from "./documents.ts";
import { heldAs, heldOrNone, hold } from "./held.ts";
import { calculationRow, inputsHeld, refSeen, THRESHOLD_NAME } from "./inputs.ts";
import { must } from "./outcome.ts";
import { isNamedSeen } from "./proposals.ts";
import { json, text } from "./shapes.ts";
import { AnalysisState, runIn } from "./state.ts";
import {
  CALC_BEHIND,
  CALC_EVIDENCE,
  CALCULATION,
  COMPUTED_ROW,
  EXPUNGED,
  HELD_JSON,
  PROPOSAL,
  STALED,
  WORKBOOK,
  WORKBOOK_BINDING,
  WORKBOOK_NOTE,
} from "./tables.ts";

/** Before that of datasets, obligations and money, beneath, each of which still answers then what rests on what. */
const PHASE = 27;

// ---- what rests on a document ----

/** The calculations that the document stands behind and that are answered to nobody: a table read from another document
 *  too is shown by that one still. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
const restingOn = (state: AnalysisState, ctx: CallContext, names: readonly string[]): readonly Row[] =>
  state
    .rows(
      sql`SELECT * FROM ${CALCULATION} WHERE id IN (SELECT calculation FROM ${CALC_BEHIND} WHERE ref IN (SELECT value FROM json_each(${canonicalJson(names)}))) ORDER BY seq`,
    )
    .filter((row) => row.gone !== null || calculationRow(state, ctx, text(row.id)) === null);

/** Whether anything is still held of what a calculation was computed over or came to. */
const isWhole = (state: AnalysisState, { id }: Row): boolean =>
  state.rows(
    sql`SELECT 1 AS held FROM ${HELD_JSON} WHERE holder = ${heldAs.inputs(text(id))} UNION ALL SELECT 1 FROM ${COMPUTED_ROW} WHERE calculation = ${id ?? null} LIMIT 1`,
  ).length > 0;

/** The evidence whose obligation the document stands behind, and that a sight of everything is answered no more: one
 *  adopted from a norm's or a contract's own text stays, and its evidence with it. */
// canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
const evidenceOn = (state: AnalysisState, ctx: CallContext, names: readonly string[]): readonly Row[] =>
  state
    .rows(
      sql`SELECT * FROM ${CALC_EVIDENCE} e WHERE e.behind IS NOT NULL AND EXISTS (SELECT 1 FROM json_each(e.behind) b WHERE b.value IN (SELECT value FROM json_each(${canonicalJson(names)}))) ORDER BY e.write_order`,
    )
    .filter(({ obligation }) => !obligationRests(state.obligations, ctx, text(obligation)).ok);

/** The proposals that the document stands behind, and each part of them that nobody is shown any more: what was
 *  proposed, and what a member took up in its place. */
function proposalsOn(state: AnalysisState, ctx: CallContext, names: readonly string[]) {
  const rests = (behind: Row[string] | undefined) =>
    typeof behind === "string" && json<readonly string[]>(behind).some((one) => names.includes(one));
  return state.rows(sql`SELECT * FROM ${PROPOSAL} ORDER BY seq`).flatMap((row) => {
    const id = text(row.id);
    const proposal = rests(row.behind) ? heldOrNone<AnalysisProposal>(state, heldAs.proposal(id)) : null;
    const uptake = rests(row.taken_behind)
      ? heldOrNone<{ readonly content?: AnalysisProposal }>(state, heldAs.uptake(id))
      : null;
    const isProposed = proposal !== null && !isNamedSeen(state, ctx, proposal);
    const isTaken = uptake?.content !== undefined && !isNamedSeen(state, ctx, uptake.content);
    return isProposed || isTaken ? [{ row, isProposed, isTaken, uptake }] : [];
  });
}

/** Of the documents named, those that analysis holds anything of. */
const heldOf = (state: AnalysisState, ctx: CallContext, documents: readonly Id<string>[]): readonly Id<string>[] =>
  documents.filter((document) => {
    const names = namesOf(state, document);
    return (
      restingOn(state, ctx, names).some((row) => isWhole(state, row)) ||
      state.rows(sql`SELECT 1 AS held FROM ${WORKBOOK} WHERE document = ${document}`).length > 0 ||
      evidenceOn(state, ctx, names).length > 0 ||
      proposalsOn(state, ctx, names).length > 0
    );
  });

// ---- telling ----

/** Marks each calculation that rests on the documents as gone, and tells by a staling of its own, though it was stale
 *  before, by which of its inputs. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: AnalysisState, tx: Transaction, ctx: CallContext, documents: readonly Id<string>[]): void {
  for (const document of documents) keepLimits(state, tx, document);
  const resting = documents.flatMap((document) => restingOn(state, ctx, namesOf(state, document)));
  const fresh = new Map(resting.filter(({ gone }) => gone === null).map((row) => [text(row.id), row]));
  const told = [...fresh].map(([id, row]) => {
    const inputs = inputsHeld(state, id);
    const lost = inputs.find(({ ref }) => !refSeen(state, ctx, ref))?.name;
    const other = row.workbook !== null ? WORKBOOK_NAME : row.threshold === null ? inputs[0]?.name : THRESHOLD_NAME;
    return { id, input: lost ?? other ?? THRESHOLD_NAME };
  });
  for (const { id, input } of told) {
    const staling = must(allocateId(tx, STALING_ID, state.year(), null), "a staling's id");
    runIn(
      tx,
      sql`INSERT INTO ${STALED} (id, calculation, input, supersession, made_at) VALUES (${staling}, ${id}, ${input}, ${null}, ${state.now()})`,
    );
    runIn(tx, sql`UPDATE ${CALCULATION} SET gone = ${staling} WHERE id = ${id}`);
  }
}

// ---- what goes by the hold's answer for the whole store ----

/** Takes the rows a calculation was computed over, where a note against lint stood, and of what a calculation measured
 *  the occurrence; what stays is written anew under the act's own number. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeApart(state: AnalysisState, tx: Transaction, ctx: CallContext, gone: ExpungedDocument): void {
  const names = namesOf(state, gone.document);
  const took = (table: TableDeclaration, key: Row): void => {
    must(expunge(tx, table, key, gone.ground, gone.by, gone.hold), `an expunging of rows of ${table.name}`);
  };
  for (const { id } of restingOn(state, ctx, names)) {
    const calculation = text(id);
    if (runIn(tx, sql`SELECT 1 AS held FROM ${COMPUTED_ROW} WHERE calculation = ${calculation} LIMIT 1`).length > 0)
      took(COMPUTED_ROW, { calculation });
    const notes = sql`SELECT * FROM ${WORKBOOK_NOTE} WHERE calculation = ${calculation} AND what = 'lint' AND json_type(content, '$.sheet') IS NOT NULL ORDER BY seq`;
    for (const { write_order: _, ...note } of runIn(tx, notes)) {
      took(WORKBOOK_NOTE, { calculation, seq: note.seq ?? null });
      const content = JSON.stringify({ note: json<{ readonly note: string }>(note.content).note });
      must(append(tx, WORKBOOK_NOTE, { ...note, content } as Row), "a note without its place");
    }
  }
  for (const [nth, { write_order: _, ...row }] of evidenceOn(state, ctx, names).entries()) {
    const { calculation = null, obligation = null, occurrence = null } = row;
    took(CALC_EVIDENCE, { calculation, obligation, occurrence });
    const left = { ...row, occurrence: `gone ${nth + 1}`, started: null, behind: null };
    must(append(tx, CALC_EVIDENCE, left as Row), "an evidence without its occurrence");
  }
}

// ---- what goes by the hold's answer for the document ----

/** Takes the rest of what each calculation was computed over and came to, and the proposals: one not decided goes whole,
 *  and of one decided what was proposed and what a member took up in its place, each only where it rests on the
 *  document. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(state: AnalysisState, tx: Transaction, ctx: CallContext, document: string): void {
  const names = namesOf(state, document);
  const proposals = proposalsOn(state, ctx, names);
  for (const { id } of restingOn(state, ctx, names)) {
    const calculation = text(id);
    runIn(tx, sql`DELETE FROM ${HELD_JSON} WHERE holder > ${`${calculation} `} AND holder < ${`${calculation}!`}`);
    runIn(
      tx,
      sql`UPDATE ${CALCULATION} SET gone = coalesce(gone, ''), workbook = iif(workbook IS NULL, NULL, ''), threshold = NULL, target = NULL, result_key = '' WHERE id = ${calculation}`,
    );
    runIn(
      tx,
      sql`UPDATE ${WORKBOOK_BINDING} SET sheet = '', range = '', source = '{}', passages_undetermined = '[]' WHERE calculation = ${calculation}`,
    );
  }
  for (const { row, isProposed, isTaken, uptake } of proposals) {
    const id = text(row.id);
    if (isTaken) {
      const { content: _, ...how } = uptake ?? {};
      hold(tx, heldAs.uptake(id), how);
      runIn(tx, sql`UPDATE ${PROPOSAL} SET taken_behind = NULL WHERE id = ${id}`);
    }
    if (!isProposed) continue;
    runIn(tx, sql`DELETE FROM ${HELD_JSON} WHERE holder = ${heldAs.proposal(id)}`);
    if (row.taken_at === null && row.set_aside === null) runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE id = ${id}`);
    else
      runIn(tx, sql`UPDATE ${PROPOSAL} SET behind = NULL, capture = iif(capture IS NULL, NULL, '') WHERE id = ${id}`);
  }
}

/** The consumer `analysis-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const analysisExpunged = (state: AnalysisState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "analysis-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    tables: EXPUNGED,
    held: (_tx, ctx, documents) => heldOf(state, ctx, documents),
    marks: (tx, ctx, documents) => tellGone(state, tx, ctx, documents),
    remove: (tx, ctx, { document }) => takeWords(state, tx, ctx, document),
    under: [WORKBOOK],
    elsewhere: () => [{ over: { form: "whole" }, remove: (tx, ctx, gone) => takeApart(state, tx, ctx, gone) }],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const analysisExpungedUnderHold = (
  analysis: Analysis,
  after: AnalysisUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<AnalysisUnderHold>> =>
  despiteHold(
    AnalysisState.of(analysis).serve().store,
    PACKAGE_NAME,
    [COMPUTED_ROW, WORKBOOK_NOTE, CALC_EVIDENCE],
    after,
    limit,
  );
