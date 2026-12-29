// Whom a day of a plan's own goes to (the contract's rule "the plan's own days"), and by which projects a thing is seen:
// the page, the items and the reader for watches ask both here. Nobody but its asker is told what is worked out here.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Addressed } from "@civicsmith/kernel-notice";
import { wholeRestriction } from "@civicsmith/kernel-record";
import type { Actor } from "@civicsmith/kernel-store";
import { changeLimits } from "@civicsmith/substrate-obligations";
import type { MatterHeld, Named, PlanRows } from "./rows.ts";
import { changeNamed, type Door, type Eyes, wholeEyes } from "./sight.ts";

type Projects = readonly Id<string>[];

// ---- by which projects a thing is seen ----

const NOWHERE: readonly Projects[] = [[]];
/** What a matter is about, as things a call must see to see it. */
const aboutNamed = ({ about }: MatterHeld): readonly Named[] =>
  "question" in about
    ? [{ kind: "question", id: about.question }]
    : [
        { kind: "determination", id: about.determination },
        { kind: "norm", id: about.norm },
      ];
/** The limits a thing is under, each the projects of which one lets it be seen, `null` for none. What can't be told is
 *  seen by none. */
function limitsOn(rows: PlanRows, eyes: Eyes, { kind, id }: Named): readonly (Projects | null)[] {
  if (kind === "matter") {
    const matter = rows.matter(id);
    return matter === null ? NOWHERE : aboutNamed(matter).flatMap((one) => limitsOn(rows, eyes, one));
  }
  if (kind === "question") {
    const question = eyes.question(id);
    return question === null ? NOWHERE : [question.limitedTo];
  }
  // What counts for how a norm reads is seen by every member who joined the determination's project.
  if (kind === "answers") return limitsOn(rows, eyes, { kind: "determination", id: String(JSON.parse(id)[0]) });
  if (kind === "cure") {
    const cure = eyes.cure(id);
    if (cure === null) return NOWHERE;
    const { by, breach } = cure;
    const shownBy: Named =
      "followed" in by ? { kind: "determination", id: by.followed } : { kind: "document", id: by.undone.document };
    return [{ kind: "determination", id: breach } as const, shownBy].flatMap((one) => limitsOn(rows, eyes, one));
  }
  if (kind === "determination" || kind === "findings") {
    const held = eyes.determination(id);
    return held === null ? NOWHERE : [[held.project]];
  }
  // It is of the project of the determination it pursues, which the matter named beside it is limited to.
  if (kind === "escalation") return [];
  // It tells for its duty and what set that running too: the event, which is no bundle of the record, or the request,
  // which nothing else names once the duty, written again, gives that occurrence no more.
  if (kind === "change") {
    const { limitedTo, item } = changeLimits(eyes.state.given.obligations, eyes.ctx, changeNamed(id));
    return [...limitedTo, ...(item === null ? [] : limitsOn(rows, eyes, { kind: "reply", id: item }))];
  }
  if (kind === "reply" || kind === "action") {
    const action = eyes.action(kind === "action" ? id : (eyes.entry(id)?.action ?? ""));
    return action === null ? NOWHERE : [action.project === null ? null : [action.project]];
  }
  return [wholeRestriction(eyes.state.given.record, id as Id<string>)];
}
/** The projects by one of which some things are seen by whoever sees the plan, `null` where all of those see them. What
 *  only several projects together would show is told as seen by none, so that nobody is taken to see it who may not. */
export function seenBy({ rows, eyes }: Pick<Door, "rows" | "eyes">, named: readonly Named[]): Projects | null {
  const { project } = rows;
  const whole = wholeEyes(eyes);
  const binding = named
    .flatMap((one) => limitsOn(rows, whole, one))
    .filter((limit) => limit !== null)
    .filter((limit) => project === null || !limit.includes(project));
  const [first, ...others] = binding;
  return first === undefined ? null : first.filter((one) => others.every((limit) => limit.includes(one)));
}

// ---- to whom a day goes ----

/** Whom a day goes to: the member it is with, `null` where it is with a project's owners or with nobody; and how an item
 *  of it is addressed. */
export type Told = { readonly with: Actor | null; readonly addressed: Addressed };
/** A day's claim on somebody: who took it up, then who laid it out or set it, and what it is on or hangs on. */
export type Claim = { readonly first: readonly Actor[]; readonly on: readonly Named[] };

/** Whether a member takes part in the plan's project, or for a plan of none is active in the team, and sees what the day
 *  hangs on. */
function answersFor({ rows, eyes }: Door, bound: Projects | null): (member: Actor) => boolean {
  const { joined, activeMember } = eyes.state.given;
  const { project } = rows;
  return (member) =>
    (project === null ? activeMember(member) : joined(project, member)) &&
    (bound === null || bound.some((one) => joined(one, member)));
}
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
export function toldOf(door: Door, { first, on }: Claim): Told {
  const fits = answersFor(door, seenBy(door, on));
  const member = first.find(fits);
  if (member !== undefined) return { with: member, addressed: [{ to: "member", member }] };
  const { project } = door.rows;
  const owners = project === null ? [] : (door.eyes.state.given.owners(project)?.active ?? []);
  const [one, ...others] = owners.filter(fits);
  if (project === null || one === undefined) return { with: null, addressed: "nobody_yet" };
  if (others.length + 1 === owners.length) return { with: null, addressed: [{ to: "owners", project }] };
  const each = (owner: Actor) => ({ to: "member", member: owner }) as const;
  return { with: null, addressed: [each(one), ...others.map(each)] };
}
/** Whether a day would go to a member who has left, had they stayed: nobody who still answers for it comes before them.
 *  Of one who is still in the team, only where they see what it hangs on. */
export function wouldGoTo(door: Door, { first, on }: Claim, left: Actor): boolean {
  const bound = seenBy(door, on);
  const fits = answersFor(door, bound);
  const { joined, activeMember } = door.eyes.state.given;
  const saw = !activeMember(left) || bound === null || bound.some((one) => joined(one, left));
  return first.find((member) => member === left || fits(member)) === left && saw && !fits(left);
}
