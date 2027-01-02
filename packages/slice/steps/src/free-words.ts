// Where an AI's own words stand in a step that it proposes, what a call is told of them, whose they are once a member took
// one up, and what is left of them once something that the AI's run had read is expunged.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHoldOf, sql, tombstonesFor } from "@civicsmith/kernel-store";
import {
  askedToForget,
  freeWordsOf,
  type LeftWordsTaker,
  proposalsTold,
  type SetAside,
  type Uptake,
  type WordsForgetter,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { clear, keepHold } from "./expunge.ts";
import { accept, must } from "./outcome.ts";
import { type Proposal, proposalOf, seesNamed } from "./proposals.ts";
import type { Eyes } from "./sight.ts";
import { ITSELF, runIn, type StepsState } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { json, plain } from "./values.ts";

/** What is to be done is the step itself, and why stands beside. A step or a question named is looked up as it is sent, and
 *  so is the place. */
// canon:3c03sk — Proposal
export const STEP_FREE_WORDS: typeof C.STEP_FREE_WORDS = freeWordsOf<C.StepProposal>({
  work: "whole",
  why: "beside",
  propose: null,
  step: null,
  question: null,
  "place.on": null,
  "place.project": null,
  "place.questions.*": null,
});

const PLACES = ["work", "why"] as const;
const textOfIt = (proposal: C.StepProposal, place: (typeof PLACES)[number]): string | null =>
  place === "why" ? proposal.why : proposal.propose === "step" ? proposal.work : null;
/** Which of the words proposed a member who takes one up was told and leaves as they were, as its row keeps it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const theirsIn = (held: C.StepProposal, told: C.StepProposal, content: C.StepProposal): string =>
  canonicalJson(
    PLACES.filter((place) => {
      const words = textOfIt(held, place);
      return textOfIt(told, place) === words && textOfIt(content, place) === words;
    }),
  );
/** How one was taken up, by what its row keeps, `null` while it wasn't: with nothing in the place of each text that isn't
 *  the member's. In one from before that was kept every word of an edit counts as changed. */
function howTaken({ content, uptake, theirs }: Proposal): Uptake<JsonValue> | null {
  if (uptake === null) return null;
  if (theirs === null && uptake === "as_proposed") return { uptake };
  const left = theirs === null ? [] : json<readonly string[]>(theirs);
  const stays = (place: (typeof PLACES)[number]) => (left.includes(place) ? textOfIt(content, place) : null);
  const says = { why: stays("why"), ...(content.propose === "step" && { work: stays("work") }) };
  return { uptake: uptake === "own_words" ? "own_words" : "edited", content: says };
}

/** That a member took it up in an edit, as a call is told it that may not see what that names: no word of it is theirs. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };

/** What tells each proposal of one answer to a call that may see what it names: `null` where it is an AI's own words and
 *  the call may not see all that these rest on, and to it there is none; else without why it was proposed, and without why
 *  another member set it aside. What a member left as it was in an edit is theirs only to whoever sees all that this
 *  names. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(eyes: Eyes): (one: Proposal) => Proposal | null {
  const { state, ctx } = eyes;
  const tells = proposalsTold(state.given.work, ctx, STEP_FREE_WORDS);
  return (one) => {
    const { by, machine, at, content, reason, asideBy } = one;
    const aside: SetAside | null = asideBy === null ? null : { ...asideBy, reason };
    const how = howTaken(one);
    const taken = how === null || one.made === null || seesNamed(eyes, one.made) ? how : UNTOLD;
    const told = tells({ by, machine, at }, { proposal: plain(content), aside }, taken);
    return told === null
      ? null
      : { ...one, content: told.proposal as unknown as C.StepProposal, reason: told.aside?.reason ?? null };
  };
}
/** Whether a call that was told of a proposal was told any word of it that an expunging would remove. */
export const isWordTold = ({ content, reason }: Proposal): boolean =>
  content.propose === "step" || content.why !== "" || reason !== null;

const ANY_WHY = { proposal: { why: "any" } };
/** Whether a call may be told whatever words a proposal holds. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const readsAllOf = (state: StepsState, ctx: CallContext, { by, machine, at }: Proposal): boolean =>
  proposalsTold(state.given.work, ctx, STEP_FREE_WORDS)({ by, machine, at }, ANY_WHY) === ANY_WHY;
/** What rests on what an AI's run had read beside the work itself: why it was proposed, but where a member made that
 *  theirs, and why it was set aside; `null` where neither stands. */
export function restOf(one: Proposal): { readonly why: string; readonly reason: string | null } | null {
  if (!one.machine) return null;
  const how = howTaken(one);
  const isTheirs =
    how !== null &&
    (how.uptake === "as_proposed" || (how.content as { readonly why?: unknown }).why === one.content.why);
  const why = isTheirs ? "" : one.content.why;
  return why === "" && one.reason === null ? null : { why, reason: one.reason };
}

/** Removes for good the AI's own words of all that one run proposed from an instant on, by the hold's answer for the
 *  whole team, since what they rest on is another thing than the step: one that nobody took up goes whole, where it is a
 *  step, and else why; of one taken up, what no member made theirs; and why it was set aside. By whom and when stay, and
 *  so does the step that it became. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetStepWords =
  (state: StepsState): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: member } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
      state.transact(null, (tx) => {
        let went = false;
        for (const row of runIn(
          tx,
          sql`SELECT p.*, w.work, w.why, w.reason FROM ${PROPOSAL} p JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.by_actor = ${by} AND p.machine = 1 AND p.at >= ${from} ORDER BY p.n`,
        )) {
          // Of one whose work went with the step's words a hold kept the rest, which goes now.
          const isGone = row.gone === 1;
          const one = proposalOf(row);
          const { proposal, content, reason } = one;
          const left = isGone ? null : withoutFreeWords(STEP_FREE_WORDS, plain(content), howTaken(one));
          if (left === plain(content) && reason === null) continue;
          const cleared = clear({ tx, by: member, ground, hold }, PROPOSAL_WORDS, { proposal });
          if (!cleared.ok) return cleared;
          if (left === null) runIn(tx, sql`UPDATE ${PROPOSAL} SET gone = 1 WHERE proposal = ${proposal}`);
          else {
            const says = left as unknown as C.StepProposal;
            runIn(
              tx,
              sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, bundle, work, why) VALUES (${proposal}, ${row.bundle ?? null}, ${textOfIt(says, "work")}, ${says.why})`,
            );
          }
          keepHold(state, tx, member, { step: null, bundle: null }, ground, hold);
          went = true;
        }
        return accept(went);
      }),
    );
  };

/** Takes for good what a hold kept of an AI's words beneath a step's, as somebody removed those, once no hold stands: in
 *  the name of whoever did, by the last tombstone. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const takeLeftWords =
  (state: StepsState): LeftWordsTaker =>
  (hold, most) => {
    const left = state.rows(
      sql`SELECT w.proposal FROM ${PROPOSAL_WORDS} w JOIN ${PROPOSAL} p ON p.proposal = w.proposal WHERE p.gone = 1 ORDER BY p.n LIMIT ${most}`,
    );
    if (left.length === 0) return 0;
    state.write(null, (tx) => {
      for (const row of left) {
        const key = { proposal: String(row.proposal) };
        const { tombstones } = must(tombstonesFor(state.given.store, PROPOSAL_WORDS, key, 0, 1000), "the tombstones");
        const by = tombstones.at(-1)?.by ?? ITSELF;
        must(clear({ tx, by, ground: { ground: "confidential" }, hold }, PROPOSAL_WORDS, key), "what a hold had kept");
      }
    });
    return left.length;
  };
