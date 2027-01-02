// Where an AI's own words stand in what it proposes for a draft, and what is told and removed of them.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords, type ForgettingRows, forgetsWords } from "@civicsmith/kernel-passages";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  freeWordsOf,
  proposalsTold,
  type SetAside,
  type Uptake,
  type WordsForgetter,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Held, isLeftIn, isTheirs } from "./held-proposals.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./names.ts";
import { accept } from "./outcome.ts";
import { DraftsState, getText, putText, runIn, type Shelf } from "./state.ts";
import { DECIDED, DECIDED_WORDS, PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { json, keyOf, plain, textOrNull } from "./values.ts";

/** The sentences, which are what is proposed, and why a sentence of the account is flagged. All else is looked up as it is
 *  sent, is a word of a closed list, or, as a framing, is refused from any proposal. */
// canon:3c03sk — Proposal
export const DRAFTING_FREE_WORDS: typeof C.DRAFTING_FREE_WORDS = freeWordsOf<C.Drafting>({
  "sentences.*.text": "whole",
  "flags.*.why": "beside",
  draft: null,
  framing: null,
  is: null,
  over: null,
  project: null,
  "sentences.*.as": null,
  "sentences.*.cites.*.carried": null,
  "sentences.*.cites.*.leg": null,
  "sentences.*.cites.*.level": null,
  "sentences.*.cites.*.look": null,
  "sentences.*.cites.*.to": null,
});

const AS_THEIRS: Uptake<JsonValue> = { uptake: "as_proposed" };
/** How flags are handed to `proposalsTold`, as words of which none is a member's: an owner is asked about each open one before
 *  they publish, so that whoever may see the account is told of it, without why. Nobody takes one up. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };

/** Whether a member who takes a proposal up leaves every word of it as it was. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function leavesWords(proposed: C.Drafting, taken: Uptake<C.Drafting>): boolean {
  const held = plain(proposed);
  return withoutFreeWords(DRAFTING_FREE_WORDS, held, taken as Uptake<JsonValue>) === held;
}

/** What tells each proposal of one answer to a call that may see all it cites, `null` where its sentences rest on more than
 *  the call may see; a flag is told without why then. Whoever is told sentences is told them whole, so what a member takes up holds no word that they
 *  weren't told, and is kept as they took it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export type Tells = (held: Held) => Held | null;
export function tellingTo({ state }: Shelf, ctx: CallContext): Tells {
  const told = proposalsTold(state.given.work, ctx, DRAFTING_FREE_WORDS);
  return (held) => {
    // What a hold kept as somebody removed it is as gone to whoever may not see all that it rests on.
    if (held.isLeft && told(held, ANY_WORDS) !== ANY_WORDS) return null;
    const taken = held.theirs ? AS_THEIRS : held.proposal.is === "flags" ? UNTOLD : null;
    const one = told(held, { proposal: plain(held.proposal), aside: held.aside }, taken);
    return one === null ? null : { ...held, proposal: one.proposal as unknown as C.Drafting, aside: one.aside };
  };
}

const ANY_WORDS = { proposal: { sentences: [{ text: "any" }] } };
/** What tells of each proposal whether a call may be told whatever words an AI put in it, and why it was set aside: every
 *  one of a member's, and an AI's by all that its run had read, though a member made its words theirs since. It goes by no
 *  word itself, so that it is answered alike whether anything is kept from the call or there is nothing to keep. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function readingAll({ state }: Shelf, ctx: CallContext): (held: Held) => boolean {
  const told = proposalsTold(state.given.work, ctx, DRAFTING_FREE_WORDS);
  return (held) => told(held, ANY_WORDS) === ANY_WORDS;
}

// ---- once something that a run had read is expunged ----

/** The rows of what a run proposed in a project from an instant on. */
const proposedBy = (table: typeof PROPOSAL, { project }: Shelf, by: string, from: string) =>
  sql`SELECT * FROM ${table} WHERE project = ${project} AND machine = 1 AND by_actor = ${by} AND at >= ${from}`;

/** Removes the AI's words of one proposal, in whichever table of pieces they stand, and answers whether any went, and
 *  whether something is left. */
function removesWords(tx: Transaction, shelf: Shelf, rows: ForgettingRows, words: typeof PROPOSAL_WORDS, row: Row) {
  const owner = String(row.proposal);
  const text = getText(shelf, words, owner);
  if (text === null) return { went: false, isLeft: false };
  const held = json<JsonValue>(text);
  // One that a hold alone kept was removed, so it goes whole.
  const left = isLeftIn(row) ? null : withoutFreeWords(DRAFTING_FREE_WORDS, held, isTheirs(row) ? AS_THEIRS : null);
  if (left === held) return { went: false, isLeft: true };
  rows.take(words, { project: shelf.project, owner });
  if (left !== null) putText(tx, shelf, words, owner, keyOf(left));
  return { went: true, isLeft: left !== null };
}

/** Removes the free words of what one run proposed, in every project, by the hold's answer for the whole team, since what
 *  they rest on is another thing than the draft: of one open, its sentences and so all of it, or why; of one decided on
 *  what no member made theirs, and why it was set aside. By whom and when stay. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export const forgetDraftingWords =
  (state: DraftsState): WordsForgetter =>
  async (of, on) => {
    let went = false;
    for (const project of state.given.projects()) {
      const shelf = state.shelf(project);
      const isAny = [PROPOSAL, DECIDED].some(
        (table) => shelf.rows(proposedBy(table, shelf, of.by, of.from)).length > 0,
      );
      if (!isAny) continue;
      const forget = forgetsWords({
        store: shelf.store,
        producedBy: PRODUCED_BY,
        forget: (tx, { by, from }, rows) => forgetIn(tx, shelf, by, from, rows),
      });
      const done = await forget(of, on);
      if (!done.ok) return done;
      went ||= done.value;
    }
    return accept(went);
  };
function forgetIn(tx: Transaction, shelf: Shelf, by: string, from: string, rows: ForgettingRows): void {
  const { project } = shelf;
  for (const row of runIn(tx, proposedBy(PROPOSAL, shelf, by, from)))
    if (!removesWords(tx, shelf, rows, PROPOSAL_WORDS, row).isLeft)
      runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE project = ${project} AND proposal = ${String(row.proposal)}`);
  for (const row of runIn(tx, proposedBy(DECIDED, shelf, by, from))) {
    const { went } = removesWords(tx, shelf, rows, DECIDED_WORDS, row);
    const aside = textOrNull(row.aside);
    const before = aside === null ? null : json<SetAside>(aside);
    // Why it was set aside may quote the words, by whichever act it was kept.
    if (went || row.reason !== null || (before?.reason ?? null) !== null)
      rows.put(DECIDED, { project, proposal: String(row.proposal) }, row, {
        reason: null,
        aside: before === null ? null : JSON.stringify({ ...before, reason: null } satisfies SetAside),
      });
  }
}

// Of one decided on, its own row is written anew whenever words of it go, so that row's tombstone alone tells of it.
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const draftingWordsExpungedUnderHold: typeof C.draftingWordsExpungedUnderHold = (
  drafts,
  project,
  after,
  limit,
) =>
  despiteHoldWithWords(
    DraftsState.of(drafts).shelf(project).store,
    PACKAGE_NAME,
    [],
    [PROPOSAL_WORDS, DECIDED],
    after,
    limit,
  );
