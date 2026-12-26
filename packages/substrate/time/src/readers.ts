// Which readers of an event's date there are to judge a move for, where what each may see is limited: gone through by what
// they read first of each list, never by each set of limits, so that the work doesn't double with every limit.
//
// A reader who is let in by the limits of what they come to alone, and by no other, sees all of that still, and nothing
// that was passed over. So they read the date as every fuller reader does who comes to the same, by no document more, and
// it is enough to judge them.
import type { Basis, Given, Side } from "./day-moves.ts";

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
 *  least comes first. */
function firstSeen<T>(items: readonly T[], shown: (item: T) => Shown, reader: Reader): readonly Come<T>[] {
  const out: Come<T>[] = [];
  let rest: Reader | null = reader;
  for (const to of items) {
    const one = shown(to);
    if (one === null) continue;
    const sees = seeing(rest, one);
    if (sees !== null) out.push({ to, reader: sees });
    rest = without(rest, one);
    if (rest === null) return out.reverse();
  }
  return [...out.reverse(), { to: null, reader: rest }];
}

const isRest = (after: readonly number[], list: readonly number[], from: number): boolean =>
  after.length === list.length - from && after.every((one, i) => one === list[from + i]);

/** The days that such a reader reads the event as put off from, by the last of the statuses before that put it off for
 *  them, with none seen after that but one that didn't put it off.
 *
 *  Where one that put it off keeps for its own the rest of the list it stands in, what comes after is the same for
 *  whoever saw it and whoever didn't: so each is taken as the last, and no set of them is. One that keeps another list, as
 *  after a merge, is taken both ways. */
function putOffFrom(
  { earlier }: Basis,
  kept: { readonly days: readonly Given[]; readonly after: readonly number[] },
  shows: (by: number) => Shown,
  start: Reader,
): readonly { readonly days: readonly Given[]; readonly reader: Reader }[] {
  const out: { days: readonly Given[]; reader: Reader }[] = [];
  /** Nothing in the list put the event off for the reader. */
  const ends = (after: readonly number[], days: readonly Given[], from: Reader): void => {
    let reader: Reader | null = from;
    for (const one of after.flatMap((number) => earlier[number] ?? [])) {
      const shown = shows(one.by);
      if (shown === null) continue;
      const sees = one.days === null ? seeing(reader, shown) : null;
      if (sees !== null) out.push({ days, reader: sees });
      reader = without(reader, shown);
      if (reader === null) return;
    }
    out.push({ days, reader });
  };
  const goOn = (after: readonly number[], from: Reader): void => {
    let reader: Reader | null = from;
    for (const [i, number] of after.entries()) {
      const one = earlier[number];
      const shown = one === undefined ? null : shows(one.by);
      if (one === undefined || shown === null) continue;
      const isSame = one.days !== null && isRest(one.after, after, i + 1);
      const sees = one.days === null ? null : seeing(reader, shown);
      if (one.days !== null && sees !== null) {
        ends(one.after, one.days, sees);
        if (!isSame) goOn(one.after, sees);
      }
      if (!isSame) reader = without(reader, shown);
      if (reader === null) return;
    }
  };
  ends(kept.after, kept.days, start);
  goOn(kept.after, start);
  return out;
}

/** The readers to judge what an event gives as its date for, on one side, where they read a day there or none. */
function* giving(
  basis: Basis,
  side: Side,
  shows: (by: number) => Shown,
  hasDay: boolean,
  start: Reader,
): Generator<Reader> {
  for (const { to: last, reader } of firstSeen(side.statuses, ({ by }) => shows(by), start)) {
    if (!hasDay || last?.leaves !== "another_day") yield reader;
    else
      for (const from of putOffFrom(basis, last, shows, reader))
        for (const day of firstSeen(from.days, ({ by }) => shows(by), from.reader)) yield day.reader;
  }
}

/** The limits that each reader is let in by whom it is enough to judge: of a day read as the when alone (`when`), of what
 *  the event gives too (`given`), or of that and of whether they saw the event before (`told`). Those are left out who
 *  read at least the documents that `isTold` knows of already.
 *
 *  They are at most as many as the days before times the days after, and for more than the when times the statuses, those
 *  before one and the days it keeps, on each side; and mostly far fewer, since what a reader reads first after a change
 *  follows from what they read first before it. A merge of two events that were each put off before may put each of
 *  those statuses in once more as a factor. The number of different limits is none. */
export function* readersToJudge(
  basis: Basis,
  { was, now }: Shows,
  of: "when" | "given" | "told",
  isTold: (documents: bigint) => boolean = () => false,
): Generator<bigint> {
  const known = new Set<bigint>();
  const isNew = (reader: Reader): boolean => !known.has(reader.in) && known.add(reader.in).size > 0;
  for (const before of firstSeen(basis.was.days, ({ by }) => was(by), { in: 0n, read: 0n, unseen: [] }))
    for (const after of firstSeen(basis.now.days, ({ by }) => now(by), before.reader)) {
      if (of === "when") {
        if (isNew(after.reader)) yield after.reader.in;
        continue;
      }
      if (isTold(after.reader.read)) continue;
      for (const once of giving(basis, basis.was, was, before.to !== null, after.reader)) {
        if (isTold(once.read)) continue;
        for (const both of giving(basis, basis.now, now, after.to !== null, once)) {
          if (isTold(both.read)) continue;
          if (of === "given") {
            if (isNew(both)) yield both.in;
            continue;
          }
          for (const { reader } of firstSeen(basis.was.attested, was, both)) if (isNew(reader)) yield reader.in;
        }
      }
    }
}
