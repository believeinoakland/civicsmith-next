// What stands behind a connection the record derives, whoever derives it: the documents that hold it, and who or what
// says that it is so. Every reader of one asks here.

import { localDay } from "@civicsmith/found-civil-time";
import { ownerOf, type Relationship, type RelationshipKindName, rederive } from "@civicsmith/kernel-dimension";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Actor } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { factOf, MONEY_FACT_ID, statesOf } from "@civicsmith/substrate-money";
import { NORM_ID, type NormId, normDocuments } from "@civicsmith/substrate-norms";
import { type OccurrenceRead, obligationKinds, obligationOf, obligationRests } from "@civicsmith/substrate-obligations";
import { connectionFrom } from "@civicsmith/substrate-ties";
import { eventDocuments } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { ownSight, seesAllOf } from "./duties.ts";
import type { State } from "./state.ts";
import { accept, refuse, unique } from "./values.ts";

type Target = Extract<LegTarget, { readonly kind: "derived_connection" }>;
type Answer = Outcome<C.ConnectionBehind, C.ConnectionUnderived | C.ConnectionUnseen | C.ConnectionUnread>;
/** The documents that hold a thing; `null` where that can't be told. */
type Documents = readonly Id<string>[] | null;

export function connectionIn(state: State, ctx: CallContext, project: Id<string>, target: Target): Answer {
  const { metBy, usedIn } = obligationKinds(state.given.obligations);
  const kind = target.relationship as RelationshipKindName;
  if (kind === metBy) return ofDuty(state, ctx, project, target, "duty_met");
  if (kind === usedIn) return ofDuty(state, ctx, project, target, "power_used");
  return ofNaming(state, ctx, target);
}

/** One of two documents that name one thing. */
function ofNaming({ given }: State, ctx: CallContext, target: Target): Answer {
  const read = connectionFrom(given.ties, ctx, target.id, target.from);
  if (!read.ok) {
    const isHeld = connectionFrom(given.ties, given.whole(), target.id, target.from).ok;
    return refuse(isHeld ? "connection_unseen" : "connection_underived");
  }
  const { kind, references, cites, through, assertedBy } = read.value.connection;
  if (kind !== "mentioned_together" || through === null || assertedBy.by !== "system")
    return refuse("connection_unread");
  // What a member chose at the other end bears on what joins the two as much.
  const across = connectionFrom(given.ties, ctx, target.id, target.to);
  const removed = [read, across].flatMap((one) => (one.ok ? (one.value.mentions?.removed ?? []) : []));
  const passages = [references.from?.passage, references.to?.passage, ...cites];
  return accept({
    is: "named_alike",
    target,
    through: through as Id<string>,
    rule: assertedBy.version,
    documents: unique(passages.flatMap((one) => (one == null ? [] : [one.document as Id<string>]))),
    withheld: false,
    removed: oneEach(removed),
  });
}
/** One note for each letter, by its id, with the last day. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

// ---- an event that met a duty, or used a power ----

const DAY = /^\d{4}-\d\d-\d\d$/;
/** The days on which an instant lies: the team's own, and the one by UTC. */
function daysOf({ given }: State, asOf: string): readonly string[] {
  if (DAY.test(asOf)) return [asOf];
  const zone = given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  const day = typeof zone?.value === "string" ? localDay(asOf as never, zone.value) : null;
  return unique([...(typeof day === "string" ? [day] : []), asOf.slice(0, 10)]);
}
/** The connection as its owner derives it as of the first of these days or instants on which it does; `null` for none,
 *  `undefined` where that can't be told. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function derivedOn(
  state: State,
  ctx: CallContext,
  target: Target,
  on: readonly string[],
): Relationship | null | undefined {
  const { dimensions } = state.given;
  const { from, to, method } = target;
  const kind = target.relationship as RelationshipKindName;
  const owner = ownerOf(dimensions, kind);
  if (owner === null) return undefined;
  for (const asOf of on) {
    const read = rederive(dimensions, ctx, owner, { kind, from, to, derivation: { method, asOf } });
    if (!read.ok) return undefined;
    if (read.value !== null) return read.value;
  }
  return null;
}
/** Whether the two are joined, and by whose word, is as the record has it; and where that joins them no more, as by a
 *  paper on the event that not all the project may see, as the project's own papers do. What holds them is as the
 *  project's own papers have it, to whoever sees all that the project does, where these have both: another paper on the event is none that the
 *  case rests on, and keeps no owner from it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function ofDuty(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  target: Target,
  is: "duty_met" | "power_used",
): Answer {
  const whole = state.given.whole();
  const days = daysOf(state, target.asOf);
  const joinedTo = (sight: CallContext) => {
    const derived = derivedOn(state, sight, target, days);
    // A member may have taken it back since the day it was cited as of: then it stands no more, whatever that day held.
    return { derived, standing: derived == null ? derived : derivedOn(state, sight, target, [state.instant()]) };
  };
  const ofAll = joinedTo(whole);
  const isOfAll = ofAll.derived !== null && ofAll.standing !== null;
  const { derived, standing } = isOfAll ? ofAll : joinedTo(ownSight(state, project));
  if (derived === undefined || standing === undefined) return refuse("connection_unread");
  if (derived === null || standing === null) return refuse("connection_underived");
  // To a call that sees all the project does it is the project's, whatever another paper that it sees says.
  if (!(seesAllOf(ctx, project) && !isOfAll) && derivedOn(state, ctx, target, days) == null)
    return refuse("connection_unseen");
  const { id, derivation } = derived;
  // Whoever says so now: another may have said it anew after whoever did first took it back.
  const { grounds } = standing;
  const by: Actor | null = grounds.grade?.scale === "testimony" ? grounds.grade.author : null;
  const { from: obligation, to: event } = target;
  const own = seesAllOf(ctx, project) ? behind(state, ownSight(state, project), obligation, event) : null;
  const [held, seen] = own === null ? [whole, ctx].map((who) => behind(state, who, obligation, event)) : [own, own];
  if (held == null || by === null || derivation === undefined) return refuse("connection_unread");
  if (seen == null) return refuse("connection_unseen");
  return accept({
    is,
    target: { ...target, id, asOf: derivation.asOf },
    obligation,
    event,
    by,
    documents: seen.documents,
    withheld: held.documents.some((document) => !seen.documents.includes(document)),
    undocumented: held.undocumented,
    ofProject: own !== null,
  });
}
/** The documents that hold a duty or a power and those that hold an event, as a call may see them, and which of the
 *  two stands, in whole or in part, in none. */
function behind(state: State, who: CallContext, obligation: Id<string>, event: Id<string>) {
  const rests = obligationRests(state.given.obligations, who, obligation);
  const told = eventDocuments(state.given.time, who, event);
  if (!rests.ok || !told.ok) return null;
  const documents: Id<string>[] = [];
  for (const id of rests.value.on) {
    const of = documentsOf(state, who, id);
    if (of === null) return null;
    documents.push(...of);
  }
  const undocumented = [
    ...(rests.value.all ? [] : (["duty"] as const)),
    ...(told.value.length > 0 ? [] : (["event"] as const)),
  ];
  return { documents: unique([...documents, ...(told.value as readonly Id<string>[])]), undocumented };
}
/** The documents that hold the amounts of an occurrence's event and the limits of its duty they were held against, by
 *  which alone it is told whether the event set the duty running; none where the duty states no limits, and `null`
 *  where one can't be told to the call. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
export function amountsBehind(
  state: State,
  who: CallContext,
  { obligation, asOf, occurrence }: OccurrenceRead,
): Documents {
  const { heldAgainst } = occurrence.derivation;
  if (heldAgainst === undefined) return [];
  const held = obligationOf(state.given.obligations, who, obligation, asOf.slice(0, 10));
  if (!held.ok) return null;
  const { trigger } = held.value.fields;
  const { from = null, upTo = null } = (trigger.kind === "event" ? trigger.onlyWhere : undefined) ?? {};
  const limits = [from, upTo].flatMap((one) => (one === null ? [] : [one.limit]));
  // A limit corrected since is held against by its other states too, each read elsewhere.
  const { held: figures, unseen } = statesOf(state.given.money, who, limits);
  if (unseen) return null;
  const states = figures.flatMap((one) => one?.states ?? []);
  const facts = unique([...heldAgainst.facts, ...limits, ...states.map(({ fact }) => fact)]);
  const all = facts.map((id) => documentsOf(state, who, id as Id<string>));
  return all.every((one) => one !== null) ? unique(all.flat() as Id<string>[]) : null;
}
/** The documents behind one thing a duty rests on: a norm's text, what a money fact was read from, or itself. */
function documentsOf({ given }: State, who: CallContext, id: Id<string>, passed: readonly string[] = []): Documents {
  if (parseId(NORM_ID, id).ok) {
    const read = normDocuments(given.norms, who, id as NormId);
    return read.ok ? (read.value as readonly Id<string>[]) : null;
  }
  if (!parseId(MONEY_FACT_ID, id).ok) return [id];
  const fact = factOf(given.money, who, id);
  if (!fact.ok || passed.includes(id)) return null;
  const { source } = fact.value;
  if ("passage" in source) return [source.passage.document as Id<string>];
  if ("fact" in source) return documentsOf({ given } as State, who, source.fact, [...passed, id]);
  const bound = given.bindingOf(who, source.tableRow.table, source.tableRow.binding);
  const passage = bound.ok ? bound.value?.passage : undefined;
  return passage === undefined ? null : [passage.document as Id<string>];
}
