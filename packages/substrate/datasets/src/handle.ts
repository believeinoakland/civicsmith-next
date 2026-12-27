// The slot a higher package fills at startup, and the roster source that organisations' slot is filled with.
import { type DateTime, type Validity, validAt } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type {
  RosterAnswer,
  RosterEntry,
  RosterNotReadCode,
  RosterSource,
  RostersRead,
} from "@civicsmith/substrate-organisations";
import type { Column, Datasets, HypothesisTest, SlotClosed, TableKey, Vintage } from "../contract.ts";
import { isTableKept, rosterMatches, rowsOf, tableRow, tableSeen } from "./datasets.ts";
import { accept, refuse } from "./outcome.ts";
import { rostersRemoved } from "./rosters.ts";
import { json, text } from "./shapes.ts";
import { DatasetsState } from "./state.ts";
import { DATA_TABLE } from "./tables.ts";

export function registerHypothesisTest(datasets: Datasets, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = DatasetsState.of(datasets);
  if (state.served || state.hypothesis !== null) return refuse("slot_closed");
  state.hypothesis = test;
  return accept(true);
}

/** The roster source organisations' `registerRosterSource` is filled with: each table with roster roles whose vintage
 *  is valid on the day asked and that the call may see, with its rows naming the organisation or one of its units, as
 *  written, and the person each resolved to through its identifier space or its crosswalk, one the call may not see
 *  telling it nothing. A table with rows for them whose vintage does not settle the day, or that was declared with
 *  none, is not read, and is answered with why, without entries; and so is any whose words are kept from the call,
 *  whatever was asked: said only where it has rows for them, or is of that day, it would tell whom it names, and when.
 *  With them, what the call is told went of rosters that named any of them, whatever day each was of (`rosters.ts`).
 *  No row is copied into lines. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export function rosterSource(datasets: Datasets): RosterSource {
  const state = DatasetsState.of(datasets);
  return (ctx, ask): Outcome<RostersRead, ForeignCode> => {
    state.serve();
    const bodies = new Set<string>([ask.organisation, ...ask.units]);
    const out: RosterAnswer[] = [];
    const read = new Set<string>();
    const notRead = new Map<string, RosterAnswer>();
    for (const row of state.rows(sql`SELECT * FROM ${DATA_TABLE} ORDER BY seq`)) {
      const cols = json<readonly Column[]>(row.columns);
      const at = (role: Column["role"]) => cols.findIndex((column) => column.role === role);
      const organisation = at("roster_organisation");
      const key = text(row.key);
      if (organisation < 0 || read.has(key) || !tableSeen(state, ctx, row)) continue;
      const passOver = (why: RosterNotReadCode) =>
        notRead.set(key, { table: key as TableKey, entries: [], more: false, level: "content", notRead: why });
      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      if (isTableKept(state, ctx, key)) {
        passOver("members_only");
        continue;
      }
      const told = (column: Column | undefined) =>
        !(column?.resolves && "crosswalk" in column.resolves) ||
        tableRow(state, ctx, column.resolves.crosswalk) !== null;
      if (!told(cols[organisation])) continue;
      const valid =
        row.vintage === null
          ? "undetermined"
          : validAt(json<Vintage>(row.vintage).valid as unknown as Validity, ask.at as unknown as DateTime);
      if (valid === "out") continue;
      const person = at("roster_person");
      const post = at("roster_post");
      const personTold = told(cols[person]);
      const matches = rosterMatches(state, Number(row.seq));
      const rows = rowsOf(state, key)
        .map((one, seq) => ({ ...one, resolved: matches.get(seq) ?? {} }))
        .filter((one) => bodies.has(one.resolved.roster_organisation ?? ""));
      if (rows.length === 0) continue;
      if (valid !== "in") {
        passOver("vintage_undetermined");
        continue;
      }
      read.add(key);
      notRead.delete(key);
      const entries: RosterEntry[] = rows.map((one) => ({
        row: String(one.row),
        name: person < 0 ? "" : (one.cells[person] ?? ""),
        post: post < 0 ? null : (one.cells[post] ?? null),
        person: (personTold ? (one.resolved.roster_person ?? null) : null) as EntityId | null,
      }));
      out.push({ table: key as TableKey, entries, more: false, level: "content" });
    }
    return accept({ rosters: [...out, ...notRead.values()], removed: rostersRemoved(state, ctx, [...bodies]) });
  };
}
