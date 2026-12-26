// Which readers of an event's date there are to judge a move for, where what each may see is limited: gone through by what
// they read first of each list, never by each set of limits, so that the work doesn't double with every limit.
//
// A reader who is let in by the limits of what they come to alone, and by no other, sees all of that still, and nothing
// that was passed over. So they read the date as every fuller reader does who comes to the same, by no document more, and
// it is enough to judge them.
import { type Basis, type Given, givenFrom, type Side } from "./day-moves.ts";

/** What a reader must be let in by to see an attestation, and the documents they then read, each a set of numbers, one
 *  bit for each; `null` where nobody sees it. */
export type Shown = { readonly limits: bigint; readonly documents: bigint } | null;
/** What each attestation, by its number, asks of a reader before the change and after it. */
export type Shows = { readonly was: (by: number) => Shown; readonly now: (by: number) => Shown };

/** Whether one set holds the whole of another. */
export const holds = (whole: bigint, part: bigint): boolean => (part & ~whole) === 0n;

/** A reader as far as they are settled: the limits they are let in by, the documents they read, and the limits of each
 *  attestation that they don't see. */
type Reader = { readonly in: bigint; readonly read: bigint; readonly unseen: readonly bigint[] };

/** The reader once they see that attestation too; `null` where they would then see one that they don't. */
function seeing(reader: Reader, shown: NonNullable<Shown>): Reader | null {
  const letIn = reader.in | shown.limits;
  if (letIn !== reader.in && reader.unseen.some((limits) => holds(letIn, limits))) return null;
  return { in: letIn, read: reader.read | shown.documents, unseen: reader.unseen };
}

/** The reader who doesn't see that attestation; `null` where what they are let in by shows it. */
function without(reader: Reader, { limits }: NonNullable<Shown>): Reader | null {
  if (holds(reader.in, limits)) return null;
  return reader.unseen.some((one) => holds(limits, one)) ? reader : { ...reader, unseen: [...reader.unseen, limits] };
}

type Come<T> = { readonly to: T | null; readonly reader: Reader };

/** Each item that some such reader sees first, and `null` where one sees none, with the reader who does: whoever sees
 *  least comes first. Of those that aren't wanted no reader is given. */
function firstSeen<T>(
  items: readonly T[],
  shown: (item: T) => Shown,
  reader: Reader,
  isWanted: (item: T | null) => boolean = () => true,
): readonly Come<T>[] {
  const out: Come<T>[] = [];
  let rest: Reader | null = reader;
  for (const to of items) {
    const one = shown(to);
    if (one === null) continue;
    const sees = isWanted(to) ? seeing(rest, one) : null;
    if (sees !== null) out.push({ to, reader: sees });
    rest = without(rest, one);
    if (rest === null) return out.reverse();
  }
  return isWanted(null) ? [...out.reverse(), { to: null, reader: rest }] : out.reverse();
}

/** A list of the statuses stated before one, by number, each once, since one met again is passed over whoever reads.
 *  `keeps` says of each what it keeps itself, but for those before it here, which whoever comes to it doesn't see; and
 *  how many of these, from the first, are what comes after it here too. */
type List = {
  readonly numbers: readonly number[];
  readonly keeps: readonly { readonly numbers: readonly number[]; readonly same: number }[];
};
type Before = Basis["earlier"][number] & { readonly list: List };
/** The statuses stated before those that put an event off, and which of them each leads to, a set of numbers. */
type Line = { readonly before: readonly Before[]; readonly leads: readonly bigint[] };

function listOf(before: readonly Before[], after: readonly number[]): List {
  const numbers = [...new Set(after)];
  const passed = new Set<number>();
  const keeps = numbers.map((number, i) => {
    passed.add(number);
    const own = (before[number]?.list.numbers ?? []).filter((one) => !passed.has(one));
    const other = own.findIndex((one, at) => one !== numbers[i + 1 + at]);
    return { numbers: own, same: other === -1 ? own.length : other };
  });
  return { numbers, keeps };
}

const bit = (number: number): bigint => 1n << BigInt(number);
const among = (set: bigint, number: number): boolean => (set & bit(number)) !== 0n;
/** Every status that a list leads to: those in it, and those that each of them which put the event off leads to. */
const ledTo = (leads: readonly bigint[], { numbers }: List): bigint =>
  numbers.reduce((all, number) => all | bit(number) | (leads[number] ?? 0n), 0n);

/** `earlier` holds each status after all that it keeps. */
function lineOf({ earlier }: Basis): Line {
  const before: Before[] = [];
  const leads: bigint[] = [];
  for (const one of earlier) {
    const list = listOf(before, one.after);
    before.push({ ...one, list });
    leads.push(one.days === null ? 0n : ledTo(leads, list));
  }
  return { before, leads };
}

/** Up to where a list may lead to a status: where it stands, else the last that leads to it; -1 where none does. */
function reachOf({ leads }: Line, numbers: readonly number[], to: number): number {
  const at = numbers.indexOf(to);
  return at === -1 ? numbers.findLastIndex((number) => among(leads[number] ?? 0n, to)) : at;
}

type From = { readonly days: readonly Given[]; readonly reader: Reader };

/** The days that such a reader reads the event as put off from, by the last of the statuses before that put it off for
 *  them, with none seen after that but one that didn't put it off.
 *
 *  Each status led to is taken as that last one, and the readers who come to it are sought. Where one before it keeps the
 *  same as the list it stands in, as far as that leads there, whoever saw it comes there as whoever didn't: it asks
 *  nothing. One that doesn't lead there must be unseen; and one that every member sees, which ends a list, is seen by
 *  all and leads on. No act leaves a list where one is none of these: what a status keeps was the event's list when it
 *  was stated, and a merge puts one event's whole list before the other's, so what comes after it still begins with what
 *  it keeps. Should one be, it is taken both ways, which finds every reader too, but doubles the work with each. */
function putOffFrom(
  line: Line,
  kept: { readonly days: readonly Given[]; readonly list: List },
  shows: (by: number) => Shown,
  start: Reader,
): readonly From[] {
  const out: From[] = [];
  /** Nothing in the list put the event off for the reader. */
  const ends = ({ numbers }: List, days: readonly Given[], from: Reader): void => {
    let reader: Reader | null = from;
    for (const number of numbers) {
      const one = line.before[number];
      const shown = one === undefined ? null : shows(one.by);
      if (one === undefined || shown === null) continue;
      const sees = one.days === null ? seeing(reader, shown) : null;
      if (sees !== null) out.push({ days, reader: sees });
      reader = without(reader, shown);
      if (reader === null) return;
    }
    out.push({ days, reader });
  };
  const comeTo = (last: number, list: List, from: Reader): void => {
    const reach = reachOf(line, list.numbers, last);
    let reader: Reader | null = from;
    for (const [i, number] of list.numbers.slice(0, reach + 1).entries()) {
      const one = line.before[number];
      const shown = one === undefined ? null : shows(one.by);
      if (one === undefined || shown === null) continue;
      const [own, left] = [list.keeps[i], reach - i - 1];
      if (one.days !== null && left >= 0 && own !== undefined && own.same > left)
        if (reachOf(line, own.numbers, last) === left) continue;
      const sees = number === last || among(line.leads[number] ?? 0n, last) ? seeing(reader, shown) : null;
      if (sees !== null && one.days !== null) {
        if (number === last) ends(one.list, one.days, sees);
        else comeTo(last, one.list, sees);
      }
      reader = without(reader, shown);
      if (reader === null) return;
    }
  };
  ends(kept.list, kept.days, start);
  const led = ledTo(line.leads, kept.list);
  for (const [number, { days }] of line.before.entries())
    if (days !== null && among(led, number)) comeTo(number, kept.list, start);
  return out;
}

/** A status that may leave another day, with all that whether it does rests on: what it keeps, each day that it may have
 *  put the event off from, and whether each reader saw all of that before the change as they see it after it. */
type Resting = {
  readonly days: readonly Given[];
  readonly list: List;
  readonly from: ReadonlySet<number | null>;
  readonly isAsItWas: boolean;
  /** The same for two that keep the same. */
  readonly keeps: string;
};
type Stated = Side["statuses"][number];

function restingOf({ before, leads }: Line, { was, now }: Shows, status: Stated): Resting {
  const list = listOf(before, status.after);
  const led = ledTo(leads, list);
  const under = before.filter((_, number) => among(led, number));
  const days = [status, ...under].flatMap((one) => one.days ?? []);
  return {
    days: status.days,
    list,
    from: new Set([null, ...days.map(({ day }) => day)]),
    isAsItWas: [...days, ...under].every(({ by }) => was(by)?.limits === now(by)?.limits),
    keeps: JSON.stringify([status.days, status.after]),
  };
}

/** What an event may give as its date on one side for whoever comes to a day and a status there: one thing, or, where it
 *  goes by the day the event was put off from (`resting`), what it gives by each. */
type Gives = {
  readonly when: number | null;
  readonly values: ReadonlySet<number | null>;
  readonly resting: Resting | null;
  readonly by: ReadonlyMap<number | null, number | null>;
  readonly shows: (by: number) => Shown;
};

/** The readers for whom a side gives that day, or none. */
function* giving(line: Line, { resting, by, shows }: Gives, given: number | null, start: Reader): Generator<Reader> {
  if (resting === null) yield start;
  else
    for (const { days, reader } of putOffFrom(line, resting, shows, start))
      for (const day of firstSeen(
        days,
        (one) => shows(one.by),
        reader,
        (one) => by.get(one?.day ?? null) === given,
      ))
        yield day.reader;
}

/** What each side of a change gives for whoever comes to a day and a status on it. */
function givesOf(
  basis: Basis,
  line: Line,
  shows: Shows,
): (side: "was" | "now", when: number | null, last: Stated | null) => Gives {
  const restings = new Map<Stated, { readonly resting: Resting; readonly by: Map<number, Gives["by"]> }>();
  return (side, when, last) => {
    const one = { when, resting: null, by: NOTHING_BY, shows: shows[side] };
    if (when === null || last?.leaves === "nothing") return { ...one, values: new Set([null]) };
    if (last?.leaves !== "another_day") return { ...one, values: new Set([when]) };
    const known = restings.get(last) ?? { resting: restingOf(line, shows, last), by: new Map() };
    restings.set(last, known);
    const by =
      known.by.get(when) ?? new Map([...known.resting.from].map((from) => [from, givenFrom(basis, from, when)]));
    known.by.set(when, by);
    return { ...one, values: new Set(by.values()), resting: known.resting, by };
  };
}
const NOTHING_BY: Gives["by"] = new Map();

/** Whether two sides give the same to whoever comes to both, since what each goes by is the same. */
const isAlike = (one: Gives, other: Gives): boolean =>
  one.when === other.when &&
  one.resting !== null &&
  one.resting.isAsItWas &&
  one.resting.keeps === other.resting?.keeps;

const NOBODY_YET: Reader = { in: 0n, read: 0n, unseen: [] };

/** Those who come to a day and a status on each side, for whom what these give moved, or, where it is asked for (`isAny`),
 *  who read another when. Each is given once with no more than they have come to so far: they may read it as moved by
 *  that, and then whoever comes to more of it needs no judging. */
function* movedFor(
  line: Line,
  [was, now]: readonly [Gives, Gives],
  isAny: boolean,
  start: Reader,
  isTold: (documents: bigint) => boolean,
): Generator<Reader> {
  const isOther = isAny && was.when !== null && was.when !== now.when;
  if (!isOther && isAlike(was, now)) return;
  const pairs = [...was.values].flatMap((one) =>
    [...now.values].filter((other) => isOther || one !== other).map((other) => [one, other] as const),
  );
  if (pairs.length === 0) return;
  yield start;
  if (isTold(start.read)) return;
  for (const [one, other] of pairs) {
    const [before, after] = [
      { side: was, given: one },
      { side: now, given: other },
    ];
    // The side that gives another than its when goes first: the fewest come to that.
    const [first, second] = one === was.when ? [after, before] : [before, after];
    for (const once of giving(line, first.side, first.given, start)) {
      if (isTold(once.read)) continue;
      yield once;
      if (isTold(once.read)) continue;
      for (const both of giving(line, second.side, second.given, once)) if (!isTold(both.read)) yield both;
    }
  }
}

/** The limits that each reader is let in by whom it is enough to judge: of a day read as the when alone (`when`), of what
 *  the event gives too (`given`), or of that and of whether they saw the event before (`told`). Those are left out who
 *  read at least the documents that `isTold` knows of already, asked anew after each one given; and, of what the event
 *  gives, those for whom it surely gives what it gave.
 *
 *  For the when they are at most as many as the days before times the days after. For more, each of those is gone through
 *  with each status before and after; and only where what the event gives may have moved, with the ways to come to what
 *  each side gives, which multiply: on a side at most the statuses kept, times those they end at, times the days that one
 *  keeps. So the bound is a high power of what is held, and what keeps the work far below it is that one side's choices
 *  mostly settle the other's. Neither the number of different limits nor that of merges is ever an exponent. */
export function* readersToJudge(
  basis: Basis,
  shows: Shows,
  of: "when" | "given" | "told",
  isTold: (documents: bigint) => boolean = () => false,
): Generator<bigint> {
  const { was, now } = shows;
  const known = new Set<bigint>();
  const isNew = (reader: Reader): boolean => !known.has(reader.in) && known.add(reader.in).size > 0;
  const line = lineOf(basis);
  const gives = givesOf(basis, line, shows);
  for (const before of firstSeen(basis.was.days, ({ by }) => was(by), NOBODY_YET))
    for (const after of firstSeen(basis.now.days, ({ by }) => now(by), before.reader)) {
      if (of === "when") {
        if (isNew(after.reader)) yield after.reader.in;
        continue;
      }
      if (isTold(after.reader.read)) continue;
      for (const saw of firstSeen(basis.was.statuses, ({ by }) => was(by), after.reader)) {
        if (isTold(saw.reader.read)) continue;
        for (const sees of firstSeen(basis.now.statuses, ({ by }) => now(by), saw.reader)) {
          if (isTold(sees.reader.read)) continue;
          const sides = [
            gives("was", before.to?.day ?? null, saw.to),
            gives("now", after.to?.day ?? null, sees.to),
          ] as const;
          for (const reader of movedFor(line, sides, of === "told", sees.reader, isTold)) {
            if (isNew(reader)) yield reader.in;
            if (of === "given" || isTold(reader.read)) continue;
            for (const { reader: told } of firstSeen(basis.was.attested, was, reader)) if (isNew(told)) yield told.in;
          }
        }
      }
    }
}
