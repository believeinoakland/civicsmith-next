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
type Legs = HeldBasis["legs"];
type Judged = { readonly in: C.AccusingIn; readonly text: string };
type Found = { readonly in: C.AccusingIn; readonly words: string };

/** The claim, and each set of reasons with its name and its statement: `shown`, what the call reads of them, and
 *  `withheld`, a set whose legs are all kept from it, as a basis is read. */
function sayingsOf({ claim, grounds }: Saying, seen: Legs): Readonly<Record<"shown" | "withheld", readonly Judged[]>> {
  const said = (sets: HeldBasis["grounds"]): readonly Judged[] =>
    sets.flatMap(({ label, statement }) =>
      [label, ...(statement === null ? [] : [statement])].map((text) => ({ in: "reasons" as const, text })),
    );
  const isShown = ({ label }: HeldBasis["grounds"][number]): boolean => seen.some((leg) => leg.ground === label);
  return {
    shown: [...(claim === null ? [] : [{ in: "claim" as const, text: claim }]), ...said(grounds.filter(isShown))],
    withheld: said(grounds.filter((one) => !isShown(one))),
  };
}
/** Every stretch of texts that accuses, in their order. A quotation is spared where its words stand in what the context
 *  given may read of what these legs cite. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
function accusingIn(state: State, ctx: CallContext, legs: Legs, texts: readonly Judged[]): readonly Found[] {
  let cited: readonly string[] | null = null;
  const given = () => {
    cited ??= wordsCited(
      state.given.reading,
      ctx,
      legs.map(({ target }) => target),
    );
    return cited;
  };
  const place = state.given.jurisdiction();
  return texts.flatMap(({ in: within, text }) =>
    (accusingUnlessGiven(text, place, given) ?? []).map(({ words }) => ({ in: within, words })),
  );
}

/** The words of a version for which nobody can conclude on it, of those the call may read. */
export function accusesOf(state: State, ctx: CallContext, version: Saying): C.VersionListed["accuses"] {
  const seen = seenIn(state, ctx, version.legs);
  return accusingIn(state, ctx, seen, sayingsOf(version, seen).shown).flatMap(({ in: within, words }) =>
    within === "claim" || within === "reasons" ? [{ in: within, words }] : [],
  );
}

/** Whether a version, and what a member says as they conclude on it, may stand in a conclusion. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export function wordsJudged(state: State, ctx: CallContext, version: Saying, { falsifier, beside }: C.ConclusionWords) {
  const seen = seenIn(state, ctx, version.legs);
  const { shown, withheld } = sayingsOf(version, seen);
  const found = accusingIn(state, ctx, seen, [
    ...shown,
    ...(falsifier === null ? [] : [{ in: "falsifier" as const, text: falsifier }]),
    ...beside.map((text) => ({ in: "beside" as const, text })),
  ]);
  if (found.length > 0)
    return refuse("words_accuse", {
      facts: found.flatMap(({ in: within, words }): readonly RefusalFact[] => [
        { name: "in", code: within, owner: PACKAGE_NAME },
        { name: "words", value: words },
      ]),
    });
  // What is withheld is judged by the legs that are withheld too. By what the caller sees, a true quotation in it would stop
  // them, and tell them what the thing withheld says; and by both, they could narrow a leg they see, conclude again, and
  // find out from the two answers what is quoted.
  const unseen = version.legs.filter((leg) => !seen.includes(leg));
  return accusingIn(state, state.given.whole(), unseen, withheld).length > 0
    ? refuse("reasons_withheld", { facts: [] })
    : accept(true as const);
}
