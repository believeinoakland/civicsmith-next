// The composer that `slice/review-copies` is given: what a draft's case would state, and what is missing.
import { UNREAD_AS, WANTED_AS } from "@civicsmith/slice-case-check-forms";
import type { Composed, DraftComposer } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { findingKey } from "./chain.ts";
import { composeCase, compositionOf, editionOf } from "./compose.ts";
import { coveredByForm, mayShowCited, restsMade, seesCited, standsStill } from "./copied.ts";
import { judgeCase } from "./judge.ts";
import type { State } from "./state.ts";
import { NOWHERE } from "./texts.ts";
import { accept, orElse, refuse } from "./values.ts";

export const composerOf = (state: State): DraftComposer => ({
  compose: async (ctx, draft) => {
    const checking = state as unknown as C.Checking;
    const made = await composeCase(checking, ctx, {
      draft,
      opens: "closed",
      as: editionOf(draft),
      attested: null,
      at: state.instant(),
    });
    if (!made.ok) return refuse(made.code === "case_too_large" ? "composed_too_large" : "not_composed");
    // What it quotes of a list that may not leave would go with it, so nothing is drawn.
    if (compositionOf(made.value).making.wants.some(({ want }) => want === "list_waits")) return refuse("list_waits");
    const judged = await judgeCase(checking, ctx, made.value);
    if (!judged.ok) return refuse("not_composed");
    const missing = missingOf(made.value, judged.value);
    const { cites, absent } = made.value;
    const { making } = compositionOf(made.value);
    const evidence = coveredByForm(making, made.value.evidence);
    return accept({ evidence, cites, missing, absent, rests: restsMade(state, made.value, making) });
  },
  // What can't be told may not be shown.
  stands: (rests) => orElse(() => standsStill(state, rests), false),
  sees: (ctx, project, cites) => seesCited(state, ctx, project, cites),
  mayShow: (project, cites) => mayShowCited(state, project, cites),
});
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
    ...faults.map(({ unmade: _, ...one }) => {
      if (!("of" in one)) return one;
      const { of: __, ...its } = one;
      return its;
    }),
    ...wanted,
  ];
  return [...new Map(found.map((one) => [JSON.stringify(one), one])).values()];
}
