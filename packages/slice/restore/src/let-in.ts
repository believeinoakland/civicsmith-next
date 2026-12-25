// Who gets in first once a copy is put back: the naming of one of its administrators, and what every administrator is
// told of it.
import type {
  AdministratorAbsent,
  AlreadyEntered,
  FirstEntryChoices,
  ResetIssued,
} from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, append, parseActor, sql } from "@civicsmith/kernel-store";
import type { ExportId, NotAnAdministrator, ReasonMalformed } from "@civicsmith/slice-export";
import type { LetInNotice, RestorationUnbegun, StepOther } from "../contract.ts";
import { LOG_LISTED, REASON_MAX } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { runAt, stepOf } from "./run.ts";
import type { RestoreState } from "./state.ts";
import { LET_IN, LOG } from "./tables.ts";

type Refusal = ReasonMalformed | RestorationUnbegun | StepOther | AdministratorAbsent | AlreadyEntered;

// The link and the row that tells of it land in one commit, so that no one is let in untold.
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export function letFirstInRun(
  state: RestoreState,
  ctx: CallContext,
  { member, reason }: { readonly member: string; readonly reason: string },
): Outcome<{ readonly member: Actor } & ResetIssued, Refusal> {
  if (reason.trim() === "" || reason.length > REASON_MAX) return refuse("reason_malformed");
  const named = parseActor(member);
  if (!named.ok) return refuse("administrator_absent");
  return state.write<{ readonly member: Actor } & ResetIssued, Refusal>(ctx, (tx, query) => {
    const run = runAt(query, "completed");
    if (!run.ok) return run;
    const issued = state.start.firstEntry.letIn(tx, ctx, named.value);
    if (!issued.ok) return issued;
    const { export: id } = run.value.manifest;
    const [last] = query(sql`SELECT count(*) AS n FROM ${LET_IN} WHERE export = ${id}`);
    const row = {
      export: id,
      n: Number(last?.n) + 1,
      member: named.value,
      at: state.now(),
      by_actor: ctx.caller,
      reason,
    };
    must(append(tx, LET_IN, row), "the row of who is let in");
    return accept({ member: named.value, ...issued.value });
  });
}

export function firstInChoicesRun(state: RestoreState): Outcome<FirstEntryChoices, RestorationUnbegun | StepOther> {
  const run = runAt(state.query, "completed");
  return run.ok ? accept(state.start.firstEntry.choices()) : run;
}

/** A naming as administrators are told of it, with its place in the log and its number among those of its export. */
type Naming = { readonly place: number; readonly n: number; readonly notice: LetInNotice };

/** The place that every naming comes before. */
export const FIRST = Number.MAX_SAFE_INTEGER;

/** The export this copy was put back from, `null` until that is completed. A purge of the whole store clears the
 *  restoration's row and never the log, whose newest row is then the one written here: none begins after a purge. */
function putBackFrom(state: RestoreState): string | null {
  const step = stepOf(state.query);
  if (step !== null && step !== "completed") return null;
  const [last] = state.query(sql`SELECT export FROM ${LOG} ORDER BY write_order DESC LIMIT 1`);
  return last === undefined ? null : String(last.export);
}

/** The newest namings before a place, at most so many, those of copies before this one included. The op answers from it,
 *  and the queue. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export function namingsBefore(state: RestoreState, before: number, limit: number): readonly Naming[] {
  const completed = putBackFrom(state);
  const rows = state.query(
    sql`SELECT l.*, (SELECT n.at FROM ${LET_IN} AS n WHERE n.write_order > l.write_order ORDER BY n.write_order LIMIT 1) AS next_at FROM ${LET_IN} AS l WHERE l.write_order < ${before} ORDER BY l.write_order DESC LIMIT ${limit}`,
  );
  return rows.map((row) => {
    const member = row.member as Actor;
    // A link ends with the next naming, so whoever chose a password after it did so by another link.
    const entered = completed === row.export ? state.start.firstEntry.entered(member) : null;
    const isByThis =
      entered !== null && (row.next_at === null || Date.parse(entered) < Date.parse(String(row.next_at)));
    const notice = {
      export: row.export as ExportId,
      member,
      at: String(row.at) as LetInNotice["at"],
      by: row.by_actor as Actor,
      reason: String(row.reason),
      entered: isByThis ? entered : null,
    };
    return { place: Number(row.write_order), n: Number(row.n), notice };
  });
}

export function letInNoticesRun(
  state: RestoreState,
  ctx: CallContext,
): Outcome<{ readonly notices: readonly LetInNotice[] }, NotAnAdministrator> {
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  return accept({ notices: namingsBefore(state, FIRST, LOG_LISTED).map(({ notice }) => notice) });
}
