// The slots higher packages fill at startup, and what analysis offers through its handle: the reads of the packages
// above (grade facts, a calculation for a case, stalings) and the sources the slots of lower packages are filled with.
import type { DateTime, Validity } from "@civicsmith/found-civil-time";
import { validAt } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { BindingResolver } from "@civicsmith/substrate-money";
import type { OccurrenceEvidence } from "@civicsmith/substrate-obligations";
import type { RosterAnswer, RosterEntry, RosterSource } from "@civicsmith/substrate-organisations";
import type {
  Analysis,
  CalculationForCase,
  Column,
  GradeFacts,
  HypothesisTest,
  RecomputeStatus,
  SlotClosed,
  Staled,
  StalePosition,
  SuggestionsReader,
  TableKey,
  Vintage,
} from "../contract.ts";
import { occurrenceEvidence as evidenceOf, gradeFactsOfRun, staleSinceRun } from "./calculations.ts";
import { rosterMatches, rowsOf, tableRow, tableSeen } from "./datasets.ts";
import { calculationForCaseRun } from "./for-case.ts";
import { bindingResolver as resolverOf } from "./ingest.ts";
import { accept, refuse } from "./outcome.ts";
import { json, text } from "./shapes.ts";
import { AnalysisState } from "./state.ts";
import { DATA_TABLE } from "./tables.ts";

export function registerHypothesisTest(analysis: Analysis, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = AnalysisState.of(analysis);
  if (state.served || state.hypothesis !== null) return refuse("slot_closed");
  state.hypothesis = test;
  return accept(true);
}

export function registerSuggestionsReader(analysis: Analysis, reader: SuggestionsReader): Outcome<true, SlotClosed> {
  const state = AnalysisState.of(analysis);
  if (state.served || state.suggestions !== null) return refuse("slot_closed");
  state.suggestions = reader;
  return accept(true);
}

export function bindingResolver(analysis: Analysis): BindingResolver {
  return resolverOf(AnalysisState.of(analysis));
}

export function occurrenceEvidence(analysis: Analysis): OccurrenceEvidence {
  return evidenceOf(AnalysisState.of(analysis));
}

/** The roster source organisations' `registerRosterSource` is filled with: each table with roster roles whose vintage
 *  is valid on the day asked and that the call may see, with its rows naming the organisation or one of its units, as
 *  written, and the person each resolved to through its identifier space or its crosswalk, one the call may not see
 *  telling it nothing. A table with rows for them whose vintage does not settle the day, or that was declared with none,
 *  is not read, and is answered with why, without entries; no row is copied into lines. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export function rosterSource(analysis: Analysis): RosterSource {
  const state = AnalysisState.of(analysis);
  return (ctx, ask): Outcome<readonly RosterAnswer[], ForeignCode> => {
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
        notRead.set(key, {
          table: key as TableKey,
          entries: [],
          more: false,
          level: "content",
          notRead: "vintage_undetermined",
        });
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
    return accept([...out, ...notRead.values()]);
  };
}

export function gradeFactsOf(
  analysis: Analysis,
  ctx: CallContext,
  id: unknown,
): Outcome<
  { readonly grade: GradeFacts; readonly accepted: boolean; readonly status: RecomputeStatus },
  "calculation_unknown"
> {
  return gradeFactsOfRun(AnalysisState.of(analysis).serve(), ctx, id);
}

export function calculationForCase(
  analysis: Analysis,
  ctx: CallContext,
  id: unknown,
): Outcome<CalculationForCase, "calculation_unknown" | "calculation_stale"> {
  return calculationForCaseRun(AnalysisState.of(analysis).serve(), ctx, id);
}

export function staleSince(
  analysis: Analysis,
  ctx: CallContext,
  after: StalePosition | null,
  limit: number,
): Outcome<
  { readonly items: readonly Staled[]; readonly next: StalePosition | null },
  "arguments_malformed" | "position_malformed"
> {
  return staleSinceRun(AnalysisState.of(analysis).serve(), ctx, after, limit);
}
