// What analysis does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A
// calculation that rests on it, by whatever way, is seen by nobody from its deletion on. It stays under its id for what
// cites it, with its question, terms, method, who made it and who accepted it, when and why; and whoever rested on it is
// told once, by the feed of those gone stale. All that it was computed over and came to goes, for no part of it can be
// told from the others.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  allocateId,
  append,
  expunge,
  type Row,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { dutiesOutside, obligationRests } from "@civicsmith/substrate-obligations";
import type { Analysis, AnalysisProposal, AnalysisUnderHold } from "../contract.ts";
import { Beneath, isNoted, keepBehind, keepLimits, keepNames } from "./behind.ts";
import { PACKAGE_NAME, PRODUCED_BY, STALING_ID } from "./declare.ts";
import { behindOf, WORKBOOK_NAME } from "./documents.ts";
import { heldAs, heldOrNone, hold } from "./held.ts";
import { calculationRow, inputsHeld, measureSeen, refStands, refsHeld, THRESHOLD_NAME } from "./inputs.ts";
import { judgedOtherwise } from "./judged.ts";
import { must } from "./outcome.ts";
import { behindProposal, isNamedSeen } from "./proposals.ts";
import { json, text } from "./shapes.ts";
import { AnalysisState, runIn } from "./state.ts";
import {
  BEHIND,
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

/** Whether a calculation is answered to nobody: a table read from another document too is shown by that one still. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
const isUnseen = (state: AnalysisState, ctx: CallContext, row: Row): boolean =>
  row.gone !== null || calculationRow(state, ctx, text(row.id)) === null;

/** The calculations that the document stands behind and that are answered to nobody. */
const restingOn = (state: AnalysisState, ctx: CallContext, beneath: Beneath, document: string): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${CALCULATION} ORDER BY seq`)
    .filter((row) => beneath.under(text(row.id)).has(document) && isUnseen(state, ctx, row));

/** Whether anything is still held of what a calculation was computed over or came to. */
const isWhole = (state: AnalysisState, { id }: Row): boolean =>
  state.rows(
    sql`SELECT 1 AS held FROM ${HELD_JSON} WHERE holder = ${heldAs.inputs(text(id))} UNION ALL SELECT 1 FROM ${COMPUTED_ROW} WHERE calculation = ${id ?? null} LIMIT 1`,
  ).length > 0;

/** The evidence whose obligation the document stands behind, and that a sight of everything is answered no more: one
 *  adopted from a norm's or a contract's own text stays, and its evidence with it. */
// canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
function evidenceOn(state: AnalysisState, ctx: CallContext, beneath: Beneath, document: Id<string>): readonly Row[] {
  const asked = { documents: [document], within: [], projects: [] };
  const stands = dutiesOutside(state.obligations, () => ctx)(asked);
  return state
    .rows(sql`SELECT * FROM ${CALC_EVIDENCE} WHERE occurrence NOT LIKE ${`${GONE_OCCURRENCE}%`} ORDER BY write_order`)
    .filter(({ obligation }) => {
      const id = text(obligation) as Id<string>;
      if (obligationRests(state.obligations, ctx, id).ok) return false;
      // A version held since may name a document that the one measured didn't.
      return beneath.under(id).has(document) || stands(id) === "goes";
    });
}

/** What stands in the place of an occurrence's key that went, before its number. */
const GONE_OCCURRENCE = "gone ";

/** What of each proposal is still held, that nobody is shown any more: what was proposed, and what a member took up in
 *  its place, each with what it is noted under. */
const proposalsUnseen = (state: AnalysisState, ctx: CallContext) =>
  state.rows(sql`SELECT * FROM ${PROPOSAL} ORDER BY seq`).flatMap((row) => {
    const id = text(row.id);
    const proposal = heldOrNone<AnalysisProposal>(state, heldAs.proposal(id));
    const uptake = heldOrNone<{ readonly content?: AnalysisProposal }>(state, heldAs.uptake(id));
    const parts = [
      { holder: id, uptake: null, content: proposal },
      { holder: heldAs.uptake(id), uptake, content: uptake?.content ?? null },
    ];
    return parts.flatMap(({ content, ...part }) =>
      content !== null && !isNamedSeen(state, ctx, part.holder, content) ? [{ ...part, row }] : [],
    );
  });

const proposalsOn = (state: AnalysisState, ctx: CallContext, beneath: Beneath, document: string) =>
  proposalsUnseen(state, ctx).filter(({ holder }) => beneath.under(holder).has(document));

/** Notes, of documents newly deleted, what can't be told once more has gone: whom each was limited to, where it stands
 *  behind anything here; and what went with them unnamed, since an id that is answered to nobody any more doesn't say by
 *  which document, as a duty revised or an event attested after it was counted. Each such id is noted under all of them,
 *  and so whatever rests on it; but not for the sake of a calculation that was stale to everybody before, which may have
 *  lost it otherwise, as by a purge. */
function noteDeleted(state: AnalysisState, tx: Transaction, ctx: CallContext, documents: readonly Id<string>[]): void {
  const beneath = new Beneath(state);
  const named = new Set<Id<string>>();
  const look = (holder: string, isLost: () => boolean): void => {
    for (const document of documents) if (beneath.under(holder).has(document)) named.add(document);
    if (!isLost()) return;
    for (const id of beneath.gone(ctx, holder)) {
      if (isNoted(tx, id)) continue;
      keepNames(tx, id, documents);
      for (const document of documents) named.add(document);
    }
  };
  for (const row of state.rows(sql`SELECT * FROM ${CALCULATION} ORDER BY seq`))
    look(text(row.id), () => isUnseen(state, ctx, row) && (row.gone !== null || !isStaleToAll(state, text(row.id))));
  for (const { holder } of proposalsUnseen(state, ctx)) look(holder, () => true);
  for (const document of documents)
    for (const { obligation } of evidenceOn(state, ctx, beneath, document)) {
      keepNames(tx, text(obligation), [document]);
      named.add(document);
    }
  keepLimits(state, tx, [...named]);
}

/** Whether a calculation is marked stale for every call. */
const isStaleToAll = (state: AnalysisState, calculation: string): boolean =>
  state.rows(
    sql`SELECT 1 AS stale FROM ${STALED} WHERE calculation = ${calculation} AND supersession IS NULL AND lapsed IS NULL LIMIT 1`,
  ).length > 0;

/** Of the documents named, those that analysis holds anything of. */
function heldOf(
  state: AnalysisState,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly Id<string>[] {
  noteDeleted(state, tx, ctx, documents);
  const beneath = new Beneath(state);
  return documents.filter(
    (document) =>
      restingOn(state, ctx, beneath, document).some((row) => isWhole(state, row)) ||
      state.rows(sql`SELECT 1 AS held FROM ${WORKBOOK} WHERE document = ${document}`).length > 0 ||
      evidenceOn(state, ctx, beneath, document).length > 0 ||
      proposalsOn(state, ctx, beneath, document).length > 0,
  );
}

/** Notes what stands behind what was written before that was kept with it. */
async function noteUnnoted(state: AnalysisState, ctx: CallContext): Promise<void> {
  const unnoted = (statement: Statement) => state.rows(statement);
  const calculations = unnoted(
    sql`SELECT id FROM ${CALCULATION} WHERE gone IS NULL AND id NOT IN (SELECT holder FROM ${BEHIND})`,
  );
  const duties = unnoted(
    sql`SELECT DISTINCT obligation FROM ${CALC_EVIDENCE} WHERE obligation NOT IN (SELECT holder FROM ${BEHIND})`,
  );
  const proposed = unnoted(sql`SELECT id FROM ${PROPOSAL} WHERE id NOT IN (SELECT holder FROM ${BEHIND})`);
  if (calculations.length + duties.length + proposed.length === 0) return;
  const names: (readonly [string, readonly string[]])[] = duties.map(({ obligation }) => [
    text(obligation),
    behindOf(state, ctx, { ids: [text(obligation)] }),
  ]);
  for (const { id } of proposed) {
    const one = heldOrNone<AnalysisProposal>(state, heldAs.proposal(text(id)));
    const taken = heldOrNone<{ readonly content?: AnalysisProposal }>(state, heldAs.uptake(text(id)))?.content;
    names.push([text(id), one === null ? [] : await behindProposal(state, ctx, one)]);
    if (taken !== undefined) names.push([heldAs.uptake(text(id)), await behindProposal(state, ctx, taken)]);
  }
  state.write(ctx, (tx) => {
    for (const { id } of calculations) keepBehind(state, tx, ctx, text(id));
    for (const [holder, behind] of names) keepNames(tx, holder, behind);
  });
}

// ---- telling ----

/** Marks each calculation that rests on the documents as gone, and tells by a staling of its own, though it was stale
 *  before, by which of its inputs: of a workbook, by the binding that went, or by its own file. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: AnalysisState, tx: Transaction, ctx: CallContext, documents: readonly Id<string>[]): void {
  const beneath = new Beneath(state);
  const resting = documents.flatMap((document) => restingOn(state, ctx, beneath, document));
  const fresh = new Map(resting.filter(({ gone }) => gone === null).map((row) => [text(row.id), row]));
  const told = [...fresh].map(([id, row]) => {
    const [lost] = [...refsHeld(state, row)].find(([, ref]) => !refStands(state, ctx, id, ref)) ?? [];
    if (lost !== undefined) return { id, input: lost };
    if (row.workbook !== null) return { id, input: WORKBOOK_NAME };
    // Before the figures, one of which may have come to read otherwise by something else.
    if (!measureSeen(state, ctx, row)) return { id, input: THRESHOLD_NAME };
    // Every input stands, so what went says how settled a figure is, or is another state of one.
    return { id, input: judgedOtherwise(state, ctx, row) ?? inputsHeld(state, id)[0]?.name ?? THRESHOLD_NAME };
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
  const beneath = new Beneath(state);
  const took = (table: TableDeclaration, key: Row): void => {
    must(expunge(tx, table, key, gone.ground, gone.by, gone.hold), `an expunging of rows of ${table.name}`);
  };
  for (const { id } of restingOn(state, ctx, beneath, gone.document)) {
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
  for (const { write_order: _, ...row } of evidenceOn(state, ctx, beneath, gone.document)) {
    const { calculation = null, obligation = null, occurrence = null } = row;
    took(CALC_EVIDENCE, { calculation, obligation, occurrence });
    const [{ held } = {}] = runIn(
      tx,
      sql`SELECT count(*) AS held FROM ${CALC_EVIDENCE} WHERE calculation = ${calculation} AND occurrence LIKE ${`${GONE_OCCURRENCE}%`}`,
    );
    const left = { ...row, occurrence: `${GONE_OCCURRENCE}${Number(held) + 1}`, started: null };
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
  const beneath = new Beneath(state);
  const proposals = proposalsOn(state, ctx, beneath, document);
  for (const { id } of restingOn(state, ctx, beneath, document)) {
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
  for (const { row, uptake } of proposals) {
    const id = text(row.id);
    if (uptake !== null) {
      const { content: _, ...how } = uptake;
      hold(tx, heldAs.uptake(id), how);
      continue;
    }
    runIn(tx, sql`DELETE FROM ${HELD_JSON} WHERE holder = ${heldAs.proposal(id)}`);
    if (row.taken_at !== null || row.set_aside !== null) {
      runIn(tx, sql`UPDATE ${PROPOSAL} SET capture = iif(capture IS NULL, NULL, '') WHERE id = ${id}`);
      continue;
    }
    runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE id = ${id}`);
    runIn(tx, sql`DELETE FROM ${BEHIND} WHERE holder = ${id}`);
  }
}

/** The consumer `analysis-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function analysisExpunged(state: AnalysisState): ConsumerSpec {
  const consumer = whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "analysis-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: false,
    tables: EXPUNGED,
    held: (tx, ctx, documents) => heldOf(state, tx, ctx, documents),
    marks: (tx, ctx, documents) => tellGone(state, tx, ctx, documents),
    remove: (tx, ctx, { document }) => takeWords(state, tx, ctx, document),
    under: [WORKBOOK],
    elsewhere: () => [{ over: { form: "whole" }, remove: (tx, ctx, gone) => takeApart(state, tx, ctx, gone) }],
  });
  return {
    ...consumer,
    run: async (ctx, began) => {
      await noteUnnoted(state, ctx);
      return consumer.run(ctx, began);
    },
  };
}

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
