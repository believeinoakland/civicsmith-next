// What a call, or a provider's trouble, leaves written on an account.
import { compareInstants } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { AccountsHeld } from "../contract.ts";
import { type HealthHeld, heldAccount, liveAccount } from "./account.ts";
import { MACHINE, type Put } from "./running.ts";
import { putChange } from "./settings.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT } from "./tables.ts";

type Noted<N extends "noteCall" | "noteTrouble" | "stopAccount"> = Parameters<AccountsHeld[N]>[1];

/** How long a provider's limit that states no end is taken to last, and a provider that is down is left alone. */
const LIMIT_TERM = 60 * 60_000;
const DOWN_TERM = 60_000;
/** The end of what lasts until a call is answered. */
const UNTIL_ANSWERED = Number.MAX_SAFE_INTEGER;

export function putCall(state: AiState, put: Put, { account, connecting, at, ended, test }: Noted<"noteCall">): void {
  const held = liveAccount(state, account);
  // What came of a call on an earlier connecting says nothing of the present one.
  if (held === null || held.generation !== connecting) return;
  if (test) {
    const tested = { at, worked: ended === "answered" || ended === "cut_short" };
    put(sql`UPDATE ${ACCOUNT} SET tested = ${JSON.stringify(tested)} WHERE account = ${account}`);
  }
  // A provider that answered since is neither down nor at its limit, whether or not its AI refused the work.
  if (ended !== "failed" && held.health.length > 0)
    putHealth(
      put,
      account,
      held.health.filter(({ noted }) => compareInstants(at, noted) < 0),
    );
}

const putHealth = (put: Put, account: C.AiAccountId, health: readonly HealthHeld[]): void =>
  put(
    sql`UPDATE ${ACCOUNT} SET health = ${health.length === 0 ? null : JSON.stringify(health)} WHERE account = ${account}`,
  );

// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export function putStop(state: AiState, put: Put, { account, charged, by }: Noted<"stopAccount">): void {
  const held = liveAccount(state, account);
  if (held === null || held.stop !== null) return;
  const stopped: C.AccountStop = { since: state.now(), charged };
  put(sql`UPDATE ${ACCOUNT} SET stop = ${JSON.stringify(stopped)} WHERE account = ${account}`);
  putChange(state, put, held.owner, by, "stopped", account, { charged });
}

// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export function putTrouble(state: AiState, put: Put, trouble: Noted<"noteTrouble">): void {
  const { account, connecting, what, until, by } = trouble;
  if (what === "credential_refused") return putCredentialRefused(state, put, { account, connecting, by });
  const held = heldAccount(state, account);
  if (held === null || held.generation !== connecting) return;
  const now = state.nowMs();
  const kind = what === "limit" ? "at_provider_limit" : what;
  // A fall that follows another before the provider answered is the same one.
  const before = held.health.find((one) => one.state === kind);
  const since = before?.since ?? state.now();
  const over = {
    down: now + DOWN_TERM,
    no_credit: UNTIL_ANSWERED,
    limit: until === null ? now + LIMIT_TERM : Date.parse(until),
  }[what];
  // Of two limits the one that ends later binds, whichever was said last.
  const ends = before !== undefined && before.over > over ? before : { until, over };
  const health: HealthHeld = { state: kind, since, noted: state.now(), until: ends.until, over: ends.over };
  putHealth(put, account, [...held.health.filter((one) => one !== before), health]);
}

/** Marks an account whose provider refused what it presents, or that it presents nothing, unless it was connected again
 *  since. */
function putCredentialRefused(
  state: AiState,
  put: Put,
  { account, connecting, by }: Pick<Noted<"noteTrouble">, "account" | "connecting" | "by">,
): void {
  const held = liveAccount(state, account);
  if (held === null || held.generation !== connecting) return;
  if (held.connection !== "held" && held.connection !== "not_needed") return;
  put(sql`UPDATE ${ACCOUNT} SET connection = ${"refused"}, refused_at = ${state.now()} WHERE account = ${account}`);
  putChange(state, put, held.owner, by, "connection_refused", account, null);
}

/** The same, found by no call. */
export const refused = (state: AiState, account: C.AiAccountId, connecting: number): void =>
  state.write(MACHINE, (put) => putCredentialRefused(state, put, { account, connecting, by: MACHINE }));
