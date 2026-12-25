// Asking for each sealed week's one timestamp, the oldest first, until one is given that can be used.
import { checkTimestampImprint, timestampInstant } from "@civicsmith/found-signatures";
import { timestampMade } from "@civicsmith/intake-attestations";
import {
  compareInstants,
  type Instant,
  parseInstant,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import { acquireClaim, releaseClaim, sql } from "@civicsmith/kernel-store";
import { SEAL_TOKEN_BYTES, type SealWeek, weekSpan, weekStatement } from "@civicsmith/slice-seal-format";
import type { NetworkStart, Untimestamped } from "../contract.ts";
import { utf8 } from "./bytes.ts";
import { add, change, type Kernel, text } from "./kernel.ts";
import { STAMPS, SYSTEM, WAITS, WEEKS } from "./tables.ts";

/** Asks for a timestamp over a text's bytes. */
export type Stamper = (made: Uint8Array) => ReturnType<typeof timestampMade>;

/** `intake/attestations`' own way. */
export const stampBy =
  ({ attesting }: NetworkStart): Stamper =>
  (made) =>
    timestampMade(attesting, made);

/** Longer than an asking can take, so that a claim ends only with its holder. */
const CLAIM_MILLISECONDS = 10 * 60_000;
/** The most weeks one run asks for, so that a copy far behind leaves the firing's time to others. */
const ASKED_A_RUN = 10;

type Sealed = { readonly week: SealWeek; readonly team: TeamSlug; readonly root: Sha256Hex; readonly at: Instant };

/** The oldest week sealed and not timestamped, or `null`. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function oldestUnstamped(kernel: Kernel): Sealed | null {
  const row = kernel.one(
    sql`SELECT * FROM ${WEEKS} w WHERE NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.week = w.week) ORDER BY week LIMIT 1`,
  );
  return row === null
    ? null
    : {
        week: text(row, "week") as SealWeek,
        team: text(row, "team") as TeamSlug,
        root: text(row, "root") as Sha256Hex,
        at: text(row, "sealed_at") as Instant,
      };
}

/** The instant a token states, where it can stand as the timestamp of that statement, or `null`. One that states an
 *  instant before the week ended would show no whole list of its work, so the authority is asked again. */
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
function statedBy(token: unknown, statement: Uint8Array, week: SealWeek): Instant | null {
  if (!(token instanceof Uint8Array) || token.length > SEAL_TOKEN_BYTES) return null;
  if (!checkTimestampImprint(token, sha256(statement)).ok) return null;
  const stated = timestampInstant(token);
  const states = stated.ok ? parseInstant(stated.states) : null;
  return states?.ok && compareInstants(states.value, weekSpan(week).until) >= 0 ? states.value : null;
}

/** Asks for the timestamp of one week, and returns whether one was kept. */
async function stampWeek(kernel: Kernel, sealed: Sealed): Promise<boolean> {
  const { week, team, root } = sealed;
  const statement = utf8(weekStatement(team, week, root));
  const answer = await kernel.stamper(statement);
  if (!answer.ok) {
    const until = answer.code === "host_held" ? answer.until : null;
    kernel.putOff("timestamp", week, answer.code satisfies Untimestamped, until);
    return false;
  }
  const { service, token } = answer.value;
  const states = statedBy(token, statement, week);
  if (states === null) {
    kernel.putOff("timestamp", week, "timestamp_unusable");
    return false;
  }
  kernel.write((tx) => {
    // The whole store may have been purged while the authority was asked, or an outlasted run have been faster.
    const owed = oldestUnstamped(kernel);
    if (owed?.week === week && owed.root === root) add(tx, STAMPS, { week, service, states, token });
    change(tx, sql`DELETE FROM ${WAITS} WHERE work = 'timestamp'`);
  });
  return true;
}

/** Asks for the timestamps owed, and returns whether any was kept. It stops at the first refusal, which concerns the
 *  authorities and not the week. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function stampWeeks(kernel: Kernel): Promise<boolean> {
  let did = false;
  for (let asked = 0; asked < ASKED_A_RUN && !kernel.waits("timestamp"); asked++) {
    const owed = oldestUnstamped(kernel);
    if (owed === null) {
      kernel.proceed("timestamp");
      break;
    }
    const claim = acquireClaim(kernel.start.store, "timestamp", SYSTEM, CLAIM_MILLISECONDS);
    if (!claim.ok) {
      if (claim.code !== "claim_held" || claim.until === undefined) throw new Error(`network: ${claim.code}`);
      yieldUntil(kernel, owed.week, claim.until);
      break;
    }
    try {
      if (!(await stampWeek(kernel, owed))) break;
      did = true;
    } finally {
      releaseClaim(kernel.start.store, claim.value);
    }
  }
  return did;
}

/** Leaves the asking to the run that has it, and looks again once its claim can no longer be live. It is no failure, so
 *  what is told of the last one stands. */
function yieldUntil(kernel: Kernel, week: SealWeek, until: Instant): void {
  kernel.write((tx) =>
    change(
      tx,
      sql`INSERT INTO ${WAITS} (work, week, why, until, tries) VALUES ('timestamp', ${week}, NULL, ${until}, 0) ON CONFLICT (work) DO UPDATE SET until = excluded.until`,
    ),
  );
}

/** When the timestamps want the alarm: at once for a sealed week without one, or when a refusal says. */
export function stampWake(kernel: Kernel): Instant | null {
  const owed = oldestUnstamped(kernel);
  return owed === null ? null : (kernel.wait("timestamp")?.until ?? owed.at);
}
