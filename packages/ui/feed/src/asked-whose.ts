// Whose a request for work is, and who is told of it: whoever asked has it until another takes it; the first who takes
// it has it, until they let it go, pass it on, leave the team or may no longer see all it names. What each act writes
// is a line, of which the last says who took it.
import { canonicalJson, type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkKindName, WorkRequest, WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { isSession, runIn, type State } from "./state.ts";
import { ASKED, ASKED_HANDED, ASKED_LINE, ASKED_OF, ASKED_WHAT, DONE } from "./tables.ts";
import { accept, refuse, textOrNull } from "./values.ts";

/** How long one marked done can be brought back, as long as `recently_resolved` tells of it. */
export const DAY = 86_400_000;
const BACK = 14 * DAY;
/** The ids of a request's items, as `kernel/notice` makes them of a kind's id and the item's key: the to-do of whoever has
 *  it, and what the others are told while nobody has taken it. */
export const ITEM = "feed-10:";
const TO_TAKE = "feed-11:";
/** The request an item is of, or `null` for an item of something else. */
export const requestIn = (item: string): string | null =>
  item.startsWith(ITEM) || item.startsWith(TO_TAKE) ? item.slice(ITEM.length) : null;

/** What was last done with whose a request is. */
type Line = {
  readonly line: number;
  readonly did: "taken" | "forwarded" | "let_go";
  readonly by: Actor;
  readonly to: Actor | null;
};
/** A request as it is held. */
export type Held = {
  readonly request: WorkRequestId;
  readonly kind: WorkKindName;
  /** What is asked, as its package said it, and the same as it is kept. */
  readonly ask: JsonValue;
  readonly what: string;
  readonly subject: Id<string> | null;
  readonly at: Instant;
  readonly receiver: WorkRequest["receiver"];
  readonly asker: Actor;
  /** Who gave it to the assistant, or was giving it as the program stopped. */
  readonly handedBy: readonly Actor[];
  readonly last: Line | null;
  readonly done: boolean;
};

function heldIn(row: Row): Held {
  const what = String(row.ask);
  const last = textOrNull(row.last);
  const [line, did, by, to] = last === null ? [] : (JSON.parse(last) as readonly [number, Line["did"], Actor, Actor]);
  return {
    request: String(row.request) as WorkRequestId,
    kind: String(row.kind) as WorkKindName,
    ask: JSON.parse(what) as JsonValue,
    what,
    subject: textOrNull(row.subject) as Id<string> | null,
    at: String(row.at) as Instant,
    receiver: String(row.receiver) as Held["receiver"],
    asker: String(row.asker) as Actor,
    handedBy: JSON.parse(String(row.handed)) as readonly Actor[],
    last: line === undefined || did === undefined || by === undefined ? null : { line, did, by, to: to ?? null },
    done: row.mark === "done",
  };
}
type Sought = {
  readonly asker?: Actor;
  readonly request?: string;
  /** What it names, or its kind, for one that names nothing. */
  readonly names?: string;
  /** Leaves out what was marked done before then, before anything else is read of it: what was asked stays for good, so
   *  most of it is long done. */
  readonly since?: Instant;
};
/** The requests sought, in the order they were asked, all of whose things still have their row. */
const requests = ({
  asker = null,
  request = null,
  names = null,
  since = null,
}: Partial<Record<keyof Sought, string | null>>) =>
  sql`SELECT a.*, w.ask, w.subject,
      (SELECT json_group_array(h.by_actor) FROM ${ASKED_HANDED} h WHERE h.request = a.request) AS handed,
      (SELECT json_array(l.line, l.did, l.by_actor, l.to_actor) FROM ${ASKED_LINE} l WHERE l.request = a.request ORDER BY l.line DESC LIMIT 1) AS last,
      (SELECT d.did FROM ${DONE} d WHERE d.item = ${ITEM} || a.request ORDER BY d.write_order DESC LIMIT 1) AS mark
    FROM ${ASKED} a JOIN ${ASKED_WHAT} w ON w.request = a.request
    WHERE (${asker} IS NULL OR a.asker = ${asker}) AND (${request} IS NULL OR a.request = ${request})
      AND (${since} IS NULL OR coalesce((SELECT d.did = 'done' AND d.at < ${since} FROM ${DONE} d WHERE d.item = ${ITEM} || a.request ORDER BY d.write_order DESC LIMIT 1), 0) = 0)
      AND (${names} IS NULL OR a.kind = ${names} OR a.request IN (SELECT request FROM ${ASKED_OF} WHERE id = ${names}))
      AND a.names = (SELECT count(*) FROM ${ASKED_OF} o WHERE o.request = a.request)
    ORDER BY a.n`;
export const held = (state: State, sought: Sought, tx: Transaction | null = null): readonly Held[] =>
  (tx === null ? state.rows(requests(sought)) : runIn(tx, requests(sought))).map(heldIn);
/** The request an item is of, whether or not the call may be told of it. */
export function heldOf(state: State, item: string, tx: Transaction | null = null): Held | null {
  const request = requestIn(item);
  return request === null ? null : (held(state, { request }, tx)[0] ?? null);
}
/** Whether a member still has open the very same as is asked now. */
export const isAskedAlready = (
  state: State,
  tx: Transaction,
  asker: Actor,
  { kind, ask, subject }: Pick<WorkRequest, "kind" | "ask" | "subject">,
): boolean => {
  const what = canonicalJson(ask);
  return held(state, { asker }, tx).some(
    (one) => !one.done && one.kind === kind && one.what === what && one.subject === subject,
  );
};

// ---- whose one is ----

/** A request as a call is told of it: what it is of; who has it, by an act of theirs or another's (`isTaken`) or as whoever
 *  asked, `null` while neither can act on it; the projects whose joined members may take it (`shared`), and those of them
 *  that the caller has joined (`projects`), of whose members alone they may be told anything. */
export type Told = {
  readonly held: Held;
  readonly asked: C.AskedOf;
  readonly has: Actor | null;
  readonly isTaken: boolean;
  readonly shared: readonly Id<string>[];
  readonly projects: readonly Id<string>[];
};

/** Whether a member may see all that a request names, whether or not they are calling. */
const mayHave = async (state: State, ctx: CallContext, member: Actor, of: Held): Promise<boolean> =>
  member === ctx.caller || (state.given.activeMember(member) && (await state.given.mayBeAsked(ctx, member, of)));

const isJoined = (state: State, projects: readonly Id<string>[], member: Actor): boolean =>
  projects.some((project) => state.given.joined(project, member));
const isVisible = (state: State, project: Id<string>): boolean => state.given.hidden(project)?.hidden === false;

/** The projects a request is shared with, or `null` for one that is its asker's alone. That a hidden project draws on a
 *  question is for its own members to know, and a request taken by one of them would tell its asker. So a hidden one
 *  counts only while the asker is in it, or, for one who was, once the asker is told nothing of the request at all. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
async function sharedOf(state: State, ctx: CallContext, one: Held): Promise<readonly Id<string>[] | null> {
  const { asker } = one;
  const concerned = await state.given.sharedWith(ctx, one);
  if (concerned === null) return null;
  const counted: Id<string>[] = [];
  for (const project of concerned) {
    const isCounted =
      isVisible(state, project) ||
      state.given.joined(project, asker) ||
      (state.given.lastJoined(project, asker) !== null && !(await mayHave(state, ctx, asker, one)));
    if (isCounted) counted.push(project);
  }
  return counted;
}

/** Whether no other than whoever asked has or had a request. */
export const isWithAsker = ({ asker, last, handedBy }: Held): boolean =>
  [last?.to ?? asker, ...handedBy].every((member) => member === asker);
/** Whether nobody but whoever asked, who calls, was ever told of a request: it is of a kind that stays with them, and no
 *  other has or had it. Where it can't be told now whom it concerns it counts as shared. */
export const isOnlyAskers = async (state: State, ctx: CallContext, one: Held): Promise<boolean> =>
  isWithAsker(one) &&
  (await state.given.sharedWith(ctx, one)) === null &&
  (await state.given.mayBeAsked(ctx, one.asker, one));

/** What the call is told of a request, or `null` for nothing. The call has to see all it names. Then it is told to whoever
 *  asked and to whoever has it; and, until it is done, to the joined members of a project it is shared with; and one that
 *  is shared with none, on the page of what it is about, to everybody. One that is its asker's alone is told to no other,
 *  nor is one that a member of a hidden project has whom the caller may not know of: that somebody has it would tell of
 *  that project. A list (`listed`) has no place for what the caller can't take and doesn't have, so of that no more is
 *  asked than it takes to know so: a list looks at every open request of the team. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export async function toldOf(state: State, ctx: CallContext, one: Held | null, listed = false): Promise<Told | null> {
  if (one === null) return null;
  const { asker, last, done } = one;
  const { caller } = ctx;
  const given = last?.to ?? null;
  const isParty = caller === asker || caller === given;
  if (done && !isParty) return null;
  const sharedWith = await sharedOf(state, ctx, one);
  const shared = sharedWith ?? [];
  const isOpen = sharedWith !== null && (isJoined(state, shared, caller) || (shared.length === 0 && !listed));
  if (!isParty && !isOpen) return null;
  // Whoever has it is in a project it is shared with: who left that has it no more, nor has anybody but whoever asked one
  // that is shared with none any more, unless they are gone, when it would be with nobody.
  const isTaken =
    given !== null &&
    (given === asker ||
      isJoined(state, shared, given) ||
      (shared.length === 0 && !(await mayHave(state, ctx, asker, one)))) &&
    (await mayHave(state, ctx, given, one));
  if (listed && !done && isTaken && caller !== given) return null;
  if (isTaken && !mayKnow(state, ctx, { held: one, shared }, given)) return null;
  const asked = await state.given.asked(ctx, one);
  if (asked === null) return null;
  const has = isTaken ? given : (await mayHave(state, ctx, asker, one)) ? asker : null;
  const projects = shared.filter((project) => state.given.joined(project, caller));
  return { held: one, asked, has, isTaken, shared, projects };
}
/** Whether the call may take a request that nobody took: as whoever asked, or a joined member of a project it concerns. */
export const mayTake = ({ caller }: CallContext, { held: of, isTaken, shared, projects }: Told): boolean =>
  !isTaken && (projects.length > 0 || (of.asker === caller && shared.length > 0));

/** Whether a member who has a request is named to the call: themself, whoever asked, or one who is in a project it
 *  concerns together with the caller. Of any other it is said at most that somebody has it: their name would tell of a
 *  project that the caller isn't in, and who is. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const isNamed = (state: State, { caller }: CallContext, { held: of, shared }: Whose, member: Actor): boolean =>
  member === caller ||
  member === of.asker ||
  shared.some((project) => state.given.joined(project, caller) && state.given.joined(project, member));
type Whose = Pick<Told, "held" | "shared">;
/** Whether the call may know that a member has a request: whoever asked may, and else one to whom that member is named, or
 *  where they are in a project that everybody may find. */
const mayKnow = (state: State, ctx: CallContext, of: Whose, member: Actor): boolean =>
  ctx.caller === of.held.asker ||
  isNamed(state, ctx, of, member) ||
  of.shared.some((project) => isVisible(state, project) && state.given.joined(project, member));
/** A request as it was asked. */
export const requestOf = ({ request: id, kind, receiver, ask, subject }: Held): WorkRequest => ({
  ...{ id, kind, receiver, ask, subject },
});
/** What the call may do with a request beside marking it done, which its item and the page of what it is about offer alike:
 *  nothing of one that is done, can't be done now, or that the assistant has, at work or waiting; and taking it only
 *  where it isn't theirs yet, since whoever asked has it already. */
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export async function mayOf(
  ctx: CallContext,
  told: Told,
  run: C.AskedRun | null,
  assists: ReturnType<C.AssistsReader>,
): Promise<{ readonly start: boolean; readonly take: boolean; readonly passOn: boolean; readonly letGo: boolean }> {
  const { held: of, asked, has, isTaken, shared, projects } = told;
  const isFree = !of.done && asked.over === null && (run === null || run.stands === "ended");
  const isTheirs = isFree && has === ctx.caller;
  return {
    start: isTheirs && (await assists(requestOf(of))),
    take: isFree && !isTheirs && mayTake(ctx, told),
    passOn: isTheirs && projects.length > 0,
    letGo: isTheirs && isTaken && (shared.length > 0 || of.asker !== ctx.caller),
  };
}
/** Whether the caller may be told who marked a request done: not where that member could be in none of its projects but a
 *  hidden one that the caller isn't in, or is in no longer. */
// canon:jgjdb8 — The feed carries a bounded list of to-dos recently resolved, each naming who and when
// canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
export async function mayNameDoer(state: State, ctx: CallContext, item: string, by: Actor): Promise<boolean> {
  const one = heldOf(state, item);
  if (one === null || by === ctx.caller || by === one.asker) return true;
  const concerned = (await state.given.sharedWith(ctx, one)) ?? [];
  const known = concerned.filter((project) => isVisible(state, project) || state.given.joined(project, ctx.caller));
  return known.length === concerned.length || isJoined(state, known, by);
}
const naming = (state: State, ctx: CallContext, told: Told, member: Actor) =>
  isNamed(state, ctx, told, member) ? { items: [member as string as Id<string>] } : {};

/** The requests a call may be told of in a list: what is to do, and what was marked done so lately that it may be brought
 *  back, by whoever asked it or had it, which the feed leaves out of the list by the mark. */
export const listedFor = (state: State, { caller }: CallContext): readonly Held[] =>
  held(state, { since: instantAt(state.given.clock.now() - BACK, "millisecond") }).filter(
    ({ done, asker, last }) => !done || asker === caller || last?.to === caller,
  );

/** The run that a request has for the caller, `null` for none. Only one that they gave to the assistant is asked about, or
 *  one whose run a reply may have begun, since each is a look for each reading of the queue. */
export const runOf = async (
  state: State,
  ctx: CallContext,
  { request, handedBy }: Held,
  says: C.AskedSays,
): Promise<C.AskedRun | null> =>
  handedBy.includes(ctx.caller) || says === "plan_options_reply" ? await state.given.run(ctx, request) : null;

// ---- taking one, letting it go, passing it on ----

/** Writes that a request has gone to somebody, or back to whoever asked, and answers the line's number. */
export function writeLine(
  state: State,
  tx: Transaction,
  { held: { request, last } }: Pick<Told, "held">,
  ctx: CallContext,
  did: Line["did"],
  to: Actor | null,
): number {
  const line = (last?.line ?? 0) + 1;
  runIn(
    tx,
    sql`INSERT INTO ${ASKED_LINE} (request, line, did, by_actor, to_actor, at) VALUES (${request}, ${line}, ${did}, ${ctx.caller}, ${to}, ${state.instant()})`,
  );
  return line;
}
/** Whether a request is still with whom it was with as it was judged for the caller, by whoever it had last gone to then
 *  (`before`), or has come to the caller since: another may have taken it, or the caller let it go, while the call
 *  waited. */
export const isStillWith = ({ asker, last }: Held, before: Actor | null, caller: Actor): boolean => {
  const to = last?.to ?? null;
  return to === before || to === caller || (to === null && (asker === caller || before !== caller));
};
/** The request as the transaction finds it, where it is as it was judged; of two who take it at once the first has it. */
export function stillSo(state: State, ctx: CallContext, tx: Transaction, told: Told) {
  const { request, last } = told.held;
  const [now] = held(state, { request }, tx);
  if (now === undefined) return refuse("asked_unknown");
  if (now.done) return refuse("item_done");
  if (isStillWith(now, last?.to ?? null, ctx.caller)) return accept({ ...told, held: now });
  const to = now.last?.to ?? null;
  return to !== null && mayKnow(state, ctx, told, to)
    ? refuse("asked_taken", naming(state, ctx, told, to))
    : refuse("asked_unknown");
}
/** What the call is told of an item's request that is still to do. */
async function openTo(state: State, ctx: CallContext, item: string) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const told = await toldOf(state, ctx, heldOf(state, item));
  if (told === null) return refuse("asked_unknown");
  return told.held.done ? refuse("item_done") : accept(told);
}
const itemOf = ({ held: { request } }: Told) => ({ item: `${ITEM}${request}` });
/** The same of one that the caller has, and may give out of their hands. */
async function theirs(state: State, ctx: CallContext, item: string) {
  const told = await openTo(state, ctx, item);
  if (!told.ok) return told;
  const { has, isTaken, held: of, asked } = told.value;
  if (has !== ctx.caller)
    return isTaken && has !== null
      ? refuse("asked_taken", naming(state, ctx, told.value, has))
      : refuse("asked_untaken");
  // What its run brings is told to its own member alone, so the two aren't parted while it goes on.
  const run = await runOf(state, ctx, of, asked.says);
  return run === null || run.stands === "ended" ? told : refuse("asked_with_assistant");
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function takeAskedRun(state: State, ctx: CallContext, { item }: { readonly item: string }) {
  const told = await openTo(state, ctx, item);
  if (!told.ok) return told;
  const { has, isTaken } = told.value;
  if (isTaken && has !== null)
    return has === ctx.caller ? accept(itemOf(told.value)) : refuse("asked_taken", naming(state, ctx, told.value, has));
  if (!mayTake(ctx, told.value)) return refuse("asked_not_shared");
  const { held: of, projects } = told.value;
  const isStillIn = () => of.asker === ctx.caller || isJoined(state, projects, ctx.caller);
  return state.transact(ctx, (tx) => {
    const now = stillSo(state, ctx, tx, told.value);
    if (!now.ok) return now;
    if (!isStillIn()) return refuse("asked_not_shared");
    writeLine(state, tx, now.value, ctx, "taken", ctx.caller);
    return accept(itemOf(now.value));
  });
}
export async function letGoAskedRun(state: State, ctx: CallContext, { item }: { readonly item: string }) {
  const told = await theirs(state, ctx, item);
  if (!told.ok) return told;
  return state.transact(ctx, (tx) => {
    const now = stillSo(state, ctx, tx, told.value);
    if (!now.ok) return now;
    // Of whoever asked and never took it there is nothing to let go.
    if (now.value.held.last?.to === ctx.caller) writeLine(state, tx, now.value, ctx, "let_go", null);
    return accept(itemOf(now.value));
  });
}
export async function forwardAskedRun(
  state: State,
  ctx: CallContext,
  { item, to: asked }: { readonly item: string; readonly to: string },
) {
  const told = await theirs(state, ctx, item);
  if (!told.ok) return told;
  if (told.value.projects.length === 0) return refuse("asked_not_shared");
  const to = asked as Actor;
  // Only by the projects that the caller is in, so that no answer tells who is in another.
  const isFit = () => isJoined(state, told.value.projects, to);
  if (!isFit() || !(await mayHave(state, ctx, to, told.value.held))) return refuse("asked_recipient_unfit");
  return state.transact(ctx, (tx) => {
    const now = stillSo(state, ctx, tx, told.value);
    if (!now.ok) return now;
    if (!isFit()) return refuse("asked_recipient_unfit");
    writeLine(state, tx, now.value, ctx, to === ctx.caller ? "taken" : "forwarded", to);
    return accept({ ...itemOf(now.value), to });
  });
}

/** Whom a request is with, as a refusal tells it, where the call is told of the request and another has it; `null` else,
 *  as for an item of anything else. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export async function withAnother(state: State, ctx: CallContext, item: string) {
  const told = item.startsWith(ITEM) ? await toldOf(state, ctx, heldOf(state, item)) : null;
  if (told === null || told.has === null || told.has === ctx.caller) return null;
  return isNamed(state, ctx, told, told.has) ? [{ name: "with", value: String(told.has) }] : [];
}

// ---- those about one thing ----

export async function askedOfThingRun(
  state: State,
  ctx: CallContext,
  { of }: { readonly of: { readonly kind: string; readonly id: string } },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const asked: C.AskedShown[] = [];
  const assists = state.given.assists(ctx);
  for (const one of held(state, { names: of.id, since: state.instant() }).toReversed()) {
    const told = one.done ? null : await toldOf(state, ctx, one);
    // One that names nothing is found by its kind, by which one that names a project isn't.
    if (told === null || (one.kind === of.id && told.asked.subject.id !== of.id)) continue;
    const { says, over, words, case: under } = told.asked;
    const { has, isTaken } = told;
    const run = has === ctx.caller ? await runOf(state, ctx, one, says) : null;
    const may = await mayOf(ctx, told, run, assists);
    asked.push({
      item: `${ITEM}${one.request}`,
      ...{ request: one.request, by: one.asker, at: one.at, says, over, words, case: under, taken: isTaken },
      with: has !== null && isNamed(state, ctx, told, has) ? has : null,
      ...{ mayTake: may.take, mayStart: may.start, mayPassOn: may.passOn, mayLetGo: may.letGo, run },
      handed: has !== null && one.handedBy.includes(has),
    });
  }
  return accept({ asked });
}

// ---- what a member passed on ----

/** The requests a member passed on, each with whom to and when, latest last. */
export const passedOnBy = (state: State, member: Actor) =>
  state
    .rows(sql`SELECT request, line, to_actor, at FROM ${ASKED_LINE} WHERE by_actor = ${member} AND did = 'forwarded'`)
    .map((row) => ({
      request: String(row.request),
      line: Number(row.line),
      to: String(row.to_actor) as Actor,
      at: String(row.at) as Instant,
    }));
