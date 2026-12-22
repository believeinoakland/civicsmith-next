// The pause after too many refused attempts: signing in, recovery, using a reset link, giving a password again and the
// founder's claim count their refusals per account and per caller, and an attempt where either count is full is paused,
// not judged. The limit only refuses or slows abuse: it changes nothing a member may do.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type Credentials, exec, notAway } from "./credentials.ts";
import { STRANGER } from "./names.ts";
import { accept } from "./outcome.ts";
import { drawHex } from "./secrets.ts";
import { ATTEMPT_KEY, ATTEMPTS } from "./tables.ts";
import { count, proved, uncount } from "./tally.ts";

/** The span refused attempts are counted over, and how many on one account or from one caller pause the next. */
// canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
export const WINDOW = 10 * 60_000;
export const PER_ACCOUNT = 10;
export const PER_CALLER = 10;

/** An attempt's claim on the counts: paused, or counted already as refused, by the rows given and once in the security
 *  tally, until its acceptance takes them back; with its account's keyed digest. */
export type Claim =
  | { readonly paused: true }
  | {
      readonly paused: false;
      readonly attempts: readonly string[];
      readonly counted: string;
      readonly account: string;
    };

/** The key the digests are made under, drawn and kept the first time it is needed. */
function keyOf(cr: Credentials): string {
  const kept = cr.one(sql`SELECT secret FROM ${ATTEMPT_KEY} WHERE slot = 1`);
  if (kept !== null) return String(kept.secret);
  const drawn = drawHex(cr.randomness, 32);
  cr.write(STRANGER, (tx) => {
    exec(tx, sql`INSERT INTO ${ATTEMPT_KEY} (slot, secret) VALUES (1, ${drawn}) ON CONFLICT (slot) DO NOTHING`);
    return accept(true);
  });
  return String(cr.one(sql`SELECT secret FROM ${ATTEMPT_KEY} WHERE slot = 1`)?.secret);
}

// A bucket's name: the keyed digest of what it counts, so no row names a handle or a caller's source.
const bucketOf = (key: string, kind: "account" | "caller" | "claim", text: string): string =>
  sha256(`${key}\u0000${kind}\u0000${text}`);

/** The founder's claim, which counts as an account of its own: whoever is asked for it holds no handle yet. */
export const FOUNDER_CLAIM: unique symbol = Symbol("the founder's claim");

/** Claims the counts for an attempt from the call's caller on the account named (a handle, `FOUNDER_CLAIM`, or `null`
 *  where the attempt names none): paused where either is full; otherwise the attempt is counted as refused under each,
 *  in the same transaction that judged the counts, before anything is awaited, so attempts made at once cannot all pass
 *  a count none of them has yet been added to. An accepted attempt takes its own rows back (`release`). A caller that
 *  carries no source counts with every other that carries none. The security tally counts the attempt too, or its
 *  pause. Rows that can no longer count are dropped here, by the next attempt judged after they lapse. Throws for a
 *  call made for a member who is away. */
// canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
export function claim(cr: Credentials, ctx: CallContext, account: string | typeof FOUNDER_CLAIM | null): Claim {
  notAway(ctx);
  const key = keyOf(cr);
  const caller = bucketOf(key, "caller", ctx.source ?? "");
  const named = account === FOUNDER_CLAIM ? bucketOf(key, "claim", "") : bucketOf(key, "account", account ?? "");
  const buckets = account === null ? [caller] : [caller, named];
  const claimed = cr.write(STRANGER, (tx) => {
    const since = cr.ahead(-WINDOW);
    const refusals = (bucket: string): number =>
      Number(
        exec(tx, sql`SELECT COUNT(*) AS n FROM ${ATTEMPTS} WHERE bucket = ${bucket} AND at > ${since}`)[0]?.n ?? 0,
      );
    const full = refusals(caller) >= PER_CALLER || (account !== null && refusals(named) >= PER_ACCOUNT);
    if (full) {
      count(cr, tx, "rate", ctx.country, named);
      return accept<Claim>({ paused: true });
    }
    exec(tx, sql`DELETE FROM ${ATTEMPTS} WHERE at <= ${since}`);
    const now = cr.now();
    const attempts = buckets.map((bucket) => {
      const attempt = drawHex(cr.randomness, 8);
      exec(tx, sql`INSERT INTO ${ATTEMPTS} (attempt, bucket, at) VALUES (${attempt}, ${bucket}, ${now})`);
      return attempt;
    });
    const counted = count(cr, tx, "signin", ctx.country, named);
    return accept<Claim>({ paused: false, attempts, counted, account: named });
  });
  if (!claimed.ok) throw new TypeError("credentials: claiming the counts was refused");
  return claimed.value;
}

// Takes back an attempt's own rows and its place in the tally: it counts as no refusal, and empties no other count.
function release(tx: Transaction, claimed: Claim): void {
  if (claimed.paused) return;
  uncount(tx, claimed.counted);
  for (const attempt of claimed.attempts) exec(tx, sql`DELETE FROM ${ATTEMPTS} WHERE attempt = ${attempt}`);
}

/** Takes back an attempt that is accepted, in the transaction that accepts it, and tells the tally that its account was
 *  proved the caller's; `entered` says whether it let in somebody who held no session. */
export function admit(cr: Credentials, tx: Transaction, claimed: Claim, entered: boolean): void {
  if (claimed.paused) return;
  release(tx, claimed);
  proved(cr, tx, claimed.account, entered);
}

/** Takes back an attempt answered without being judged, in a write of its own. */
export function releaseNow(cr: Credentials, claimed: Claim): void {
  cr.write(STRANGER, (tx) => {
    release(tx, claimed);
    return accept(true);
  });
}
