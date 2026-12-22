// The pace each host is kept to: its one allowance, the gap after each request, and the time it is left alone once it
// has refused. Nothing here names a host, and no outcome raises a figure.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AppetiteMalformed,
  AppetiteSource,
  Fetching,
  HostAnswer,
  HostHeld,
  HostMalformed,
  HostPace,
  PublicAddress,
} from "../contract.ts";
import { hostName, hostOf } from "./address.ts";
import { accept, refuse } from "./outcome.ts";
import { sleep } from "./platform.ts";
import { FetchState, runIn } from "./state.ts";
import { ALLOWANCE, HOST } from "./tables.ts";

export const APPETITE_MOST = 60 as const;

const MINUTE = 60_000;

// canon:9ycse2 — The governor's figures
const APPETITE_DEFAULT = 12;
const COOL_OFF = {
  too_many: { from: MINUTE, most: 60 * MINUTE },
  forbidden: { from: MINUTE / 2, most: 30 * MINUTE },
  unavailable: { from: MINUTE / 2, most: 30 * MINUTE },
} as const;

// canon:y0zxhv — How a fetch is admitted
const BURST = 3;
const WAIT_MOST = 8000;
/** The gap after a request is a minute's share of the figure times a number drawn between these. */
// canon:fze6hd — The gap between admitted fetches is jittered, never fixed
const JITTER = { least: 0.6, most: 1.5 };

/** The last instant that can be written: a host's own stated wait is honoured up to it. */
const LAST_INSTANT = Date.UTC(9999, 11, 31);

type Refusal = keyof typeof COOL_OFF;

/** What a request counts against: `documents` for all fetch asks by its own pace, or a declared service's own figure
 *  (`null` for the ordinary one). */
export type Spender = "documents" | { readonly perMinute: number | null };

/** A figure given as a setting: a positive number, or text that spells one, as a binding from outside is. */
export function positive(value: unknown): number | null {
  const figure = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  return typeof figure === "number" && Number.isFinite(figure) && figure > 0 ? figure : null;
}

const appetiteOk = (value: number): boolean => Number.isFinite(value) && value > 0 && value <= APPETITE_MOST;

const instantOf = (ms: number): Instant => instantAt(Math.min(Math.ceil(ms), LAST_INSTANT), "millisecond");

const hostRow = (state: FetchState, host: string): Row | null =>
  state.row(sql`SELECT * FROM ${HOST} WHERE host = ${host}`);

/** The host's figure and whose it is. */
// canon:kaesh3 — Appetite
// canon:9ycse2 — The governor's figures
// canon:cwk1n8 — The governor names no host
function appetiteOf(
  state: FetchState,
  host: string,
  row: Row | null,
): { readonly perMinute: number; readonly from: AppetiteSource } {
  if (row !== null && row.appetite !== null && row.appetite !== undefined)
    return { perMinute: Number(row.appetite), from: String(row.set_by) as AppetiteSource };
  const stated = state.stated.get(host);
  if (stated !== undefined) return { perMinute: stated, from: "part" };
  const team = positive(state.settings.appetitePerMinute);
  if (team !== null && team <= APPETITE_MOST) return { perMinute: team, from: "team" };
  return { perMinute: APPETITE_DEFAULT, from: "default" };
}

type Bucket = { readonly on: "documents" | "all"; readonly rate: number };

/** The allowances a request spends, each with the figure it refills at. A document's counts against the ordinary
 *  figure and, where a service is declared on the host, against what is asked of the host in all. */
// canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
function bucketsOf(state: FetchState, host: string, spender: Spender, row: Row | null): readonly Bucket[] {
  const { perMinute } = appetiteOf(state, host, row);
  if (spender !== "documents") return [{ on: "all", rate: spender.perMinute ?? perMinute }];
  return [
    { on: "documents", rate: perMinute },
    { on: "all", rate: Math.max(perMinute, state.serviceRates.get(host) ?? 0) },
  ];
}

type Standing = { readonly bucket: Bucket; readonly tokens: number };

/** What a request would be answered at this instant, and how each allowance it spends then stands. */
// canon:y0zxhv — How a fetch is admitted
// canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
function weigh(
  state: FetchState,
  host: string,
  spender: Spender,
): { readonly answer: HostAnswer; readonly standing: readonly Standing[] } {
  const now = state.now();
  const row = hostRow(state, host);
  const held = Number(row?.held_until ?? 0);
  if (held > now) return { answer: { admitted: false, why: "cooling_off", until: instantOf(held) }, standing: [] };
  let out = now;
  let refilled = 0;
  const standing = bucketsOf(state, host, spender, row).map((bucket): Standing => {
    const spent = state.row(sql`SELECT * FROM ${ALLOWANCE} WHERE host = ${host} AND spent_on = ${bucket.on}`);
    if (spent === null) return { bucket, tokens: BURST };
    const since = Math.max(0, now - Number(spent.counted));
    const tokens = Math.min(BURST, Number(spent.tokens) + (since / MINUTE) * bucket.rate);
    if (tokens < 1) refilled = Math.max(refilled, now + ((1 - tokens) / bucket.rate) * MINUTE);
    out = Math.max(out, Number(spent.last_out) + Math.round((MINUTE / bucket.rate) * Number(spent.jitter)));
    return { bucket, tokens };
  });
  if (refilled > now)
    return {
      answer: { admitted: false, why: "allowance_spent", until: instantOf(Math.max(refilled, out)) },
      standing,
    };
  if (out - now > WAIT_MOST)
    return { answer: { admitted: false, why: "allowance_spent", until: instantOf(out) }, standing };
  return { answer: { admitted: true, waitMs: Math.max(0, out - now) }, standing };
}

/** Books one admission of the host, or answers why there is none; a refusal spends and writes nothing. */
// canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
function book(state: FetchState, host: string, spender: Spender): HostAnswer {
  const { answer, standing } = weigh(state, host, spender);
  if (!answer.admitted) return answer;
  const now = state.now();
  const jitter = JITTER.least + state.chance() * (JITTER.most - JITTER.least);
  state.write(null, (tx) => {
    for (const { bucket, tokens } of standing)
      runIn(
        tx,
        sql`INSERT INTO ${ALLOWANCE} (host, spent_on, tokens, counted, last_out, jitter) VALUES (${host}, ${bucket.on}, ${tokens - 1}, ${now}, ${now + answer.waitMs}, ${jitter}) ON CONFLICT (host, spent_on) DO UPDATE SET tokens = excluded.tokens, counted = excluded.counted, last_out = excluded.last_out, jitter = excluded.jitter`,
      );
  });
  return answer;
}

// canon:z6eks0 — An admission may be asked without booking
export function askHost(fetching: Fetching, address: PublicAddress): HostAnswer {
  return weigh(FetchState.of(fetching), hostOf(address), "documents").answer;
}

/** When the host may next be asked, by its pace alone. */
export function nextAsking(state: FetchState, host: string): Instant {
  const { answer } = weigh(state, host, "documents");
  return answer.admitted ? instantOf(state.now() + answer.waitMs) : answer.until;
}

/** A host held by the team's own pace: which, why, and until when. */
export type Held = Extract<HostAnswer, { readonly admitted: false }> & { readonly host: string };

export const heldRefusal = ({ host, why, until }: Held) => refuse("host_held" satisfies HostHeld, { host, why, until });

/** Books one admission of the host and waits its gap; or answers that the host is held: at once, or after the gap where
 *  it refused another request in the meantime. */
// canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
// canon:q547cn — A refused or cooling host is answered to the caller at once, with how long to wait
// canon:jk6t0d — A governor that cannot be reached never blocks a fetch
export async function admit(state: FetchState, host: string, spender: Spender = "documents"): Promise<Held | null> {
  let answer: HostAnswer;
  try {
    answer = book(state, host, spender);
  } catch {
    return null;
  }
  if (!answer.admitted) return { ...answer, host };
  await sleep(answer.waitMs);
  // Another request may have been refused meanwhile.
  return cooling(state, host);
}

/** Whether the host is cooling off now, for a request that rides an admission already given. */
// canon:jk6t0d — A governor that cannot be reached never blocks a fetch
export function cooling(state: FetchState, host: string): Held | null {
  try {
    const until = Number(hostRow(state, host)?.held_until ?? 0);
    return until > state.now() ? { admitted: false, why: "cooling_off", until: instantOf(until), host } : null;
  } catch {
    return null;
  }
}

const REFUSALS: Readonly<Record<number, Refusal>> = { 403: "forbidden", 429: "too_many", 503: "unavailable" };

/** A `Retry-After` as milliseconds from now: a number of seconds, or a date. */
export function statedWait(value: string | null, now: number): number {
  if (value === null) return 0;
  const text = value.trim();
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text) * 1000;
  const at = /[a-z]/i.test(text) ? Date.parse(text) : Number.NaN;
  return Number.isFinite(at) ? Math.max(0, at - now) : 0;
}

/** Takes what a host answered as a signal of what it will bear: a refusal lengthens the time it is left alone, a
 *  success ends the run of refusals, and nothing else counts. Returns until when it is then held, or `null`. */
// canon:gmxz18 — A refusal starts a cool-off that lengthens with each consecutive refusal, up to a cap
// canon:spy7an — Any other outcome is not a capacity signal and changes nothing in the governor
// canon:09kn7a — No outcome raises an appetite or shortens a cool-off
export function heard(state: FetchState, host: string, status: number, retryAfter: string | null): Instant | null {
  try {
    if (status >= 200 && status < 400) {
      state.put(sql`UPDATE ${HOST} SET refusals = 0 WHERE host = ${host} AND refusals > 0`);
      return null;
    }
    const after = REFUSALS[status];
    if (after === undefined) return null;
    const now = state.now();
    const row = hostRow(state, host);
    const refusals = Number(row?.refusals ?? 0) + 1;
    const { from, most } = COOL_OFF[after];
    const cooled = Math.min(most, from * 2 ** Math.min(refusals - 1, 30));
    const standing = Number(row?.held_until ?? 0);
    const until = Math.min(LAST_INSTANT, Math.max(standing, now + Math.max(cooled, statedWait(retryAfter, now))));
    const began = standing > now ? String(row?.held_after) : after;
    state.put(
      sql`INSERT INTO ${HOST} (host, held_until, held_after, refusals) VALUES (${host}, ${until}, ${began}, ${refusals}) ON CONFLICT (host) DO UPDATE SET held_until = excluded.held_until, held_after = excluded.held_after, refusals = excluded.refusals`,
    );
    return instantOf(until);
  } catch {
    return null;
  }
}

export function stateAppetite(
  fetching: Fetching,
  given: string,
  perMinute: number,
): Outcome<true, HostMalformed | AppetiteMalformed> {
  const host = hostName(given);
  if (host === null) return refuse("host_malformed");
  if (!appetiteOk(perMinute)) return refuse("appetite_malformed");
  FetchState.of(fetching).stated.set(host, perMinute);
  return accept(true);
}

// ---- the pace shown and set ----

function paceOf(state: FetchState, row: Row): HostPace {
  const host = String(row.host);
  const until = Number(row.held_until);
  return {
    host,
    ...appetiteOf(state, host, row),
    held: until > state.now() ? { until: instantOf(until), after: String(row.held_after) as Refusal } : null,
  };
}

// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export function hostPacesRun(state: FetchState): readonly HostPace[] {
  return state
    .rows(sql`SELECT * FROM ${HOST} WHERE held_until > ${state.now()} OR appetite IS NOT NULL ORDER BY host`)
    .map((row) => paceOf(state, row));
}

/** Judges a host's figure given by the founder or the operator, and answers what sets it, or clears it. */
// canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
export function setAppetite(
  state: FetchState,
  given: string,
  perMinute: number | null,
  by: "founder" | "operator",
): Outcome<(tx: Transaction) => HostPace, HostMalformed | AppetiteMalformed> {
  const host = hostName(given);
  if (host === null) return refuse("host_malformed");
  if (perMinute !== null && !appetiteOk(perMinute)) return refuse("appetite_malformed");
  return accept((tx) => {
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${HOST} (host, appetite, set_by) VALUES (${host}, ${perMinute}, ${perMinute === null ? null : by}) ON CONFLICT (host) DO UPDATE SET appetite = excluded.appetite, set_by = excluded.set_by RETURNING *`,
    );
    if (row === undefined) throw new TypeError("fetch: a host's figure was not kept");
    return paceOf(state, row);
  });
}
