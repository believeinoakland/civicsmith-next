// Where an AI's own words stand in a hypothesis that it proposes, what a call is told of them, whose they are once a member
// took one up, and which of them go once something that the AI's run had read is expunged.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { freeWordsOf, proposalsTold, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { Decided } from "./proposals.ts";
import type { State } from "./state.ts";
import { ACT, WORDS } from "./tables.ts";

/** What it supposes is what is proposed; how it was worked out, and what each thing contributes to that, stand beside. The
 *  question and what it names are held by the record. */
// canon:3c03sk — Proposal
export const HYPOTHESIS_FREE_WORDS: typeof C.HYPOTHESIS_FREE_WORDS = freeWordsOf<C.HypothesisProposal>({
  statement: "whole",
  how: "beside",
  "from.*.contributes": "beside",
  question: null,
  project: null,
  kind: null,
  "joins.from.record": null,
  "joins.from.piece.document": null,
  "joins.from.piece.address": null,
  "joins.to.record": null,
  "joins.to.piece.document": null,
  "joins.to.piece.address": null,
  "about.*.record": null,
  "about.*.piece.document": null,
  "about.*.piece.address": null,
  "from.*.matter.record": null,
  "from.*.matter.piece.document": null,
  "from.*.matter.piece.address": null,
});

/** The texts of a proposal by their parts (`PROPOSAL` of `tables.ts`). */
type Texts = ReadonlyMap<string, string>;
export const asideOf = (n: number): string => `aside/${n}`;
const isContribution = (part: string): boolean => part.startsWith("contributes/");
/** What stands for a statement that was expunged, so that whether there was one is told to nobody who couldn't be told
 *  it. */
const GONE = "gone";
const saidIn = (words: Texts) => ({
  statement: words.get("statement") ?? GONE,
  how: words.get("how") ?? "",
  from: [...words].flatMap(([part, contributes]) => (isContribution(part) ? [{ contributes }] : [])),
});
/** How a proposal was taken up, by some decisions on it; `null` where it wasn't by any of them. In an edit nothing but the
 *  statement can be left as it was, which is told by what the hypothesis said as it was held; once that was expunged, it
 *  counts as changed. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function howTaken(state: State, decided: readonly Decided[], words: Texts): Uptake<JsonValue> | null {
  const taken = decided.filter(({ did }) => did === "taken_up");
  if (taken.length === 0) return null;
  if (taken.some(({ uptake }) => uptake === "as_proposed")) return { uptake: "as_proposed" };
  const statement = words.get("statement") ?? null;
  const isLeft = taken.some(({ hypothesis }) =>
    state
      .rows(
        sql`SELECT w.words FROM ${ACT} a JOIN ${WORDS} w ON w.owner = a.act AND w.part = 'statement' WHERE a.hypothesis = ${hypothesis} AND a.did = 'held'`,
      )
      .some((row) => row.words === statement),
  );
  return { uptake: "edited", content: isLeft ? { statement } : null };
}

type ProposalWords = {
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly words: Texts;
  /** What was decided of it that the call may see, and of its being taken up that alone by which the call is
   *  told what the member made theirs. */
  readonly decided: readonly Decided[];
};
/** What tells the texts of each proposal of one answer to a call that may see what it names, once they were expunged too:
 *  `null` where the statement is an AI's own and the call may not see all that it rests on, and to it there is no such
 *  proposal; else all of them, or, where the call may not see all of that, those that a member made theirs, and of why it
 *  was set aside the call's own words alone. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: State, ctx: CallContext): (one: ProposalWords) => Texts | null {
  const tells = proposalsTold(state.given.work, ctx, HYPOTHESIS_FREE_WORDS);
  return ({ by, machine, at, words, decided }) => {
    if (!machine) return words;
    const said = { proposal: saidIn(words) };
    const told = tells({ by, machine, at }, said, howTaken(state, decided, words));
    if (told === null || told === said) return told === null ? null : words;
    const others = new Set(
      decided.flatMap((one) => (one.did === "set_aside" && one.by !== ctx.caller ? [asideOf(one.n)] : [])),
    );
    const isTold = (part: string): boolean =>
      told.proposal === said.proposal || !(part === "how" || isContribution(part));
    return new Map([...words].filter(([part]) => isTold(part) && !others.has(part)));
  };
}

/** Whether a call may be told whatever words a proposal of an AI's holds, or held. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function readsAllOf(state: State, ctx: CallContext, { by, at }: Pick<ProposalWords, "by" | "at">): boolean {
  const tells = proposalsTold(state.given.work, ctx, HYPOTHESIS_FREE_WORDS);
  return tells({ by, machine: true, at }, { proposal: { statement: GONE } }) !== null;
}

/** The parts of a proposal of an AI's, by all that was decided of it, that go once something its run had read is expunged:
 *  every text that no member made theirs, and why it was set aside. */
// canon:2fvj3r — Expunging
export function partsForgotten(state: State, decided: readonly Decided[], words: Texts): readonly string[] {
  const said = saidIn(words);
  const left = withoutFreeWords<JsonValue>(HYPOTHESIS_FREE_WORDS, said, howTaken(state, decided, words));
  if (left === null) return [...words.keys()];
  return [...words.keys()].filter(
    (part) => part.startsWith("aside/") || (left !== said && (part === "how" || isContribution(part))),
  );
}
