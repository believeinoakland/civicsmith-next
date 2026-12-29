// A project's outward acts, for the record of actions of a case, and the risk of what tells of a breach. What was done is
// said in the fixed sentences below, with an office's label and no word that a member wrote. They stand in the case as it
// is signed, so they are that document's own text and no screen's.
//
// Whether any of it moved is told from the answer itself and from the feed of `slice/action`: another answer has moved; and
// so has the same one, where two acts since on one action each changed what is told of it. Of two changes since that might
// have changed the risk, whether an action tells of a breach, or what the profile says, and changed it back, nobody can
// tell.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ActionDeed,
  type ActionHeld,
  type ActionId,
  type ActionPosition,
  actionsChangedAfter,
  deedsOf,
  type EntryShown,
  kindNow,
  mayGoOut,
  placeOf,
  type Resolution,
  statementsCarried,
} from "@civicsmith/slice-action";
import type { OutwardAct, RiskTier } from "@civicsmith/slice-case-facts";
import { gate } from "@civicsmith/slice-project-stances";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { dayIn } from "./days.ts";
import { Eyes } from "./eyes.ts";
import { everyAction } from "./page.ts";
import { changesSince, labelOf, timesChanged } from "./profile.ts";
import { type State, zoneOf } from "./state.ts";
import { asJson, isObject, must } from "./values.ts";

type Act = { readonly action: Id<string>; readonly act: OutwardAct };
type Told = { readonly acts: readonly Act[]; readonly risk: RiskTier };

// ---- what is said ----

const KINDS: Readonly<Record<string, string>> = {
  records_request: "records request",
  request_for_comment: "request for comment",
  other: "message",
};
const STAGES: Readonly<Record<string, string>> = {
  fee_waiver_request: "a request to waive the fees of our",
  // It is sent about a silence too, so no answer of the office is told of.
  reconsideration: "a request for reconsideration of our",
};
/** How an action ended, as what the team closed it as. A member picks it and shows nothing for it, so it is told neither
 *  as what the office did or answered, nor as anything else that the team did. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
const ENDED: Readonly<Record<Resolution, string>> = {
  complied: "we closed it as answered",
  denied: "we closed it as denied",
  escalated: "we closed it as taken further",
  withdrawn: "we closed it as withdrawn",
  completed: "we closed it as done",
};
/** Whom an action spoke to, by the label the record has: `""` where it names nobody, and `null` where it can't be read. A
 *  reporter's outlet is named, and the reporter never; an audience, which a member's own words alone describe, is called
 *  no more than that. */
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
function spokenTo({ state, ctx }: Eyes, { to }: ActionHeld): string | null {
  const of = to.is === "office" ? to.office : to.is === "press" ? to.outlet : "of" in to ? to.of : null;
  if (of === null) return to.is === "audience" ? " to an audience" : "";
  const entity = entityOf(state.given.entities, ctx, of);
  return entity.ok ? ` to ${entity.value.label}` : null;
}
/** What a kind is called: by the product's own word, else by the label that its place's profile gives it. */
const nounOf = (state: State, kind: string, own: string | null): string =>
  (own === null ? undefined : KINDS[own]) ?? labelOf(state, kind) ?? kind.replaceAll("_", " ");
const article = (noun: string): string => (/^[aeiou]/.test(noun) ? `an ${noun}` : `a ${noun}`);
/** What was sent, by whatever means: the first is the thing itself, and a later one what its stage says. */
function sentAs(noun: string, { stage }: EntryShown, isFirst: boolean): string {
  const later = stage === null ? undefined : STAGES[stage];
  if (later !== undefined) return `${later} ${noun}`;
  return isFirst || stage === "request" ? article(noun) : `a further message on our ${noun}`;
}

// ---- the answer ----

const when = (at: EntryShown["at"]): DateTime =>
  (typeof at === "string" ? { value: at.replace("Z", ""), precision: "second", zone: "UTC" } : at) as DateTime;
const isEnd = (what: ActionDeed["what"]): boolean => what === "resolved" || what === "abandoned";
/** The moves of an action, the latest first. */
function deedsIn(eyes: Eyes, action: ActionId): readonly ActionDeed[] {
  const all: ActionDeed[] = [];
  for (let before: { readonly at: Instant; readonly act: string } | null = null; ; ) {
    const page: readonly ActionDeed[] = must(
      deedsOf(eyes.state.given.actions, eyes.ctx, action, before, 200),
      "an action's history",
    );
    all.push(...page);
    const last = page.at(-1);
    if (page.length < 200 || last === undefined) return all;
    before = { at: last.at, act: last.act };
  }
}
/** Whether an action tells of a breach: it carries Civicsmith's statement that a norm was not followed, whatever that reads
 *  since. What a member says of it tells nothing. What a purge cleared is withheld from every reader, this one too, so
 *  where something is, what the action keeps of its statements is asked. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
function tellsOfBreach({ state, ctx }: Eyes, { action, states, withheld }: ActionHeld): boolean {
  const isBreach = ({ gave }: { readonly gave: string | null }) => gave === "not_followed";
  return states.some(isBreach) || (withheld && statementsCarried(state.given.actions, action, ctx).some(isBreach));
}
/** What is told of one action that may go out: each sending that stands, and how it ended, where it has. */
function actsOf(eyes: Eyes, action: ActionHeld): readonly OutwardAct[] | null {
  const { state } = eyes;
  const kind = kindNow(state.given.actions, action.kind);
  const whom = spokenTo(eyes, action);
  if (whom === null) return null;
  const noun = nounOf(state, action.kind, kind?.own ?? null);
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  const is = kind?.evidenceSeeking === true && !tellsOfBreach(eyes, action) ? "evidence_seeking" : "act";
  const sent = eyes.entries(action.action).filter((one) => one.is === "sent" && one.stands);
  const acts: OutwardAct[] = sent.map((one, at) => ({
    is,
    what: `We sent ${sentAs(noun, one, at === 0)}${whom}`,
    when: when(one.at),
  }));
  if (!isEnd(action.state)) return acts;
  const end = deedsIn(eyes, action.action).find((one) => one.did === "moved");
  if (end === undefined) return null;
  const zone = zoneOf(state);
  const day: DateTime = { value: dayIn(end.at, zone), precision: "day", zone };
  // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
  if (action.state === "abandoned" && is === "act")
    return [...acts, { is: "stopped_pursuing", what: `Our ${noun}${whom}`, when: day, reason: null }];
  // What only asked for evidence is context to the end, and that it was let go says nothing of what the team pursues.
  const dropped = action.state === "abandoned" ? ": we didn't go on with it" : "";
  const how = action.resolution === null ? dropped : `: ${ENDED[action.resolution]}`;
  return [...acts, { is, what: `Our ${noun}${whom} ended${how}`, when: day }];
}

const STRICTER: readonly RiskTier[] = ["file_freely", "file_with_caution", "not_without_counsel"];
/** The risk of what tells of a breach, by what governs each. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
function riskOf(telling: readonly ActionHeld[]): RiskTier {
  const isStated = ({ tier }: ActionHeld) => tier.stated !== "undetermined";
  const governs = telling.map(({ tier }) => tier.governs);
  if (telling.some((one) => isStated(one) && one.tier.governs === "not_without_counsel")) return "not_without_counsel";
  if (telling.length === 0 || !telling.every(isStated)) return "undetermined";
  return STRICTER.findLast((one) => governs.includes(one)) ?? "undetermined";
}

/** What this family tells of a project, or `null` where a part can't be read, and for a counsel matter. It is read as
 *  whoever sees everything, since what may be published is the same for every reader. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
function ofFamily(state: State, project: Id<string>): (Told & { readonly kinds: readonly string[] }) | null {
  if (state.given.counselMatter(project)) return null;
  const eyes = new Eyes(state, state.given.whole());
  const out = everyAction(state, eyes.ctx, project).flatMap(({ action }) =>
    // canon:htx6k7 — A confidential act is seen inside the team and never in anything published
    mayGoOut(state.given.actions, action) ? (eyes.action(action) ?? []) : [],
  );
  const acts: Act[] = [];
  for (const one of out) {
    const told = actsOf(eyes, one);
    if (told === null) return null;
    acts.push(...told.map((act) => ({ action: one.action, act })));
  }
  const kinds = [...new Set(out.map(({ kind }) => kind as string))].sort();
  return { acts, risk: riskOf(out.filter((one) => tellsOfBreach(eyes, one))), kinds };
}
const byDay = (acts: readonly Act[]): readonly Act[] =>
  acts
    .map((one, at) => ({ one, at, day: one.act.when?.value ?? "9999" }))
    .sort((a, b) => (a.day === b.day ? a.at - b.at : a.day < b.day ? -1 : 1))
    .map(({ one }) => one);

export function readOutward(state: State, ctx: CallContext, project: Id<string>): Told | null {
  state.asked = true;
  if (!gate(state.given.stances, ctx, project).ok) return null;
  const own = ofFamily(state, project);
  if (own === null) return null;
  const acts = [...own.acts];
  for (const source of state.sources.values()) {
    const theirs = source.read(ctx, project);
    if (theirs === null) return null;
    acts.push(...theirs);
  }
  return { acts: byDay(acts), risk: own.risk };
}

/** Whether a call sees an action of the project; or, for a reader outside the team, whether anything of it is told. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
function seesOwn(eyes: Eyes, isOutside: boolean, project: Id<string>, id: Id<string>): boolean {
  const { actions, counselMatter } = eyes.state.given;
  const place = placeOf(actions, id);
  if (place?.action !== id || place.project !== project) return false;
  if (!isOutside) return eyes.sight(id) !== null;
  if (counselMatter(project) || !mayGoOut(actions, id)) return false;
  const action = eyes.action(id);
  return action !== null && (actsOf(eyes, action)?.length ?? 0) > 0;
}
export function seesOutward(
  state: State,
  ctx: CallContext | null,
  project: Id<string>,
  acts: readonly Id<string>[],
): readonly boolean[] {
  state.asked = true;
  const eyes = new Eyes(state, ctx ?? state.given.whole());
  const theirs = [...state.sources.values()].map(({ sees }) => sees(ctx, project, acts));
  return acts.map((id, at) => seesOwn(eyes, ctx === null, project, id) || theirs.some((seen) => seen[at] === true));
}

// ---- whether it moved ----

/** A position: how far the feed of actions was read, how often the profile had changed, what this family told then, and
 *  each source's own position. */
type Place = {
  readonly after: number | null;
  readonly profile: number;
  readonly told: string;
  readonly sources: Readonly<Partial<Record<string, string>>>;
};
function placeIn(position: string): Place | null {
  try {
    const held: unknown = JSON.parse(position);
    return isObject(held) && typeof held.told === "string" && isObject(held.sources) && typeof held.profile === "number"
      ? (held as Place)
      : null;
  } catch {
    return null;
  }
}
/** How many acts were done on each action of a project since, and how far that was read. */
function doneSince(state: State, project: Id<string>, from: number | null) {
  const done = new Map<ActionId, number>();
  let after = from as ActionPosition | null;
  for (;;) {
    const { changes, next } = actionsChangedAfter(state.given.actions, after, 200);
    for (const one of changes) if (one.project === project) done.set(one.action, (done.get(one.action) ?? 0) + 1);
    if (changes.length === 0 || next === after) return { done, after };
    after = next;
  }
}
/** What an action's latest acts did to what is told of it: how many changed what is told as they were done, so that the
 *  same answer after two of them was another between; and how many might have, by what it carries and by its risk, whose
 *  values no history tells. */
function doneTo(eyes: Eyes, action: ActionId, count: number): { readonly told: number; readonly untold: number } {
  const deeds = deedsIn(eyes, action);
  const since = deeds.slice(0, count);
  const takenBack = new Set(since.flatMap(({ did, entry }) => (did === "taken_back" ? (entry ?? []) : [])));
  // One of which nothing sent stood, then or since, told nothing, whatever was done to it.
  const sendings = new Set(
    eyes
      .entries(action)
      .filter((one) => one.is === "sent" && (one.stands || takenBack.has(one.entry)))
      .map(({ entry }) => entry),
  );
  const changes = (what: ActionDeed["what"]) =>
    since.filter((one) => one.did === "changed" && one.what === what).length;
  const hides = changes("confidential");
  const held = eyes.action(action);
  // Nor did one kept inside all along.
  if (held === null || sendings.size === 0 || (held.confidential && hides === 0)) return { told: 0, untold: 0 };
  const changed = since.filter((one, at) => {
    if (one.did === "recorded" || one.did === "taken_back") return one.entry !== null && sendings.has(one.entry);
    return (
      one.did === "moved" &&
      (isEnd(one.what) || isEnd(deeds.slice(at + 1).find((before) => before.did === "moved")?.what ?? null))
    );
  }).length;
  // Whether it is told as context goes by the statements it carries; and the risk is of those that tell of a breach alone.
  const carries = changes("states");
  return {
    told: changed + hides,
    untold: carries + (tellsOfBreach(eyes, held) || carries > 0 ? changes("tier") : 0),
  };
}

/** An action is read with how each breach it rests on stands, which asks how a prepared case stands, which asks this in
 *  turn. Asked again of a project meanwhile it can't tell; and nothing told here goes by how a breach stands. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export function outwardMoved(state: State, project: Id<string>, position: string | null) {
  state.asked = true;
  if (state.answering.has(project)) return null;
  state.answering.add(project);
  try {
    return movedSince(state, project, position);
  } finally {
    state.answering.delete(project);
  }
}
function movedSince(state: State, project: Id<string>, position: string | null) {
  const from = position === null ? null : placeIn(position);
  if (position !== null && from === null) return null;
  const own = ofFamily(state, project);
  if (own === null) return null;
  const { kinds, ...tells } = own;
  const told = sha256(canonicalJson(asJson(tells)));
  const { done, after } = doneSince(state, project, from?.after ?? null);
  let moved = from === null || from.told !== told;
  // Whether it may have been another between, with nothing held that says whether it was.
  let isUntold = false;
  if (from !== null && !moved) {
    const eyes = new Eyes(state, state.given.whole());
    const each = [...done].map(([action, count]) => doneTo(eyes, action, count));
    moved = each.some((one) => one.told > 1);
    const untold = each.reduce((sum, one) => sum + one.untold, 0);
    const releases = changesSince(state, from.profile, kinds);
    isUntold = own.acts.length > 0 && (releases === null || untold + releases > 1);
  }
  // What this family tells is in fixed sentences, with no words that could be removed.
  let expunged = false;
  const sources: { [name: string]: string } = {};
  for (const [name, source] of state.sources) {
    const theirs = source.movedAfter(project, from?.sources[name] ?? null);
    if (theirs === null) return null;
    moved ||= theirs.moved;
    expunged ||= theirs.expunged;
    sources[name] = theirs.next;
  }
  if (!moved && !expunged && isUntold) return null;
  const profile = timesChanged(state);
  return { moved, expunged, next: JSON.stringify({ after, profile, told, sources } satisfies Place) };
}

export function addSource(state: State, name: string, source: C.OutwardActSource): boolean {
  if (state.asked || state.sources.has(name)) return false;
  state.sources.set(name, source);
  return true;
}
