// Who gets in first once a copy is put back: the naming of one of its administrators, and what every administrator is
// told of it.
import type { AdministratorAbsent, AlreadyEntered, FounderFirst, ResetIssued } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, append, parseActor, sql } from "@civicsmith/kernel-store";
import type { ExportId, NotAnAdministrator, ReasonMalformed } from "@civicsmith/slice-export";
import type { LetInNotice, RestorationUnbegun, StepOther } from "../contract.ts";
import { LOG_LISTED, REASON_MAX } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { runAt } from "./run.ts";
import type { RestoreState } from "./state.ts";
import { LET_IN } from "./tables.ts";

type Refusal = ReasonMalformed | RestorationUnbegun | StepOther | AdministratorAbsent | FounderFirst | AlreadyEntered;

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

export function firstInChoicesRun(
  state: RestoreState,
): Outcome<{ readonly administrators: readonly Actor[] }, RestorationUnbegun | StepOther> {
  const run = runAt(state.query, "completed");
  return run.ok ? accept({ administrators: state.start.firstEntry.choices() }) : run;
}

// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export function letInNoticesRun(
  state: RestoreState,
  ctx: CallContext,
): Outcome<{ readonly notices: readonly LetInNotice[] }, NotAnAdministrator> {
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  const here = runAt(state.query, "completed");
  const rows = state.query(sql`SELECT * FROM ${LET_IN} ORDER BY write_order DESC LIMIT ${LOG_LISTED}`);
  const completed = here.ok ? here.value.manifest.export : null;
  return accept({
    notices: rows.map((row, i) => {
      const member = row.member as Actor;
      const next = rows[i - 1];
      // A link ends with the next naming, so whoever chose a password after it did so by another link.
      const entered = completed === row.export ? state.start.firstEntry.entered(member) : null;
      const isByThis = entered !== null && (next === undefined || Date.parse(entered) < Date.parse(String(next.at)));
      return {
        export: row.export as ExportId,
        member,
        at: String(row.at) as LetInNotice["at"],
        by: row.by_actor as Actor,
        reason: String(row.reason),
        entered: isByThis ? entered : null,
      };
    }),
  });
}
