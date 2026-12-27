// The words of a conclusion that say whether somebody followed a rule, which no member says: what a version tells of
// itself, and what a conclusion is refused for.

import { accusingUnlessGiven } from "@civicsmith/found-rule-questions";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import type { HeldBasis, HeldVersion } from "@civicsmith/slice-question-keeping";
import { wordsCited } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { type State, seenIn } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** What a version says that is judged. */
type Saying = Pick<HeldVersion, "claim"> & HeldBasis;
type Judged = { readonly in: C.AccusingIn; readonly text: string; readonly isShown: boolean };
type Found = { readonly in: C.AccusingIn; readonly words: string; readonly isShown: boolean };

/** The claim, and each set of reasons with its name and its statement; a set whose legs are all withheld from the call is
 *  withheld with them, as a basis is read. */
function sayingsOf({ claim, grounds }: Saying, seen: HeldBasis["legs"]): readonly Judged[] {
  return [
    ...(claim === null ? [] : [{ in: "claim" as const, text: claim, isShown: true }]),
    ...grounds.flatMap(({ label, statement }) => {
      const isShown = seen.some((leg) => leg.ground === label);
      return [label, ...(statement === null ? [] : [statement])].map((text) => ({
        ...{ in: "reasons" as const, text, isShown },
      }));
    }),
  ];
}
/** Every stretch that accuses, in the order of the texts. A quotation is spared where its words stand in what the call may
 *  read of what a leg cites. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
function accusingIn(state: State, ctx: CallContext, version: Saying, more: readonly Judged[]): readonly Found[] {
  const seen = seenIn(state, ctx, version.legs);
  let cited: readonly string[] | null = null;
  const given = () => {
    cited ??= wordsCited(
      state.given.reading,
      ctx,
      seen.map(({ target }) => target),
    );
    return cited;
  };
  const place = state.given.jurisdiction();
  return [...sayingsOf(version, seen), ...more].flatMap(({ text, ...where }) =>
    (accusingUnlessGiven(text, place, given) ?? []).map(({ words }) => ({ ...where, words })),
  );
}

/** The words of a version for which nobody can conclude on it, of those the call may read. */
export const accusesOf = (state: State, ctx: CallContext, version: Saying): C.VersionListed["accuses"] =>
  accusingIn(state, ctx, version, []).flatMap(({ in: within, words, isShown }) =>
    isShown && (within === "claim" || within === "reasons") ? [{ in: within, words }] : [],
  );

/** Whether a version, and what a member says as they conclude on it, may stand in a conclusion. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export function wordsJudged(state: State, ctx: CallContext, version: Saying, { falsifier, beside }: C.ConclusionWords) {
  const found = accusingIn(state, ctx, version, [
    ...(falsifier === null ? [] : [{ in: "falsifier" as const, text: falsifier, isShown: true }]),
    ...beside.map((text) => ({ in: "beside" as const, text, isShown: true })),
  ]);
  if (found.length === 0) return accept(true as const);
  const facts = found
    .filter(({ isShown }) => isShown)
    .flatMap(({ in: within, words }): readonly RefusalFact[] => [
      { name: "in", code: within, owner: PACKAGE_NAME },
      { name: "words", value: words },
    ]);
  return refuse("words_accuse", { facts });
}
