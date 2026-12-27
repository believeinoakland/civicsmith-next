// Finding the passages of documents in the text of a letter that was sent, and cutting them out of it. A passage is
// known by its length and a digest under the team's secret, and by the letter's own words around it, since its words may
// be gone here by then. Words are told by letters, digits and marks alone, so that no line or page of the file that was
// sent hides one; what is left is given with all that stands in it. Pure.
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { bareOf, spelled } from "./values.ts";

/** Words, with their letters, digits and marks alone and where in the words each of those stands. */
export type Bared = { readonly words: string; readonly bare: string; readonly at: readonly number[] };
export function bared(given: string): Bared {
  const words = spelled(given);
  const at: number[] = [];
  let [bare, from] = ["", 0];
  for (const point of words) {
    const some = bareOf(point);
    for (let unit = 0; unit < some.length; unit += 1) at.push(from);
    bare += some;
    from += point.length;
  }
  return { words, bare, at };
}
/** The letters, digits and marks of words, as a passage's are kept: each by itself, so that a text can be cut by them. */
export const bareWords = (words: string): string => bared(words).bare;
/** Where a stretch of the bare words ends in the words themselves. */
const endOf = ({ words, at }: Bared, to: number): number => {
  const last = at[to - 1] ?? 0;
  return to === 0 ? 0 : last + String.fromCodePoint(words.codePointAt(last) ?? 0).length;
};
/** Words parted into stretches of so many bare characters each, whatever stands between two going with the first. */
export function parted(given: string, lengths: readonly number[]): readonly string[] {
  const { words, at } = bared(given);
  let from = 0;
  return lengths.map((length, one) => {
    const start = one === 0 ? 0 : (at[from] ?? words.length);
    from += length;
    return words.slice(start, one === lengths.length - 1 ? undefined : (at[from] ?? words.length)).trim();
  });
}
/** By what a passage is told again in a text: a digest that this copy alone can read. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const passageMark = (bare: string, secret: string): string => sha256(`${secret}\n${bare}`);

/** A passage of a filled blank as a letter is looked through for it: whether it stays, goes now by the expunging of a
 *  document, or is gone by one, in whose place the copy has a note. */
export type Place = {
  readonly length: number;
  readonly isMine: (bare: string) => boolean;
} & ({ readonly is: "stays" } | { readonly is: "goes" | "gone"; readonly of: Id<string> });
/** A blank with the letter's own words before and after it, up to whatever else isn't known any more. */
export type Blank = { readonly before: string; readonly places: readonly Place[]; readonly after: string };
/** Where a passage, or the note in its place, stands: in the bare words, and in the words. */
export type Found = {
  readonly place: Place;
  readonly from: number;
  readonly to: number;
  readonly start: number;
  readonly end: number;
};

type Note = Omit<Found, "place">;
/** The notes that a copy has where passages were: each in brackets, with the day. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function notesIn(text: Bared, days: readonly string[]): readonly Note[] {
  const before = (index: number): number => {
    const next = text.at.findIndex((one) => one >= index);
    return next === -1 ? text.at.length : next;
  };
  return [...text.words.matchAll(/\[[^[\]]*\]/g)]
    .filter(([note]) => days.some((day) => note.includes(day)))
    .map((one) => {
      const [start, end] = [one.index, one.index + one[0].length];
      return { start, end, from: before(start), to: before(end) };
    });
}
const shown = (words: string): number => [...words.replace(/\s/gu, "")].length;
/** How much of what stands beside a passage and is no letter or digit is the passage's own, as its full stop: what
 *  touches it, but for the marks that the letter has there itself. */
function touching(gap: string, own: string, side: "before" | "after"): number {
  const [run = ""] = (side === "after" ? /^\S*/u : /\S*$/u).exec(gap) ?? [];
  const points = [...run];
  const most = Math.max(0, shown(gap) - shown(own));
  const taken = side === "after" ? points.slice(0, most) : points.slice(Math.max(0, points.length - most));
  return taken.join("").length;
}
/** The marks that words have before their first letter or digit, or after their last. */
const marksAt = (words: string, side: "before" | "after"): string => {
  const { bare, at } = bared(words);
  if (bare === "") return words;
  return side === "after" ? words.slice(0, at[0]) : words.slice(endOf(bared(words), bare.length));
};

/** The most characters digested to look one text through. */
const DIGESTED = 8_000_000;
/** Every place of blanks in a text, in order; `null` where one of the blanks isn't found, a note is of none, or it would
 *  take too long: then nothing is told of the text. */
export function located(text: Bared, blanks: readonly Blank[], days: readonly string[]): readonly Found[] | null {
  const notes = notesIn(text, days);
  const found = new Map<number, Found>();
  let digested = 0;
  for (const { before, places, after } of blanks) {
    const [left, right] = [bared(before).bare, bared(after).bare];
    const [own, next] = [marksAt(before, "before"), marksAt(after, "after")];
    const first = places[0];
    const runs = places.reduce((sum, one) => sum + (one.is === "gone" ? 0 : one.length), 0);
    const isApart = places.every((one) => one.is !== "gone");
    let times = 0;
    for (let start = text.bare.indexOf(left); start !== -1; ) {
      let at = start + left.length;
      if (at > text.bare.length) break;
      const here: Found[] = [];
      const isHere =
        (first?.is !== "gone" || notes.some((one) => one.from === at)) &&
        (!isApart || text.bare.startsWith(right, at + runs)) &&
        places.every((place, one) => {
          if (place.is === "gone") {
            const note = notes.find(({ from }) => from === at);
            if (note === undefined) return false;
            here.push({ place, ...note });
            at = note.to;
            return true;
          }
          const to = at + place.length;
          if (place.length === 0 || to > text.bare.length) return false;
          digested += place.length;
          if (digested > DIGESTED || !place.isMine(text.bare.slice(at, to))) return false;
          const [from, till] = [text.at[at] ?? 0, endOf(text, to)];
          const gapBefore = one === 0 ? text.words.slice(at === 0 ? 0 : endOf(text, at), from) : "";
          const until = Math.min(
            ...[text.at[to] ?? text.words.length, ...notes.map((note) => note.start).filter((note) => note >= till)],
          );
          const gapAfter = text.words.slice(till, until);
          here.push({
            ...{ place, from: at, to },
            start: from - touching(gapBefore, own, "before"),
            end: till + touching(gapAfter, one === places.length - 1 ? next : "", "after"),
          });
          at = to;
          return true;
        }) &&
        text.bare.startsWith(right, at);
      if (digested > DIGESTED) return null;
      if (isHere) {
        times += 1;
        for (const one of here) found.set(one.start, one);
      }
      const onward = isHere ? Math.max(at, start + 1) : start + 1;
      start = onward > text.bare.length ? -1 : text.bare.indexOf(left, onward);
    }
    if (times === 0) return null;
  }
  const all = [...found.values()].sort((one, other) => one.start - other.start);
  if (all.some((one, at) => one.start < (all[at - 1]?.end ?? 0))) return null;
  if (notes.some((note) => found.get(note.start)?.place.is !== "gone")) return null;
  return all;
}
/** Words with the passages that go or are gone taken out, each named by the document it was of in its place. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function cutOut({ words }: Bared, found: readonly Found[]): readonly (string | { readonly of: Id<string> })[] {
  const parts: (string | { readonly of: Id<string> })[] = [];
  let from = 0;
  for (const { place, start, end } of found) {
    if (place.is === "stays") continue;
    parts.push(words.slice(from, start), { of: place.of });
    from = end;
  }
  return [...parts, words.slice(from)].filter((part) => part !== "");
}
