// Where an AI's own words stand in what it proposes to follow, what a call is told of them, whose they are once a member
// took one up, and what is left of them once something that the AI's run had read is expunged.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Tombstone, tombstonesFor } from "@civicsmith/kernel-store";
import { freeWordsOf, proposalsTold, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { HeldProposal } from "./proposals.ts";
import type { State } from "./state.ts";
import { DECIDED } from "./tables.ts";
import { must } from "./values.ts";

/** An address, an identifier and the name of a field are judged by their form alone, so a machine may have any from what it
 *  read, and each is what is proposed. A body and what a register is about are held to what the team holds. */
// canon:3c03sk — Proposal
export const FOLLOW_FREE_WORDS: typeof C.FOLLOW_FREE_WORDS = freeWordsOf<C.FollowProposal>({
  "subject.address": "whole",
  "subject.identifier": "whole",
  "subject.key": "whole",
  "subject.listings.*": "whole",
  "subject.under.*": "whole",
  why: "beside",
  "subject.of": null,
  "subject.body": null,
  "subject.period.from": null,
  "subject.period.until": null,
  "subject.about.of": null,
  "subject.about.id": null,
  "subject.is": null,
  "subject.entity": null,
  "settings.every": null,
  "settings.page": null,
  "settings.access": null,
  "settings.archiveSave": null,
  project: null,
  until: null,
});

/** What tells each proposal of one answer to a call that may see what it names: `null` where it is an AI's own words and
 *  the call may not see all that these rest on, and to it there is none; else without why, and without why another member
 *  set it aside, where the call may not see all of that. One that has lost what it would have followed is there for nobody.
 *  Why the caller set it aside themself reads as gone once another's removal would have taken it but for a hold, so that
 *  they don't see it go once none stands. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: State, ctx: CallContext): (held: HeldProposal) => HeldProposal | null {
  const tells = proposalsTold(state.given.work, ctx, FOLLOW_FREE_WORDS);
  return (held) => {
    const told = isBare(held.proposal) ? null : tells(held, held, held.how);
    if (told === null || told.aside === null || told.aside.reason === null) return told;
    if (tells(held, ANY_WORDS) === ANY_WORDS || leftBy(state, held) === null) return told;
    return { ...told, aside: { ...told.aside, reason: null } };
  };
}
/** Whether a word of what would be followed went, as a member's own does where a hold keeps the AI's beside it: none that is
 *  proposed is a text of nothing. */
const isBare = ({ subject }: C.FollowProposal): boolean =>
  Object.values(subject).some((one) => one === "" || (Array.isArray(one) && one.includes("")));
const ANY_WORDS = { proposal: { why: "any" } };
/** Whether a call may be told whatever words a proposal holds. */
export const readsAllOf = (state: State, ctx: CallContext, held: HeldProposal): boolean =>
  proposalsTold(state.given.work, ctx, FOLLOW_FREE_WORDS)(held, ANY_WORDS) === ANY_WORDS;
/** Whether it holds words that rest on what an AI's run had read: its own that no member made theirs, or why it was set
 *  aside. */
export const isResting = (held: HeldProposal): boolean => held.machine && leftOf(held) !== held;
/** Whose removal left such words in a proposal, as a hold does, and on which ground, by the last tombstone; `null` where
 *  none did. No word is written into a proposal once something of it was expunged, so whatever such words it still holds
 *  that expunging left. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function leftBy(state: State, held: HeldProposal): Pick<Tombstone, "by" | "ground"> | null {
  if (held.isOpen || !isResting(held)) return null;
  const asked = tombstonesFor(state.given.store, DECIDED, { proposal: held.id }, 0, 1000);
  return must(asked, "a proposal's tombstones").tombstones.at(-1) ?? null;
}
/** What is left of an AI's as the call removes it: such words alone, without those that a member made theirs, nor why the
 *  call set it aside itself; `null` where nothing is. Where no word is, it stays without any for whoever may not be told
 *  all of it, as one whose words are kept from them does, or that it went would tell the two apart. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function restFor(state: State, ctx: CallContext, held: HeldProposal): HeldProposal | null {
  const { aside, how, proposal } = held;
  const at = (beside: readonly string[]) => ({ whole: [], beside });
  const every = [...FOLLOW_FREE_WORDS.whole, ...FOLLOW_FREE_WORDS.beside];
  const made = how as Uptake<C.FollowProposal> | null;
  const theirs = made === null ? [] : every.filter((one) => withoutFreeWords(at([one]), proposal, made) === proposal);
  const left = withoutFreeWords(at(theirs), proposal) ?? proposal;
  const rest = { ...held, proposal: left, aside: aside?.by === ctx.caller ? { ...aside, reason: null } : aside };
  return isWordTold(rest) || (!isBare(left) && !readsAllOf(state, ctx, held)) ? rest : null;
}
/** Whether any word stands in a proposal as it is told: what the proposer wrote, or why it was set aside. */
export const isWordTold = ({ aside, proposal }: HeldProposal): boolean =>
  withoutFreeWords<JsonValue>(FOLLOW_FREE_WORDS, proposal) !== proposal || (aside?.reason ?? null) !== null;

/** What is left of a proposal once the AI's words are gone that no member made theirs, and why it was set aside: the very
 *  same where there are none, `null` where nothing is. */
// canon:2fvj3r — Expunging
export function leftOf(held: HeldProposal): HeldProposal | null {
  const { aside, how } = held;
  const proposal = withoutFreeWords<C.FollowProposal>(
    FOLLOW_FREE_WORDS,
    held.proposal,
    how as Uptake<C.FollowProposal>,
  );
  if (proposal === null) return null;
  if (proposal === held.proposal && (aside?.reason ?? null) === null) return held;
  return { ...held, proposal, aside: aside === null ? null : { ...aside, reason: null } };
}
/** Whether whoever sees what a proposal names is told some word of it, whatever its run had read. */
export function isToldToAll(held: HeldProposal): boolean {
  const left = held.machine ? leftOf(held) : held;
  return left !== null && isWordTold(left);
}

// ---- whose the words are, once one was taken up ----

/** Where words may stand, each by the field of the subject that it is in, but for `why`. */
const FIELDS = ["address", "identifier", "key", "listings", "under", "why"] as const;
type Field = (typeof FIELDS)[number];
const wordsAt = ({ subject, why }: C.FollowProposal, field: Field): JsonValue =>
  field === "why" ? why : ((subject as Readonly<Record<string, JsonValue>>)[field] ?? null);

/** Which of the words proposed whoever took them up was told and left as they were, as the row of that keeps it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function theirsIn(
  held: C.FollowProposal,
  told: C.FollowProposal,
  taken: Uptake<C.FollowProposal>,
): string | null {
  if (taken.uptake === "as_proposed") return null;
  const same = (one: C.FollowProposal, field: Field) =>
    canonicalJson(wordsAt(one, field)) === canonicalJson(wordsAt(held, field));
  return JSON.stringify(FIELDS.filter((field) => same(told, field) && same(taken.content, field)));
}
/** How it was taken up, by what its row keeps, `null` while it wasn't: with nothing in the place of each text that the
 *  member changed. Of one from before that was kept every word counts as changed. */
export function howTaken(held: C.FollowProposal, uptake: unknown, theirs: unknown): Uptake<JsonValue> | null {
  if (uptake == null) return null;
  if (uptake === "as_proposed") return { uptake };
  const left = theirs == null ? [] : (JSON.parse(String(theirs)) as readonly string[]);
  const subject = Object.fromEntries(
    FIELDS.filter((field) => field !== "why" && left.includes(field)).map((field) => [field, wordsAt(held, field)]),
  );
  const content = { subject, why: left.includes("why") ? held.why : null };
  return { uptake: uptake === "own_words" ? "own_words" : "edited", content };
}
