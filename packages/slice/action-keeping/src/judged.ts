// What is judged of an action for the packages above and beneath, whoever asks: whether something carries its claim,
// whether anything of it may be told outside, whom it is told to, and what it is linked to. None of it applies a call's
// sight.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type BreachStands, breachStands, type DeterminationId } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { type HeldAction, heldAction, standingOf } from "./held.ts";
import type { State } from "./state.ts";
import { NAMED, STANDING } from "./tables.ts";

/** What an action rests on, without what it only advances. */
export const restedOn = (held: HeldAction): readonly C.BasisKept["on"][] =>
  (held.part("rests")?.value ?? []).flatMap(({ on, as }) => (as === "rests_on" ? [on] : []));

/** Whether a determination carries a claim of a breach now; `null` for one that is held no longer. It names every norm
 *  broken, whoever asks: what a call is shown of them is for `shown.ts` to judge. */
export const breachOf = (state: State, determination: DeterminationId): BreachStands | null =>
  breachStands(state.given.determinations, determination);

/** What carries an action's claim, by the parts of it that are held. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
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
