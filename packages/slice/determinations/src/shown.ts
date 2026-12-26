// What an act of a member's settles of what moved under a record: whatever that member was shown, by name, and nothing
// else. Each pin that an act makes in the place of an older one comes from here, or, of a norm, from `changed.ts`, of a
// question, from `questions.ts`, and of a finding, from `findings.ts`; what stood under a flag is `flags.ts`'. A look,
// a determination in another's place and a part of a harm in another's place go by it alike.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { figureNow } from "./figures.ts";
import { copiesKnown, figuresPinned, type Pinned } from "./kept.ts";
import { runIn, type State } from "./state.ts";
import { IN_COPY } from "./tables.ts";
import { must, readAs, written } from "./values.ts";

/** The copies of a piece's document by which nothing is to be told any more of it, as a record names it, once this member
 *  looked: those known before, and each that was compared since and that they see, with the document. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export function copiesSettled(eyes: Eyes, about: string, piece: string): readonly string[] {
  const { state } = eyes;
  const [document = "", address = ""] = readAs<readonly string[]>(piece);
  const compared = state
    .rows(
      sql`SELECT copy FROM ${IN_COPY} WHERE about = ${about} AND document = ${document} AND address = ${address} AND stands IS NOT NULL`,
    )
    .map(({ copy }) => String(copy))
    .filter((copy) => eyes.sees(document) && eyes.sees(copy));
  return [...new Set([...(copiesKnown(state, about, piece) ?? []), ...compared])].sort();
}

/** The pins that an act makes in the place of those on `was`, `null` for one that takes no place: of a figure or a copy
 *  by which something moved that its member wasn't told of, what stood of it before. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export function settledFrom(eyes: Eyes, was: string | null, pins: readonly Pinned[]): readonly Pinned[] {
  if (was === null) return pins;
  const { state } = eyes;
  const figures = new Map(figuresPinned(state, was).map((one) => [one.name, one]));
  return pins.map((one) => {
    if (one.what === "figure") {
      const before = figures.get(one.name);
      if (before === undefined) return one;
      return { ...one, pin: must(figureNow(eyes, before.from, before.pin), "a figure pinned before").pin };
    }
    if (one.what !== "piece" || copiesKnown(state, was, one.name) === null) return one;
    const cited = readAs<readonly string[]>(one.pin).filter((copy) => eyes.sees(copy));
    return { ...one, pin: written([...new Set([...copiesSettled(eyes, was, one.name), ...cited])].sort()) };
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
      sql`INSERT INTO ${IN_COPY} (about, document, address, copy, stands, at) SELECT ${now}, document, address, copy, stands, at FROM ${IN_COPY} WHERE about = ${was} AND document = ${document} AND address = ${address} ORDER BY at, rowid ON CONFLICT DO NOTHING`,
    );
  }
}
/** The figures that a record names, pinned as this member settles them. */
export const figuresSettled = (eyes: Eyes, about: string): readonly Pinned[] =>
  figuresPinned(eyes.state, about).map(({ name, from, pin }) => ({
    what: "figure",
    name,
    pin: must(figureNow(eyes, from, pin), "a figure pinned before").pin satisfies C.FigurePin,
  }));
