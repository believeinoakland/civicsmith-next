// What an act of a member's settles of what moved under a record: whatever that member was shown, by name, and nothing
// else. Each pin that an act makes in the place of an older one comes from here, or, of a norm, from `changed.ts`, of a
// question, from `questions.ts`, and of a finding, from `findings.ts`; what stood under a flag is `flags.ts`'. A look,
// and a determination in another's place, go by it alike.

import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { AnswersPin } from "./answers.ts";
import { newerCopies } from "./evidence.ts";
import type { Eyes } from "./eyes.ts";
import { figureNow } from "./figures.ts";
import { type CopiesPin, copiesKnown, figuresPinned, type Pinned, stoodOf } from "./kept.ts";
import { runIn, type State } from "./state.ts";
import { IN_COPY } from "./tables.ts";
import { must, readAs, written } from "./values.ts";

export const NONE_SETTLED: CopiesPin = Object.freeze({ known: [], gone: [] });
/** The copies of a piece's document by which a reader is told that the piece, as a record names it, is gone: those seen
 *  that a round found without it and that nobody settled who was told of them, while the newest one seen is without it
 *  too. Which is the newest, and which are newer at all, is as their owner says now; one that no round could compare yet
 *  decides nothing, and one that was there as the piece was first named tells nothing. Where their order can't be read,
 *  each that is without the piece tells. */
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export function goneIn(
  state: State,
  about: string,
  piece: string,
  sees: (document: string) => boolean,
): readonly string[] {
  const [document = "", address = ""] = readAs<readonly string[]>(piece);
  if (!sees(document)) return [];
  const { known, gone } = copiesKnown(state, about, piece) ?? NONE_SETTLED;
  const stands = new Map(
    state
      .rows(
        sql`SELECT copy, stands FROM ${IN_COPY} WHERE about = ${about} AND document = ${document} AND address = ${address} AND stands IS NOT NULL ORDER BY copy`,
      )
      .map((row) => [String(row.copy), Number(row.stands) === 1] as const),
  );
  return without(state, document, { known, gone }, stands, sees);
}
/** The same, by what is settled of a piece and how it stands in the copies compared. */
export function without(
  state: State,
  document: string,
  { known, gone }: CopiesPin,
  stands: ReadonlyMap<string, boolean>,
  sees: (document: string) => boolean,
): readonly string[] {
  const settled = new Set([...known, ...gone]);
  const lacking = [...stands].flatMap(([copy, isThere]) => (isThere || settled.has(copy) || !sees(copy) ? [] : [copy]));
  const newer: readonly string[] | null = lacking.length === 0 ? [] : newerCopies(state, document);
  if (newer === null) return lacking;
  const newest = newer.findLast((copy) => (settled.has(copy) || stands.has(copy)) && sees(copy));
  const isGone = newest !== undefined && !known.includes(newest) && (gone.includes(newest) || !stands.get(newest));
  return isGone ? lacking.filter((copy) => newer.includes(copy)) : [];
}
/** What is settled of the copies of a piece's document, as a record names it, once this member looked: what was before,
 *  and each copy by which they are told that the piece is gone. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function copiesSettled(eyes: Eyes, about: string, piece: string): CopiesPin {
  const { known, gone } = copiesKnown(eyes.state, about, piece) ?? NONE_SETTLED;
  const told = goneIn(eyes.state, about, piece, (document) => eyes.sees(document));
  return { known, gone: [...new Set([...gone, ...told])].sort() };
}

/** The pins that an act makes in the place of those on `was`, `null` for one that takes no place: of a figure or a copy
 *  by which something moved that its member wasn't told of, what stood of it before. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export function settledFrom(eyes: Eyes, was: string | null, pins: readonly Pinned[]): readonly Pinned[] {
  if (was === null) return pins;
  const { state } = eyes;
  const figures = new Map(figuresPinned(state, was).map((one) => [one.name, one]));
  const before = stoodOf(state, was)?.pins ?? [];
  return pins.map((one) => {
    if (one.what === "answers") {
      const stood = before.find(({ what, name }) => what === "answers" && name === one.name);
      return stood === undefined || readAs<AnswersPin>(one.pin).told ? one : stood;
    }
    if (one.what === "figure") {
      const its = figures.get(one.name);
      if (its === undefined) return one;
      return { ...one, pin: must(figureNow(eyes, its.from, its.pin), "a figure pinned before").pin };
    }
    if (one.what !== "piece" || copiesKnown(state, was, one.name) === null) return one;
    return { ...one, pin: written(copiesSettled(eyes, was, one.name)) };
  });
}
/** Takes over, for a record made in the place of another, how each piece that both name was found to stand in the newer
 *  copies of its document, so that what is still to be told of one is told at once. */
export function copiesTakenOver(
  state: State,
  tx: Transaction,
  was: string,
  now: string,
  pins: readonly Pinned[],
): void {
  for (const { name } of pins.filter(({ what }) => what === "piece")) {
    const [document = "", address = ""] = readAs<readonly string[]>(name);
    runIn(
      tx,
      sql`INSERT INTO ${IN_COPY} (about, document, address, copy, stands, at) SELECT ${now}, document, address, copy, stands, at FROM ${IN_COPY} WHERE about = ${was} AND document = ${document} AND address = ${address} ON CONFLICT DO NOTHING`,
    );
  }
}
