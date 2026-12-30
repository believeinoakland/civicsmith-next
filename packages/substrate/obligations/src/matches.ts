// The members' matches of an occurrence as a call reads them, by the one rule for every read: the latest that it sees
// governs; and where that was taken back none does, nor one that it had corrected.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Row } from "@civicsmith/kernel-store";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { EventId } from "@civicsmith/substrate-time";
import type { Match, MatchTakenBack, OccurrenceKey } from "../contract.ts";
import { json, text, textOrNull } from "./shapes.ts";

/** A match row as answered. */
function matchOf(row: Row): Match {
  return {
    occurrence: text(row.occurrence) as OccurrenceKey,
    version: Number(row.version),
    event: textOrNull(row.event) as EventId | null,
    exception: row.exception === null ? null : Number(row.exception),
    payment: row.payment === null ? null : json<MoneyFactId[]>(row.payment),
    reason: text(row.reason),
    by: text(row.author) as Match["by"],
    at: text(row.made_at) as Instant,
  };
}

/** The matches that rows of one occurrence hold, those corrected or taken back among them. */
export const matchesOf = (rows: readonly Row[]): readonly Match[] =>
  rows.filter((row) => row.taken_back === null).map(matchOf);

/** What an occurrence's matches come to for a call. */
export type Governing = {
  readonly match: Match | null;
  /** The row of the match that governs, or that would had it not been taken back. */
  readonly row: Row | null;
  /** The match taken back, where none governs for that. */
  readonly takenBack: MatchTakenBack | null;
  /** Whether that one stood over an earlier match, naming something else and not taken back, which governs still for
   *  whoever sees that and not the one taken back. */
  readonly isOver: boolean;
  /** The rows of the matches gone through to find it, itself the last, or all where none is found. */
  readonly read: readonly Row[];
};

const namedBy = ({ event, exception, payment }: Match): string => JSON.stringify([event, exception, payment]);

/** What governs of the rows of one occurrence, the latest first, for a call that sees what a match names or doesn't. One
 *  that it doesn't see is passed over, whether taken back or not, so that it learns nothing of either act. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function governingOf(rows: readonly Row[], isSeen: (match: Match) => boolean): Governing {
  const acts = new Map(rows.flatMap((row) => (row.taken_back === null ? [] : [[Number(row.taken_back), row]])));
  const matches = rows.filter((row) => row.taken_back === null);
  const at = matches.findIndex((row) => isSeen(matchOf(row)));
  const row = matches[at];
  if (row === undefined) return { match: null, row: null, takenBack: null, isOver: false, read: matches };
  const match = matchOf(row);
  const read = matches.slice(0, at + 1);
  const act = acts.get(Number(row.seq));
  if (act === undefined) return { match, row, takenBack: null, isOver: false, read };
  const isOver = matches.slice(at + 1).some((earlier) => {
    const one = matchOf(earlier);
    return !acts.has(Number(earlier.seq)) && namedBy(one) !== namedBy(match) && isSeen(one);
  });
  const { by, reason, at: made } = matchOf(act);
  return { match: null, row, takenBack: { match, reason, by, at: made }, isOver, read };
}
