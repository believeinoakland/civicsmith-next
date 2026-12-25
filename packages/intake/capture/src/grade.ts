// What a document's copy is worth: the strongest letter among its receipts, each lowered by itself where it was a paid
// result, with what it rests on and what is still owed to it. Worked out at each read and never stored.

import { type Attestations, attestationsOf } from "@civicsmith/intake-attestations";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { GradeBasis, GradeNote, ReceivedLetter } from "../contract.ts";
import { documentRow } from "./sight.ts";
import type { CaptureState } from "./state.ts";
import { ARRIVAL } from "./tables.ts";
import { flagOf, textOrNull } from "./values.ts";

/** One receipt's letter, as it counts. */
type Earned = {
  readonly letter: ReceivedLetter;
  readonly rests: GradeBasis;
  readonly by: Actor | null;
  readonly lowered: boolean;
  /** Whether it came over an unprotected connection, which the letter given at its filing already says. */
  readonly unprotected: boolean;
};

const NOTHING: Earned = { letter: "C", rests: "cited_only", by: null, lowered: false, unprotected: false };

/** Whether one arrival counts as a result of a paid or account-gated service. A fetch that was not signed in is public
 *  by what it is and is never asked about; while nobody can say, only what came signed in is lowered. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function isPaid(state: CaptureState, document: string, row: Row): boolean {
  const signed = flagOf(row.signed_in) === true;
  const fetched = row.rests === "fetched" || row.rests === "archived" || row.rests === "page";
  if ((fetched && !signed) || row.by_member === null || row.came === "cited") return false;
  const reader = state.slots.paid;
  if (reader === null) return signed;
  try {
    const at = String(row.at) as Instant;
    return reader(document as Id<string>, { by: String(row.by_member) as Actor, at }) !== false;
  } catch {
    return true;
  }
}

/** The letter one receipt earns, one rank lower for a paid result; at the lowest it stays there. */
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
function earnedBy(state: CaptureState, document: string, row: Row): Earned {
  if (row.rests === "container") {
    // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
    const archive = String(row.from_document);
    const outer = documentRow(state, archive) === null ? lastOf(row) : strongest(state, archive);
    return { ...outer, rests: "container" };
  }
  const letter = String(row.letter) as ReceivedLetter;
  const [of, arrival] = row.rests === "page" ? pageArrival(state, document, row) : [document, row];
  const lowered = isPaid(state, of, arrival);
  return {
    letter: lowered ? "C" : letter,
    rests: String(row.rests) as GradeBasis,
    by: textOrNull<Actor>(row.letter_by),
    lowered,
    unprotected: Number(row.unprotected) === 1,
  };
}

/** What an archive that is gone was last worth, as the arrival of a file cut from it keeps it. */
const lastOf = (row: Row): Earned => ({
  letter: (textOrNull(row.letter) ?? "C") as ReceivedLetter,
  rests: "container",
  by: textOrNull<Actor>(row.letter_by),
  lowered: Number(row.lowered) === 1,
  unprotected: Number(row.unprotected) === 1,
});

/** The arrival of the page a part was served with, by which that fetch is judged; the part's own where it is gone. */
function pageArrival(state: CaptureState, document: string, row: Row): readonly [string, Row] {
  const page = String(row.from_document);
  const arrival = state.row(sql`SELECT * FROM ${ARRIVAL} WHERE document = ${page} AND at = ${String(row.from_at)}`);
  return arrival === null ? [document, row] : [page, arrival];
}

const isWeak = ({ lowered, unprotected }: Earned): boolean => lowered || unprotected;

// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
export function strongest(state: CaptureState, document: string): Earned {
  const rows = state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE document = ${document} AND receipt = 1 ORDER BY turn`);
  let best: Earned | null = null;
  for (const row of rows) {
    const earned = earnedBy(state, document, row);
    const better =
      best === null ||
      earned.letter < best.letter ||
      (earned.letter === best.letter && isWeak(best) && !isWeak(earned));
    if (better) best = earned;
  }
  return best ?? NOTHING;
}

/** A capture's attestations as the call may see them, or none. */
export function attested(state: CaptureState, ctx: CallContext, capture: unknown): Attestations | null {
  if (capture === null) return null;
  const held = attestationsOf(state.given.attesting, ctx, String(capture) as Parameters<typeof attestationsOf>[2]);
  return held.ok ? held.value : null;
}

export const isCoAttested = (held: Attestations | null): boolean =>
  held !== null && (held.coAttested || held.carried.some(({ coAttested }) => coAttested));

/** The whole grade note of a document the call was found to see. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
// canon:gz47p3 — No surface displays the top capture grade for a direct capture
// canon:3zf49n — Provenance has two axes, and the capture grade is entirely on how the copy was obtained
export function noteOf(state: CaptureState, ctx: CallContext, document: string): GradeNote {
  const { letter, rests, by, lowered, unprotected } = strongest(state, document);
  const held = attested(state, ctx, documentRow(state, document)?.capture ?? null);
  return {
    letter,
    rests,
    by,
    coAttested: isCoAttested(held),
    owed: held?.owed ?? [],
    lowered,
    unprotected,
    gap: "no_replayable_archive",
  };
}
