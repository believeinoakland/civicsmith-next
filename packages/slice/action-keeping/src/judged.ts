// What is judged of an action for the packages above and beneath, whoever asks: whether something carries its claim, how
// each statement of Civicsmith's that it carries stands, whether anything of it may be told outside, whom it is told to, and what it is linked to. None of it applies a call's
// sight.
import { isSameAct, samePart } from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import {
  actNamed,
  type BreachStands,
  breachStands,
  type DeterminationHeld,
  type DeterminationId,
  type NormShown,
} from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { type HeldAction, heldAction, restsHeld, standingOf } from "./held.ts";
import { acceptedNow, judgedWhole } from "./once.ts";
import type { State } from "./state.ts";
import { NAMED, STANDING } from "./tables.ts";

/** What an action rests on, without what it only advances. */
export const restedOn = (held: HeldAction): readonly C.BasisKept["on"][] =>
  restsHeld(held).flatMap(({ on, as }) => (as === "rests_on" ? [on] : []));

/** Whether a determination carries a claim of a breach now; `null` for one that is held no longer. It names every norm
 *  broken, whoever asks: what a call is shown of them is for `shown.ts` to judge. */
export const breachOf = (state: State, determination: DeterminationId): BreachStands | null =>
  breachStands(state.given.determinations, determination);

/** What carries an action's claim, by the parts of it that are held. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export function claimStands(state: State, action: string): ReturnType<typeof C.claimStands> {
  const held = heldAction(state, action);
  const claim = held?.part("claims_breach")?.value;
  if (held === null || claim?.claims !== true) return null;
  const isCarried = restedOn(held).some(
    (on) => "determination" in on && breachOf(state, on.determination)?.is === "live",
  );
  if (isCarried) return "determination";
  return claim.override === null ? "ungrounded" : "override";
}

/** The norm of a determination that a statement is of, as the determination was read. */
export const normStated = (
  judged: DeterminationHeld,
  { norm, portion }: Pick<C.StatementKept, "norm" | "portion">,
): NormShown | null => judged.norms.find((one) => one.norm === norm && one.portion === portion) ?? null;
/** How a statement stands, by its determination and its norm as they are read. */
export function standsBy(
  { gave, part }: C.StatementKept,
  judged: DeterminationHeld | null,
  norm: NormShown | null,
): C.StatementStands {
  if (judged?.standing.is !== "live" || norm === null || norm.reads === null) return "gone";
  const now = "by" in norm.shows ? norm.shows.part : null;
  return norm.reads === gave && samePart(now, part) ? "stands" : "moved";
}
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export function statementsCarried(
  state: State,
  action: string,
  within: CallContext | null,
): ReturnType<typeof C.statementsCarried> {
  const states = heldAction(state, action)?.part("states")?.value ?? [];
  if (states.length === 0) return [];
  const judged = judgedWhole(state, within, [...new Set(states.map(({ determination }) => determination))]);
  return states.map((one) => {
    const on = judged.find((it) => it?.determination === one.determination) ?? null;
    return { ...one, stands: standsBy(one, on, on === null ? null : normStated(on, one)) };
  });
}
/** The case that states of a determination's act that a norm was not followed, on the same part of it: the team's own,
 *  else another's that the team accepted. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export function caseStating(
  state: State,
  of: Parameters<typeof C.caseStating>[1],
  within: CallContext | null,
): ReturnType<typeof C.caseStating> {
  const [judged = null] = judgedWhole(state, within, [of.determination]);
  if (judged === null) return null;
  return ownStating(state, judged, of, within) ?? acceptedStating(state, judged, of, within);
}
function ownStating(
  state: State,
  { determination, project, act }: DeterminationHeld,
  { norm, portion, part }: Parameters<typeof C.caseStating>[1],
  within: CallContext | null,
): C.RuleInCases["in"] | null {
  const states = (state.given.cases?.(project, norm) ?? []).filter(
    (one) => one.reads === "not_followed" && one.portion === portion && samePart(one.part, part),
  );
  const { event, office } = act;
  const others = [...new Set(states.map((one) => one.determination))];
  const sameAct = new Set(
    judgedWhole(state, within, others).flatMap((one) =>
      one !== null &&
      (one.determination === determination || (event !== null && one.act.event === event && one.act.office === office))
        ? [one.determination]
        : [],
    ),
  );
  const found = states.filter((one) => sameAct.has(one.determination)).map((one) => one.in);
  return found.find((one) => "published" in one) ?? found[0] ?? null;
}
/** The act is compared by all that the team's record gives of it, whatever of that may be told outside. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
function acceptedStating(
  state: State,
  judged: DeterminationHeld,
  of: Parameters<typeof C.caseStating>[1],
  within: CallContext | null,
): { readonly accepted: C.AcceptedCase } | null {
  const norm = normStated(judged, of);
  if (norm === null || !("by" in norm.shows)) return null;
  const { by } = norm.shows;
  const states = acceptedNow(state, within).filter(
    ({ reads, list, part }) => reads === "not_followed" && list.sha256 === by.sha256 && samePart(part, of.part),
  );
  if (states.length === 0) return null;
  const { project, act } = judged;
  const { named } = actNamed(
    state.given.determinations,
    { project, event: act.event, office: act.office },
    norm.dated,
    null,
    () => true,
    within ?? undefined,
  );
  const found = states.find((one) => isSameAct(named, one.act));
  return found === undefined ? null : { accepted: found.in };
}
/** Whether an action carries a statement that a norm was not followed, as it gave when a member put it there. */
export const tellsOfBreach = (held: HeldAction): boolean =>
  (held.part("states")?.value ?? []).some(({ gave }) => gave === "not_followed");

// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
export function mayGoOut(state: State, action: string): boolean {
  const held = heldAction(state, action);
  if (held === null || standingOf(state, action)?.sent !== true) return false;
  if (held.part("confidential")?.value !== false) return false;
  return held.project === null || !state.given.counselMatter(held.project);
}

// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export function toldOfAction(state: State, action: string): readonly Actor[] | "all_who_see" {
  const held = heldAction(state, action);
  if (held === null) return [];
  const { project } = held;
  const { activeMember, joined, owners } = state.given;
  const isThere = (member: Actor) => activeMember(member) && (project === null || joined(project, member));
  const contact = held.part("contact")?.value ?? null;
  for (const member of [contact, held.by]) if (member !== null && isThere(member)) return [member];
  return project === null ? "all_who_see" : (owners(project)?.active ?? []);
}

/** The projects linked to one by a reply that either arose from, whichever of the two the reply came to. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export function linkedTo(state: State, project: Id<string>): readonly Id<string>[] {
  const linked = state.rows(
    sql`SELECT n.thing AS other FROM ${STANDING} a JOIN ${NAMED} n ON n.action = a.action AND n.how = 'arisen' WHERE a.project = ${project} AND n.thing LIKE 'PROJ-%' UNION SELECT a.project FROM ${NAMED} n JOIN ${STANDING} a ON a.action = n.action WHERE n.thing = ${project} AND n.how = 'arisen' AND a.project IS NOT NULL`,
  );
  return linked.map((row) => row.other as Id<string>).filter((other) => other !== project);
}

/** Every action that names a document, by what it rests on or advances and by its letters. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const actionsNaming = (state: State, document: string): ReturnType<typeof C.actionsNaming> =>
  state
    .rows(
      sql`SELECT DISTINCT a.action, a.project, a.n FROM ${NAMED} n JOIN ${STANDING} a ON a.action = n.action WHERE n.thing = ${document} AND n.how IN ('rests_on', 'advances', 'held', 'sent', 'receipt') ORDER BY a.n`,
    )
    .map((row) => ({ action: row.action as C.ActionId, project: row.project as Id<string> | null }));
