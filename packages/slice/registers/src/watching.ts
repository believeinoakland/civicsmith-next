// Whether what a project brought in is watched, or why not; until which day; who stands behind it; and whether what goes
// on by itself is paused. Worked out at each read from what others hold.
import { dayRange, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Row } from "@civicsmith/kernel-store";
import { type WatchEnd } from "@civicsmith/slice-operations";
import { type Behind, fetchingPause, type PauseNow } from "@civicsmith/slice-standing-acts";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import type { InterestTurn, NotWatched, RowFilter } from "../contract.ts";
import { wordsOf } from "./cells.ts";
import { type Described, describe, isGone } from "./describing.ts";
import { asked, type RegistersState } from "./state.ts";
import { DAY, json, msOf, textOrNull } from "./values.ts";

// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export function pauseNow(state: RegistersState): PauseNow {
  const paused = fetchingPause(state.given.operating);
  return paused.ok ? paused.value : paused.code;
}

export function behindOf(state: RegistersState, row: Row): Behind {
  const member = String(row.behind) as Actor;
  return { member, since: String(row.behind_at) as Instant, active: asked(() => state.given.activeMember(member)) };
}

// ---- days ----

/** The zone the team's days are read in; UTC while it has stated none. */
const zoneOf = (state: RegistersState): string => asked(() => state.given.zone()) ?? "UTC";

function today(state: RegistersState): string {
  const now = new Date(state.now()).toISOString();
  const day = localDay(now, zoneOf(state));
  return typeof day === "string" ? day : now.slice(0, 10);
}
/** Whether a value is a calendar day that is not past in the team's zone. */
export const isDayToCome = (state: RegistersState, day: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) && isCalendarDate(day) && day >= today(state);

/** The moment a day ends in the team's zone. */
export function endOf(state: RegistersState, day: string): number {
  const asOf = `${new Date(state.now()).toISOString().slice(0, 19)}Z`;
  const range = dayRange(day, day, zoneOf(state), asOf);
  return "end" in range ? msOf(range.end) : Date.parse(`${day}T00:00:00Z`) + DAY;
}
export const hasEnded = (state: RegistersState, row: Row): boolean =>
  row.ended_ms !== null && Number(row.ended_ms) <= state.now();

export const endTold = (row: Row): WatchEnd | null =>
  row.ended_day === null
    ? null
    : { day: String(row.ended_day), by: String(row.ended_by) as Actor, at: String(row.ended_at) as Instant };

// ---- whether it is watched ----

/** Whether a text is a name the registry holds for somebody of a kind, in whatever order its words stand. */
function isNameOf(state: RegistersState, ctx: CallContext, text: string, isPerson: boolean): boolean {
  const words = wordsOf(text);
  if (words.length === 0) return false;
  const [last = "", ...rest] = text.split(",");
  const turned = [...words.slice(1), words[0]].join(" ");
  const asks = [
    text,
    words.join(" "),
    `${rest.join(" ").trim()} ${last.trim()}`,
    turned,
    [words.at(-1), ...words.slice(0, -1)].join(" "),
  ];
  const same = [...words].sort().join(" ");
  return entitiesNamed(state.given.entities, ctx, [...new Set(asks)]).some(
    ({ kind, label, aliases }) =>
      (kind === "person") === isPerson &&
      [label, ...aliases].some((one) => [...wordsOf(one)].sort().join(" ") === same),
  );
}

/** Whether a filter asks by a name that may be a person's. */
// canon:008bcy — There is never an unattended crawl of, or search for, a person
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export function asksByName(
  state: RegistersState,
  ctx: CallContext,
  filter: RowFilter,
  { listed }: Pick<Described, "listed">,
): boolean {
  if (filter.names !== null) return true;
  const others = [
    ...(filter.organizations ?? []),
    ...(filter.places ?? []),
    ...(filter.entryKinds ?? []),
    ...(filter.identifiers ?? []).map(({ value }) => value),
  ];
  if (others.some((text) => isNameOf(state, ctx, text, true))) return true;
  // Only a member's word says that a column of a register they named holds organizations.
  return listed.from === "member" && (filter.organizations ?? []).some((text) => !isNameOf(state, ctx, text, false));
}

/** What is asked of an import before it is watched. */
export type Watchable = {
  readonly described: Described | null;
  readonly filter: RowFilter;
  readonly project: string | null;
  readonly fromDocument: boolean;
  readonly wholeOnly: boolean;
};

/** Why such an import cannot be watched, whatever a member says; or `null`. */
export function unwatchable(
  state: RegistersState,
  ctx: CallContext,
  { described, filter, project, fromDocument, wholeOnly }: Watchable,
): Exclude<NotWatched, "ended" | "member_chose"> | null {
  if (project === null) return "no_project";
  if (described === null || isGone(described)) return "no_longer_listed";
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  if (fromDocument || described.access !== "open") return "act_required";
  if (asksByName(state, ctx, filter, described)) return "asks_by_name";
  return wholeOnly ? "source_whole" : null;
}

export const watchableOf = (state: RegistersState, row: Row): Watchable => ({
  described: describe(state, String(row.register)),
  filter: json<RowFilter>(row.filter),
  project: textOrNull(row.project),
  fromDocument: Number(row.from_document) === 1,
  wholeOnly: Number(row.whole_only) === 1,
});

/** Why an import is not watched, or `null` where it is. */
export function notWatched(state: RegistersState, ctx: CallContext, row: Row): NotWatched | null {
  const barred = unwatchable(state, ctx, watchableOf(state, row));
  if (barred !== null) return barred;
  if (hasEnded(state, row)) return "ended";
  return Number(row.watched) === 1 ? null : "member_chose";
}

/** How the turns of a watched import stand, as the package that keeps them says. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export function turnOf(state: RegistersState, id: string): InterestTurn {
  const turns = state.slots.turns;
  const turn = turns === null ? null : asked(() => turns(id as Id<string>));
  return turn ?? { next: null, runs: false, why: ["ended"] };
}
