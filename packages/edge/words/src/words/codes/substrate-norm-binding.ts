// The words of `substrate/norm-binding`'s codes.

import type * as NormBinding from "@civicsmith/substrate-norm-binding";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<
  | NormBinding.BindingUndetermined
  | At<NormBinding.Binding, "answer">
  | NormBinding.ProposalText
  | NormBinding.RelianceRefusedFor
>;

export const normBinding = vocabulary<Met, Record<never, never>, { norms: readonly ["benchmark", "undetermined"] }>()(
  {
    not_recorded: "because nothing recorded puts it in force for this body at that time",
    date_undetermined: "because a date it needs can't be told",
    adoption_undetermined: "because it can't be told whether this body adopted it",
    in_force_undetermined: "because it can't be told whether it was in force",
    binds: "Binds this body",
    why: "Why it is proposed",
    not_a_policy: "it is neither a policy nor a commitment",
    outside_the_decision: "the passage is in no document that shows the decision",
  },
  { norms: ["benchmark", "undetermined"] },
);
