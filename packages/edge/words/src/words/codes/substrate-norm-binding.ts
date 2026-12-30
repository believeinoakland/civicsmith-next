// The words of `substrate/norm-binding`'s codes.

import type * as NormBinding from "@civicsmith/substrate-norm-binding";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<
  | NormBinding.BindingUndetermined
  | At<NormBinding.Binding, "answer">
  | NormBinding.ProposalText
  | NormBinding.RelianceRefusedFor
  | NormBinding.OutsideRefusedFor
>;

export const normBinding = vocabulary<Met, Record<never, never>, { norms: readonly ["benchmark", "undetermined"] }>()(
  {
    not_recorded: "because nothing recorded puts it in force for this body at that time",
    date_undetermined: "because a date it needs can't be told",
    adoption_undetermined: "because it can't be told whether what put it in force for this body still did",
    part_undetermined: "because the record doesn't show which bodies this office was part of on that day",
    in_force_undetermined: "because it can't be told whether it was in force",
    portion_undetermined: "because it isn't recorded that this part of it was taken in as it stands",
    binds: "Binds this body",
    why: "Why it is proposed",
    kind: "it is neither a policy nor a commitment",
    decision: "the decision has no date, or it was put off or canceled",
    office: "nothing recorded of the decision names this office",
    passage: "the passage is in no document that shows the decision",
    court: "it is a decision of a court or an agency, which binds only those it names",
    own_issue: "the office issued it itself",
    one_body: "the office and the body are the same one",
  },
  { norms: ["benchmark", "undetermined"] },
);
