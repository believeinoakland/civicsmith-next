// Asking an alert service: with the team's own key, on its behalf, and what its answer does to the alert and to the
// service. Nothing of it reads or writes evidence.
import { callService, declareService, type PublicAddress, type Service } from "@civicsmith/intake-fetch";
import { destroySecret, openSecret, type SealedSecretId } from "@civicsmith/kernel-credentials";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusedWhy } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type PackageName, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type AlertHeld, alertsStanding, whyNotRunning } from "./alerts.ts";
import {
  type EntriesPage,
  entriesAt,
  entriesIn,
  faultIn,
  HOST,
  headersFor,
  REQUESTS_A_MINUTE,
} from "./courtlistener.ts";
import { FETCH, FILES, sourceWhy, toldBy } from "./source.ts";
import { runIn, type State } from "./state.ts";
import { ALERT, ALERT_SERVICE, ALERT_TOLD, SERVICE_KEY } from "./tables.ts";
import { accept, must, spelled, textOrNull, written } from "./values.ts";

const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;

// ---- the service, and its key ----

/** What is held of a service that is connected. */
export type Connection = {
  readonly secret: SealedSecretId;
  readonly refusedAt: Instant | null;
  readonly unreachableSince: Instant | null;
  /** That no sealing key was set as its key was last to be opened. */
  readonly isSealed: boolean;
  readonly due: Instant | null;
  readonly claimedUntil: Instant | null;
};
export function connectionOf(state: State, service: C.AlertServiceName): Connection | null {
  const [row] = state.rows(sql`SELECT * FROM ${SERVICE_KEY} WHERE service = ${service}`);
  if (row === undefined) return null;
  return {
    secret: String(row.secret) as SealedSecretId,
    refusedAt: textOrNull(row.refused_at) as Instant | null,
    unreachableSince: textOrNull(row.unreachable_since) as Instant | null,
    isSealed: Number(row.sealed) === 1,
    due: textOrNull(row.due) as Instant | null,
    claimedUntil: textOrNull(row.claimed_until) as Instant | null,
  };
}
/** Writes that a service is off: every alert it served stands, and says that it isn't connected. */
export function offIn(tx: Transaction, service: C.AlertServiceName): void {
  runIn(tx, sql`DELETE FROM ${SERVICE_KEY} WHERE service = ${service}`);
  runIn(tx, sql`UPDATE ${ALERT_SERVICE} SET connected_by = NULL, connected_at = NULL WHERE service = ${service}`);
}
const serviceOf = (state: State): Service => {
  const held = state.services.get(HOST);
  if (held !== undefined) return held;
  const made = must(declareService(state.given.fetching, HOST, REQUESTS_A_MINUTE, "outside"), "the alert service");
  state.services.set(HOST, made);
  return made;
};

/** Why a service gave no entries: the code, whose it is, and what was told beside it. */
type Why = { readonly code: string; readonly owner: PackageName; readonly told: RefusedWhy };
/** What a service answered: entries; that it doesn't take the key; that it is to be asked later, which is an answer too,
 *  or our own pace holds us off, which says nothing of it; or nothing that can be read. */
export type Asked =
  | { readonly came: "entries"; readonly page: EntriesPage }
  | { readonly came: "refused" }
  | { readonly came: "later"; readonly until: Instant | null; readonly byService: boolean; readonly why: Why }
  | { readonly came: "nothing"; readonly why: Why };
const ANSWER_BYTES = 1024 * 1024;
const whyOf = (refusal: Parameters<typeof toldBy>[0]): Why => ({
  code: refusal.code,
  owner: FETCH,
  told: toldBy(refusal),
});
/** Why, of an answer that is no entries: by its status alone, as fetch tells one of a file's source. */
const answered = (status: number): Why =>
  status >= 500
    ? { code: "source_failed", owner: FETCH, told: { facts: sourceWhy("source_error", status) } }
    : {
        code: "source_refused",
        owner: FETCH,
        told: { facts: sourceWhy(status === 429 ? "too_many" : "other", status) },
      };
/** Asks a service one thing with a key. The key goes to that service alone, in the header it takes one in. */
// canon:7m4571 — An outside alert service is asked only with the team's own free key, and what it says is not evidence
export async function askService(state: State, key: string, address: PublicAddress): Promise<Asked> {
  const answer = await callService(
    state.given.fetching,
    serviceOf(state),
    { address, method: "GET", headers: headersFor(key), body: null },
    { mostBytes: ANSWER_BYTES, answerWithinMs: 30_000 },
  );
  if (!answer.ok) {
    const why = whyOf(answer);
    if (answer.code === "source_failed" || answer.code === "body_too_large") return { came: "nothing", why };
    // Our own pace, or the team's own browser being away or full, holds it off: the service was never asked.
    return { came: "later", until: "until" in answer ? answer.until : null, byService: false, why };
  }
  const { status, body } = answer.value;
  // What stands before a service, or in its place, answers with the same numbers: only its own words say which it means.
  const isRead = status === 200 || status === 400 || status === 403;
  if (!isRead) {
    await body.stop();
    if (status === 401) return { came: "refused" };
    if (status === 429) return { came: "later", until: null, byService: true, why: answered(status) };
    return { came: "nothing", why: answered(status) };
  }
  const pieces: Uint8Array[] = [];
  for (;;) {
    const got = await body.next();
    if (!got.ok) {
      const isOurs = got.code !== "body_interrupted" && got.code !== "body_too_large";
      const why = whyOf(got);
      return isOurs ? { came: "later", until: null, byService: false, why } : { came: "nothing", why };
    }
    if (got.value === null) break;
    pieces.push(got.value);
  }
  const whole = new Uint8Array(pieces.reduce((all, { length }) => all + length, 0));
  let from = 0;
  for (const piece of pieces) {
    whole.set(piece, from);
    from += piece.length;
  }
  if (status !== 200) {
    const fault = faultIn(whole);
    if (status === 403 && fault === "key") return { came: "refused" };
    // A docket it doesn't hold has no entries yet.
    if (status === 400 && fault === "docket") return { came: "entries", page: { entries: [], next: null } };
    return { came: "nothing", why: answered(status) };
  }
  const page = entriesIn(whole);
  if (page !== null) return { came: "entries", page };
  // What came is no list of entries.
  return { came: "nothing", why: { code: "no_rows", owner: FILES, told: {} } };
}

// ---- its turns ----

/** Left unread for longer, the first answer says from when entries are new and tells nothing. */
const UNREAD_MS = 14 * DAY_MS;
/** After longer than the platform would let a turn run. */
const CLAIM_MS = 15 * 60_000;
/** How many requests one firing makes. */
const A_TURN = 5;
const SERVICES: readonly C.AlertServiceName[] = ["courtlistener"];

/** What stops an alert from being asked about; that its key can't be opened yet doesn't, since only trying tells. */
const isStopped = (state: State, alert: AlertHeld): boolean =>
  whyNotRunning(state, alert).some((why) => why !== "keys_unready");
/** The alerts of a service that are asked about, the longest unasked first, each with when it is due: a day after its
 *  last answer, and at once while its entries are still being counted; but one that was asked and got no answer an hour
 *  after that, so that it stands behind every other that was due meanwhile. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
const queue = (state: State, service: C.AlertServiceName): readonly { alert: AlertHeld; due: Instant }[] =>
  alertsStanding(state)
    .filter((one) => one.service === service && !isStopped(state, one))
    .map((alert) => ({ alert, due: dueOf(alert) }))
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
const later = (at: Instant, by: number): Instant => new Date(Date.parse(at) + by).toISOString() as Instant;
function dueOf({ asked, counting, made, tried }: AlertHeld): Instant {
  const due = asked === null || counting !== null ? made : later(asked, DAY_MS);
  const again = tried === null ? due : later(tried, HOUR_MS);
  return again > due ? again : due;
}
function nextTurn(state: State): Instant | null {
  let first: Instant | null = null;
  for (const service of SERVICES) {
    const connection = connectionOf(state, service);
    if (connection === null) continue;
    const [next] = queue(state, service);
    if (next === undefined) continue;
    const at = [next.due, connection.due, connection.claimedUntil].reduce<Instant>(
      (last, one) => (one !== null && one > last ? one : last),
      next.due,
    );
    if (first === null || at < first) first = at;
  }
  return first;
}

function claimed(state: State, service: C.AlertServiceName): string | null {
  const mark = state.drawn(32);
  const now = state.instant();
  const taken = state.transact(null, (tx) =>
    accept(
      runIn(
        tx,
        sql`UPDATE ${SERVICE_KEY} SET claim = ${mark}, claimed_until = ${state.instant(CLAIM_MS)} WHERE service = ${service} AND (claim IS NULL OR claimed_until <= ${now}) RETURNING service`,
      ).length,
    ),
  );
  return taken.ok && taken.value === 1 ? mark : null;
}
/** Writes what an answer came to, unless the service was connected anew or turned off, or another turn began, since it
 *  was asked. Any answer ends that it gave none. */
function noted(state: State, ctx: CallContext, claim: string, asking: Asking, asked: Asked): void {
  const { alert } = asking;
  state.transact(ctx, (tx) => {
    const [held] = runIn(
      tx,
      sql`SELECT unreachable_since FROM ${SERVICE_KEY} WHERE service = ${alert.service} AND claim = ${claim}`,
    );
    if (held === undefined) return accept(false);
    const now = state.instant();
    const since = textOrNull(held.unreachable_since) ?? now;
    const set = (is: { readonly refused?: true; readonly gone?: true; readonly due: Instant | null }) =>
      runIn(
        tx,
        sql`UPDATE ${SERVICE_KEY} SET refused_at = ${is.refused ? now : null}, unreachable_since = ${is.gone ? since : null}, due = ${is.due} WHERE service = ${alert.service}`,
      );
    switch (asked.came) {
      case "refused":
        set({ refused: true, due: null });
        break;
      case "nothing":
        set({ gone: true, due: state.instant(HOUR_MS) });
        runIn(tx, sql`UPDATE ${ALERT} SET tried = ${now} WHERE alert = ${alert.alert}`);
        break;
      case "later": {
        const due = asked.until ?? state.instant(HOUR_MS);
        if (asked.byService) set({ due });
        else runIn(tx, sql`UPDATE ${SERVICE_KEY} SET due = ${due} WHERE service = ${alert.service}`);
        break;
      }
      default:
        set({ due: null });
        countedIn(state, tx, asking, asked.page, now);
    }
    return accept(true);
  });
}
/** An alert as its service is asked about it: whether what is new is counted, or the answer only says from when it is; and
 *  how far a count of it has come, which one left unread too long goes on with no more. */
type Asking = { readonly alert: AlertHeld; readonly isCounted: boolean; readonly counting: AlertHeld["counting"] };
function askingOf(state: State, alert: AlertHeld): Asking {
  const { countFrom, asked } = alert;
  const isCounted =
    countFrom !== null && asked !== null && Date.parse(state.instant()) - Date.parse(asked) <= UNREAD_MS;
  return { alert, isCounted, counting: isCounted ? alert.counting : null };
}
/** Counts what a page has that the service hadn't before, and tells of it once the last page with any is read. */
function countedIn(state: State, tx: Transaction, asking: Asking, page: EntriesPage, now: Instant): void {
  const { counting, isCounted } = asking;
  const id = asking.alert.alert;
  const alert = alertsStanding(state).find((one) => one.alert === id);
  // Stopped meanwhile, or asked for anew: nothing is told of what was asked before.
  if (alert === undefined || spelled(alert) !== spelled(asking.alert)) return;
  runIn(tx, sql`UPDATE ${ALERT} SET tried = NULL WHERE alert = ${id}`);
  const { countFrom } = alert;
  const fresh = isCounted && countFrom !== null ? page.entries.filter((one) => one.id > countFrom) : [];
  const newest = counting?.newest ?? page.entries[0] ?? null;
  const entries = (counting?.entries ?? 0) + fresh.length;
  if (newest !== null && fresh.length > 0 && fresh.length === page.entries.length && page.next !== null) {
    const so = { next: page.next, entries, newest };
    runIn(tx, sql`UPDATE ${ALERT} SET counting = ${written(so)} WHERE alert = ${id}`);
    return;
  }
  const from = Math.max(newest?.id ?? 0, countFrom ?? 0);
  runIn(tx, sql`UPDATE ${ALERT} SET asked = ${now}, count_from = ${from}, counting = NULL WHERE alert = ${id}`);
  if (entries > 0) {
    runIn(
      tx,
      sql`INSERT INTO ${ALERT_TOLD} (alert, at, entries, newest) VALUES (${id}, ${now}, ${entries}, ${newest?.at ?? null})`,
    );
  }
}

/** One turn of a service: its key opened once, and a few alerts asked about, the longest unasked first. */
async function serves(state: State, ctx: CallContext, service: C.AlertServiceName): Promise<boolean> {
  const connection = connectionOf(state, service);
  if (connection === null || (connection.due !== null && connection.due > state.instant())) return false;
  const isDue = () => queue(state, service).find(({ due }) => due <= state.instant())?.alert ?? null;
  if (isDue() === null) return false;
  const claim = claimed(state, service);
  if (claim === null) return false;
  try {
    const opened = await openSecret(state.given.secrets, ctx, connection.secret);
    const isHeld = (tx: Transaction): boolean =>
      (runIn(tx, sql`SELECT claim FROM ${SERVICE_KEY} WHERE service = ${service}`) as readonly Row[])[0]?.claim ===
      claim;
    if (!opened.ok) {
      // That no sealing key is set now says nothing of this one, which opens again once it is.
      const isSealed = opened.code === "seal_key_missing";
      if (!isSealed) destroySecret(state.given.secrets, ctx, connection.secret);
      state.transact(ctx, (tx) => {
        if (!isHeld(tx)) return accept(false);
        // Any other can be opened no more, so the team is to give it again.
        if (!isSealed) offIn(tx, service);
        else
          runIn(
            tx,
            sql`UPDATE ${SERVICE_KEY} SET sealed = 1, due = ${state.instant(HOUR_MS)} WHERE service = ${service}`,
          );
        return accept(true);
      });
      return true;
    }
    if (connection.isSealed)
      state.transact(ctx, (tx) => accept(runIn(tx, sql`UPDATE ${SERVICE_KEY} SET sealed = 0 WHERE claim = ${claim}`)));
    for (let request = 0; request < A_TURN; request += 1) {
      const alert = isDue();
      if (alert === null) break;
      const asking = askingOf(state, alert);
      const address = asking.counting?.next ?? entriesAt(alert.identifier);
      const asked = await askService(state, opened.value.reveal(), address);
      noted(state, ctx, claim, asking, asked);
      if (asked.came !== "entries") break;
    }
    return true;
  } finally {
    state.transact(null, (tx) =>
      accept(runIn(tx, sql`UPDATE ${SERVICE_KEY} SET claim = NULL, claimed_until = NULL WHERE claim = ${claim}`)),
    );
  }
}

// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
export const alertsConsumer = (state: State): ConsumerSpec => ({
  name: "register-alerts",
  phase: must(parsePhase(7), "the phase"),
  wake: () => nextTurn(state),
  due: () => nextTurn(state),
  holdsItself: false,
  async run(ctx: CallContext) {
    let isAny = false;
    for (const service of SERVICES) isAny = (await serves(state, ctx, service)) || isAny;
    return { endedRows: isAny };
  },
});
