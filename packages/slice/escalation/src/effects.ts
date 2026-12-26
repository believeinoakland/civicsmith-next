// What each act is: the one table of how an escalation stands, and the one of what each act sets off.
import type { STAGE_EDGES as Edges, EscalationAct, EscalationState, Stage } from "../contract.ts";

/** Everything done here: what an escalation's history tells, and a decline to escalate, which is of a determination. */
export type Did = EscalationAct["did"] | "not_escalated";

/** The acts that move how an escalation stands: from where, and to where (rule: how an escalation stands). */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
// canon:sp6zyd — A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped
export const PURSUIT = {
  opened: { from: [], to: "open" },
  suspend: { from: ["open"], to: "suspended" },
  resume: { from: ["suspended"], to: "open" },
  stop: { from: ["open", "suspended"], to: "stopped" },
  reopen: { from: ["stopped"], to: "open" },
  ended: { from: ["open", "suspended"], to: "ended" },
} as const satisfies Partial<Record<Did, { readonly from: readonly EscalationState[]; readonly to: EscalationState }>>;
export type Moving = keyof typeof PURSUIT;
export const moves = (did: Did): did is Moving => Object.hasOwn(PURSUIT, did);
export const mayMove = (from: EscalationState, by: Moving): boolean =>
  (PURSUIT[by].from as readonly EscalationState[]).includes(from);

// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
export const STAGE_EDGES: typeof Edges = Object.freeze({
  documentation: ["notification"],
  notification: ["clock"],
  clock: ["response_evaluation"],
  response_evaluation: ["legal_tools", "political_accountability"],
  legal_tools: ["sustained_attention", "political_accountability"],
  sustained_attention: ["response_evaluation"],
  political_accountability: ["response_evaluation"],
});
export const STAGES = Object.freeze(Object.keys(STAGE_EDGES)) as readonly Stage[];

/** What each act sets off: whether its reason can be removed (`why`: `none` for an act that has none, `for_good` for
 *  one that nothing cuts); and where it is told (rule: what is public). An attaching is told outside where the action
 *  may go out, and on the timeline where the call sees the action. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
type Effects = {
  readonly why: "removable" | "for_good" | "none";
  readonly published: "always" | "by_its_action" | "never";
  readonly timeline: "always" | "by_its_action" | "never";
};
const told = { why: "removable", published: "always", timeline: "always" } as const;
const inside = { why: "removable", published: "never", timeline: "never" } as const;
export const EFFECTS: Readonly<Record<Did, Effects>> = {
  opened: told,
  attached: { why: "removable", published: "by_its_action", timeline: "by_its_action" },
  evaluated: inside,
  advanced: told,
  declined: inside,
  suspend: inside,
  resume: inside,
  stop: told,
  reopen: told,
  ended: told,
  taken_up: { ...inside, why: "none" },
  expunged: { ...inside, why: "for_good" },
  not_escalated: inside,
};
