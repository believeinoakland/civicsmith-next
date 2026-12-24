// How far a source is known, as the ladder every screen draws of it.

import { codeWord } from "@civicsmith/edge-words";
import type { EntryId, Source, SourceEntry, SourceRung } from "@civicsmith/intake-sources";
import {
  called,
  fold,
  type LadderStep,
  ladder,
  moment,
  type Phrase,
  paragraph,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";

const RUNGS: readonly (readonly [SourceRung, Phrase, Phrase])[] = [
  ["unknown", "screen.source.rung-unknown", "screen.source.rung-unknown-says"],
  ["same_knocker", "screen.source.rung-same", "screen.source.rung-same-says"],
  ["partly_known", "screen.source.rung-partly", "screen.source.rung-partly-says"],
  ["known_to_team", "screen.source.rung-team", "screen.source.rung-team-says"],
  ["publicly_known", "screen.source.rung-public", "screen.source.rung-public-says"],
];

/** Who recorded what a rung rests on, and how that became known. */
const restsOn = (rests: readonly EntryId[], history: readonly SourceEntry[]): readonly View[] =>
  history
    .filter(({ entry }) => rests.includes(entry))
    .map(({ by, at, how }) =>
      paragraph(
        said({ key: "screen.source.recorded-by", values: { member: by } }),
        called(", "),
        moment(at),
        called(". "),
        said(codeWord("sources", how)),
        called("."),
      ),
    );

/** The ladder, with what each of its steps means folded beneath it. */
// canon:k6sc1p — A source's identity is a ladder
export function known({ rung, rests, history, pseudonym }: Source): View {
  const stands = RUNGS.findIndex(([name]) => name === rung);
  const steps = RUNGS.map(([name, word, says], at): LadderStep => {
    // Somebody who gave no secret was never known again by one, however much is known of them.
    const reached = at <= stands && (name !== "same_knocker" || pseudonym !== null);
    return reached
      ? { word, state: "reached", how: [paragraph(said(says)), ...(at === stands ? restsOn(rests, history) : [])] }
      : { word, state: "ahead", how: said(says) };
  });
  return together(
    ladder("identity", steps),
    fold(
      "rungs",
      "screen.source.rungs",
      together(...RUNGS.map(([, word, says]) => paragraph(said(word), called(": "), said(says)))),
    ),
  );
}
