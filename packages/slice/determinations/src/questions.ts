// The questions of the findings of ours that a determination rests on: what is pinned of each at a look, and what of it is
// told as moved since to whoever asks. That is the causes that its owner answers this very call with, by name: no other
// caller's reading, the scheduler's neither, is asked beside it. A look settles those that its member was told, and no
// other.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { questionOf } from "@civicsmith/slice-inquiry";
import { type Cause, causesOnEach, causesStanding } from "@civicsmith/slice-reevaluation";
import type { Eyes } from "./eyes.ts";
import { idOf, type State } from "./state.ts";

/** What is pinned: the conclusion the question stood on, `null` for none; when it was pinned first, which no look moves;
 *  and by name, the causes that stood then, and those that members were told of since and settled. */
export type QuestionPin = {
  readonly concluded: string | null;
  readonly from: Instant;
  readonly settled: readonly string[];
};

/** The conclusion a question stands on, or `null` while it stands on none: one reopened and concluded anew stands on
 *  another. */
export function conclusionNow(state: State, question: string): string | null {
  const read = questionOf(state.given.inquiries, state.given.whole(), question);
  if (!read.ok || read.value.state !== "concluded" || read.value.conclusion === null) return null;
  const { version, digest, at } = read.value.conclusion;
  return canonicalJson([version, digest, at]);
}

/** The causes that a call reads now of each question, by its id. */
export type CausesRead = ReadonlyMap<string, readonly Cause[]>;
/** Asks them in one reading, each question once, however many determinations rest on it: a list asks for its whole page,
 *  and by it all the rest is then told as it stands at one moment. */
export async function causesRead(state: State, ctx: CallContext, questions: Iterable<string>): Promise<CausesRead> {
  const asked = [...new Set(questions)];
  if (asked.length === 0) return new Map();
  const each = await causesOnEach(state.given.reevaluating, ctx, asked.map(idOf));
  return new Map(asked.map((question, n) => [question, each[n]?.causes ?? []]));
}
/** The name by which a cause is settled for one member alone. */
const alone = (ctx: CallContext, cause: string): string => `${cause} ${ctx.caller}`;
/** Those of the causes a call reads that it is told of: whatever nobody settled for it. A flag on another team's edition
 *  is in no reading of the whole record's, so one that stood as the question was pinned is told by its own date. */
const toldOf = (ctx: CallContext, own: readonly Cause[], { from, settled }: QuestionPin): readonly Cause[] =>
  own.filter(
    ({ cause, why, since }) =>
      !settled.includes(cause) &&
      !settled.includes(alone(ctx, cause)) &&
      !(why === "flagged" && since !== null && Date.parse(since) < Date.parse(from)),
  );

/** Of each question by its id, the names of the causes that a call is told of; none of one it may not see. */
export type UnderQuestions = ReadonlyMap<string, readonly string[]>;
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function underQuestions(eyes: Eyes, pins: ReadonlyMap<string, QuestionPin>, read: CausesRead): UnderQuestions {
  const told = ([question, pin]: readonly [string, QuestionPin]) =>
    eyes.sees(question) ? toldOf(eyes.ctx, read.get(question) ?? [], pin).map(({ cause }) => cause) : [];
  return new Map([...pins].map((one) => [one[0], told(one)]));
}
/** Whether a finding of ours is no longer concluded as it was, for whoever sees it. */
export const isReopened = (eyes: Eyes, question: string, { concluded }: QuestionPin): boolean =>
  concluded !== null && conclusionNow(eyes.state, question) !== concluded && eyes.sees(question);

type Taken = {
  readonly was: QuestionPin | null;
  readonly now: Omit<QuestionPin, "concluded">;
  readonly told: readonly string[];
};
/** What only waiting tells of the questions that an act is to pin: of one pinned before, what its member is told; of
 *  one newly named, all that stands under it, since nothing of that moved after. What moves while the act waits is in
 *  neither, and so is left to be told. */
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
    const { state, ctx } = eyes;
    const taken = new Map<string, Taken>();
    const asked = [...new Set(questions)];
    const from = state.instant();
    const standing =
      asked.length === 0 ? [] : await causesStanding(state.given.reevaluating, state.given.whole(), asked.map(idOf));
    const read = await causesRead(
      state,
      ctx,
      asked.filter((question) => eyes.sees(question)),
    );
    for (const [n, question] of asked.entries()) {
      const was = pinned(question);
      // Whoever may be told of each: of one that has another id for who sees less of it, both.
      const all: readonly string[] = standing[n] ?? [];
      const own = read.get(question) ?? [];
      const shown = was === null ? own : toldOf(ctx, own, was);
      // Which fall of a strength this is, is told by the letter the call reads. Where the whole record counts none so,
      // the name may come to mean another fall to others, who are still to be told of it.
      const names = shown.map(({ cause, why }) =>
        why === "rests_on_weaker" && !all.includes(cause) ? alone(ctx, cause) : cause,
      );
      const settled = [...new Set([...(was?.settled ?? all), ...names])].sort();
      taken.set(question, {
        was,
        now: { from: was?.from ?? from, settled },
        told: was === null ? [] : shown.map(({ cause }) => cause),
      });
    }
    return new Questions(taken);
  }
  /** What the member is told of those pinned before, as `underQuestions` tells it. */
  under(): UnderQuestions {
    return new Map([...this.#taken].flatMap(([question, { was, told }]) => (was === null ? [] : [[question, told]])));
  }
  /** What is pinned of one by an act, in its transaction. */
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  pinOf(eyes: Eyes, question: string): QuestionPin {
    const taken = this.#taken.get(question);
    if (taken === undefined) throw new TypeError("determinations: a question that was not taken");
    const { was, now } = taken;
    const concluded = conclusionNow(eyes.state, question);
    // That it was reopened, or concluded anew, is left to be told where this member doesn't see it.
    return { concluded: (eyes.sees(question) ? null : was?.concluded) ?? concluded, ...now };
  }
}
