// Whether an AI is offered for a piece of work, with every reason it is not.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type AiView, type Catalog, hasEnded } from "./catalog.ts";
import { TEAM } from "./owners.ts";
import { checksFor, setting } from "./settings.ts";
import type { AiState } from "./state.ts";

/** What binds the AIs of some work: what the team and the project allow, and the checks required. */
export type Terms = {
  readonly team: readonly C.AiId[] | null;
  readonly project: readonly C.AiId[] | null;
  readonly required: readonly C.PrivacyCheck[];
};

/** The AIs allowed at a level, or `null` where nothing is narrowed. A project's holds none the team does not allow. */
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export function allowedAt(state: AiState, project: ProjectId | null): readonly C.AiId[] | null {
  const team = setting(state, TEAM, "allowed")?.value ?? null;
  if (project === null) return team;
  const own = setting(state, { kind: "project", project }, "allowed")?.value ?? null;
  return own === null || team === null ? own : own.filter((ai) => team.includes(ai));
}

export const termsFor = (state: AiState, project: ProjectId | null, member: Actor | null): Terms => ({
  team: allowedAt(state, null),
  project: project === null ? null : allowedAt(state, project),
  required: checksFor(state, project, member)
    .filter((standing) => standing.required)
    .map((standing) => standing.check),
});

/** Why an AI is not offered for a part under those terms, whatever plan reaches it. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
// canon:sg0ytt — A personal subscription is used for the team's work only if its AI is on the team's allowed list
function reasons(view: AiView, part: C.AiPart, terms: Terms): readonly C.NotOffered[] {
  const why: C.NotOffered[] = [];
  if (terms.team !== null && !terms.team.includes(view.ai)) why.push({ why: "not_allowed", by: "team" });
  else if (terms.project !== null && !terms.project.includes(view.ai)) why.push({ why: "not_allowed", by: "project" });
  for (const check of terms.required) {
    const answer = view.entry.checks[check];
    if (!answer.known) why.push({ why: "check_unanswered", check });
    else if (!answer.value) why.push({ why: "check_not_met", check });
  }
  const { verdict } = view.part(part);
  if (verdict === "not_tested") why.push({ why: "part_not_tested", part });
  if (verdict === "not_suitable") why.push({ why: "part_not_passed", part });
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  if (view.standing === "lapsed" || view.standing === "retired") why.push({ why: view.standing });
  if (!view.isServable) why.push({ why: "needs_newer_release" });
  return why;
}

/** What keeps a plan from serving an AI: it ended, or its provider said it no longer serves it there. */
export function planReasons(catalog: Catalog, view: AiView, plan: C.AiPlanId): readonly C.NotOffered[] {
  const why: C.NotOffered[] = [];
  const held = catalog.plan(plan);
  // A plan this release could not read says something of the plan it does not know.
  if (held === null) why.push({ why: "needs_newer_release" });
  else if (hasEnded(held.standing.standing)) why.push({ why: "plan_ended" });
  if (catalog.isGone(plan, view.ai)) why.push({ why: "model_gone", plan });
  return why;
}

export const reasonsOn = (
  catalog: Catalog,
  view: AiView,
  part: C.AiPart,
  terms: Terms,
  plan: C.AiPlanId,
): readonly C.NotOffered[] => [...reasons(view, part, terms), ...planReasons(catalog, view, plan)];

/** Why an AI is not offered at all: what keeps a plan from serving it counts only where every plan is so kept. */
export function reasonsAnywhere(catalog: Catalog, view: AiView, part: C.AiPart, terms: Terms): readonly C.NotOffered[] {
  const byPlan = view.plans.map((plan) => planReasons(catalog, view, plan));
  const kept = byPlan.some((why) => why.length === 0) ? [] : byPlan.flat();
  const seen = new Set<string>();
  return [...reasons(view, part, terms), ...kept].filter((why) => {
    const key = JSON.stringify(why);
    return !seen.has(key) && seen.add(key);
  });
}
