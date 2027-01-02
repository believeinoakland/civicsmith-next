// What is left of a run's words for a member who may no longer see all that it read.

import type { AnswerSentence, ReadInRun, RunResult, SentenceRests } from "../contract.ts";
import { addressesIn } from "./addresses.ts";
import { isDetermination, judgeSentence, speaksOfLaw } from "./answer.ts";
import { isAmong, numbersIn } from "./figures.ts";
import { formed, wordsOf } from "./form.ts";
import { judge } from "./judge.ts";
import { listsFor } from "./lists/index.ts";
import { NO_GROUND, Readings } from "./readings.ts";

/** The words of a text that nothing here accounts for: none that the member said, that only joins, or that these
 *  grounds hold; and no figure that they give, however it is written. */
function unaccounted(words: string, holds: (word: string) => boolean, keys: ReadonlySet<string>, readings: Readings) {
  const text = formed(words).text;
  const lists = listsFor(wordsOf(text).map(({ word }) => word));
  const numbers = numbersIn(text).filter(
    (found) => found.keys.every((key) => keys.has(key)) || (found.labeled && isAmong(keys, found)),
  );
  return wordsOf(text)
    .filter(({ from, to }) => !numbers.some((found) => found.from <= from && found.to >= to))
    .map(({ word }) => word)
    .filter((word) => !holds(word) && !readings.asked.words.has(word) && lists?.joining.has(word) !== true);
}

/** Whether each word stands in what the words rest on, in what the member asked, or among those that only join. */
function eachStands(words: string, rests: readonly SentenceRests[], readings: Readings): boolean {
  const found = readings.rested(rests);
  if (!found.ok) return false;
  const { ground, looks } = found.rested;
  const looking = looks.some((look) => !look.found)
    ? (listsFor(wordsOf(formed(words).text).map(({ word }) => word))?.looking ?? new Set<string>())
    : new Set<string>();
  return unaccounted(words, (word) => ground.words.has(word) || looking.has(word), ground.keys, readings).length === 0;
}

/** A sentence that the program took out of papers whole, as each of them has it, with those alone that may still be read and have it
 *  there; `null` where none does. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function stillQuoted(one: AnswerSentence, readings: Readings): AnswerSentence | null {
  const rests = one.rests.filter(
    (rest) => rest.on === "words" && rest.quote === one.words && readings.rested([rest]).ok,
  );
  return one.says !== "quote" || rests.length === 0 ? null : { ...one, rests };
}

const wordsStand = (words: string, readings: Readings): boolean => {
  if (unaccounted(words, () => false, NO_GROUND.keys, readings).length === 0) return true;
  // What they rest on isn't named, so it is one text that was read, and never words picked out of many: of a sentence
  // whose words stand here and there it can't be told that it came from there.
  return readings.all.some((one) =>
    one.ground.texts.some((text) => {
      const held = new Set(wordsOf(text).map(({ word }) => word));
      return unaccounted(words, (word) => held.has(word), NO_GROUND.keys, readings).length === 0;
    }),
  );
};

export const wordsWithout = (words: string, readable: readonly ReadInRun[], asked: readonly string[]): boolean =>
  wordsStand(words, new Readings(readable, asked));

export function resultWithout(
  result: RunResult,
  readable: readonly ReadInRun[],
  asked: readonly string[],
  why: "left_project" | "no_longer_seen",
): RunResult {
  const readings = new Readings(readable, asked, result.is === "answer" && result.searched !== undefined);
  // What the check had left out before was judged against all that was read, so it is told by this why too.
  let leftOut = result.withheld.length > 0;
  const kept = <T>(all: readonly T[], stays: (one: T) => boolean): T[] => {
    const left = all.filter(stays);
    if (left.length < all.length) leftOut = true;
    return left;
  };
  const sentences = (all: readonly AnswerSentence[], beside: string | null): AnswerSentence[] =>
    kept(
      all,
      (one) =>
        judgeSentence(one, beside, readings, null).failed === null &&
        // That nothing was found on a thing is a closed form, of which a look that stands bears out each word.
        (one.says === "not_held" || eachStands(one.words, one.rests, readings)),
    );
  const text = (words: string, rests: readonly SentenceRests[]): boolean =>
    judge(words, "text", rests, readings, null).failed.length === 0 && eachStands(words, rests, readings);
  const words = (said: string | null): string | null => {
    if (said === null || wordsStand(said, readings)) return said;
    leftOut = true;
    return null;
  };

  const suggests = ((): RunResult["suggests"] => {
    const shown = new Set<string>();
    const texts = [
      ...asked,
      ...readings.all.flatMap((one) => [...one.parts.map((part) => part.words.source), ...one.texts]),
    ];
    for (const of of result.suggests.length === 0 ? [] : texts)
      for (const address of addressesIn(of)) shown.add(address);
    return kept(result.suggests, ({ address }) => shown.has(address));
  })();

  const left = ((): RunResult => {
    const both = { withheld: [], suggests };
    if (result.is === "answer") {
      const isPapersOwn = result.searched !== undefined;
      if (isPapersOwn) leftOut = true;
      const still = isPapersOwn ? result.sentences.map((one) => stillQuoted(one, readings)) : [];
      const stay = isPapersOwn ? still.filter((one) => one !== null) : sentences(result.sentences, null);
      const placeOf = (at: number): number | null =>
        (still[at] ?? null) === null ? null : still.slice(0, at).filter((one) => one !== null).length;
      // A note is of its own sentence's page, and the same for each paper that has it, so it tells nothing of what goes.
      const all = result.searched?.notes ?? [];
      const notes = all.flatMap((note): typeof all => {
        const at = placeOf(note.at);
        if (at === null) return [];
        if (note.why !== "next_shown") return [{ ...note, at }];
        const next = placeOf(note.next);
        if (next !== null) return [{ ...note, at, next }];
        // The line that may change it stood there by another paper alone. One that asks something, or is a row, has its word.
        return all.some((other) => other.at === note.at && other !== note) ? [] : [{ at, why: "around" }];
      });
      return {
        ...both,
        is: result.is,
        sentences: stay,
        asksBack: words(result.asksBack),
        offers: kept(result.offers, ({ on }) => on !== null && readings.all.some((one) => one.names(on.id))),
        legal: result.legal && stay.some(speaksOfLaw),
        determinations: kept(result.determinations, (one) => isDetermination(one, readings)),
        ...(isPapersOwn ? { searched: { withheld: true, notes } } : {}),
      };
    }
    if (result.is === "draft") {
      return { ...both, is: result.is, framings: kept(result.framings, (one) => text(one.words, one.rests)) };
    }
    if (result.is === "note") {
      return {
        ...both,
        is: result.is,
        document: result.document,
        sentences: sentences(result.sentences, result.document),
      };
    }
    if (result.is === "interview") {
      return {
        ...both,
        is: result.is,
        next: result.next === null ? null : { to: result.next.to, words: words(result.next.words) },
        answers: kept(result.answers, (one) => text(one.words, [])),
      };
    }
    return { ...both, is: result.is, heldBack: null };
  })();
  return { ...left, withheld: leftOut ? [why] : [] };
}
