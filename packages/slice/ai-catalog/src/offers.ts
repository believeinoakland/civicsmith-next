// Whether an AI is offered for a piece of work, with every reason it is not.
import { keyDoors } from "@civicsmith/fleet-keyholder";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type AiView, type Catalog, type Form, hasEnded } from "./catalog.ts";
import { answersNow, checksFor } from "./checks.ts";
import { TEAM } from "./owners.ts";
import { setting } from "./settings.ts";
import type { AiState } from "./state.ts";
import { CHECKS, isAtGateway } from "./words.ts";

/** What binds the AIs of some work: what the team and the project allow, and the checks required. */
export type Terms = {
  readonly team: readonly C.AiId[] | null;
  readonly project: readonly C.AiId[] | null;
  readonly required: readonly C.CheckStanding[];
  /** What is recorded of an AI against a check the team wrote, or `null`. */
  readonly answered: (check: C.CheckId, ai: C.AiId) => C.CheckAnswer | null;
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
  required: checksFor(state, project, member).filter((standing) => standing.required),
  answered: answersNow(state),
});

/** Why the AIs allowed leave one out. */
// canon:sg0ytt — A personal subscription is used for the team's work only if its AI is on the team's allowed list
function notAllowed({ ai }: AiView, { team, project }: Terms): readonly C.NotOffered[] {
  if (team !== null && !team.includes(ai)) return [{ why: "not_allowed", by: "team" }];
  return project !== null && !project.includes(ai) ? [{ why: "not_allowed", by: "project" }] : [];
}

/** The checks required that an AI does not meet where a plan reaches it, or that nobody has answered for it there. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
function unmet(view: AiView, plan: C.AiPlanId, { required, answered }: Terms): readonly C.NotOffered[] {
  const suggested = view.checks(plan);
  return required.flatMap(({ check, acceptsExceptions }): readonly C.NotOffered[] => {
    const stated = isSuggested(check) ? suggested[check] : null;
    const answer = stated === null ? answered(check, view.ai) : stated.known ? stated.value : null;
    if (answer === null) return [{ why: "check_unanswered", check }];
    if (answer.met === "no") return [{ why: "check_not_met", check }];
    return answer.met === "with_exceptions" && acceptsExceptions !== true
      ? [{ why: "check_has_exceptions", check }]
      : [];
  });
}
const isSuggested = (check: C.CheckId): check is C.PrivacyCheck => (CHECKS as readonly string[]).includes(check);

/** Why an AI asked in a form is not offered for a part, whatever plan reaches it and whoever's work it is. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
function unfit(form: Form, part: AiPart): readonly C.NotOffered[] {
  const why: C.NotOffered[] = [];
  const { verdict, because } = form.parts[part];
  if (verdict === "not_tested") why.push({ why: "part_not_tested", part });
  if (verdict === "not_suitable") why.push({ why: "part_not_passed", part });
  if (verdict === "not_rated") why.push({ why: "part_not_rated", part, because });
  if (!form.servable) why.push({ why: "needs_newer_release" });
  return why;
}
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
const ended = ({ standing }: AiView): readonly C.NotOffered[] =>
  standing === "lapsed" || standing === "retired" ? [{ why: standing }] : [];

/** What keeps a plan from serving an AI by one of its ways: it ended, nobody says how the AI is asked so, its door
 *  takes no form that the AI's adapter writes, or its provider said it no longer serves the AI there. */
function planReasons(catalog: Catalog, view: AiView, { plan, way }: C.OnPlan): readonly C.NotOffered[] {
  const why: C.NotOffered[] = [];
  const held = catalog.plan(plan);
  const form = view.formOn(plan, way);
  // A plan this release could not read says something of the plan it does not know.
  if (held === null) why.push({ why: "needs_newer_release" });
  else if (hasEnded(held.standing.standing)) why.push({ why: "plan_ended" });
  else if (form === null) why.push({ why: "way_ended" });
  else if (isAtGateway(way) && !isFormTaken(held, form)) why.push({ why: "needs_newer_release" });
  if (catalog.isGone(plan, view.ai)) why.push({ why: "model_gone", plan });
  return why;
}

/** Whether a plan's door, where it has one, takes the form that an AI's adapter writes. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
function isFormTaken({ keyDoor }: C.ListedPlan, { adapter }: Form): boolean {
  const door = keyDoors.find(({ id }) => id === keyDoor);
  return door === undefined || door.forms.some(({ form }) => form === adapter.name);
}

/** Each reason once, in the order first met. */
function once(reasons: readonly C.NotOffered[]): readonly C.NotOffered[] {
  const seen = new Set<string>();
  return reasons.filter((why) => {
    const key = JSON.stringify(why);
    return !seen.has(key) && seen.add(key);
  });
}

/** Why an AI is not offered to an account on a plan, connected in a way. */
export function reasonsOn(
  catalog: Catalog,
  view: AiView,
  part: AiPart,
  terms: Terms,
  on: C.OnPlan,
): readonly C.NotOffered[] {
  const form = view.formOn(on.plan, on.way);
  return once([
    ...notAllowed(view, terms),
    ...unmet(view, on.plan, terms),
    ...ended(view),
    ...(form === null ? [] : unfit(form, part)),
    ...planReasons(catalog, view, on),
  ]);
}

/** Why an AI is not offered at all: what keeps a plan's way from serving it counts only where every way of every plan
 *  is so kept, and what its form lacks only where every form that could serve lacks something. */
export function reasonsAnywhere(catalog: Catalog, view: AiView, part: AiPart, terms: Terms): readonly C.NotOffered[] {
  const every = view.plans.flatMap((plan) =>
    // A plan this release could not read may be reached by ways it does not know, and by none it does.
    (view.waysOn(plan).length === 0 ? [null] : view.waysOn(plan)).map((way) => ({
      kept: [
        ...unmet(view, plan, terms),
        ...(way === null ? [{ why: "needs_newer_release" } as const] : planReasons(catalog, view, { plan, way })),
      ],
      isReached: way !== null && planReasons(catalog, view, { plan, way }).length === 0,
      form: way === null ? null : view.formOn(plan, way),
    })),
  );
  // A provider that serves the AI no more on one plan is no reason while another plan reaches it, whatever a check says.
  const isReached = every.some((one) => one.isReached);
  const open = every.filter(({ kept }) => kept.length === 0);
  const lacks = (open.length > 0 ? open : every).map(({ form }) => (form === null ? [] : unfit(form, part)));
  return once([
    ...notAllowed(view, terms),
    ...(open.length > 0
      ? []
      : every.flatMap(({ kept }) => kept).filter(({ why }) => !isReached || why !== "model_gone")),
    ...ended(view),
    ...(lacks.some((why) => why.length === 0) ? [] : lacks.flat()),
  ]);
}
