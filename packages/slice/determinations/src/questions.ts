// The questions of the findings of ours that a determination rests on: what is pinned of each at a look, and whether it
// moved since for whoever asks. What moved under one is told by the causes that its owner answers each caller with, by
// name; and a look settles those that its member was shown, and no other.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { questionOf } from "@civicsmith/slice-inquiry";
import { type Cause, causesOn } from "@civicsmith/slice-reevaluation";
import type { Eyes } from "./eyes.ts";
import { EVER, type Mark, since } from "./moves.ts";
import { idOf, type State } from "./state.ts";

/** What is pinned: the conclusion the question stood on, `null` for none; how far the feed went that tells of what moves
 *  under it; by name, the causes that stood when the determination was made, and those that a look was shown since;
 *  and whether another stands that somebody else was told of. */
export type QuestionPin = {
  readonly concluded: string | null;
  readonly mark: Mark;
  readonly settled: readonly string[];
  readonly isLeft: boolean;
};

/** The conclusion a question stands on, or `null` while it stands on none: one reopened and concluded anew stands on
 *  another. */
export function conclusionNow(state: State, question: string): string | null {
  const read = questionOf(state.given.inquiries, state.given.whole(), question);
  if (!read.ok || read.value.state !== "concluded" || read.value.conclusion === null) return null;
  const { version, digest, at } = read.value.conclusion;
  return canonicalJson([version, digest, at]);
}

/** Whether a cause as one caller reads it is another as the whole record does: whoever sees one side of a conflict alone
 *  reads it under a code of its own, and so under another name. */
const isSame = (own: Cause, whole: Cause): boolean =>
  own.cause === whole.cause ||
  (own.why === `${whole.why}_unseen` &&
    (own.through.length === 0 && whole.through.length === 0
      ? true
      : own.through.some(({ leg }) => whole.through.some((one) => one.leg === leg))));
type Standing = { readonly all: readonly string[]; readonly told: readonly string[] };
/** The causes that stand on a question, by the names the whole record gives them; and those of them that a call is told
 *  of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
async function standingOn({ state, ctx }: Eyes, question: string): Promise<Standing> {
  const read = async (call: typeof ctx): Promise<readonly Cause[]> => {
    const on = await causesOn(state.given.reevaluating, call, idOf(question), null);
    return on.ok ? on.value.causes : [];
  };
  const [all, own] = [await read(state.given.whole()), await read(ctx)];
  const told = all.filter((one) => own.some((its) => isSame(its, one)));
  return { all: all.map(({ cause }) => cause), told: told.map(({ cause }) => cause) };
}
/** How many times the feed told that something moved under it. */
const timesMoved = (state: State, question: string, mark: Mark | typeof EVER): number =>
  since(state, "questions", mark).of(new Set([question])).length;
const isAsked = (state: State, question: string, { mark, isLeft }: QuestionPin): boolean =>
  isLeft || timesMoved(state, question, mark) > 0;

/** Whether a finding of ours is no longer concluded as it was, or something under it moved, as a call may be told: they
 *  may see the question, and not the thing under it. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export async function questionMoved(eyes: Eyes, question: string, stood: QuestionPin): Promise<boolean> {
  const { state } = eyes;
  const isReopened = stood.concluded !== null && conclusionNow(state, question) !== stood.concluded;
  if ((!isReopened && !isAsked(state, question, stood)) || !eyes.sees(question)) return false;
  if (isReopened) return true;
  return (await standingOn(eyes, question)).told.some((one) => !stood.settled.includes(one));
}

type Taken = Pick<QuestionPin, "settled" | "isLeft"> & { readonly was: QuestionPin | null; readonly moved: number };
/** What only waiting tells of the questions that an act is to pin: of one pinned before, what its member is shown; of
 *  one newly named, all that stands under it, since nothing of that moved after. */
export class Questions {
  readonly #taken: ReadonlyMap<string, Taken>;
  private constructor(taken: ReadonlyMap<string, Taken>) {
    this.#taken = taken;
  }
  static async taken(
    eyes: Eyes,
    pinned: (question: string) => QuestionPin | null,
    questions: readonly string[],
  ): Promise<Questions> {
    const { state } = eyes;
    const taken = new Map<string, Taken>();
    for (const question of new Set(questions)) {
      const [was, moved] = [pinned(question), timesMoved(state, question, EVER)];
      if (was !== null && !isAsked(state, question, was)) {
        taken.set(question, { settled: was.settled, isLeft: false, was, moved });
        continue;
      }
      const { all, told } = await standingOn(eyes, question);
      const shown = was === null ? all : eyes.sees(question) ? told : [];
      const settled = all.filter((one) => shown.includes(one) || was?.settled.includes(one) === true);
      taken.set(question, { settled, isLeft: settled.length < all.length, was, moved });
    }
    return new Questions(taken);
  }
  /** What is pinned of one by an act, in its transaction. What moved while the act waited is left to be told. */
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  pinOf(eyes: Eyes, question: string, mark: Mark): QuestionPin {
    const taken = this.#taken.get(question);
    if (taken === undefined) throw new TypeError("determinations: a question that was not taken");
    const { settled, was, moved } = taken;
    const now = conclusionNow(eyes.state, question);
    const isUntold = was !== null && was.concluded !== null && was.concluded !== now && !eyes.sees(question);
    return {
      concluded: isUntold ? was.concluded : now,
      mark,
      settled,
      isLeft: taken.isLeft || timesMoved(eyes.state, question, EVER) !== moved,
    };
  }
}
