// The composer that `slice/review-copies` is given: what a draft's case would state, and what is missing.
import type { Composed, DraftComposer } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { findingKey } from "./chain.ts";
import { UNREAD_AS, WANTED_AS } from "./checked.ts";
import { composeCase, compositionOf, editionOf } from "./compose.ts";
import { judgeCase } from "./judge.ts";
import type { State } from "./state.ts";
import { NOWHERE } from "./texts.ts";
import { accept, asJson, refuse } from "./values.ts";

/** Until what a copy rested on can be asked again, nothing of it may be shown or cited: what can't be told may not be. */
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
    const judged = await judgeCase(checking, ctx, made.value);
    if (!judged.ok) return refuse("not_composed");
    const missing = missingOf(made.value, judged.value);
    const { evidence, cites, absent, pins, evidencePins } = made.value;
    return accept({ evidence, cites, missing, absent, rests: asJson({ pins, evidencePins }) });
  },
  stands: () => false,
  sees: (_ctx, _project, cites) => cites.map(() => false),
  mayShow: (_project, cites) => cites.map(() => false),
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
    return { ...NOWHERE, material, finding, leg, hour: null, check, told: one.told };
  });
  return [...faults, ...wanted];
}
