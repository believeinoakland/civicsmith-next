// What this package keeps current by itself: the lists of the web reputation tools, and the hourly figures sent to the
// team's log tools.
import type { CountKind, CountsRecord } from "@civicsmith/fleet-file-scanner";
import { figuresOf } from "@civicsmith/intake-file-safety";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { runIn, type ToolsState } from "./state.ts";
import { TOOL } from "./tables.ts";
import { type ToolRow, toolsOn } from "./tool-rows.ts";
import { callFor } from "./tools.ts";
import { ANSWER_MS, at, CLAIM_MS, FIGURES_SENT_MS, HOUR, LIST_MS, retryAfter } from "./values.ts";

const earliest = (dues: readonly (number | null)[]): number | null => {
  const known = dues.filter((due) => due !== null);
  return known.length === 0 ? null : Math.min(...known);
};

export const listsDue = (state: ToolsState): number | null =>
  earliest(toolsOn(state, "web-reputation").map(({ listDue }) => listDue));

export async function keepLists(state: ToolsState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  for (const tool of toolsOn(state, "web-reputation")) {
    if (tool.listDue === null || tool.listDue > state.now() || state.now() >= until) continue;
    did = true;
    // Put off first, and for long only once it is fetched: a fetch cut short is made again.
    const claim = state.now() + CLAIM_MS;
    state.write(null, (tx) => runIn(tx, sql`UPDATE ${TOOL} SET list_due = ${claim} WHERE tool = ${tool.tool}`));
    // One turned on again meanwhile is owed its list anew.
    const due = (next: number | null) =>
      void state.write(null, (tx) =>
        runIn(tx, sql`UPDATE ${TOOL} SET list_due = ${next} WHERE tool = ${tool.tool} AND list_due = ${claim}`),
      );
    await state.within(`list ${tool.tool}`, ANSWER_MS, async () => {
      const got = await callFor(state, ctx, tool.tool, (call) => state.scanner.refreshList(call));
      if (got.sent && !got.answer.ok && got.answer.code === "no-local-list") due(null);
      else due(state.now() + (got.sent && got.answer.ok ? LIST_MS : HOUR));
    });
  }
  return did;
}

// ---- the figures of each whole hour ----

const hourOf = (ms: number): number => Math.floor(ms / HOUR) * HOUR;

/** The next hour a log tool is owed, of those still sent, and when it is sent: once it is over, or later where sending
 *  failed. */
function owedHour(state: ToolsState, { sentTo, sentDue }: ToolRow): { readonly from: number; readonly due: number } {
  const from = Math.max(hourOf(sentTo ?? state.now()), hourOf(state.now()) - FIGURES_SENT_MS);
  return { from, due: Math.max(from + HOUR, sentDue ?? 0) };
}

export const figuresDue = (state: ToolsState): number | null =>
  earliest(toolsOn(state, "log").map((tool) => owedHour(state, tool).due));

// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export async function sendFigures(state: ToolsState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  for (const { tool } of toolsOn(state, "log"))
    while (state.now() < until) {
      const row = toolsOn(state, "log").find((one) => one.tool === tool);
      if (row === undefined) break;
      const { from, due } = owedHour(state, row);
      if (due > state.now()) break;
      did = true;
      // Put off first: where the answer comes late, or never, the hour is not sent twice meanwhile.
      state.write(null, (tx) =>
        runIn(tx, sql`UPDATE ${TOOL} SET sent_due = ${state.now() + CLAIM_MS} WHERE tool = ${tool}`),
      );
      await state.within(`figures ${tool}`, ANSWER_MS, () => sendHour(state, ctx, row, from));
    }
  return did;
}

async function sendHour(
  state: ToolsState,
  ctx: CallContext,
  { tool, sentTo, sentTries }: ToolRow,
  from: number,
): Promise<void> {
  const record: CountsRecord = {
    period: { from: at(from), to: at(from + HOUR) },
    counts: { ...figuresOf(state.given.safety, at(from)), ...(await otherFigures(state, from)) },
  };
  const got = await callFor(state, ctx, tool, (call) => state.scanner.forwardCounts({ record, tool: call }));
  state.write(null, (tx) => {
    // One turned off and on again meanwhile is owed the hours from then alone.
    if (got.sent && got.answer.ok)
      runIn(
        tx,
        sql`UPDATE ${TOOL} SET sent_to = ${from + HOUR}, sent_tries = 0, sent_due = NULL WHERE tool = ${tool} AND sent_to IS ${sentTo}`,
      );
    else
      runIn(
        tx,
        sql`UPDATE ${TOOL} SET sent_tries = sent_tries + 1, sent_due = ${state.now() + retryAfter(sentTries)} WHERE tool = ${tool} AND sent_to IS ${sentTo}`,
      );
  });
}

/** The figures other packages count, those that cannot be read left out. */
async function otherFigures(state: ToolsState, hour: number): Promise<{ readonly [Kind in CountKind]?: number }> {
  try {
    const { signin, credential, rate, handover, through } =
      (await state.given.figures?.(at(hour), at(hour + HOUR))) ?? {};
    const read = Object.entries({ signin, credential, rate, handover, through });
    return Object.fromEntries(read.filter(([, figure]) => typeof figure === "number" && Number.isFinite(figure)));
  } catch {
    return {};
  }
}
