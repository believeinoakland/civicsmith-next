// What the evidence shows of a determination's norms, as `slice/norm-answers` works it out: nothing here works out an
// outcome, or keeps one. How a determination calls an outcome is said here alone.
import type { ListPart, OutcomeKind } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { type ActAndNorm, type NormHeld, type NormRead, normsHeld, normsRead } from "@civicsmith/slice-norm-answers";
import type { NormId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import type { DeterminationKept, NormKept, Pinned } from "./kept.ts";
import { normKey } from "./spelling.ts";
import type { State } from "./state.ts";

/** The act of a determination, in its project. */
export type ActOf = Pick<DeterminationKept, "project" | "event" | "office">;
type Named = Pick<NormKept, "norm" | "portion">;
export const pairOf = ({ project, event, office }: ActOf, { norm, portion }: Named): ActAndNorm => ({
  ...{ project, event, office, norm },
  portion,
});
/** Each of these norms worked out once in a call, and again only if anything was written since. What a call may see is
 *  found again as `seen`, and what is so as `held`: the two never meet. */
const eachOnce = <T>(
  { given }: State,
  within: CallContext | null,
  as: "seen" | "held" | "held whole",
  pairs: readonly ActAndNorm[],
  work: (pair: ActAndNorm) => T,
): readonly T[] =>
  pairs.map((pair) =>
    onceInCall(given.ops, within, `${as} ${canonicalJson(pair as unknown as JsonValue)}`, () => work(pair)),
  );
const readOne =
  ({ given }: State, ctx: CallContext, within: CallContext | null) =>
  (pair: ActAndNorm): NormRead | null => {
    const [read] = normsRead(given.answers, ctx, [pair], within ?? undefined);
    return read?.ok === true ? read.value : null;
  };
const pairsOf = (act: ActOf, norms: readonly Named[]) => norms.map((one) => pairOf(act, one));
/** Each norm as a call reads it, or `null` where the call may not see the act or the norm. Where the whole record is read,
 *  it is found again by the call for which that is. */
export const readFor = (
  state: State,
  ctx: CallContext,
  act: ActOf,
  norms: readonly Named[],
): readonly (NormRead | null)[] =>
  ctx === state.given.whole()
    ? readWhole(state, state.within, act, norms)
    : eachOnce(state, ctx, "seen", pairsOf(act, norms), readOne(state, ctx, null));
/** Each as the whole record reads it, for what is shown to nobody; `within` is the call in which that is asked. */
export const readWhole = (
  state: State,
  within: CallContext | null,
  act: ActOf,
  norms: readonly Named[],
): readonly (NormRead | null)[] =>
  eachOnce(state, within, "held whole", pairsOf(act, norms), readOne(state, state.given.whole(), within));
/** Each as it stands for the project, whoever asks; `null` for one that is held no more. */
export const heldFor = (
  state: State,
  act: ActOf,
  norms: readonly Named[],
  within: CallContext | null,
): readonly (NormHeld | null)[] =>
  eachOnce(
    state,
    within,
    "held",
    pairsOf(act, norms),
    (pair) => normsHeld(state.given.answers, [pair], within)[0] ?? null,
  );
/** What stands for a norm of which the call is told nothing but that something is withheld. */
export const untold = ({ norm, portion }: Named): NormRead => ({
  inForce: null,
  binds: null,
  norm,
  portion,
  reads: null,
  shows: { none: "withheld" },
  dated: null,
  had: [],
  answers: [],
  asked: [],
  removedSince: null,
  list: null,
  withheld: true,
});

// canon:16nmcn — Determination
const CALLED = Object.freeze({
  followed: "compliant",
  not_followed: "noncompliant",
  undetermined: "unclear",
  asked_nothing: null,
  no_measure: null,
} as const satisfies Readonly<Record<OutcomeKind, C.NormOutcome | null>>);
export const calledOf = (reads: OutcomeKind | null): C.NormOutcome | null => (reads === null ? null : CALLED[reads]);
/** How a norm of a determination reads, and by which words it is spoken of, the older ones among them. */
export function spokenOf(shows: OutcomeKind | null, isUndetermined: boolean) {
  const reads = isUndetermined ? ("undetermined" as const) : shows;
  const called = calledOf(reads);
  const determined: C.NormOutcome = calledOf(shows) ?? "unclear";
  const outcome: C.NormShown["outcome"] = isUndetermined ? "undetermined" : (called ?? "unclear");
  return { reads, called, outcome, determined };
}
/** The part of the norm that what is shown of it speaks of; none where it speaks of all of it, or nothing is stated. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partOf = (read: NormRead | undefined): ListPart | null =>
  read !== undefined && "by" in read.shows ? read.shows.part : null;
export const isBroken = (reads: OutcomeKind | null | undefined): boolean => reads === "not_followed";

// ---- what stood at a look ----

/** What is pinned of what the evidence showed: how many outcomes the norm had had by then; the list it was read by; and the
 *  documents that nobody had laid or left out. `told` says whether the member who looked was told all of it. */
export type AnswersPin = {
  readonly had: number;
  readonly list: { readonly list: string; readonly version: number } | null;
  readonly unread: readonly string[];
  readonly told: boolean;
};
const unreadOf = (read: NormRead): readonly string[] =>
  [...new Set(read.answers.flatMap(({ unread }) => unread))].sort();
const listOf = ({ shows }: NormRead): AnswersPin["list"] =>
  "by" in shows ? { list: shows.by.list, version: shows.by.version } : null;
export const answersName = ({ norm, portion }: { readonly norm: NormId; readonly portion: string | null }): string =>
  normKey(norm, portion);
export function answersPinned(state: State, ctx: CallContext, act: ActOf, norms: readonly Named[]): readonly Pinned[] {
  const whole = readWhole(state, ctx, act, norms);
  const own = readFor(state, ctx, act, norms);
  return norms.map((one, at) => {
    const read = whole[at] ?? untold(one);
    const pin: AnswersPin = {
      had: read.had.length,
      list: listOf(read),
      unread: unreadOf(read),
      told: own[at]?.withheld === false,
    };
    return { what: "answers", name: answersName(one), pin: canonicalJson(pin as unknown as JsonValue) };
  });
}
type AnswersStirred = Extract<C.Stirred, "outcome_moved" | "list_corrected" | "held_unread">;
/** What of a norm's answers moved since a look, for a call from which nothing of them is withheld: to any other nothing is
 *  said, or it would learn that something moved which it isn't told of. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function answersStirred(read: NormRead | null, pin: string | null): readonly AnswersStirred[] {
  if (read === null || read.withheld || pin === null) return [];
  const stood = JSON.parse(pin) as AnswersPin;
  const now = listOf(read);
  const isCorrected = stood.list !== null && now?.list === stood.list.list && now.version > stood.list.version;
  return [
    ...(read.had.length > stood.had ? (["outcome_moved"] as const) : []),
    ...(isCorrected ? (["list_corrected"] as const) : []),
    ...(unreadOf(read).some((one) => !stood.unread.includes(one)) ? (["held_unread"] as const) : []),
  ];
}
