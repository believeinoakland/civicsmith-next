// Where an AI's own words stand in an account that it suggests, what a call is told of one, and what goes once something
// that the AI's run had read is expunged.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHoldOf,
  expunge,
  type Row,
  sql,
  type Transaction,
  tombstonesFor,
} from "@civicsmith/kernel-store";
import {
  askedToForget,
  freeWordsOf,
  type LeftWordsTaker,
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
import { forgetSaidOf, keepUnderHold } from "./said.ts";
import { ITSELF, runIn, type State } from "./state.ts";
import { lineOf, rowsOf, type Suggested } from "./suggested.ts";
import { SUGGESTED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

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
 *  may quote them. One that is left (`isLeft`) is there only for whoever may see all that its words rest on. */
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
    if (one.isLeft === true && !readsAllOf(state, ctx, one)) return null;
    const told = tells({ by, machine, at }, { proposal: plain(sent), aside }, takenHow(question, one, notesSeen));
    return told === null ? null : { ...withWords(one, told.proposal), aside: told.aside };
  };
}

const ANY_NOTE = { proposal: { legs: [{ note: "any" }] } };
/** Whether a call may be told whatever words an account holds. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const readsAllOf = (state: State, ctx: CallContext, { by, machine, at }: Suggested): boolean =>
  proposalsTold(state.given.work, ctx, VERSION_FREE_WORDS)({ by, machine, at }, ANY_NOTE) === ANY_NOTE;

const everyNote = (legs: readonly HeldLeg[]) => legs.map(({ note }) => note);
const EVERY_PLACE = [...VERSION_FREE_WORDS.whole, ...VERSION_FREE_WORDS.beside];
/** An account without the words that a member made theirs by the version it became, or without those of its notes alone:
 *  the very same where none is a member's, and `null` where nothing is the AI's own and nobody said why it was set aside. */
export function ofTheAi(question: HeldQuestion, one: Suggested, isNotesAlone = false): Suggested | null {
  const made = takenHow(question, one, everyNote);
  const sent = plain(one.sent);
  const isAnyLeft = withoutFreeWords(VERSION_FREE_WORDS, sent, made) !== sent || (one.aside?.reason ?? null) !== null;
  if (!one.machine || !isAnyLeft) return null;
  const at = (beside: readonly string[]) => ({ whole: [], beside });
  const places = isNotesAlone ? VERSION_FREE_WORDS.beside : EVERY_PLACE;
  const theirs = made === null ? [] : places.filter((place) => withoutFreeWords(at([place]), sent, made) === sent);
  const left = withoutFreeWords(at(theirs), sent) ?? sent;
  if (left === sent) return one;
  const { name, description, claim } = left as unknown as C.VersionProposal;
  return { ...withWords(one, left), name, description, claim };
}
/** Writes the row of an account again, once it was expunged, with what is left of its words. */
export function putAgain(tx: Transaction, row: Row, { proposal, sent, aside, taken, ...one }: Suggested): void {
  const { name, description, claim, derivedFrom, drafted, legs, isLeft } = one;
  const account = JSON.stringify({ name, description, claim, derivedFrom, drafted, legs, isLeft });
  const { n, question, request, run, over_project, held_to, by_actor, at } = row;
  const { aside_by, aside_at } = row;
  runIn(
    tx,
    sql`INSERT INTO ${SUGGESTED} (n, proposal, question, request, run, over_project, held_to, by_actor, machine, at, sent, account, aside_by, aside_at, aside_reason, taken_by, taken_at) VALUES (${n ?? null}, ${proposal}, ${question ?? null}, ${request ?? null}, ${run ?? null}, ${over_project ?? null}, ${held_to ?? null}, ${by_actor ?? null}, 1, ${at ?? null}, ${JSON.stringify(sent)}, ${account}, ${aside_by ?? null}, ${aside_at ?? null}, ${aside?.reason ?? null}, ${taken?.by ?? null}, ${taken?.at ?? null})`,
  );
}

/** Removes for good the AI's own words of all that one run suggested from an instant on, by the hold's answer for the
 *  whole team, since what they rest on is another thing than the question: an account that nobody took up goes whole,
 *  with what owners said of it; of one taken up, what a member made theirs stays, and why it was set aside goes. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetVersionWords =
  (state: State): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: member } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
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
            question.ok ? takenHow(question.value, one, everyNote) : null,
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
          // Of one that is left all else was a member's, who removed it.
          if (left === null || row === undefined || one.isLeft === true) {
            forgetSaidOf(tx, proposal);
            suggestionGone(state.given.writing, tx, id, proposal, lineOf(state, one).limited);
          } else {
            putAgain(tx, row, { ...withWords(one, left), aside: aside && { ...aside, reason: null } });
          }
          went.add(id);
        }
        // Told as an expunging of the question's is, once for each.
        for (const id of went) keepUnderHold(tx, state.instant(), id, { ground, by: member, hold, isOfRuns: true });
        return accept(went.size > 0);
      }),
    );
  };

/** Whose act left an account so, by the tombstone it has of that; this package's own name for one left before each had
 *  one. */
function leftBy(state: State, proposal: string): Actor {
  let by: Actor = ITSELF;
  for (let after = 0; ; ) {
    const { tombstones, next } = must(
      tombstonesFor(state.given.store, SUGGESTED, { proposal }, after, 200),
      "an account's tombstones",
    );
    by = tombstones.findLast(({ ground }) => ground.ground === "confidential")?.by ?? by;
    if (tombstones.length < 200) return by;
    after = next;
  }
}
/** Takes for good the accounts that a hold alone kept (`isLeft`), whole: of one of which a version was made since, that
 *  version holds what a member made theirs. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const takeLeftWords =
  (state: State): LeftWordsTaker =>
  (hold, most) => {
    const left = sql`SELECT * FROM ${SUGGESTED} WHERE json_extract(account, '$.isLeft') = 1 ORDER BY n LIMIT ${most}`;
    if (state.rows(left).length === 0) return 0;
    const taken = state.transact(null, (tx) => {
      const ones = rowsOf(tx, left);
      for (const one of ones) {
        const { proposal, question } = one;
        const by = leftBy(state, proposal);
        must(expunge(tx, SUGGESTED, { proposal, question }, { ground: "confidential" }, by, hold), "what a hold kept");
        forgetSaidOf(tx, proposal);
        suggestionGone(state.given.writing, tx, question, proposal, lineOf(state, one).limited);
      }
      return accept(ones.length);
    });
    return must(taken, "a transaction");
  };
