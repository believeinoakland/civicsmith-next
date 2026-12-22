// What file safety keeps current by itself: the lists of web reputation tools, the scanner's signatures while it has
// none, and the hourly figures sent to the team's log tools.
import type { CountKind, CountsRecord } from "@civicsmith/fleet-file-scanner";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { FIGURES_KEPT_MS, type OwnFigure, runIn, type SafetyState, setMark } from "./state.ts";
import { COUNT, FILE, NOTE, TOOL } from "./tables.ts";
import { type ToolRow, toolsOn } from "./tool-rows.ts";
import { callFor } from "./tools.ts";
import { ANSWER_MS, at, HOUR, LIST_MS, MINUTE, msOf, retryAfter } from "./values.ts";

const earliest = (dues: readonly (number | null)[]): number | null => {
  const known = dues.filter((due) => due !== null);
  return known.length === 0 ? null : Math.min(...known);
};

/** When signatures were last asked for. */
const MIRROR = "mirror_asked";

/** When signatures are next asked for, where a file waits whose last scan found none; or `null`. */
// canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function mirrorDue(state: SafetyState): number | null {
  const waits = state.row(
    sql`SELECT 1 AS waits FROM ${NOTE} n JOIN ${FILE} f ON f.document = n.document AND f.file = n.file WHERE n.why = 'signatures_absent' AND n.looked = 'scan' AND n.tool = 'clamav' AND f.due IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${NOTE} l WHERE l.document = n.document AND l.file = n.file AND l.looked = 'scan' AND l.tool = 'clamav' AND l.carried_from IS NULL AND l.note_no > n.note_no) LIMIT 1`,
  );
  return waits === null ? null : (state.mark(MIRROR) ?? 0) + LIST_MS;
}

export const listsDue = (state: SafetyState): number | null =>
  earliest([mirrorDue(state), ...toolsOn(state, "web-reputation").map(({ listDue }) => listDue)]);

export async function keepLists(state: SafetyState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  const mirror = mirrorDue(state);
  if (mirror !== null && mirror <= state.now()) {
    did = true;
    state.write(null, (tx) => setMark(tx, MIRROR, state.now()));
    await state.within("mirror", ANSWER_MS, () => askIfNone(state));
  }
  for (const tool of toolsOn(state, "web-reputation")) {
    if (tool.listDue === null || tool.listDue > state.now() || state.now() >= until) continue;
    did = true;
    const due = (next: number | null) =>
      void state.write(null, (tx) => runIn(tx, sql`UPDATE ${TOOL} SET list_due = ${next} WHERE tool = ${tool.tool}`));
    due(state.now() + LIST_MS);
    await state.within(`list ${tool.tool}`, ANSWER_MS, async () => {
      const got = await callFor(state, ctx, tool.tool, (call) => state.scanner.refreshList(call));
      if (got !== null && !got.ok && got.code === "no-local-list") due(null);
      else if (got === null || !got.ok) due(state.now() + HOUR);
    });
  }
  return did;
}

/** Has the scanner look for signatures where it holds none and no look is under way. */
async function askIfNone(state: SafetyState): Promise<void> {
  const version = await state.scanner.version();
  if (!version.ok) return;
  const { versions, running, requestedAt, lastAttempt } = version.signatures;
  if (versions !== null || running !== null || requestedAt !== null) return;
  if (lastAttempt !== null && state.now() - msOf(lastAttempt) < LIST_MS) return;
  await state.scanner.startMirror();
}

// ---- the figures of each whole hour ----

const OWN: Readonly<Record<OwnFigure, true>> = {
  files_scanned: true,
  files_found: true,
  holds_placed: true,
  holds_released: true,
  deeper_checks: true,
  sandbox_submissions: true,
  safe_views: true,
  safe_copies: true,
  reputation_listed: true,
};

const hourOf = (ms: number): number => Math.floor(ms / HOUR) * HOUR;

/** The next hour a log tool is owed, and when it is sent: once it is over, or later where sending failed. */
function owedHour(state: SafetyState, { sentTo, sentDue }: ToolRow): { readonly from: number; readonly due: number } {
  const from = Math.max(hourOf(sentTo ?? state.now()), hourOf(state.now()) - FIGURES_KEPT_MS + HOUR);
  return { from, due: Math.max(from + HOUR, sentDue ?? 0) };
}

export const figuresDue = (state: SafetyState): number | null =>
  earliest(toolsOn(state, "log").map((tool) => owedHour(state, tool).due));

// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export async function sendFigures(state: SafetyState, ctx: CallContext, until: number): Promise<boolean> {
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
        runIn(tx, sql`UPDATE ${TOOL} SET sent_due = ${state.now() + 5 * MINUTE} WHERE tool = ${tool}`),
      );
      await state.within(`figures ${tool}`, ANSWER_MS, () => sendHour(state, ctx, row, from));
    }
  return did;
}

async function sendHour(
  state: SafetyState,
  ctx: CallContext,
  { tool, sentTries }: ToolRow,
  from: number,
): Promise<void> {
  const record: CountsRecord = {
    period: { from: at(from), to: at(from + HOUR) },
    counts: { ...ownFigures(state, from), ...(await otherFigures(state, from)) },
  };
  const got = await callFor(state, ctx, tool, (call) => state.scanner.forwardCounts({ record, tool: call }));
  state.write(null, (tx) => {
    if (got?.ok)
      runIn(tx, sql`UPDATE ${TOOL} SET sent_to = ${from + HOUR}, sent_tries = 0, sent_due = NULL WHERE tool = ${tool}`);
    else
      runIn(
        tx,
        sql`UPDATE ${TOOL} SET sent_tries = sent_tries + 1, sent_due = ${state.now() + retryAfter(sentTries)} WHERE tool = ${tool}`,
      );
  });
}

function ownFigures(state: SafetyState, hour: number): { readonly [Kind in CountKind]?: number } {
  const counted = new Map(
    state
      .rows(sql`SELECT kind, figure FROM ${COUNT} WHERE hour = ${hour}`)
      .map(({ kind, figure }) => [String(kind), Number(figure)]),
  );
  return Object.fromEntries(Object.keys(OWN).map((kind) => [kind, counted.get(kind) ?? 0]));
}

/** The figures other packages count, those that cannot be read left out. */
async function otherFigures(state: SafetyState, hour: number): Promise<{ readonly [Kind in CountKind]?: number }> {
  try {
    const { signin, credential, rate, handover, through } =
      (await state.given.figures?.(at(hour), at(hour + HOUR))) ?? {};
    const read = Object.entries({ signin, credential, rate, handover, through });
    return Object.fromEntries(read.filter(([, figure]) => typeof figure === "number" && Number.isFinite(figure)));
  } catch {
    return {};
  }
}
