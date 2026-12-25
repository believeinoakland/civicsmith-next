// Which parts of a document hold the words of a question or a project, without any machine model.
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import type { Purpose } from "@civicsmith/intake-capture";
import { ACQUISITION_PAGE_MAX } from "@civicsmith/intake-text";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { isOwnText, type UnitGiven } from "./given.ts";
import { wordsOf } from "./names.ts";
import { partsKept } from "./parts.ts";
import { placeAfter, positionAt } from "./positions.ts";
import { State, seesPurpose, textStands, unitsAt, WHOLE } from "./state.ts";
import { accept, limitOf, refuse } from "./values.ts";

export const registerPurposeWords: typeof C.registerPurposeWords = (interpreting, reader) => {
  const state = State.of(interpreting);
  if (state.purposeWords !== null) return refuse("purpose_words_registered");
  state.purposeWords = reader;
  return accept(true);
};

/** Of how many parts a document must be before a word that most of them hold says nothing of any. */
const TELLS_FROM = 5;
/** A word that may bear on anything: one of two letters or fewer rarely does, and one with a digit always may. */
const mayTell = (word: string): boolean => [...word].length > 2 || /\p{N}/u.test(word);

type Holding = { readonly n: number; readonly place: Extent; readonly words: readonly string[] };
/** The parts that hold any of those words, those that hold the most first. No language's list of common words is used:
 *  a word that more than half of the document's parts hold, the commonest of any language among them, tells none from
 *  the rest, and is passed over. */
function holding(units: Iterable<UnitGiven>, words: ReadonlySet<string>): readonly Holding[] {
  const found: Holding[] = [];
  const held = new Map<string, number>();
  let n = 0;
  for (const unit of units) {
    if (!isOwnText(unit)) continue;
    const { place, text } = unit;
    const here = wordsOf(text).filter((word) => words.has(word));
    for (const word of here) held.set(word, (held.get(word) ?? 0) + 1);
    if (here.length > 0) found.push({ n, place, words: here });
    n += 1;
  }
  const tells = (word: string): boolean => n < TELLS_FROM || (held.get(word) ?? 0) * 2 <= n;
  return found
    .map((one) => ({ ...one, words: one.words.filter(tells) }))
    .filter(({ words: here }) => here.length > 0)
    .sort((a, b) => b.words.length - a.words.length || a.n - b.n);
}

type Asked = {
  readonly document: string;
  readonly for: Purpose;
  readonly after: string | null;
  readonly limit: number;
};
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export function proposedRun(state: State, ctx: CallContext, { document, for: purpose, after, limit }: Asked) {
  if (ctx.session === null) return refuse("not_a_session");
  const text = textStands(state, ctx, document);
  if (!text.ok) return text;
  if (!seesPurpose(state, ctx, purpose)) return refuse("purpose_unknown");
  const said = state.purposeWords?.(ctx, purpose) ?? null;
  if (said === null) return refuse("words_unreadable");
  const words = new Set(said.flatMap(wordsOf).filter(mayTell));
  // Another reading, or other words, make another list, and a place in the one before is none in it.
  const list = `proposed\n${document}\n${text.value.reading.reading}\n${sha256([...words].sort().join(" "))}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const units = unitsAt(state, ctx, document, WHOLE);
  const found = units === null || words.size === 0 ? [] : holding(units, words);
  const begun = from.value === null ? 0 : Number(from.value);
  const end = begun + limitOf(limit, ACQUISITION_PAGE_MAX);
  const parts = partsKept(state, document);
  const items = found.slice(begun, end).map(
    ({ place, words: here }): C.PartProposed => ({
      part: place as unknown as C.PartProposed["part"],
      words: here,
      interpreted: parts.some((part) => extentCovers(part.place, place)),
    }),
  );
  return accept({ items, next: end < found.length ? positionAt(state, list, String(end)) : null });
}
