// The texts of a case that cite nothing, held to what shows them (`textsHeld` of `slice/case-document`). What nothing
// shows is refused, but for what a program can't tell: an amount rounded, counted or worked out from others, an office
// by its common or shorter name, a rule by its number, or what an exclusion names, which the case needn't have. Of that
// the owner is told, and judges it. A count that stands in a calculation over a figure not found in its source, and in
// nothing that shows the text, can be told, written out in words too: it rests on what a member entered.

import { type CaseDocument, type HeldText, type TextHeld, textsHeld } from "@civicsmith/slice-case-document";
import {
  allNotHeld,
  countsUnfound,
  type Figure,
  figureStands,
  fitsUnit,
  type Held,
  heldIn,
  lies,
  type Missing,
  namesHeld,
  PERCENT,
  POINTS,
  type Reading,
  roundsHeld,
  type Span,
  spanOf,
  statedIn,
} from "./stated.ts";

// ---- amounts worked out from others ----

/** How many amounts may be added up in every way there is. */
const ADDED_MAX = 12;

/** The amounts of a unit that evidence holds, without their signs, each once and in order. */
const amountsOf = (held: readonly Held[], unit: string | null): readonly number[] =>
  [
    ...new Set(
      held.flatMap(({ figures }) =>
        [...figures].flatMap(([amount, units]) =>
          [...units].some((one) => fitsUnit(unit, one)) ? [Math.abs(Number(amount))] : [],
        ),
      ),
    ),
  ]
    .filter((one) => one > 0)
    .sort((one, other) => one - other);

/** Whether one of some amounts in order, each made by `of` that grows with it, lies in a span. */
function anyOf(amounts: readonly number[], span: Span, of: (amount: number) => number): boolean {
  let [low, high] = [0, amounts.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (of(amounts[middle] as number) < span[0] - 1e-9 * Math.abs(span[0])) low = middle + 1;
    else high = middle;
  }
  const found = amounts[low];
  return found !== undefined && lies(of(found), span);
}

/** Whether some amounts give one in a span: two added or taken from each other, all of them, any of a few, or one for each
 *  month of a year. */
function isAddedUp(amounts: readonly number[], span: Span): boolean {
  if (anyOf(amounts, span, (one) => one * 12)) return true;
  if (
    lies(
      amounts.reduce((sum, one) => sum + one, 0),
      span,
    )
  )
    return true;
  if (amounts.some((other) => anyOf(amounts, span, (one) => one + other) || anyOf(amounts, span, (one) => one - other)))
    return true;
  if (amounts.length > ADDED_MAX) return false;
  const sums = amounts.reduce<readonly number[]>((all, one) => [...all, ...all.map((sum) => sum + one)], [0]);
  return sums.some((sum) => lies(sum, span));
}

/** Whether a figure may be worked out from what evidence holds. That it can be shows nothing: the owner is asked. */
function isWorkedOut(figure: Figure, held: readonly Held[]): boolean {
  return figure.readings.some((reading: Reading) => {
    const size = Math.abs(Number(reading.value));
    const span = spanOf(figure, reading) ?? ([size, size] as const);
    if (isAddedUp(amountsOf(held, reading.unit), span)) return true;
    if (reading.unit !== PERCENT && reading.unit !== POINTS) return false;
    const amounts = amountsOf(held, null);
    // A share of another amount, or by how much one is more or less than another.
    return amounts.some(
      (whole) =>
        anyOf(amounts, span, (part) => (100 * part) / whole) ||
        anyOf(amounts, span, (part) => (100 * (part - whole)) / whole) ||
        anyOf(amounts, [100 - span[1], 100 - span[0]], (part) => (100 * part) / whole),
    );
  });
}

// ---- names ----

/** Words an office is called by, and what everybody calls it or where it sits. */
const OF_OFFICES: ReadonlySet<string> = new Set(
  `city town county state port district council board commission committee department office bureau division agency
  authority court school police fire public works planning finance housing parks library mayor clerk attorney auditor
  administrator manager controller treasurer supervisor supervisors commissioner commissioners councilmember
  councilmembers member members chair hall capitol government administration company corporation union association
  foundation university college staff budget code charter ordinance act`.split(/\s+/),
);
const singular = (word: string): string => word.replace(/s$/, "");

/** Whether a name may be another way to say one that evidence holds: common words of an office alone, or a name whose last
 *  word, or whose word for an office, stands there. */
function mayBeNamed(part: string, held: readonly Held[], elsewhere: Held): boolean {
  if (elsewhere.names.holds(part.toLowerCase())) return true;
  const words = part
    .toLowerCase()
    .split(" ")
    .filter((word) => word !== "of" && word !== "the" && word !== "and" && word !== "for");
  if (words.every((word) => OF_OFFICES.has(word))) return true;
  const stands = (word: string): boolean =>
    held.some(({ names }) => names.holds(word) || names.holds(singular(word)) || names.holds(`${word}s`));
  return (
    words.length > 1 && words.some((word, at) => (at === words.length - 1 || OF_OFFICES.has(word)) && stands(word))
  );
}

// ---- what can't be told ----

const OF_A_RULE = /(?:§+|(?<!\p{L})(?:sections?|sec\.|articles?|chapters?|titles?|codes?|rules?|parts?)) ?$/iu;

type Beside = {
  readonly mayShow: Held;
  readonly mayName: Held;
  readonly unfound: readonly Held[];
  readonly text: string;
};

/** Whether a program can't tell that something a text states is shown by nothing. */
// canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function cannotTell(missing: Missing, held: readonly Held[], { mayShow, mayName, unfound, text }: Beside): boolean {
  switch (missing.is) {
    case "quotation":
      return mayShow.texts.holds(missing.said);
    case "date":
      // A day that one place gives without its year, and the year another.
      return missing.days.some((day) => {
        const [, year, rest] = /^(\d{4})(-\d{2}.*)$/.exec(day) ?? [];
        const has = (one: string): boolean => [...held, mayShow].some(({ days }) => days.has(one));
        return has(day) || (year !== undefined && has(year) && has(`-${rest}`));
      });
    case "figure": {
      const { figure } = missing;
      const all = [...held, mayShow];
      if (roundsHeld(figure, all)) return true;
      const at = text.indexOf(missing.said);
      if (OF_A_RULE.test(text.slice(Math.max(0, at - 12), at))) return true;
      if (mayShow.texts.holds(missing.said) || isWorkedOut(figure, all)) return true;
      const isCount = figure.readings.every(({ unit, value }) => unit === null && Math.abs(Number(value)) < 100);
      return isCount && !figureStands(figure, unfound);
    }
    case "name":
      return missing.ways.some((parts) =>
        parts.every(
          (part) => held.some(({ names }) => names.holds(part.toLowerCase())) || mayBeNamed(part, held, mayName),
        ),
      );
  }
}

type TextSaid = { readonly is: HeldText; readonly says: string };
/** The texts that state what nothing shows, each with the first such words; and what is told of the others, that no program
 *  can tell. */
export type Unshown = {
  readonly refused: readonly TextSaid[];
  readonly told: readonly TextSaid[];
};

/** Takes the texts of a case that cite nothing, and returns what of them nothing shows. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
export function unshownOf(all: readonly TextHeld[]): Unshown {
  const helds = new Map<readonly string[], Held>();
  const named = new Map<readonly string[], ReturnType<typeof namesHeld>>();
  const heldOf = (texts: readonly string[]): Held => {
    const held = helds.get(texts) ?? heldIn(texts);
    helds.set(texts, held);
    return held;
  };
  const refused: TextSaid[] = [];
  const told: TextSaid[] = [];
  for (const { is, text, texts, names, mayShow, mayName, unfound, onlyTold } of all) {
    const held = [heldOf(texts)];
    const stated = statedIn(text);
    const known = named.get(names) ?? namesHeld(names);
    named.set(names, known);
    const entered = unfound.length === 0 ? [] : [heldOf(unfound)];
    const missing = [...allNotHeld(stated, held, known), ...countsUnfound(stated.own, held, entered, known)];
    if (missing.length === 0) continue;
    const beside = {
      mayShow: heldOf(mayShow),
      mayName: heldOf(mayName),
      unfound: entered,
      text: stated.own,
    };
    const isTold = (one: Missing): boolean =>
      onlyTold === "all" || (onlyTold === "names" && one.is === "name") || cannotTell(one, held, beside);
    // What the owner is only told of isn't what the text is refused for, though it may stand first.
    const lacking = missing.find((one) => !isTold(one));
    if (lacking === undefined) told.push(...missing.map(({ said: says }) => ({ is, says })));
    else refused.push({ is, says: lacking.said });
  }
  return { refused, told };
}

export const wordsToCheck = (document: CaseDocument): Unshown["told"] => unshownOf(textsHeld(document)).told;
