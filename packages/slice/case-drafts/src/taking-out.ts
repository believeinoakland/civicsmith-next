// Removing for good what a draft's words may not hold, within the expunging that `slice/review-copies` opens: a
// proposal, a part of a draft a case was published from, or a version kept. Each leaves a tombstone, and a part that it
// was done.
import type { Removed } from "@civicsmith/intake-inbox";
import type { CallContext } from "@civicsmith/kernel-ops";
import { expunge, type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { readDraft, touch } from "./drafts.ts";
import { readingAll, tellingTo } from "./free-words.ts";
import { citesIn, decidedProposal, type Held, heldProposal } from "./held-proposals.ts";
import { dropKept, keptOfPart, keptVersion } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import { newStamp, partsOf, putPart, wordsKeyed } from "./parts.ts";
import { Eyes } from "./sight.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import { DECIDED, DECIDED_WORDS, KEPT_WORDS, PART_WORDS, PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { placeTold, tells } from "./told.ts";
import { keyOf } from "./values.ts";

/** One thing to go: the rows that hold its words, and what then says that they went. */
type Going = {
  readonly table: TableDeclaration;
  readonly key: Row;
  readonly mark: (tx: Transaction, removed: Removed) => void;
};

/** What a place names in the draft; nothing where it holds nothing there that the call may see. */
function goingAt(ctx: CallContext, shelf: Shelf, draft: C.CaseDraftId, place: C.WordsPlace): readonly Going[] {
  switch (place.at) {
    case "proposal": {
      const eyes = new Eyes(shelf, ctx);
      const goes = (one: Held) => !eyes.sees(citesIn(one.proposal)).includes(false) && saysWords(one);
      return proposalAt(ctx, shelf, draft, place.proposal, goes);
    }
    case "proposals_of_gone": {
      const [eyes, readsAll] = [new Eyes(shelf, ctx), readingAll(shelf, ctx)];
      // One whose sentences a member made theirs is told to all, and why it was set aside before is not.
      const goes = (one: Held) => readsAll(one) && eyes.missesOnlyGone(citesIn(one.proposal));
      return proposalsOf(shelf, draft).flatMap((id) => proposalAt(ctx, shelf, draft, id, goes));
    }
    case "part": {
      const { part } = place;
      const held = partsOf(shelf, draft)[part];
      const kept = keptOfPart(shelf, draft, part).map((version) => keptGoing(shelf, version));
      if (held.words === null) return kept;
      const mark = (tx: Transaction, removed: Removed) =>
        putPart(tx, shelf, draft, part, { ...held, words: null, removed, stamp: newStamp(shelf), began: null });
      const words = { table: PART_WORDS, key: wordsKeyed(shelf, draft, part), mark };
      return part === "account" ? [words, ...kept, ...flagsOf(ctx, shelf, draft)] : [words, ...kept];
    }
    case "kept_version":
      return keptVersion(shelf, draft, place.version) === null ? [] : [keptGoing(shelf, place.version)];
  }
}

/** A version kept under a hold, which goes whole. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const keptGoing = (shelf: Shelf, version: string): Going => ({
  table: KEPT_WORDS,
  key: { project: shelf.project, owner: version },
  mark: (tx) => dropKept(tx, shelf, version),
});

/** Every proposal that flags sentences of the account, open or decided: with the account gone each names a sentence that
 *  is not there, and says why in words that may repeat it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const flagsOf = (ctx: CallContext, shelf: Shelf, draft: C.CaseDraftId): readonly Going[] =>
  proposalsOf(shelf, draft, "flags").flatMap((id) => proposalAt(ctx, shelf, draft, id, () => true));

/** Whether a proposal, as the call is told it, says anything in words. One that flags sentences may not: its machine gave
 *  no reason, or the call isn't told it, nor why another set it aside; neither is told from the other. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
const saysWords = ({ proposal, aside }: Held): boolean =>
  proposal.is !== "flags" || proposal.flags.some(({ why }) => why !== "") || (aside?.reason ?? "") !== "";

/** Every proposal for a draft, open or decided, or those alone that propose one thing. */
const proposalsOf = (shelf: Shelf, draft: C.CaseDraftId, is: C.Drafting["is"] | null = null): readonly string[] =>
  shelf
    .rows(
      sql`SELECT proposal FROM ${PROPOSAL} WHERE project = ${shelf.project} AND draft = ${draft} AND (${is} IS NULL OR proposes = ${is}) UNION ALL SELECT proposal FROM ${DECIDED} WHERE project = ${shelf.project} AND draft = ${draft} AND (${is} IS NULL OR proposes = ${is})`,
    )
    .map(({ proposal }) => String(proposal));

/** A proposal, open or decided, which goes whole: one that the call is told of, where `goes` says so of it as the call is
 *  told it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function proposalAt(
  ctx: CallContext,
  shelf: Shelf,
  draft: C.CaseDraftId,
  id: string,
  goes: (told: Held) => boolean,
): readonly Going[] {
  const { project } = shelf;
  const key = { project, owner: id };
  // One that the call isn't told of, by what its AI's words rest on, is not there for it.
  const isToGo = (one: Held): boolean => {
    const told = tellingTo(shelf, ctx)(one);
    return told !== null && goes(told);
  };
  const held = heldProposal(shelf, id);
  if (held !== null) {
    if (held.draft !== draft || !isToGo(held)) return [];
    const mark = (tx: Transaction) => {
      runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE project = ${project} AND proposal = ${id}`);
    };
    return [{ table: PROPOSAL_WORDS, key, mark }];
  }
  const decided = decidedProposal(shelf, id);
  if (decided === null || decided.draft !== draft || !isToGo(decided)) return [];
  // Why it was set aside may quote it, and goes with it.
  const mark = (tx: Transaction) => {
    runIn(tx, sql`UPDATE ${DECIDED} SET reason = NULL, aside = NULL WHERE project = ${project} AND proposal = ${id}`);
  };
  return [{ table: DECIDED_WORDS, key, mark }];
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const takeOutWords: typeof C.takeOutWords = (drafts, tx, ctx, project, draft, places, { ground, hold }) => {
  const shelf = DraftsState.of(drafts).shelf(project);
  const open = shelf.join(tx);
  const held = readDraft(shelf, draft);
  if (held === null) throw new TypeError("case-drafts: words were to go from a draft that is not held");
  const going = new Map<string, Going>();
  for (const [at, place] of places.entries()) {
    if (place.at === "part" && held.stands.as !== "published") return refuse("changed_first", tells(placeTold(at)));
    const found = goingAt(ctx, shelf, draft, place);
    if (found.length === 0) return refuse("nothing_there", tells(placeTold(at)));
    for (const one of found) going.set(keyOf(one.key), one);
  }
  const removed: Removed = { ground, by: ctx.caller, at: shelf.state.instant() };
  for (const { table, key, mark } of going.values()) {
    const gone = expunge(open, table, key, ground, ctx.caller, hold);
    if (!gone.ok) {
      if (gone.code === "ground_incomplete" || gone.code === "hold_in_place" || gone.code === "hold_unknown")
        return refuse(gone.code);
      throw new TypeError(`case-drafts: an expunging was refused (${gone.code})`);
    }
    mark(open, removed);
  }
  if (places.some(({ at }) => at === "part")) touch(open, shelf, draft, "words", ctx.caller);
  return accept(true);
};
