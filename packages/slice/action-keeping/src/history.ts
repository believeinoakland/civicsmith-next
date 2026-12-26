// What happened to actions: one action's history, and the feeds that others read by position. A feed applies no sight.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PAGE_MAX } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { type Deed, type HeldAction, heldAction } from "./held.ts";
import { linkedTo } from "./judged.ts";
import type { Slot } from "./parts.ts";
import type { State } from "./state.ts";
import { ACTION, DEED, ENTRY, FEED, MARKED, SAID, UNDER_HOLD } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

type Placed = { readonly at: string; readonly act: string; readonly n: number | null };
/** Whether one act comes before another: by when; of one instant, by the order done (`n`), which no id tells; and before
 *  or after an act of another package, whose own are told beside these, by the ids, which begin with the package's name,
 *  so that all of one package's stand together. */
function precedes(one: Placed, other: Placed): boolean {
  if (one.at !== other.at) return one.at < other.at;
  return one.n === null || other.n === null ? one.act < other.act : one.n < other.n;
}

/** Where the note of the mark an act made is, `null` where it made none: of one made with the recording, in what the
 *  entry says; of one made since, what the act itself wrote. */
function markNote(held: HeldAction, { did, entry, pressure, wrote }: Deed): Slot | null {
  if (pressure === null) return null;
  return did === "recorded" ? (held.entries.find((one) => one.entry === entry)?.says.pressure?.note ?? null) : wrote;
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function deedsOf(
  state: State,
  ctx: CallContext,
  action: unknown,
  before: { readonly at: Instant; readonly act: string } | null,
  limit: number,
): Outcome<readonly C.ActionDeed[], C.ActionUnknown> {
  const held = typeof action === "string" ? heldAction(state, action) : null;
  const eyes = held === null ? null : Eyes.on(state, ctx, held);
  if (held === null || eyes === null) return refuse("action_unknown");
  const all = held.deeds.map((one, n) => ({ ...one, n }));
  const from = before === null ? null : (all.find((one) => one.act === before.act) ?? { ...before, n: null });
  const deeds = all
    .filter((one) => from === null || precedes(one, from))
    .sort((a, b) => (precedes(a, b) ? 1 : -1))
    .slice(0, limitOf(limit, PAGE_MAX));
  return accept(
    deeds.map((deed) =>
      eyes.apart(() => {
        const { act, did, what, by, at, wrote, entry, pressure } = deed;
        const note = markNote(held, deed);
        return {
          ...{ act, did, what, by, at, entry, pressure },
          wrote: wrote === null ? null : eyes.read(wrote),
          marked: note === null ? null : eyes.read(note),
        };
      }),
    ),
  );
}

const placeFrom = (after: C.ActionPosition | null): number => after ?? 0;
const lastOf = <P>(rows: readonly Row[], after: P | null): P | null =>
  rows.length === 0 ? after : (Number(rows.at(-1)?.position) as P);

export function actionsChangedAfter(
  state: State,
  after: C.ActionPosition | null,
  limit: number,
): ReturnType<typeof C.actionsChangedAfter> {
  const rows = state.rows(
    sql`SELECT f.position, f.action, a.project, d.did, d.entry, d.pressure, d.at FROM ${FEED} f JOIN ${DEED} d ON d.act = f.act JOIN ${ACTION} a ON a.action = f.action WHERE f.position > ${placeFrom(after)} ORDER BY f.position LIMIT ${limitOf(limit, PAGE_MAX)}`,
  );
  return { changes: rows.map((row) => row as unknown as C.ActionChanged), next: lastOf(rows, after) };
}

const responseIn = (state: State, row: Row): C.ResponseRecorded => {
  const project = row.project as Id<string> | null;
  return {
    position: Number(row.position) as C.ActionPosition,
    entry: row.entry as C.EntryId,
    action: row.action as C.ActionId,
    project,
    linked: project === null ? [] : linkedTo(state, project),
    by: row.by_actor as Actor,
    at: row.at as Instant,
  };
};
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export function responsesAfter(
  state: State,
  after: C.ActionPosition | null,
  limit: number,
): ReturnType<typeof C.responsesAfter> {
  const rows = state.rows(
    sql`SELECT f.position, d.entry, f.action, a.project, d.by_actor, d.at FROM ${FEED} f JOIN ${DEED} d ON d.act = f.act JOIN ${ENTRY} e ON e.entry = d.entry JOIN ${ACTION} a ON a.action = f.action WHERE f.position > ${placeFrom(after)} AND d.did = 'recorded' AND json_extract(e.says, '$.is') = 'received' AND NOT EXISTS (SELECT 1 FROM ${SAID} s WHERE s.action = f.action AND s.entry = d.entry AND s.part = 'taken_back') ORDER BY f.position LIMIT ${limitOf(limit, PAGE_MAX)}`,
  );
  return { responses: rows.map((row) => responseIn(state, row)), next: lastOf(rows, after) };
}
export function responseOf(state: State, entry: string): C.ResponseRecorded | null {
  const [row] = state.rows(
    sql`SELECT f.position, e.entry, f.action, a.project, d.by_actor, d.at FROM ${ENTRY} e JOIN ${DEED} d ON d.act = e.act JOIN ${FEED} f ON f.act = e.act JOIN ${ACTION} a ON a.action = e.action WHERE e.entry = ${entry} AND json_extract(e.says, '$.is') = 'received' AND NOT EXISTS (SELECT 1 FROM ${SAID} s WHERE s.action = e.action AND s.entry = e.entry AND s.part = 'taken_back')`,
  );
  return row === undefined ? null : responseIn(state, row);
}

// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function repliesMarked(
  state: State,
  after: C.EntryId | null,
  limit: number,
): ReturnType<typeof C.repliesMarked> {
  const most = limitOf(limit, PAGE_MAX);
  const rows = state.rows(
    sql`SELECT m.entry, m.action, a.project, m.kind FROM ${MARKED} m JOIN ${ACTION} a ON a.action = m.action WHERE m.entry > ${after ?? ""} ORDER BY m.entry LIMIT ${most + 1}`,
  );
  const marked = rows.slice(0, most) as unknown as ReturnType<typeof C.repliesMarked>["marked"];
  return { marked, next: rows.length > most ? (marked.at(-1)?.entry ?? null) : null };
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function actionsExpungedUnderHold(
  state: State,
  after: string | null,
  limit: number,
): ReturnType<typeof C.actionsExpungedUnderHold> {
  const rows = state.rows(
    sql`SELECT f.position, f.action, a.project, u.ground, u.hold, d.by_actor, d.at FROM ${UNDER_HOLD} u JOIN ${FEED} f ON f.act = u.act JOIN ${DEED} d ON d.act = u.act JOIN ${ACTION} a ON a.action = u.action WHERE f.position > ${Number(after ?? 0)} ORDER BY f.position LIMIT ${limitOf(limit, PAGE_MAX)}`,
  );
  const removed = rows.map((row) => ({
    over: row.action as Id<string>,
    project: row.project as Id<string> | null,
    ground: row.ground as C.ExpungedInAction["ground"],
    by: row.by_actor as Actor,
    at: row.at as Instant,
    hold: row.hold as C.ExpungedInAction["hold"],
  }));
  return { removed, next: rows.length === 0 ? after : String(rows.at(-1)?.position) };
}
