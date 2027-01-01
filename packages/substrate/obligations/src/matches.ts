// The members' matches of an occurrence as a call reads them, by the one rule for every read: the latest that it sees
// governs; and where that was taken back none does, nor one that it had corrected. Of an occurrence whose event others
// were joined into, one taken back had corrected only what was of its own event, or was one with it by then (`Corrects`).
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
  /** Then each match taken back that stood over an earlier one, naming something else and not taken back, which governs
   *  still for whoever sees that and not the one taken back. */
  readonly over: readonly Match[];
  /** The rows of the matches gone through to find it, itself the last, or all where none is found; without those that one
   *  taken back had corrected. */
  readonly read: readonly Row[];
};

/** Whether a match had corrected an earlier one of the same occurrence, both given by their rows. */
export type Corrects = (later: Row, earlier: Row) => boolean;

const namedBy = ({ event, exception, payment }: Match): string => JSON.stringify([event, exception, payment]);

/** What governs of the rows of one occurrence, the latest first, for a call that sees what a match names or doesn't. One
 *  that it doesn't see is passed over, whether taken back or not, so that it learns nothing of either act. Nor does one
 *  govern again that another, taken back since, had corrected. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function governingOf(
  rows: readonly Row[],
  isSeen: (match: Match) => boolean,
  corrects: Corrects = () => true,
): Governing {
  const acts = new Map(rows.flatMap((row) => (row.taken_back === null ? [] : [[Number(row.taken_back), row]])));
  const matches = rows.filter((row) => row.taken_back === null);
  /** Those taken back that the call sees, the latest first. */
  const back: { readonly row: Row; readonly match: Match; readonly act: Row }[] = [];
  const read: Row[] = [];
  for (const row of matches) {
    if (back.some((later) => corrects(later.row, row))) continue;
    read.push(row);
    const match = matchOf(row);
    if (!isSeen(match)) continue;
    const act = acts.get(Number(row.seq));
    if (act === undefined) return { match, row, takenBack: null, over: [], read };
    back.push({ row, match, act });
  }
  const [last] = back;
  if (last === undefined) return { match: null, row: null, takenBack: null, over: [], read };
  const over = new Set<Match>();
  for (const earlier of matches) {
    if (acts.has(Number(earlier.seq))) continue;
    const stood = back.find(({ row }) => Number(row.seq) > Number(earlier.seq) && corrects(row, earlier));
    const one = matchOf(earlier);
    if (stood !== undefined && namedBy(one) !== namedBy(stood.match) && isSeen(one)) over.add(stood.match);
  }
  const { by, reason, at } = matchOf(last.act);
  return { match: null, row: last.row, takenBack: { match: last.match, reason, by, at }, over: [...over], read };
}
