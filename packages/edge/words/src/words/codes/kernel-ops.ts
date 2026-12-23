// The words of `kernel/ops`'s codes.

import type * as Ops from "@civicsmith/kernel-ops";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Ops.InterfaceClass | Ops.AssistantClass | Ops.StrangerClass | Ops.SchedulerClass | Ops.OperatorClass>;

export const ops = vocabulary<Met>()({
  interface: "A member, signed in",
  assistant: "The assistant",
  stranger: "Somebody not signed in",
  scheduler: "Civicsmith on its own schedule",
  operator: "Whoever installed your team's Civicsmith",
});
