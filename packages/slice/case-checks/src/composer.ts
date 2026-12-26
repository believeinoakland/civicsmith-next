// The composer that `slice/review-copies` is given: what a draft's case would state, and what is missing.
import type { DraftComposer } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { composeCase } from "./compose.ts";
import type { State } from "./state.ts";
import { accept, asJson, refuse } from "./values.ts";

/** Until the checks are written (`judgeCase`), what is missing can't be told, so nothing is composed; and until what a
 *  copy rested on can be asked again, nothing of it may be shown or cited: what can't be told may not be shown. */
export const composerOf = (state: State): DraftComposer => ({
  compose: async (ctx, draft) => {
    const made = await composeCase(state as unknown as C.Checking, ctx, {
      draft,
      opens: "closed",
      as: null,
      attested: null,
      at: state.instant(),
    });
    if (!made.ok) return refuse(made.code === "case_too_large" ? "composed_too_large" : "not_composed");
    const missing = missingOf(made.value);
    if (missing === null) return refuse("not_composed");
    const { evidence, cites, absent, pins, evidencePins } = made.value;
    return accept({ evidence, cites, missing, absent, rests: asJson({ pins, evidencePins }) });
  },
  stands: () => false,
  sees: (_ctx, _project, cites) => cites.map(() => false),
  mayShow: (_project, cites) => cites.map(() => false),
});
/** Every fault and want of a case composed, each with who may be told it. Part 2 answers it by `judgeCase`. */
const missingOf = (_: C.CaseComposed): Parameters<typeof accept<never[]>>[0] | null => null;
