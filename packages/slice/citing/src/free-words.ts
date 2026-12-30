// Where an AI's own words stand in an account that it suggests, what a call is told of one, and what goes once something
// that the AI's run had read is expunged.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, expunge, sql } from "@civicsmith/kernel-store";
import {
  freeWordsOf,
  proposalsTold,
  type Uptake,
  type WordsForgetter,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import {
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  suggestionGone,
  targetsSeen,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { forgetSaidOf } from "./said.ts";
import { runIn, type State } from "./state.ts";
import { lineOf, rowsOf, type Suggested } from "./suggested.ts";
import { SUGGESTED, UNDER_HOLD } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** What the account is called, what it is and what it claims are the account itself; the note on a leg stands beside.
 *  What each leg rests on is looked up as it is sent, and so is the version it is derived from. */
// canon:3c03sk — Proposal
export const VERSION_FREE_WORDS: typeof C.VERSION_FREE_WORDS = freeWordsOf<C.VersionProposal>({
  name: "whole",
  description: "whole",
  claim: "whole",
  "legs.*.note": "beside",
  question: null,
  derivedFrom: null,
  "legs.*.rests.document": null,
  "legs.*.rests.place": null,
  "legs.*.rests.target": null,
  "legs.*.role": null,
});

const plain = (sent: C.VersionProposal) => sent as unknown as JsonValue;
/** How a member took an account up, by the version it became, `null` while none has: what they left as it was is theirs. Of
 *  the notes on that version's legs it is those that `notesOn` answers. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takenHow(
  { versions }: HeldQuestion,
  { proposal }: Suggested,
  notesOn: (legs: readonly HeldLeg[]) => readonly (string | null)[],
): Uptake<JsonValue> | null {
  const made = versions.findLast(({ suggested }) => suggested?.proposal === proposal);
  if (made?.suggested == null) return null;
  if (made.suggested.uptake === "as_proposed") return { uptake: "as_proposed" };
  const { name, description, claim, legs } = made;
  return {
    uptake: made.suggested.uptake,
    content: { name, description, claim, legs: notesOn(legs).map((note) => ({ note })) },
  };
}
/** An account with the words that are left of it, a leg's note being none where it is a text of nothing, whether the AI gave
 *  none or the call isn't told it. */
const withWords = (one: Suggested, sent: JsonValue): Suggested => {
  const left = sent as unknown as C.VersionProposal;
  if (left === one.sent && !left.legs.some(({ note }) => note === "")) return one;
  const noteAt = (place: number) => left.legs[place]?.note || null;
  return {
    ...one,
    sent: { ...left, legs: left.legs.map((leg) => ({ ...leg, note: leg.note || null })) },
    legs: one.legs.map((leg, place) => ({ ...leg, note: leg.note === null ? null : noteAt(place) })),
  };
};

/** What tells each account of one answer to a call that sees all it names: `null` where it is an AI's own words and the
 *  call may not see all that these rest on, and to it there is none; and without why another member set it aside, which
 *  may quote them. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(
  state: State,
  ctx: CallContext,
): (question: HeldQuestion, one: Suggested) => Suggested | null {
  const tells = proposalsTold(state.given.work, ctx, VERSION_FREE_WORDS);
  // An edit may rest a leg on what the call may not see: it isn't told that leg of the version, nor the note there.
  const notesSeen = (legs: readonly HeldLeg[]) => {
    const seen = targetsSeen(state.given.held, ctx, legs);
    return legs.map(({ note }, at) => (seen[at] === "seen" ? note : null));
  };
  return (question, one) => {
    const { by, machine, at, sent, aside } = one;
    const told = tells({ by, machine, at }, { proposal: plain(sent), aside }, takenHow(question, one, notesSeen));
    return told === null ? null : { ...withWords(one, told.proposal), aside: told.aside };
  };
}

/** Removes for good the AI's own words of all that one run suggested from an instant on, by the hold's answer for the
 *  whole team, since what they rest on is another thing than the question: an account that nobody took up goes whole,
 *  with what owners said of it; of one taken up, what a member made theirs stays, and why it was set aside goes. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetVersionWords =
  (state: State): WordsForgetter =>
  ({ by, from }, { ground, by: member }) =>
    askHold(state.given.store, { form: "whole" }, (hold) =>
      state.transact(null, (tx) => {
        const went = new Set<string>();
        for (const one of rowsOf(
          tx,
          sql`SELECT * FROM ${SUGGESTED} WHERE by_actor = ${by} AND machine = 1 AND at >= ${from} ORDER BY n`,
        )) {
          const { proposal, question: id, sent, aside } = one;
          const question = heldQuestion(state.given.held, state.given.whole(), id);
          const left = withoutFreeWords(
            VERSION_FREE_WORDS,
            plain(sent),
            question.ok ? takenHow(question.value, one, (legs) => legs.map(({ note }) => note)) : null,
          );
          if (left === plain(sent) && (aside?.reason ?? null) === null) continue;
          const [row] = runIn(tx, sql`SELECT * FROM ${SUGGESTED} WHERE proposal = ${proposal}`);
          const gone = expunge(tx, SUGGESTED, { proposal, question: id }, ground, member, hold);
          if (!gone.ok) {
            const { code } = gone;
            if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown")
              return refuse(code);
            throw new TypeError(`citing: the removal of an AI's words was refused (${code})`);
          }
          if (left === null || row === undefined) {
            forgetSaidOf(tx, proposal);
            suggestionGone(state.given.writing, tx, id, proposal, lineOf(state, one).limited);
          } else {
            const { name, description, claim, derivedFrom, drafted, legs, sent: says } = withWords(one, left);
            const account = JSON.stringify({ name, description, claim, derivedFrom, drafted, legs });
            const { n, request, run, over_project, held_to, at, aside_by, aside_at, taken_by, taken_at } = row;
            runIn(
              tx,
              sql`INSERT INTO ${SUGGESTED} (n, proposal, question, request, run, over_project, held_to, by_actor, machine, at, sent, account, aside_by, aside_at, taken_by, taken_at) VALUES (${n ?? null}, ${proposal}, ${id}, ${request ?? null}, ${run ?? null}, ${over_project ?? null}, ${held_to ?? null}, ${by}, 1, ${at ?? null}, ${JSON.stringify(says)}, ${account}, ${aside_by ?? null}, ${aside_at ?? null}, ${taken_by ?? null}, ${taken_at ?? null})`,
            );
          }
          went.add(id);
        }
        // Told as an expunging of the question's is, once for each.
        if (hold.stands !== false)
          for (const id of went)
            runIn(
              tx,
              sql`INSERT INTO ${UNDER_HOLD} (question, ground, by_actor, at, hold) VALUES (${id}, ${ground.ground}, ${member}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
            );
        return accept(went.size > 0);
      }),
    );
