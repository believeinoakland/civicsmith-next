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
    done: (textOrNull(row.mark) ?? "").startsWith("done "),
  };
}
type Sought = {
  readonly asker?: Actor;
  readonly request?: string;
  /** What it names, or its kind, for one that names nothing. */
  readonly names?: string;
  /** Leaves out what was marked done before then. */
  readonly since?: Instant;
};
/** The requests sought, in the order they were asked, all of whose things still have their row. */
const requests = ({
  asker = null,
  request = null,
  names = null,
  since = null,
}: Partial<Record<keyof Sought, string | null>>) =>
  sql`SELECT * FROM (
    SELECT a.*, w.ask, w.subject,
      (SELECT json_group_array(h.by_actor) FROM ${ASKED_HANDED} h WHERE h.request = a.request) AS handed,
      (SELECT json_array(l.line, l.did, l.by_actor, l.to_actor) FROM ${ASKED_LINE} l WHERE l.request = a.request ORDER BY l.line DESC LIMIT 1) AS last,
      (SELECT d.did || ' ' || d.at FROM ${DONE} d WHERE d.item = ${ITEM} || a.request ORDER BY d.write_order DESC LIMIT 1) AS mark
    FROM ${ASKED} a JOIN ${ASKED_WHAT} w ON w.request = a.request
    WHERE (${asker} IS NULL OR a.asker = ${asker}) AND (${request} IS NULL OR a.request = ${request})
      AND (${names} IS NULL OR a.kind = ${names} OR a.request IN (SELECT request FROM ${ASKED_OF} WHERE id = ${names}))
      AND a.names = (SELECT count(*) FROM ${ASKED_OF} o WHERE o.request = a.request)
  ) WHERE ${since} IS NULL OR mark IS NULL OR mark NOT LIKE 'done %' OR mark >= 'done ' || ${since} ORDER BY n`;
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
 *  asked, `null` while neither can act on it; and the projects whose joined members may take it. */
export type Told = {
  readonly held: Held;
  readonly asked: C.AskedOf;
  readonly has: Actor | null;
  readonly isTaken: boolean;
  readonly projects: readonly Id<string>[];
};

/** Whether a member may see all that a request names, whether or not they are calling. */
const mayHave = async (state: State, ctx: CallContext, member: Actor, of: Held): Promise<boolean> =>
  member === ctx.caller || (state.given.activeMember(member) && (await state.given.mayBeAsked(ctx, member, of)));

/** The projects a request concerns of which whoever asked knows. One that draws on their question and that they never
 *  joined isn't among them while it is hidden: that a member of it took their request would tell them of it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const projectsOf = (state: State, { asker }: Held, { sharedWith }: C.AskedOf): readonly Id<string>[] =>
  sharedWith === "asker"
    ? []
    : sharedWith.filter(
        (project) => state.given.lastJoined(project, asker) !== null || state.given.hidden(project)?.hidden === false,
      );
const isJoined = (state: State, projects: readonly Id<string>[], member: Actor): boolean =>
  projects.some((project) => state.given.joined(project, member));

/** What the call is told of a request, or `null` for nothing. The call has to see all it names. Then it is told to whoever
 *  asked and to whoever has it; to the joined members of a project it concerns; and one that concerns none, on the page of
 *  what it is about, to everybody. One that is its asker's alone is told to no other. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export async function toldOf(state: State, ctx: CallContext, one: Held | null): Promise<Told | null> {
  if (one === null) return null;
  const { asker, last } = one;
  const asked = await state.given.asked(ctx, one);
  if (asked === null) return null;
  const projects = projectsOf(state, one, asked);
  const given = last?.to ?? null;
  const isOpen = asked.sharedWith !== "asker" && (projects.length === 0 || isJoined(state, projects, ctx.caller));
  if (ctx.caller !== asker && ctx.caller !== given && !isOpen) return null;
  const isTaken = given !== null && (await mayHave(state, ctx, given, one));
  const has = isTaken ? given : (await mayHave(state, ctx, asker, one)) ? asker : null;
  return { held: one, asked, has, isTaken, projects };
}
/** Whether the call may take a request that nobody took: as whoever asked, or a joined member of a project it concerns. */
export const mayTake = (state: State, ctx: CallContext, { held: of, isTaken, projects }: Told): boolean =>
  !isTaken && projects.length > 0 && (of.asker === ctx.caller || isJoined(state, projects, ctx.caller));

/** Whether a member who has a request is named to the call: themself, whoever asked, or one who is in a project it
 *  concerns together with the caller. Of any other it is said that somebody has it: their name would tell that a project
 *  draws on this which the caller may know nothing of. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const isNamed = (state: State, ctx: CallContext, { held: of, projects }: Told, member: Actor): boolean =>
  member === ctx.caller ||
  member === of.asker ||
  projects.some((project) => state.given.joined(project, ctx.caller) && state.given.joined(project, member));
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
/** The request as the transaction finds it, where it is as it was judged: another may have taken it while the call waited,
 *  and the first has it. */
export function stillSo(state: State, ctx: CallContext, tx: Transaction, told: Told) {
  const { request, last } = told.held;
  const [now] = held(state, { request }, tx);
  if (now === undefined) return refuse("asked_unknown");
  if (now.done) return refuse("item_done");
  if (now.last?.line === last?.line) return accept(told);
  const to = now.last?.to ?? null;
  return to === null || to === ctx.caller
    ? accept({ ...told, held: now })
    : refuse("asked_taken", naming(state, ctx, told, to));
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
  if (!mayTake(state, ctx, told.value)) return refuse("asked_not_shared");
  return state.transact(ctx, (tx) => {
    const now = stillSo(state, ctx, tx, told.value);
    if (!now.ok) return now;
    if (!mayTake(state, ctx, now.value)) return refuse("asked_not_shared");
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
  // Only what the caller knows of is gone by, so that a refusal tells of no project they may know nothing of.
  const known = told.value.projects.filter(
    (project) => told.value.held.asker === ctx.caller || state.given.joined(project, ctx.caller),
  );
  const isFit = () => isJoined(state, known, to);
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
  for (const one of held(state, { names: of.id }).toReversed()) {
    const told = one.done ? null : await toldOf(state, ctx, one);
    if (told === null || told.asked.subject.id !== of.id || told.asked.subject.kind !== of.kind) continue;
    const { says, over, words } = told.asked;
    const { has, isTaken } = told;
    const isTheirs = has === ctx.caller;
    asked.push({
      item: `${ITEM}${one.request}`,
      ...{ request: one.request, by: one.asker, at: one.at, says, over, words, taken: isTaken },
      with: has !== null && isNamed(state, ctx, told, has) ? has : null,
      mayTake: mayTake(state, ctx, told),
      run: isTheirs ? await runOf(state, ctx, one, says) : null,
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
