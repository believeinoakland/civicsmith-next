// What an escalation's stages show: the edges from where it stands, the actions attached, the evaluations and the
// replies that wait, as the call may see them.
import type * as C from "../contract.ts";
import type { Seen } from "./eyes.ts";
import type { State } from "./state.ts";

export type StagesShown = Pick<
  C.EscalationShown,
  "edges" | "attached" | "evaluations" | "unjudged" | "context" | "withheld"
>;
export const stagesOf = (_state: State, _one: Seen): StagesShown => ({
  edges: [],
  attached: [],
  evaluations: [],
  unjudged: [],
  context: [],
  withheld: false,
});
