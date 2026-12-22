// The security tally: how many attempts to get in were refused, paused or got through, by kind, hour and country, and
// nothing else of any of them. A count made for an account is held without its country until an hour has passed in
// which nobody got into that account, so a member who mistypes a password and then signs in is never placed.
import { instantAt } from "@civicsmith/kernel-grammar";
import { type CallerCountry, parseCountry } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { AttemptCounter, AttemptKind, AttemptsWaiting, CredentialsRoot } from "../contract.ts";
import { Credentials, exec } from "./credentials.ts";
import { STRANGER } from "./names.ts";
import { accept } from "./outcome.ts";
import { drawHex } from "./secrets.ts";
import { ATTEMPT_COUNTS, ATTEMPT_PLACES } from "./tables.ts";

export const HOUR = 3_600_000;

/** How far back a period may begin, in days, and how many days before an hour its usual is taken over. */
export const PERIOD_DAYS = 90;
export const USUAL_DAYS = 28;
/** How many days a count is kept: until no hour a period may hold takes its usual from it. */
export const KEPT_DAYS = PERIOD_DAYS + USUAL_DAYS;

/** The hour an instant is in, counted from the epoch. */
export const hourOf = (milliseconds: number): number => Math.floor(milliseconds / HOUR);

// A count with no country is kept under the empty text.
function add(tx: Transaction, kind: AttemptKind, hour: number, country: CallerCountry | null): void {
  exec(
    tx,
    sql`INSERT INTO ${ATTEMPT_COUNTS} (kind, hour, country, count) VALUES (${kind}, ${hour}, ${country ?? ""}, 1)
      ON CONFLICT (kind, hour, country) DO UPDATE SET count = count + 1`,
  );
}

function take(tx: Transaction, kind: string, hour: number): void {
  exec(
    tx,
    sql`UPDATE ${ATTEMPT_COUNTS} SET count = count - 1 WHERE kind = ${kind} AND hour = ${hour} AND country = ''`,
  );
}

/** Gives each count that has waited an hour its country and forgets the account it waited for, and drops the counts no
 *  read takes any longer. Run with every count made, with each renewal of a session, and when `attemptsWaiting` is run. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export function settle(cr: Credentials, tx: Transaction): void {
  const due = cr.ahead(-HOUR);
  for (const row of exec(tx, sql`DELETE FROM ${ATTEMPT_PLACES} WHERE at <= ${due} RETURNING kind, hour, country`)) {
    if (row.country === null) continue;
    take(tx, String(row.kind), Number(row.hour));
    add(tx, row.kind as AttemptKind, Number(row.hour), row.country as CallerCountry);
  }
  const oldest = hourOf(cr.clock.now()) - KEPT_DAYS * 24;
  exec(tx, sql`DELETE FROM ${ATTEMPT_COUNTS} WHERE hour < ${oldest} OR count <= 0`);
}

/** Counts an attempt on an account, its country waiting beside the account's keyed digest, and answers what takes the
 *  count back. */
export function count(
  cr: Credentials,
  tx: Transaction,
  kind: "signin" | "rate",
  country: CallerCountry | null,
  account: string,
): string {
  settle(cr, tx);
  const hour = hourOf(cr.clock.now());
  const place = drawHex(cr.randomness, 8);
  add(tx, kind, hour, null);
  exec(
    tx,
    sql`INSERT INTO ${ATTEMPT_PLACES} (place, kind, hour, country, account, at) VALUES (${place}, ${kind}, ${hour},
      ${country}, ${account}, ${cr.now()})`,
  );
  return place;
}

/** Takes back the count of an attempt that was accepted, or answered without being judged. */
export function uncount(tx: Transaction, place: string): void {
  for (const row of exec(tx, sql`DELETE FROM ${ATTEMPT_PLACES} WHERE place = ${place} RETURNING kind, hour`)) {
    take(tx, String(row.kind), Number(row.hour));
  }
}

/** Records that somebody proved the account theirs: the counts still waiting on it lose their country, and so are never
 *  placed, but wait on, since one may be of an attempt still being judged, which takes its own count back. Where they
 *  got in, having held no session, within an hour of a pause on that account, that is counted as an attempt that got
 *  through, once for that pause; a password given again in a session leaves the pause waiting for whoever gets in. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export function proved(cr: Credentials, tx: Transaction, account: string, entered: boolean): void {
  settle(cr, tx);
  exec(tx, sql`UPDATE ${ATTEMPT_PLACES} SET country = NULL WHERE account = ${account}`);
  if (!entered) return;
  const pauses = exec(
    tx,
    sql`DELETE FROM ${ATTEMPT_PLACES} WHERE account = ${account} AND kind = 'rate' RETURNING kind`,
  );
  if (pauses.length > 0) add(tx, "through", hourOf(cr.clock.now()), null);
}

// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export function attemptsWaiting(root: CredentialsRoot): AttemptsWaiting {
  const cr = Credentials.of(root);
  return Object.freeze({
    due: () => {
      const oldest = cr.one(sql`SELECT min(at) AS at FROM ${ATTEMPT_PLACES}`)?.at;
      return typeof oldest === "string" ? instantAt(Date.parse(oldest) + HOUR, "millisecond") : null;
    },
    settle: () => {
      cr.write(STRANGER, (tx) => {
        settle(cr, tx);
        return accept(true);
      });
    },
  });
}

const COUNTED_ELSEWHERE: readonly AttemptKind[] = ["credential", "rate", "handover"];

// A count that cannot be written is dropped: whoever counts has refused already, and its answer stands.
export function attemptCounter(root: CredentialsRoot): AttemptCounter {
  const cr = Credentials.of(root);
  cr.countedElsewhere = true;
  return (kind, country) => {
    if (!COUNTED_ELSEWHERE.includes(kind)) throw new TypeError("credentials: the attempt is of no kind counted here");
    try {
      cr.write(STRANGER, (tx) => {
        settle(cr, tx);
        add(tx, kind, hourOf(cr.clock.now()), parseCountry(country));
        return accept(true);
      });
    } catch {
      // Dropped, as said above.
    }
  };
}
