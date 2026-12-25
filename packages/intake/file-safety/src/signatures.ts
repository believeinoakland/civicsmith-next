// Asking the scanner for signatures while it has none.
import { sql } from "@civicsmith/kernel-store";
import { type SafetyState, setMark } from "./state.ts";
import { FILE, NOTE } from "./tables.ts";
import { ANSWER_MS, CLAIM_MS, LIST_MS, msOf } from "./values.ts";

/** When signatures were last asked for; and, while they are, so long before that they are asked for again soon. */
const MIRROR = "mirror_asked";

/** When signatures are next asked for, where a file waits whose last scan found none; or `null`. */
// canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function signaturesDue(state: SafetyState): number | null {
  const waits = state.row(
    sql`SELECT 1 AS waits FROM ${NOTE} n JOIN ${FILE} f ON f.document = n.document AND f.file = n.file WHERE n.why = 'signatures_absent' AND n.looked = 'scan' AND n.tool = 'clamav' AND f.due IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${NOTE} l WHERE l.document = n.document AND l.file = n.file AND l.looked = 'scan' AND l.tool = 'clamav' AND l.carried_from IS NULL AND l.note_no > n.note_no) LIMIT 1`,
  );
  return waits === null ? null : (state.mark(MIRROR) ?? 0) + LIST_MS;
}

export async function askSignatures(state: SafetyState): Promise<boolean> {
  const due = signaturesDue(state);
  if (due === null || due > state.now()) return false;
  // Put off first, and for long only once they were asked for: an ask cut short is made again.
  state.write(null, (tx) => setMark(tx, MIRROR, state.now() + CLAIM_MS - LIST_MS));
  await state.within("mirror", ANSWER_MS, async () => {
    await askIfNone(state);
    state.write(null, (tx) => setMark(tx, MIRROR, state.now()));
  });
  return true;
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
