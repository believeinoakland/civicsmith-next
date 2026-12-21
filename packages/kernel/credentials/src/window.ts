// The pause after too many refused attempts: signing in, recovery and using a reset link count their refusals per
// account and per caller, and an attempt where either count is full is paused, not judged. The limit only refuses or
// slows abuse: it changes nothing a member may do.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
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

/** The counts an attempt is judged under: its caller's, and its account's where it names one. */
export type Counts = { readonly paused: boolean; readonly buckets: readonly string[] };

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

/** The counts for an attempt from the call's caller on the account named (a handle, or `null` where the attempt names
 *  none), and whether either is full. A caller that carries no source counts with every other that carries none. */
// canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
// canon:f1tz9m — The cap covers signing in, recovering with a code, and using a reset link
export function countsFor(cr: Credentials, ctx: CallContext, account: string | null): Counts {
  const key = keyOf(cr);
  const since = cr.ahead(-WINDOW);
  const caller = bucketOf(key, "caller", ctx.source ?? "");
  const owned = account === null ? null : bucketOf(key, "account", account);
  const count = (bucket: string): number =>
    Number(cr.one(sql`SELECT COUNT(*) AS n FROM ${ATTEMPTS} WHERE bucket = ${bucket} AND at > ${since}`)?.n ?? 0);
  const paused = count(caller) >= PER_CALLER || (owned !== null && count(owned) >= PER_ACCOUNT);
  return { paused, buckets: owned === null ? [caller] : [caller, owned] };
}

/** Counts a refused attempt under each of its buckets, and drops what can no longer count. */
export function countRefused(cr: Credentials, counts: Counts): void {
  const now = cr.now();
  cr.write(STRANGER, (tx) => {
    exec(tx, sql`DELETE FROM ${ATTEMPTS} WHERE at <= ${cr.ahead(-WINDOW)}`);
    for (const bucket of counts.buckets)
      exec(
        tx,
        sql`INSERT INTO ${ATTEMPTS} (attempt, bucket, at) VALUES (${drawHex(cr.randomness, 8)}, ${bucket}, ${now})`,
      );
    return accept(true);
  });
}
