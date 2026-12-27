// The lists of actions: by what they are listed by, and those a project initiated, in the short form that somebody
// invited to it is shown. Each is filled past what the call may not see, so that its length and its position tell
// nothing of that.
import { canonicalJson, type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, type Statement, sql } from "@civicsmith/kernel-store";
import { determinationsSeen } from "@civicsmith/slice-determinations";
import { gate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import { successOf } from "@civicsmith/slice-success-records";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { PAGE_MAX } from "./declare.ts";
import { addressedTo } from "./derive.ts";
import { Eyes, holderToday } from "./eyes.ts";
import { STATES } from "./fold.ts";
import { type HeldAction, heldAction, standingOf } from "./held.ts";
import { mayGoOut } from "./judged.ts";
import { kindNow } from "./kinds.ts";
import { readAs } from "./letters.ts";
import type { ActionParts } from "./parts.ts";
import { briefShown, statesOf } from "./shown.ts";
import { orderAt, positionAt, type State, sightInto } from "./state.ts";
import { NAMED, STANDING } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** A page of the actions a statement finds, the newest first, each as `show` has it, or left out where that is `null`.
 *  `find` answers those before a place, so many at a time, and `isAsked` says by its row alone which are meant. */
function pageOfActions<T>(
  state: State,
  list: string,
  after: string | null,
  limit: number,
  find: (before: number, many: number) => Statement,
  isAsked: (row: Row) => boolean,
  show: (held: HeldAction) => T | null,
): Outcome<C.ActionPage<T>, C.PositionMalformed> {
  const from = orderAt(state, list, after);
  if (!from.ok) return from;
  const most = limitOf(limit, PAGE_MAX);
  const found: { readonly n: number; readonly item: T }[] = [];
  for (let before = from.value ?? Number.MAX_SAFE_INTEGER; found.length <= most; ) {
    const rows = state.rows(find(before, PAGE_MAX));
    for (const row of rows) {
      const { action, n } = row;
      const held = isAsked(row) ? heldAction(state, String(action)) : null;
      const item = held === null ? null : show(held);
      if (item !== null) found.push({ n: Number(n), item });
      if (found.length > most) break;
    }
    if (rows.length < PAGE_MAX) break;
    before = Number(rows.at(-1)?.n);
  }
  const items = found.slice(0, most);
  const last = items.at(-1);
  return accept({
    items: items.map((one) => one.item),
    next: found.length > most && last !== undefined ? positionAt(state, list, last.n) : null,
  });
}
/** Whether the call may see a thing that actions rest on, whichever kind it is. */
function basisSeen(state: State, ctx: CallContext, thing: string): boolean {
  const { determinations, successes, stances } = state.given;
  if (determinationsSeen(determinations, ctx, [thing])[0] === true || successOf(successes, ctx, thing).ok) return true;
  const [stands] = thingsSeen(stances, ctx, [thing as Id<string>]);
  return stands === "seen" || stands === "gone";
}

export function actionsHeld(
  state: State,
  ctx: CallContext,
  by: C.ActionsBy,
  after: string | null,
  limit: number,
): Outcome<C.ActionPage<C.ActionBrief>, C.PositionMalformed> {
  const list = `actions ${sha256(canonicalJson(by as unknown as JsonValue))}`;
  const { to, restsOn, project, kind } = by;
  const isHidden =
    (project !== null && sightInto(state, ctx, project as Id<string>) === null) ||
    // The registry is everybody's, and whoever sees an action sees whom it speaks to: an office is as none only where
    // nothing has the id.
    (to !== null && !entityOf(state.given.entities, ctx, to).ok) ||
    (restsOn !== null && !basisSeen(state, ctx, restsOn));
  if (isHidden) {
    const from = orderAt(state, list, after);
    return from.ok ? accept({ items: [], next: null }) : from;
  }
  const addressed = to === null ? null : readAs(state, [to as EntityId]);
  const states = (by.move === null ? STATES : statesOf(by.move)).filter((one) => by.state === null || one === by.state);
  /** The narrowest index that serves: what else it is listed by is judged of each action it finds. */
  const find = (before: number, many: number): Statement => {
    if (restsOn !== null)
      return sql`SELECT DISTINCT s.action, s.n, s.project, s.kind, s.state FROM ${NAMED} m JOIN ${STANDING} s ON s.action = m.action WHERE m.thing = ${restsOn} AND m.how = 'rests_on' AND s.n < ${before} ORDER BY s.n DESC LIMIT ${many}`;
    if (addressed !== null)
      return sql`SELECT DISTINCT s.action, s.n, s.project, s.kind, s.state FROM ${NAMED} m JOIN ${STANDING} s ON s.action = m.action WHERE m.thing IN (SELECT value FROM json_each(${JSON.stringify(addressed)})) AND m.how = 'to' AND s.n < ${before} ORDER BY s.n DESC LIMIT ${many}`;
    if (project !== null)
      return sql`SELECT action, n, project, kind, state FROM ${STANDING} WHERE project = ${project} AND n < ${before} ORDER BY n DESC LIMIT ${many}`;
    // Nothing but a determination or a success can have moved.
    if (by.basisMoved)
      return sql`SELECT DISTINCT s.action, s.n, s.project, s.kind, s.state FROM ${NAMED} m JOIN ${STANDING} s ON s.action = m.action WHERE ((m.thing >= 'DETR-' AND m.thing < 'DETR.') OR (m.thing >= 'GAIN-' AND m.thing < 'GAIN.')) AND m.how = 'rests_on' AND s.n < ${before} ORDER BY s.n DESC LIMIT ${many}`;
    if (kind !== null)
      return sql`SELECT action, n, project, kind, state FROM ${STANDING} WHERE kind = ${kind} AND n < ${before} ORDER BY n DESC LIMIT ${many}`;
    return sql`SELECT action, n, project, kind, state FROM ${STANDING} WHERE state IN (SELECT value FROM json_each(${JSON.stringify(states)})) AND n < ${before} ORDER BY n DESC LIMIT ${many}`;
  };
  // Whether the call may see it is told by its project, before anything else of it is read.
  const seen = new Map<unknown, boolean>();
  const isSeen = (of: unknown): boolean => {
    const known = seen.get(of) ?? sightInto(state, ctx, of as Id<string> | null) !== null;
    seen.set(of, known);
    return known;
  };
  const isAsked = (row: Row) =>
    isSeen(row.project ?? null) &&
    (project === null || row.project === project) &&
    (kind === null || row.kind === kind) &&
    (states as readonly unknown[]).includes(row.state);
  return pageOfActions(state, list, after, limit, find, isAsked, (held) => {
    if (addressed !== null && !(addressed as readonly unknown[]).includes(addressedTo(held))) return null;
    const eyes = Eyes.on(state, ctx, held);
    // One listed by what is withheld of it would tell that it rests on that.
    if (restsOn !== null && eyes?.tells(restsOn)) return null;
    const brief = eyes === null ? null : briefShown(eyes);
    return brief === null || (by.basisMoved && !brief.basisMoved) ? null : brief;
  });
}

/** Whom an action speaks to, with no word a member wrote. `tells` says what would tell of a source to a reader whom a
 *  published case alone let in. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:7cvd5p — The skeleton excludes the project's own content and participants
function outlineOf(
  state: State,
  ctx: CallContext,
  to: ActionParts["to"],
  tells: (what: Id<string>) => boolean,
): C.ActionOutline["to"] {
  switch (to.is) {
    case "office": {
      const { holder, removed } = holderToday(state, ctx, to.office);
      return {
        ...to,
        heldBy: holder === null || tells(holder) ? null : holder,
        holderRemoved: removed.filter(({ document }) => !tells(document)),
      };
    }
    case "press":
      return { is: to.is, of: to.outlet };
    case "organization":
    case "civic_team":
      return { is: to.is, of: to.of };
    default:
      return { is: to.is };
  }
}
type Refused = C.PositionMalformed | "project_absent" | "not_a_participant" | "not_joined" | "not_an_owner";
// canon:9k444v — Skeleton
export async function projectActionsRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<C.ActionPage<C.ActionOutline>, Refused, OffendingItems>> {
  const let_in = gate(state.given.stances, ctx, args.project);
  // Whoever is invited and has not joined is whom this is for.
  if (!let_in.ok && let_in.code !== "not_joined") return refuse(let_in.code, { items: [args.project as Id<string>] });
  const isOpened = let_in.ok && let_in.value.reads === "opened";
  const tells = (what: Id<string>): boolean =>
    isOpened && tellsOfSource(state.given.stances, args.project as Id<string>, what, []);
  const find = (before: number, many: number) =>
    sql`SELECT action, n FROM ${STANDING} WHERE project = ${args.project} AND sent = 1 AND n < ${before} ORDER BY n DESC LIMIT ${many}`;
  return pageOfActions(
    state,
    `outlines ${args.project}`,
    args.after,
    args.limit,
    find,
    () => true,
    (held) => {
      const stands = standingOf(state, held.action)?.state ?? "planned";
      const to = held.part("to")?.value;
      if (stands === "planned" || to === undefined || !mayGoOut(state, held.action)) return null;
      const label = kindNow(state, held.kind)?.label ?? null;
      return { action: held.action, kind: held.kind, label, to: outlineOf(state, ctx, to, tells), state: stands };
    },
  );
}
