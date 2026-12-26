// What the packages above read of what was done here: the feeds, in the order it was done; whose mark of pressure stands;
// and what rests on a document about to be limited.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { filingHeld, filingSeen, type Held, marksOn, saidOn } from "./held.ts";
import { unknownFiling } from "./judge.ts";
import { State } from "./state.ts";
import { ACT, FILING, STATED, UNDER_HOLD } from "./tables.ts";
import { accept, limitOf } from "./values.ts";

// ---- what others act on ----

/** What an act did that others act on, in the order it did: it ends a contest before it begins one or takes a mark off,
 *  and does two of these at the most. */
function happenedIn(row: Row): readonly C.DocketMoved[] {
  const { did, contest_ended: ended, contest_begun: begun, pressure, edition } = row;
  const base = {
    at: String(row.at) as Instant,
    case: String(row.case_id) as Id<"CASE">,
    project: String(row.project) as Id<string>,
    filing: String(row.filing) as C.FilingId,
  };
  const contests = (on: unknown, stands: boolean) =>
    on === null ? [] : [{ ...base, edition: Number(on), happened: "contests" as const, stands }];
  const kind = did === "marked_pressure" ? (String(pressure) as C.PressureKind) : null;
  const marks = kind !== null || did === "unmarked_pressure" || (did === "taken_back" && pressure !== null);
  const all = [
    ...contests(ended, false),
    ...contests(begun, true),
    ...(marks ? [{ ...base, edition: Number(edition), happened: "pressure" as const, kind }] : []),
  ];
  // Two places are kept for each act, so that a page may end between what one act did.
  return all.map((one, i) => ({ ...one, position: (Number(row.n) * 2 + i) as C.DocketPosition }));
}

// canon:3r4djs — How responses are found and placed after publication
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const docketMovedAfter: typeof C.docketMovedAfter = (docket, after, limit) => {
  const state = State.of(docket);
  const most = limitOf(limit);
  const from = after ?? 0;
  const rows = state.rows(
    sql`SELECT a.*, a.write_order AS n, f.case_id, f.project, (SELECT s.edition FROM ${STATED} s WHERE s.filing = a.filing AND s.act <= a.act ORDER BY s.act DESC LIMIT 1) AS edition FROM ${ACT} a JOIN ${FILING} f ON f.filing = a.filing WHERE a.write_order >= ${Math.floor(from / 2)} AND (a.contest_ended IS NOT NULL OR a.contest_begun IS NOT NULL OR a.did IN (${"marked_pressure"}, ${"unmarked_pressure"}) OR (a.did = ${"taken_back"} AND a.pressure IS NOT NULL)) ORDER BY a.write_order LIMIT ${most + 1}`,
  );
  const moved = rows
    .flatMap(happenedIn)
    .filter(({ position }) => position > from)
    .slice(0, most);
  return { moved, next: moved.at(-1)?.position ?? after };
};

export const pressureOf: typeof C.pressureOf = (docket, ctx, filing) => {
  const state = State.of(docket);
  const held = filingSeen(state, ctx, filing);
  if (held === null) return unknownFiling(filing);
  return accept({ case: held.case, project: held.project, marks: marksOn(state, ctx, held.filing) });
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const docketExpungedUnderHold: typeof C.docketExpungedUnderHold = (docket, after, limit) => {
  const rows = State.of(docket).rows(
    sql`SELECT *, write_order AS n FROM ${UNDER_HOLD} WHERE write_order > ${after ?? 0} ORDER BY write_order LIMIT ${limitOf(limit)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.n) as C.DocketPosition,
    filing: String(row.filing) as C.FilingId,
    project: String(row.project) as Id<string>,
    over: row.over === null ? null : (String(row.over) as Id<string>),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// ---- what rests on a document ----

/** Whether somebody who sees none of the projects named sees a filing: by the document in force, as `seesFiling` has it
 *  for a call. */
function isSeenOutside(state: State, held: Held, within: readonly Id<string>[]): boolean {
  const document = saidOn(state, held);
  const limits = document === null ? null : wholeRestriction(state.given.record, document);
  return limits === null || !limits.every((project) => within.includes(project));
}
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: typeof C.restingReader = (docket) => {
  const state = State.of(docket);
  return (documents, within) => {
    const named = JSON.stringify(documents);
    const rows = state.rows(
      sql`SELECT filing FROM ${FILING} WHERE document IN (SELECT value FROM json_each(${named})) UNION SELECT filing FROM ${STATED} WHERE document IN (SELECT value FROM json_each(${named})) ORDER BY 1`,
    );
    return rows.flatMap((row) => {
      const held = filingHeld(state, String(row.filing));
      if (held === null || held.moved.did === "taken_back") return [];
      return isSeenOutside(state, held, within) ? [held.filing] : [];
    });
  };
};
