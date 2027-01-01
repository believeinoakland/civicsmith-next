// The counts of calls that a team chose to share with Civicsmith: its choosing, and their sending once a day.
import type { NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import { utcDay } from "./days.ts";
import { DAY_MS } from "./instants.ts";
import { mark, setMark } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { notAdministrator } from "./owners.ts";
import { json, type Running } from "./running.ts";
import type { UseState } from "./state.ts";
import { AI_CALL, TEAM_SETTING } from "./tables.ts";

/** The most UTC days of counts sent at one run: a copy that could not reach the service catches up over several. */
const COUNT_DAYS = 31;

/** When the UTC day of an instant began. */
const startOf = (ms: number): number => Date.parse(utcDay(ms));

/** Whether counts are shared, and since when it has been so set; `null` where nobody has set it. */
function countsShared(state: Running): { readonly on: boolean; readonly at: Instant } | null {
  const row = state.row(sql`SELECT value, set_at FROM ${TEAM_SETTING} WHERE name = ${"counts"}`);
  return row === null ? null : { on: json<boolean>(row.value), at: row.set_at as Instant };
}

export const sharesCounts = (state: Running): boolean => countsShared(state)?.on === true;

/** Records whether counts are shared from now on, and sends none itself: `sendCounts` does, while they are. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export async function setCounts<On extends boolean>(
  state: UseState,
  ctx: CallContext,
  on: On,
): Promise<Outcome<{ readonly on: On }, NotASession | NotAnAdministrator>> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  state.write(ctx.caller, (put) => {
    // Set again as it stood, it has stood so since it first was: what no day was sent of yet is still to be sent.
    put(
      sql`INSERT INTO ${TEAM_SETTING} (name, value, set_by, set_at) VALUES (${"counts"}, ${JSON.stringify(on)}, ${ctx.caller}, ${state.now()})
        ON CONFLICT (name) DO UPDATE SET value = excluded.value, set_by = excluded.set_by, set_at = CASE WHEN value = excluded.value THEN set_at ELSE excluded.set_at END`,
    );
    state.accounts.noteCountsShared(put.tx, { on, by: ctx.caller });
  });
  await arm(state.given.scheduler);
  return accept({ on });
}

/** Whether there are counts to send: the team shares them, and this copy has what sends them. */
export const isSending = (state: UseState): boolean => state.given.send !== null && sharesCounts(state);

/** Sends the counts of each UTC day that has ended since the team chose to share them, and remembers the last day the
 *  service received, so a day is sent again until it is received and not after. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export async function sendCounts(state: UseState): Promise<void> {
  const { send } = state.given;
  if (send === null || !sharesCounts(state)) return;
  await state.catalog.ready();
  // Read once nothing more is waited for, so that none are sent after an administrator stopped it meanwhile.
  const chosen = countsShared(state);
  if (chosen === null || !chosen.on) return;
  const through = mark(state, "counts_through");
  const from = Math.max(Date.parse(chosen.at), through === null ? 0 : Date.parse(through) + DAY_MS);
  const ends = Math.min(startOf(state.nowMs()), startOf(from) + COUNT_DAYS * DAY_MS);
  if (from >= ends) return;
  const catalog = state.catalog.now();
  // A team's own AI is not on the list, and its id would tell the service only that the team has one.
  const isListed = (id: string): boolean => {
    const ai = catalog.ai(id as Catalog.AiId);
    return ai !== null && "standing" in ai;
  };
  const counts = state
    .rows(
      // A number is bound as a real one, by which the division would not be whole.
      sql`SELECT ai, ms / CAST(${DAY_MS} AS INTEGER) AS day, COUNT(*) AS calls, SUM(ended = ${"failed"}) AS errors, SUM(ended = ${"refused"}) AS refusals, SUM(other_model) AS others
        FROM ${AI_CALL} WHERE ms >= ${from} AND ms < ${ends} GROUP BY ai, day ORDER BY day, ai`,
    )
    .filter((row) => isListed(String(row.ai)))
    .map((row) => ({
      ai: row.ai as Catalog.AiId,
      day: utcDay(Number(row.day) * DAY_MS),
      calls: Number(row.calls),
      errors: Number(row.errors),
      refusals: Number(row.refusals),
      otherModel: Number(row.others),
    }));
  if (counts.length === 0 || (await send({ what: "counts", counts })))
    setMark(state, "counts_through", utcDay(ends - DAY_MS));
}
