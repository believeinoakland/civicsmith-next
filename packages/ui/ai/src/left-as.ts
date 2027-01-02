// An answer of the papers' own sentences as its member left it, for what goes along with their next question. What they left out goes
// along nowhere.

import type { AnswerSearched, AnswerSentence, RunResult } from "@civicsmith/slice-answer-check";
import { adjusted, type MemberPick, pickedFrom } from "./adjusted.ts";
import { namedAlone } from "./searched.ts";

type Answered = Extract<RunResult, { readonly is: "answer" }>;

/** The answer without what was left out and what went with that, every place in it by the sentences that stand. Nobody is asked anew how
 *  far these answer, so that stands as it came. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function leftAs(result: Answered, picks: readonly MemberPick[]): Answered {
  const { sentences, searched } = result;
  if (picks.length === 0 || searched === undefined || "withheld" in searched) return result;
  const how = adjusted(pickedFrom(namedAlone(sentences, searched.notes), searched), picks);
  const standing = [...how.lines.keys()].filter((at) => {
    const { stands = "gone" } = how.lines[at] ?? {};
    return stands === "as_it_came" || stands === "put_in";
  });
  const now = (at: number): number => standing.indexOf(at);
  const stands = (at: number): boolean => now(at) >= 0;
  const left = (places: readonly number[]): readonly number[] => places.filter(stands).map(now);
  const { differBy, counted } = searched;
  const heads = (searched.heads ?? [])
    .map(({ number, at }) => ({ number, at: left(at) }))
    .filter(({ at }) => at.length > 0);
  // Of a set of which one is left nobody says that it differs: of that one alone it would say that it gives a thing in two ways.
  const sets = [...searched.differ.keys()].filter((n) => {
    const set = searched.differ[n] ?? [];
    return how.saidOfDiffer[n] === null && left(set).length >= Math.min(set.length, 2);
  });
  return {
    ...result,
    sentences: standing.flatMap((at) => guarded(at, sentences, searched, stands)),
    searched: {
      ...searched,
      differ: sets.map((n) => left(searched.differ[n] ?? [])),
      ...(differBy === undefined ? {} : { differBy: sets.map((n) => differBy[n] ?? null) }),
      with: (searched.with ?? [])
        .filter(({ at }) => stands(at))
        .map(({ at, needs }) => ({ at: now(at), needs: left(needs) }))
        .filter(({ needs }) => needs.length > 0),
      replaced: (searched.replaced ?? [])
        .filter(({ at }) => stands(at))
        .map(({ at, by }) => ({ at: now(at), by: left(by) }))
        .filter(({ by }) => by.length > 0),
      // Under which number of a contract one stands that the member put in nobody said, so beside headings it goes as what it was.
      first: left((searched.first ?? []).filter((at) => heads.length > 0 || how.lines[at]?.stands !== "put_in")),
      ...(searched.parts === undefined
        ? {}
        : { parts: searched.parts.map((part) => ({ ...part, lines: left(part.lines) })) }),
      twoAmounts: (searched.twoAmounts ?? []).flatMap(([some, others], n) =>
        how.saidOfTwo[n] === null ? [[left(some), left(others)] as const] : [],
      ),
      heads,
      notes: searched.notes
        .filter(({ at }) => stands(at))
        .map((note) => {
          if (note.why !== "next_shown") return { ...note, at: now(note.at) };
          if (stands(note.next)) return { ...note, at: now(note.at), next: now(note.next) };
          return { at: now(note.at), why: "with_next", ends: sentences[note.at]?.words.length ?? 0 };
        }),
      counted:
        counted === null || !how.isCounted
          ? null
          : { ...counted, ...(counted.at === undefined ? {} : { at: [left(counted.at[0]), left(counted.at[1])] }) },
    },
  };
}
/** The sentence at a place. Where the next line in its paper may change what it says and was left out, that line stands behind it: no
 *  AI is given the one without the other. */
function guarded(
  at: number,
  sentences: readonly AnswerSentence[],
  { notes }: AnswerSearched,
  stands: (at: number) => boolean,
): readonly AnswerSentence[] {
  const one = sentences[at];
  if (one === undefined) return [];
  const behind = notes.flatMap((note) =>
    note.why === "next_shown" && note.at === at && !stands(note.next) ? [sentences[note.next]?.words ?? ""] : [],
  );
  return [{ ...one, words: [one.words, ...behind].join(" ") }];
}
