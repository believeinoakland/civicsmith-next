// Where an AI's own words stand in what it suggests, what a call is told of them, whose they are once a member took one
// up, and what is left of them once something that the AI's run had read is expunged.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FreeWords, freeWordsOf, proposalsTold, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import type { Held } from "./suggestions.ts";

/** Who somebody is that the case doesn't name is the AI's own word, and what is suggested; why, and a summary, stand
 *  beside it. All else is looked up as it is sent, or is a word of a closed list. */
// canon:3c03sk — Proposal
export const RESPONSE_FREE_WORDS: typeof C.RESPONSE_FREE_WORDS = freeWordsOf<C.ResponseSuggestion>({
  "from.name": "whole",
  "from.who": null,
  why: "beside",
  summary: "beside",
  case: null,
  document: null,
  kind: null,
});
/** The same of one from the subject or a holder, whose name is held to the case, or to the standing given. */
const FROM_NAMED: FreeWords = Object.freeze({ whole: [], beside: RESPONSE_FREE_WORDS.beside });
const freeIn = ({ from }: C.ResponseSuggestion): FreeWords => (from.who === "other" ? RESPONSE_FREE_WORDS : FROM_NAMED);

/** A summary that is a text of nothing is none, whether the AI gave none or the call isn't told it. */
const withoutSilent = (proposal: C.ResponseSuggestion): C.ResponseSuggestion =>
  proposal.summary === "" ? { ...proposal, summary: null } : proposal;

/** What tells each suggestion of one answer to a call that may see what it names: `null` where it is an AI's own words and
 *  the call may not see all that these rest on, and to it there is none; else without those of them that stand beside, and
 *  without why another member set it aside. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: State, ctx: CallContext): (one: Held) => Held | null {
  const { work } = state.given;
  const [any, named] = [proposalsTold(work, ctx, RESPONSE_FREE_WORDS), proposalsTold(work, ctx, FROM_NAMED)];
  return (one) => {
    const { at, by_actor, machine, proposal, how } = one;
    const tells = freeIn(proposal) === FROM_NAMED ? named : any;
    const told = tells({ by: String(by_actor), machine: machine === 1, at }, one, how);
    return told === null ? null : { ...told, proposal: withoutSilent(told.proposal) };
  };
}

/** What is left of a suggestion once the AI's words are gone that no member made theirs: the very same where there are
 *  none, `null` where nothing is. */
// canon:2fvj3r — Expunging
export function leftOf({ proposal, how }: Pick<Held, "proposal" | "how">): C.ResponseSuggestion | null {
  const left = withoutFreeWords<JsonValue>(freeIn(proposal), proposal, how);
  return left === null ? null : withoutSilent(left as unknown as C.ResponseSuggestion);
}

/** Whether a suggestion holds words that rest on what an AI's run had read: its own that no member made theirs, or why it
 *  was set aside. */
export const isResting = (one: Held): boolean =>
  one.machine === 1 && (leftOf(one) !== one.proposal || (one.aside?.reason ?? null) !== null);
const ANY_WORDS = { proposal: { from: { name: "any" } } };
/** Whether a call may be told whatever words a suggestion holds. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const readsAll = (state: State, ctx: CallContext, { by_actor, machine, at }: Held): boolean =>
  proposalsTold(
    state.given.work,
    ctx,
    RESPONSE_FREE_WORDS,
  )({ by: String(by_actor), machine: machine === 1, at }, ANY_WORDS) !== null;

// ---- whose the words are, once one was taken up ----

const PLACES = ["name", "why", "summary"] as const;
type Texts = Readonly<Record<(typeof PLACES)[number], string | null>>;
const textsOf = ({ from, why, summary }: C.ResponseSuggestion): Texts => ({ name: from.name, why, summary });
/** Which of the words suggested a member who took one up left as they were, as the row of that keeps it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function theirsIn(proposal: C.ResponseSuggestion, taken: Uptake<C.ResponseSuggestion>): string | null {
  if (taken.uptake === "as_proposed") return null;
  const [held, made] = [textsOf(proposal), textsOf(taken.content)];
  return canonicalJson(PLACES.filter((place) => held[place] === made[place]));
}
/** How it was taken up, by what its row keeps, `null` while it wasn't: with nothing in the place of each text that the
 *  member changed. Of one from before that was kept every word counts as changed. */
export function howTaken(proposal: C.ResponseSuggestion, uptake: unknown, theirs: unknown): Uptake<JsonValue> | null {
  if (uptake == null) return null;
  if (uptake === "as_proposed") return { uptake };
  const left = theirs == null ? [] : (JSON.parse(String(theirs)) as readonly string[]);
  const { name, why, summary } = textsOf(proposal);
  const stays = (place: string, words: string | null) => (left.includes(place) ? words : null);
  const content = { from: { name: stays("name", name) }, why: stays("why", why), summary: stays("summary", summary) };
  return { uptake: uptake === "own_words" ? "own_words" : "edited", content };
}
/** The words of a suggestion that are the AI's own still, `null` in the place of each that a member made theirs, or that
 *  is held to the case. */
export function ofTheAi({ proposal, how }: Pick<Held, "proposal" | "how">): Texts {
  const held = textsOf(proposal);
  const made = how === null || how.uptake === "as_proposed" ? held : textsOf(how.content as never);
  const its = (place: keyof Texts) => (how !== null && made[place] === held[place] ? null : held[place]);
  return { name: proposal.from.who === "other" ? its("name") : null, why: its("why"), summary: its("summary") };
}
