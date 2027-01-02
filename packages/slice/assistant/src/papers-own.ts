// The sentences of an answer that are the papers' own, as a member is shown them: each once, with every paper that has it, and with
// what it needs beside it so that it isn't taken for more than its paper says.
import { inLine } from "@civicsmith/found-ai-exchange";
import {
  type AnswerFromRecord,
  type alsoBeside,
  type PaperSentence,
  type RecordPaper,
  withNext,
} from "@civicsmith/found-ai-jobs";
import type { Id } from "@civicsmith/kernel-grammar";
import {
  type AnswerSearched,
  type AnswerSentence,
  type SentenceWithheld,
  wentAlong,
} from "@civicsmith/slice-answer-check";

/** Why the check holds each of some sentences back, in their order, `null` for one that it lets stand by itself. */
export type Judges = (sentences: readonly AnswerSentence[]) => readonly (SentenceWithheld | null)[];
type Papers = readonly Pick<RecordPaper, "id" | "pages">[];
type At = Pick<PaperSentence, "paper" | "address">;

/** One sentence of papers, with each place that has it. */
const quoting = (places: readonly At[], quote: string): AnswerSentence => ({
  words: quote,
  says: "quote",
  rests: places.map(({ paper, address }) => ({ on: "words", document: paper as Id<string>, address, quote })),
});
/** What the program knows of a sentence that may be taken for more than it is. */
function noteOf(text: string): "asks" | "table_row" | null {
  if (/\?["'”’)\]\s]*$/u.test(text)) return "asks";
  // The mark of a list's item is no cell.
  const words = text.replace(/^\s*(?:\(?[\p{L}\d]{1,4}[.)]|[•*▪‣-])\s+/u, "");
  // Between two pieces of a row stands a tab or a bar; spaces alone stand in a filled line too.
  return /\S(?:\t| \| )\s*\S/u.test(words) ? "table_row" : null;
}
const isOnOnePage = (one: At, other: At): boolean => one.paper === other.paper && one.address === other.address;

/** The sentences as they are shown, each whole and in its paper's own words. The check decides only whether one is shown with the
 *  next beside it, and the word on why, never whether it is shown; but a place that has the words no more, in what the run read as its
 *  AI may have that now, is left out, and a sentence with no place left. What stands around the same words may take them back in one
 *  paper and not in another, so each place is judged by itself: those of a sentence of which the same is to be said stand with it as
 *  one, and the others as another beside it. With a sentence left out goes, by `stands`, what stood only beneath it, and what it may have
 *  replaced: neither passes for an answer. `placesOf` gives those of a sentence that was named, and `isAll` says that each has one.
 *  `standing` gives how sentences stand to each other, by their places: what is to be read `with` one that answers, and those named
 *  at `first` alone. One of these that may take back what another says is no such, and is read with that one. And which another is said
 *  to have `replaced`, for each with all that may have: what asks something replaces nothing. `differing` gives those
 *  that differ, and `apart` two amounts for one thing asked and the numbers under which they stand apart. */
// canon:ej0xnp — The assistant answers only from what the team holds
export function asShown(
  named: AnswerFromRecord["sentences"],
  papers: Papers,
  judges: Judges,
  stands: Pick<AnswerFromRecord, "parts" | "with"> = { parts: [], with: [] },
) {
  const all = named.flatMap(({ copies, ...one }, of) => [one, ...copies].map((place) => ({ ...place, of })));
  const why = judges(all.map((one) => quoting([one], one.text)));
  const had = all.map((one, n) => ({ ...one, why: why[n] ?? null })).filter((one) => one.why !== "quote_not_read");
  const gone = new Set([...named.keys()].filter((of) => !had.some((one) => one.of === of)));
  const went = gone.size === 0 ? gone : wentAlong(gone, standsOf(named, stands));
  const places = had.filter(({ of }) => !went.has(of));
  const withBoth = places.flatMap((one) => {
    const both = one.why === null ? null : bothOf(one, papers);
    return both === null ? [] : [{ one, both }];
  });
  const stillHeld = judges(withBoth.map(({ one, both }) => quoting([one], both)));

  type Shown = { of: number; text: string; isHeld: boolean; both: string | null; places: At[] };
  const shown = new Map<string, Shown>();
  for (const place of places) {
    const { of, text, paper, address } = place;
    const isHeld = place.why !== null;
    const n = withBoth.findIndex(({ one }) => one === place);
    const both = stillHeld[n] === null ? (withBoth[n]?.both ?? null) : null;
    const key = JSON.stringify([of, isHeld, both === null ? null : inLine(both)]);
    const one = shown.get(key) ?? { of, text, isHeld, both, places: [] };
    one.places.push({ paper, address });
    shown.set(key, one);
  }
  const sentences = [...shown.values()];
  /** Where among these what comes next to one is a sentence itself, of the same page. */
  const nextAt = ({ text, both, places: its }: Shown, at: number): number | null => {
    const next = inLine(both?.slice(text.length) ?? "");
    const found = sentences.findIndex(
      (one, n) =>
        n !== at &&
        inLine(one.text) === next &&
        one.places.some((place) => its.some((other) => isOnOnePage(place, other))),
    );
    return found === -1 ? null : found;
  };
  const notes = sentences.flatMap((one, at): AnswerSearched["notes"] => {
    const { text, isHeld, both } = one;
    // What the next line may take back isn't shown as one answer with it: this says where the one ends. Of one held back that
    // stands alone there is one word on why, and that it asks something or is a row says that already.
    const own = noteOf(text) ?? (isHeld && both === null ? "around" : null);
    const word: AnswerSearched["notes"] = own === null ? [] : [{ at, why: own }];
    if (both === null) return word;
    // Where the next line stands here itself, in whatever place, it isn't set beneath this one too, and this one says which it is.
    const next = nextAt(one, at);
    return [...word, next === null ? { at, why: "with_next", ends: text.length } : { at, why: "next_shown", next }];
  });
  const placesOf = (of: number): readonly number[] => sentences.flatMap((one, at) => (one.of === of ? [at] : []));
  function standing({
    parts,
    with: needed,
    namedAtFirst,
  }: Pick<AnswerFromRecord, "parts" | "with" | "namedAtFirst">): Required<
    Pick<AnswerSearched, "with" | "first" | "replaced">
  > {
    const answers = new Set(parts.flatMap(({ lines }) => lines.flatMap(placesOf)));
    const first = new Set(namedAtFirst.flatMap(placesOf));
    const beneath = new Map<number, Set<number>>();
    const put = (at: number, need: number): void => {
      if (!answers.has(need)) beneath.set(at, (beneath.get(at) ?? new Set()).add(need));
    };
    for (const { lines, needs } of needed)
      for (const at of lines.flatMap(placesOf)) for (const need of needs.flatMap(placesOf)) put(at, need);
    for (const note of notes) {
      if (note.why !== "next_shown" || first.has(note.at) || !first.delete(note.next)) continue;
      // What it may take back may stand beneath another one itself.
      const above = [...beneath].find(([, needs]) => needs.has(note.at))?.[0] ?? note.at;
      put(above, note.next);
    }
    const replaced = needed.flatMap(({ lines, replaced: old }) => {
      const by = lines.flatMap(placesOf).filter((at) => noteOf(sentences[at]?.text ?? "") !== "asks");
      const places = old.flatMap(placesOf).filter((at) => !answers.has(at));
      return by.length === 0 ? [] : places.map((at) => ({ at, by }));
    });
    return { with: [...beneath].map(([at, needs]) => ({ at, needs: [...needs] })), first: [...first], replaced };
  }
  /** The sets that differ of which each sentence is shown, with by what each is proved to. One that is left of two would tell of the
   *  other. */
  function differing({
    differ,
    differBy,
  }: Pick<AnswerFromRecord, "differ"> & Partial<Pick<AnswerFromRecord, "differBy">>): Required<
    Pick<AnswerSearched, "differ" | "differBy">
  > {
    const whole = differ.flatMap((set, n) => {
      const places = set.map(placesOf);
      return places.every((of) => of.length > 0) ? [{ set: places.flat(), by: differBy?.[n] ?? null }] : [];
    });
    return { differ: whole.map(({ set }) => set), differBy: whole.map(({ by }) => by) };
  }
  /** One of two amounts that lost its sentences, and a number that is left alone, tell nothing. */
  function apart({
    twoAmounts,
    heads,
  }: Pick<AnswerFromRecord, "twoAmounts" | "heads">): Required<Pick<AnswerSearched, "twoAmounts" | "heads">> {
    const numbers = heads
      .map(({ number, lines }) => ({ number, at: lines.flatMap(placesOf) }))
      .filter(({ at }) => at.length > 0);
    return {
      twoAmounts: twoAmounts
        .map(([one, other]) => [one.flatMap(placesOf), other.flatMap(placesOf)] as const)
        .filter((pair) => pair.every((places) => places.length > 0)),
      heads: numbers.length < 2 ? [] : numbers,
    };
  }
  return {
    sentences: sentences.map((one, at) =>
      quoting(one.places, nextAt(one, at) === null ? (one.both ?? one.text) : one.text),
    ),
    notes,
    placesOf,
    standing,
    differing,
    apart,
    isAll: named.every((_, of) => sentences.some((one) => one.of === of)),
  };
}
/** How the sentences that were named stand to each other, by their numbers among these. One that answers itself hangs on no other. */
function standsOf(
  named: AnswerFromRecord["sentences"],
  { parts, with: needed }: Pick<AnswerFromRecord, "parts" | "with">,
): Required<Pick<AnswerSearched, "with" | "replaced">> {
  const answers = new Set(parts.flatMap(({ lines }) => lines));
  return {
    with: needed.flatMap(({ lines, needs }) =>
      lines.map((at) => ({ at, needs: needs.filter((need) => !answers.has(need)) })),
    ),
    replaced: needed.flatMap(({ lines, replaced }) => {
      const by = lines.filter((at) => noteOf(named[at]?.text ?? "") !== "asks");
      return by.length === 0 ? [] : replaced.map((at) => ({ at, by }));
    }),
  };
}
/** A sentence together with the next one on its page. */
const bothOf = (one: PaperSentence, papers: Papers): string | null =>
  papers
    .flatMap(({ id, pages }) => (id === one.paper ? pages : []))
    .filter(({ address }) => address === one.address)
    .map(({ text }) => withNext(text, one.text))
    .find((both) => both !== null) ?? null;

/** The most sentences that are shown of what else stands under a contract's number. */
const ALSO = 3;
/** Such sentences as a member may be shown them. None stands there without a word that it needs: one that the check holds back in any
 *  of its papers, that asks something or that is a row of a table is only counted, and one that the run may have no more isn't even
 *  that. */
export function alsoShown(found: ReturnType<typeof alsoBeside>, judges: Judges): AnswerSearched["also"] {
  const all = found.flatMap(({ sentences }, of) =>
    sentences.flatMap(({ copies, ...one }, n) => [one, ...copies].map((place) => ({ ...place, of, n }))),
  );
  const why = judges(all.map((one) => quoting([one], one.text)));
  const stands = all.map((one, n) => ({ ...one, why: why[n] ?? null })).filter((one) => one.why !== "quote_not_read");
  let left = ALSO;
  return found.flatMap(({ number, of: kind, sentences }, of) => {
    const had = sentences
      .map((_, n) => stands.filter((one) => one.of === of && one.n === n))
      .flatMap((places) => (places[0] === undefined ? [] : [{ places, text: places[0].text }]));
    const shown = had
      .filter(({ places, text }) => places.every((one) => one.why === null) && noteOf(text) === null)
      .slice(0, left);
    left -= shown.length;
    const shownAs = shown.map(({ places, text }) => quoting(places, text));
    return had.length === 0 ? [] : [{ number, of: kind, sentences: shownAs, more: had.length - shown.length }];
  });
}
