// How two texts stand to one another, word for word: whether they read alike, and which pages differ. Each is walked
// along with the other, so that neither has to be held whole.
import { isOwnText, type UnitGiven, wordsBetween } from "./given.ts";

/** A text piece by piece: the document's own words, and apart from them what the file carries beside. */
function* piecesOf(units: Iterable<UnitGiven>, own: boolean): Iterable<string> {
  let before: UnitGiven | null = null;
  for (const unit of units) {
    if (isOwnText(unit) !== own) continue;
    yield wordsBetween(before?.place ?? null, unit.place) + unit.text;
    before = unit;
  }
}
/** Whether two texts are the same, however each is cut into pieces. */
function isSame(one: Iterable<string>, other: Iterable<string>): boolean {
  const [a, b] = [one[Symbol.iterator](), other[Symbol.iterator]()];
  let [left, right] = ["", ""];
  for (;;) {
    const [more, further] = [left === "" ? a.next() : null, right === "" ? b.next() : null];
    if (more !== null) left = more.done ? "" : more.value;
    if (further !== null) right = further.done ? "" : further.value;
    if (more?.done || further?.done) {
      // One has ended: the other has to end too, but for pieces with nothing in them.
      if (left !== "" || right !== "") return false;
      if (more?.done && further?.done) return true;
      continue;
    }
    const length = Math.min(left.length, right.length);
    if (left.slice(0, length) !== right.slice(0, length)) return false;
    left = left.slice(length);
    right = right.slice(length);
  }
}
/** A document's text, walked anew each time it is asked for. */
export type Units = () => Iterable<UnitGiven>;
export const readAlike = (before: Units, after: Units): boolean =>
  isSame(piecesOf(before(), true), piecesOf(after(), true)) &&
  isSame(piecesOf(before(), false), piecesOf(after(), false));

/** The words of each page, in order; it ends at the first unit that stands on none. */
function* pagesOf(units: Iterable<UnitGiven>): Generator<{ readonly page: number; readonly words: string }> {
  let page: number | null = null;
  let words: string[] = [];
  for (const unit of units) {
    if (!isOwnText(unit) || unit.place.kind !== "pdf-page") continue;
    if (page !== null && unit.place.page !== page) {
      yield { page, words: words.join("") };
      words = [];
    }
    page = unit.place.page;
    words.push(unit.text);
  }
  if (page !== null) yield { page, words: words.join("") };
}
/** The pages whose words differ, one that only one of the two has any on among them. */
export function pagesDiffering(before: Units, after: Units): readonly number[] {
  const differing: number[] = [];
  const [a, b] = [pagesOf(before()), pagesOf(after())];
  let [one, other] = [a.next(), b.next()];
  while (!one.done || !other.done) {
    const first = one.done ? Number.POSITIVE_INFINITY : one.value.page;
    const second = other.done ? Number.POSITIVE_INFINITY : other.value.page;
    if (first !== second || one.value?.words !== other.value?.words) differing.push(Math.min(first, second));
    if (first <= second) one = a.next();
    if (second <= first) other = b.next();
  }
  return differing;
}
