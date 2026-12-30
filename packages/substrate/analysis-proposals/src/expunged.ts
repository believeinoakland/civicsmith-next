// What becomes of a proposal once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). A proposal that rests on the document, or that was made of the old file, is
// told to nobody from that very commit on. What rests on a document is noted without a time, so of a file only what was
// made up to when it gave way is taken: a proposal by when it was proposed, and what a member put in its place by when
// they took it up.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  forgetsWords,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type SetAside, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import { standsBehind } from "@civicsmith/substrate-analysis";
import type { AnalysisProposal, AnalysisProposals, AnalysisProposalsUnderHold } from "../contract.ts";
import { keepNames, namesOf } from "./behind.ts";
import { ANALYSIS_FREE_WORDS } from "./declare.ts";
import { heldAs, heldOrNone, hold } from "./held.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./name.ts";
import { must } from "./outcome.ts";
import { isNamedSeen } from "./proposals.ts";
import { text } from "./shapes.ts";
import { ProposalsState, runIn } from "./state.ts";
import { BEHIND, EXPUNGED, HELD_JSON, PROPOSAL } from "./tables.ts";
import { takenAs } from "./uptake.ts";

/** Before that of analysis (27) and of the packages beneath it, each of which still answers then what rests on what. */
const PHASE = 26;

/** What went: a document, or a file of one that stays. */
type Went = DocumentWent | FileWent;

/** Whether what was made at that instant goes with what went: whenever it was, with the document; with a file, what was
 *  made up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: unknown): boolean =>
  went.went === "document" || Date.parse(text(at)) <= Date.parse(went.until);

/** What of each proposal is still held, that nobody is told any more: what was proposed, and what a member took up in
 *  its place, each with what it is noted under and when it was made. */
const partsUnseen = (state: ProposalsState, ctx: CallContext) =>
  state.rows(sql`SELECT * FROM ${PROPOSAL} ORDER BY seq`).flatMap((row) => {
    const id = text(row.id);
    const proposal = heldOrNone<AnalysisProposal>(state, heldAs.proposal(id));
    const uptake = heldOrNone<{ readonly content?: AnalysisProposal }>(state, heldAs.uptake(id));
    const parts = [
      { holder: id, at: row.made_at, uptake: null, content: proposal },
      { holder: heldAs.uptake(id), at: row.taken_at, uptake, content: uptake?.content ?? null },
    ];
    return parts.flatMap(({ content, ...part }) =>
      content !== null && !isNamedSeen(state, ctx, { ...part, at: text(part.at) as Instant }, content)
        ? [{ ...part, row }]
        : [],
    );
  });

/** What stands behind the names a holder is noted under. */
const reading = (state: ProposalsState, ctx: CallContext) => {
  const behind = standsBehind(state.analysis, ctx, (id) => namesOf(state, id));
  return (holder: string, documents: readonly Id<string>[]) => behind(namesOf(state, holder), documents);
};

/** Those parts that rest on what went. */
function partsOn(state: ProposalsState, ctx: CallContext, went: Went) {
  const behind = reading(state, ctx);
  return partsUnseen(state, ctx).filter(
    ({ holder, at }) => goesWith(went, at) && behind(holder, [went.document]).documents.length > 0,
  );
}

/** Notes, of documents newly deleted or whose file newly gave way, what went with them unnamed, since an id that is
 *  answered to nobody any more doesn't say by which document: each such id under all of them that it may have been read
 *  in, and so whatever rests on it. */
function noteLost(state: ProposalsState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): void {
  const behind = reading(state, ctx);
  for (const { holder, at } of partsUnseen(state, ctx)) {
    const documents = [...new Set(asked.filter((went) => goesWith(went, at)).map(({ document }) => document))];
    for (const { id, readIn } of behind(holder, documents).lost) keepNames(tx, id, readIn);
  }
}

/** Of what went, what anything held here rests on. */
function heldOf(state: ProposalsState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  noteLost(state, tx, ctx, asked);
  return asked.filter((went) => partsOn(state, ctx, went).length > 0);
}

/** Takes the proposals: one not decided goes whole, and of one decided what was proposed and what a member took up in
 *  its place, each only where it rests on what went. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(state: ProposalsState, tx: Transaction, ctx: CallContext, gone: ExpungedDocument): void {
  for (const { row, uptake } of partsOn(state, ctx, gone)) {
    const id = text(row.id);
    if (uptake !== null) {
      const { content: _, ...how } = uptake;
      hold(tx, heldAs.uptake(id), how);
      continue;
    }
    runIn(tx, sql`DELETE FROM ${HELD_JSON} WHERE holder = ${heldAs.proposal(id)}`);
    if (row.taken_at !== null || row.set_aside !== null) {
      // Why it was set aside may quote what was proposed.
      runIn(
        tx,
        sql`UPDATE ${PROPOSAL} SET capture = iif(capture IS NULL, NULL, ''), set_aside = json_set(set_aside, '$.reason', NULL) WHERE id = ${id}`,
      );
      continue;
    }
    runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE id = ${id}`);
    runIn(tx, sql`DELETE FROM ${BEHIND} WHERE holder = ${id}`);
  }
}

/** Removes what a run proposed, once something it had read is expunged, since all of it is the machine's own: one open goes
 *  whole; of one decided it goes, unless a member took it up as it was, and why it was set aside. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetAnalysisWords = (state: ProposalsState): WordsForgetter =>
  forgetsWords({
    store: state.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from}`,
      )) {
        const id = text(row.id);
        const held = heldOrNone<AnalysisProposal>(state, heldAs.proposal(id));
        const taken = takenAs(state, row);
        const goes = held !== null && withoutFreeWords(ANALYSIS_FREE_WORDS, held, taken) === null;
        if (goes) rows.take(HELD_JSON, { holder: heldAs.proposal(id) });
        if (goes && taken === null && row.set_aside === null) {
          rows.take(PROPOSAL, { id });
          rows.take(BEHIND, { holder: id });
          continue;
        }
        const aside = row.set_aside === null ? null : (JSON.parse(text(row.set_aside)) as SetAside);
        if (goes || (aside?.reason ?? null) !== null)
          rows.put(PROPOSAL, { id }, row, {
            capture: goes && row.capture !== null ? "" : (row.capture ?? null),
            set_aside: aside === null ? null : JSON.stringify({ ...aside, reason: null } satisfies SetAside),
          });
      }
    },
  });

/** The consumer `analysis-proposals-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const proposalsExpunged = (state: ProposalsState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "analysis-proposals-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: true,
    tables: EXPUNGED,
    held: (tx, ctx, went) => heldOf(state, tx, ctx, went),
    remove: (tx, ctx, gone) => takeWords(state, tx, ctx, gone),
    under: [],
    stays: () => [],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const analysisProposalsExpungedUnderHold = (
  proposals: AnalysisProposals,
  after: AnalysisProposalsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<AnalysisProposalsUnderHold>> =>
  despiteHold(ProposalsState.of(proposals).serve().store, PACKAGE_NAME, [EXPUNGED.gaveWay, PROPOSAL], after, limit);
