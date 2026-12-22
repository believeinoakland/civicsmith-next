// The pause after too many refused attempts: signing in, recovery, using a reset link and giving a password again count
// their refusals per account and per caller, and an attempt where either count is full is paused, not judged. The limit only refuses or
// slows abuse: it changes nothing a member may do.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type Credentials, exec } from "./credentials.ts";
import { STRANGER } from "./names.ts";
import { accept } from "./outcome.ts";
import { drawHex } from "./secrets.ts";
import { ATTEMPT_KEY, ATTEMPTS } from "./tables.ts";

/** The span refused attempts are counted over, and how many on one account or from one caller pause the next. */
// canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
export const WINDOW = 10 * 60_000;
export const PER_ACCOUNT = 10;
export const PER_CALLER = 10;

/** An attempt's claim on the counts: paused, or counted already as refused, by the rows given, until its acceptance
 *  takes them back. */
export type Claim = { readonly paused: true } | { readonly paused: false; readonly attempts: readonly string[] };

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
const bucketOf = (key: string, kind: "account" | "caller", text: string): string =>
  sha256(`${key}\u0000${kind}\u0000${text}`);

/** Claims the counts for an attempt from the call's caller on the account named (a handle, or `null` where the attempt
 *  names none): paused where either is full; otherwise the attempt is counted as refused under each, in the same
 *  transaction that judged the counts, before anything is awaited, so attempts made at once cannot all pass a count
 *  none of them has yet been added to. An accepted attempt takes its own rows back (`release`). A caller that carries
 *  no source counts with every other that carries none. Rows that can no longer count are dropped here, by the next
 *  attempt judged after they lapse. */
// canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
// canon:f1tz9m — The cap covers signing in, recovering with a code, and using a reset link
export function claim(cr: Credentials, ctx: CallContext, account: string | null): Claim {
  const key = keyOf(cr);
  const caller = bucketOf(key, "caller", ctx.source ?? "");
  const buckets = account === null ? [caller] : [caller, bucketOf(key, "account", account)];
  const claimed = cr.write(STRANGER, (tx) => {
    const since = cr.ahead(-WINDOW);
    const count = (bucket: string): number =>
      Number(
        exec(tx, sql`SELECT COUNT(*) AS n FROM ${ATTEMPTS} WHERE bucket = ${bucket} AND at > ${since}`)[0]?.n ?? 0,
      );
    const full = count(caller) >= PER_CALLER || (buckets.length > 1 && count(buckets[1] as string) >= PER_ACCOUNT);
    if (full) return accept<Claim>({ paused: true });
    exec(tx, sql`DELETE FROM ${ATTEMPTS} WHERE at <= ${since}`);
    const now = cr.now();
    const attempts = buckets.map((bucket) => {
      const attempt = drawHex(cr.randomness, 8);
      exec(tx, sql`INSERT INTO ${ATTEMPTS} (attempt, bucket, at) VALUES (${attempt}, ${bucket}, ${now})`);
      return attempt;
    });
    return accept<Claim>({ paused: false, attempts });
  });
  if (!claimed.ok) throw new TypeError("credentials: claiming the counts was refused");
  return claimed.value;
}

/** Takes back an attempt's own rows, in the transaction that accepts it or answers it without judging it: an accepted
 *  attempt counts as no refusal, and empties no other. */
export function release(tx: Transaction, claimed: Claim): void {
  if (claimed.paused) return;
  for (const attempt of claimed.attempts) exec(tx, sql`DELETE FROM ${ATTEMPTS} WHERE attempt = ${attempt}`);
}

/** Takes back an attempt's own rows outside any other write: for one answered without being judged. */
export function releaseNow(cr: Credentials, claimed: Claim): void {
  cr.write(STRANGER, (tx) => {
    release(tx, claimed);
    return accept(true);
  });
}
