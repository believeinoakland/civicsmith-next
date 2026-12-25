// The one pause of unattended fetching: who may set and end it, how it stands, and fetch's gate.
import type { NotAnAdministrator } from "@civicsmith/kernel-authority";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  FetchingPaused,
  FetchingStands,
  OperationsPage,
  PauseHeld,
  PauseNow,
  PositionMalformed,
  ReasonMalformed,
  StandingActs,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { unfitReason } from "./refusals.ts";
import { ActsState, runIn } from "./state.ts";
import { PAUSE } from "./tables.ts";
import { pageOf, textOrNull } from "./values.ts";

const pausedOf = (row: Row): FetchingPaused => ({
  by: String(row.by) as Actor,
  at: String(row.at) as Instant,
  reason: textOrNull(row.reason),
  expunged: textOrNull(row.expunged) as FetchingPaused["expunged"],
});

/** The pause that goes on, or `null`; or that it cannot be read. */
export function pauseNow(state: ActsState): PauseNow {
  try {
    const row = state.row(sql`SELECT * FROM ${PAUSE} WHERE resumed_at IS NULL ORDER BY n DESC LIMIT 1`);
    return row === null ? null : pausedOf(row);
  } catch {
    return "pause_unread";
  }
}

/** Whether unattended fetching may run, as fetch asks before each. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export function unattendedGate(state: ActsState): boolean | null {
  const paused = pauseNow(state);
  return paused === "pause_unread" ? null : paused === null;
}

export function fetchingPause(acts: StandingActs): Outcome<FetchingPaused | null, "pause_unread"> {
  const paused = pauseNow(ActsState.of(acts));
  return paused === "pause_unread" ? refuse(paused) : accept(paused);
}

/** Whether the call is an administrator's. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const administers = (state: ActsState, ctx: CallContext): boolean =>
  state.given.custody().administrators.includes(ctx.caller);

type PauseCode = NotAnAdministrator | FetchingStands | ReasonMalformed;

// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
export async function pauseFetching(
  state: ActsState,
  ctx: CallContext,
  { reason }: { readonly reason: string | null },
): Promise<Outcome<FetchingPaused, PauseCode>> {
  if (pauseNow(state) !== null) return refuse("fetching_stands");
  const unfit = unfitReason(reason);
  if (unfit !== null) return unfit;
  const paused: FetchingPaused = { by: ctx.caller, at: state.instant(), reason, expunged: null };
  state.write(ctx.caller, (tx) =>
    runIn(tx, sql`INSERT INTO ${PAUSE} (by, at, reason) VALUES (${paused.by}, ${paused.at}, ${reason})`),
  );
  return accept(paused);
}

// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export async function resumeFetching(
  state: ActsState,
  ctx: CallContext,
): Promise<Outcome<{ readonly resumed: Instant }, FetchingStands>> {
  const resumed = state.instant();
  const ended = state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${PAUSE} SET resumed_by = ${ctx.caller}, resumed_at = ${resumed} WHERE resumed_at IS NULL RETURNING n`,
    ),
  );
  if (ended.length === 0) return refuse("fetching_stands");
  await state.arm();
  return accept({ resumed });
}

export async function fetchingPauses(
  state: ActsState,
  { after, limit }: { readonly after: string | null; readonly limit: number },
): Promise<Outcome<OperationsPage<PauseHeld>, PositionMalformed>> {
  if (after !== null && !/^\d{1,9}$/.test(after)) return refuse("position_malformed");
  const from = after === null ? Number.MAX_SAFE_INTEGER : Number(after);
  const rows = state.rows(sql`SELECT * FROM ${PAUSE} WHERE n < ${from} ORDER BY n DESC LIMIT 201`);
  const page = pageOf(
    rows,
    limit,
    (row): PauseHeld => ({
      paused: pausedOf(row),
      resumed:
        row.resumed_at === null ? null : { by: String(row.resumed_by) as Actor, at: String(row.resumed_at) as Instant },
    }),
    // A pause is everyone's to know of, so its place tells nothing.
    (row) => String(row.n),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

/** Whether unattended fetching was paused at any moment between two instants. */
export const wasPaused = (state: ActsState, from: Instant, until: Instant): boolean =>
  state.row(
    sql`SELECT n FROM ${PAUSE} WHERE at < ${until} AND (resumed_at IS NULL OR resumed_at > ${from}) LIMIT 1`,
  ) !== null;
