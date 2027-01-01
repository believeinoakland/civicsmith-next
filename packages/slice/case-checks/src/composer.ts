// The composer that `slice/review-copies` is given: what a draft's case would state, and what is missing.
import { UNREAD_AS, WANTED_AS } from "@civicsmith/slice-case-check-forms";
import { nameFinder } from "@civicsmith/slice-case-drafts";
import { COVER_MARK, type Composed, type DraftComposer } from "@civicsmith/slice-review-copies";
import { eventKnownAs } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { findingKey } from "./chain.ts";
import { composeCase, compositionOf, editionOf } from "./compose.ts";
import { copyWent, coveredByForm, goneCited, mayShowCited, restsMade, seesCited, standsStill } from "./copied.ts";
import { copyMoveTold } from "./copy-moved.ts";
import { judgeCase } from "./judge.ts";
import { isSignedAccount, mayNotName } from "./persons.ts";
import type { State } from "./state.ts";
import { NOWHERE } from "./texts.ts";
import { Telling } from "./told-as.ts";
import { accept, isObject, orElse, refuse } from "./values.ts";

export const composerOf = (state: State): DraftComposer => ({
  compose: async (ctx, draft, checked) => {
    const checking = state as unknown as C.Checking;
    const made = await composeCase(checking, ctx, {
      draft,
      opens: "closed",
      as: editionOf(draft),
      attested: null,
      at: state.instant(),
    });
    if (!made.ok) return refuse(made.code === "case_too_large" ? "composed_too_large" : "not_composed");
    const judged = await judgeCase(checking, ctx, made.value);
    if (!judged.ok) return refuse("not_composed");
    if (checked !== undefined) {
      const answer = orElse(() => state.draftCheck?.(ctx, made.value, judged.value) ?? null, null);
      if (answer !== null) checked(answer);
    }
    const missing = missingOf(made.value, judged.value);
    const { cites, absent } = made.value;
    const { making } = compositionOf(made.value);
    const evidence = namesCut(making.telling, coveredByForm(making, made.value.evidence));
    return accept({ evidence, cites, missing, absent, rests: restsMade(state, made.value, making) });
  },
  // What can't be told may not be shown.
  stands: (rests) => orElse(() => standsStill(state, rests), false),
  went: (rests) => orElse(() => copyWent(state, rests), null),
  sees: (ctx, project, cites) => seesCited(state, ctx, project, cites),
  gone: (project, cites) => goneCited(state, project, cites),
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  knownAs: (ctx, event) => eventKnownAs(state.given.time, ctx, event),
  mayShow: (project, cites) => mayShowCited(state, project, cites),
  moved: (project, since, change) => orElse(() => copyMoveTold(state, project, since, change), false),
  names: (people) => new Telling(state, people).names(),
});
/** The evidence of a copy without the names of those told of by title alone, wherever the case itself would give one: a
 *  copy may be read before its owners put that right. In a member's signed account too, which the case prints as it
 *  stands: the owners are told of the name before they sign, and may yet do without the account. A code of the case, in
 *  small letters and one word, is no text. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
function namesCut(telling: Telling, evidence: Composed["evidence"]): Composed["evidence"] {
  const finder = nameFinder(telling.names(), telling.given());
  const cut = (value: unknown, path: readonly string[]): unknown => {
    if (Array.isArray(value)) return value.map((one) => cut(one, path));
    if (isObject(value))
      return Object.fromEntries(Object.entries(value).map(([field, one]) => [field, cut(one, [...path, field])]));
    if (typeof value !== "string" || /^[a-z_]+$/.test(value) || !(mayNotName(path) || isSignedAccount(path)))
      return value;
    return finder(value).reduceRight((text, { from, to }) => text.slice(0, from) + COVER_MARK + text.slice(to), value);
  };
  return telling.inside().length === 0
    ? evidence
    : { ...evidence, facts: cut(evidence.facts, []) as Composed["evidence"]["facts"] };
}
/** Every fault and want of a case composed, each with who may be told it; a want as the check it would fail, where the
 *  case would state the thing. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
function missingOf(composed: C.CaseComposed, { faults, wants }: C.CaseJudged): Composed["missing"] {
  const { making } = compositionOf(composed);
  const wanted = wants.map((one) => {
    const check = one.want === "readable" ? UNREAD_AS[one.part] : WANTED_AS[one.want];
    const document = "document" in one ? one.document : "material" in one ? one.material : null;
    const material = document === null ? null : (making.stated(document)?.stated ?? null);
    const finding = "finding" in one ? findingKey(one.finding) : null;
    const leg = "leg" in one ? one.leg : null;
    const calculation = "calculation" in one ? one.calculation : null;
    return { ...NOWHERE, material, finding, leg, calculation, hour: null, check, told: one.told };
  });
  // A copy says that something is missing, and not whether its check could be made; and once, where nothing tells it
  // from another, as of several words that accuse.
  const found = [
    // Which rule of the team's it is of is told by its place in the copy alone.
    ...faults.map(({ unmade: _, about: _about, ...one }) => {
      if (!("of" in one)) return one;
      const { of: __, ...its } = one;
      return its;
    }),
    ...wanted,
  ];
  return [...new Map(found.map((one) => [JSON.stringify(one), one])).values()];
}
