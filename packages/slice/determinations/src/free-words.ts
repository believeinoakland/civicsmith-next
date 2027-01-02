// Where the words of an AI's own stand in a comparison it proposes, and what is told, kept and removed of them.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords, forgetsWords } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import {
  freeWordsOf,
  type MadeBy,
  proposalsTold,
  type Uptake,
  type WordsForgetter,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { ComparisonKept } from "./comparisons.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { COMPARISON, COMPARISON_CONTENT, COMPARISON_USED, COMPARISON_WORDS } from "./tables.ts";
import { readAs, written } from "./values.ts";

/** The note on a row, and a question said to be unanswered. All else is looked up as it is sent: an id, an address, a key
 *  or a term of a norm's list, a day or a word of a closed list. */
// canon:3c03sk — Proposal
export const COMPARISON_FREE_WORDS: typeof C.COMPARISON_FREE_WORDS = freeWordsOf<C.ComparisonProposal>({
  "norms.*.rows.*.note.words": "beside",
  "unanswered.*": "beside",
  "norms.*.found.*.lays.day.address": null,
  "norms.*.found.*.lays.day.document": null,
  "norms.*.found.*.lays.held.*.day": null,
  "norms.*.found.*.lays.held.*.of.as": null,
  "norms.*.found.*.lays.held.*.of.dated.address": null,
  "norms.*.found.*.lays.held.*.of.dated.document": null,
  "norms.*.found.*.lays.held.*.of.document": null,
  "norms.*.found.*.lays.held.*.of.marks.*.address": null,
  "norms.*.found.*.lays.held.*.of.marks.*.document": null,
  "norms.*.found.*.lays.lays": null,
  "norms.*.found.*.lays.listed.*.as": null,
  "norms.*.found.*.lays.listed.*.dated.address": null,
  "norms.*.found.*.lays.listed.*.dated.document": null,
  "norms.*.found.*.lays.listed.*.document": null,
  "norms.*.found.*.lays.listed.*.marks.*.address": null,
  "norms.*.found.*.lays.listed.*.marks.*.document": null,
  "norms.*.found.*.lays.of.as": null,
  "norms.*.found.*.lays.of.dated.address": null,
  "norms.*.found.*.lays.of.dated.document": null,
  "norms.*.found.*.lays.of.document": null,
  "norms.*.found.*.lays.of.marks.*.address": null,
  "norms.*.found.*.lays.of.marks.*.document": null,
  "norms.*.found.*.lays.shows.address": null,
  "norms.*.found.*.lays.shows.document": null,
  "norms.*.found.*.lays.terms.*.piece.address": null,
  "norms.*.found.*.lays.terms.*.piece.document": null,
  "norms.*.found.*.lays.terms.*.term": null,
  "norms.*.found.*.lays.votes.against.address": null,
  "norms.*.found.*.lays.votes.against.document": null,
  "norms.*.found.*.lays.votes.inFavor.address": null,
  "norms.*.found.*.lays.votes.inFavor.document": null,
  "norms.*.found.*.lays.votes.present.address": null,
  "norms.*.found.*.lays.votes.present.document": null,
  "norms.*.found.*.question": null,
  "norms.*.norm": null,
  "norms.*.portion": null,
  "norms.*.rows.*.did.calculation": null,
  "norms.*.rows.*.did.piece.address": null,
  "norms.*.rows.*.did.piece.document": null,
  "norms.*.rows.*.note.drafted.draft": null,
  "norms.*.rows.*.reading": null,
  "norms.*.rows.*.requires.address": null,
  "norms.*.rows.*.requires.document": null,
  event: null,
  office: null,
  project: null,
});

type Noted = Pick<C.ComparisonProposal, "unanswered"> & {
  readonly norms: readonly { readonly rows: readonly C.RowCompared[] }[];
};
/** A comparison without each note and each question that is a text of nothing: whether the AI said none or the call isn't
 *  told them, none is there, and none is counted. */
// canon:m3nb22 — A count is a disclosure
export const withoutSilent = <T extends Noted>(content: T): T => ({
  ...content,
  norms: content.norms.map((norm) => ({
    ...norm,
    rows: norm.rows.map((row) => (row.note?.words === "" ? { ...row, note: null } : row)),
  })),
  unanswered: content.unanswered.filter((words) => words !== ""),
});

/** That a determination drew on one, which takes none of its words. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };
/** What tells each comparison of one answer to a call that may see all that it names: the AI's own words, and why another
 *  set it aside, only where the call may see all that its run had read. A determination that draws on one takes none of
 *  its words: what a member writes there is theirs, and what is held here stays the AI's. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export type Tells = (kept: ComparisonKept) => ComparisonKept | null;
export function tellingTo(state: State, ctx: CallContext): Tells {
  const told = proposalsTold(state.given.work, ctx, COMPARISON_FREE_WORDS);
  return (kept) => {
    const held = { proposal: kept.content as unknown as JsonValue, aside: kept.aside };
    const one = told(kept, held, kept.taken === null ? null : UNTOLD);
    if (one === null) return null;
    const content = one.proposal as unknown as ComparisonKept["content"];
    return { ...kept, content: withoutSilent(content), aside: one.aside };
  };
}

const ANY_NOTE: { readonly proposal: JsonValue } = { proposal: { unanswered: ["any"] } };
/** Whether a call may be told whatever words a comparison holds. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const readsAllOf = (state: State, ctx: CallContext, made: MadeBy): boolean =>
  proposalsTold(state.given.work, ctx, COMPARISON_FREE_WORDS)(made, ANY_NOTE) === ANY_NOTE;
/** Whether a comparison says anything in free words. */
export const saysNotes = (content: JsonValue): boolean => withoutFreeWords(COMPARISON_FREE_WORDS, content) !== content;

/** Removes the free words of what one run proposed, held apart or drawn on, and why it was set aside, by the hold's answer
 *  for the whole team, since what they rest on is another thing than their project. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetComparisonWords = (state: State): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const [table, words] of [
        [COMPARISON, COMPARISON_WORDS],
        [COMPARISON_USED, COMPARISON_CONTENT],
      ] as const)
        for (const row of runIn(
          tx,
          sql`SELECT * FROM ${words} WHERE proposal IN (SELECT proposal FROM ${table} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from})`,
        )) {
          const held = readAs<JsonValue>(row.content);
          const left = withoutFreeWords(COMPARISON_FREE_WORDS, held);
          const key = { proposal: String(row.proposal), project: String(row.project) };
          if (left !== held || row.reason !== null) rows.put(words, key, row, { content: written(left), reason: null });
        }
    },
  });
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const comparisonWordsExpungedUnderHold: typeof C.comparisonWordsExpungedUnderHold = (handle, after, limit) =>
  despiteHoldWithWords(
    State.of(handle).given.store,
    PACKAGE_NAME,
    [],
    [COMPARISON_WORDS, COMPARISON_CONTENT],
    after,
    limit,
  );
