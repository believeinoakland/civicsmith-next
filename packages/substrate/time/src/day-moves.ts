// Whether an event's date moved for one reader, judged from what it rests on before and after with each day and each
// attestation by a number. So an act's answer, the cascade it sets off and whom that is told to later are all judged by
// the same rules, and what is kept for the last names documents, and holds no day and no word.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { AttestationId } from "../contract.ts";
import { order, plain } from "./dates.ts";
import type { PutOff } from "./events.ts";

/** What a status leaves an event to give as its date: its when, nothing, or its when unless the day it was put off from
 *  may be the same (`isPutOff`). */
type Leaves = "when" | "nothing" | "another_day";

/** All that anybody's reading of an event's date rests on, as `dateHeld` reads it: its days in the order in which they
 *  govern, its statuses, the latest first, and the attestations it is seen by. */
export type Rested = {
  readonly days: readonly { readonly by: AttestationId; readonly when: DateTime }[];
  readonly statuses: readonly { readonly by: AttestationId; readonly leaves: Leaves; readonly from: PutOff }[];
  readonly attested: readonly AttestationId[];
};

/** The documents an attestation rests on, by number, none for one that every member sees; `null` where nobody sees it. */
type RestsOn = readonly number[] | null;
export type Given = { readonly by: number; readonly day: number | null };
type PutOffFrom = { readonly days: readonly Given[]; readonly after: readonly number[] };
export type Side = {
  readonly days: readonly Given[];
  readonly statuses: readonly ({ readonly by: number; readonly leaves: Leaves } & PutOffFrom)[];
  readonly attested: readonly number[];
};

/** What an event's date rested on before a change and after it. `rests` says of each attestation, by its number, what it
 *  rested on before and rests on after; `earlier` holds each status stated before one that put the event off, once,
 *  with no `days` where it did not put it off; and `same` the pairs of a day put off from and a day held that their dates
 *  don't settle to be two. Each list ends with the first attestation that every member sees. */
export type Basis = {
  readonly documents: readonly string[];
  readonly rests: readonly { readonly was: RestsOn; readonly now: RestsOn }[];
  readonly was: Side;
  readonly now: Side;
  readonly earlier: readonly {
    readonly by: number;
    readonly days: readonly Given[] | null;
    readonly after: readonly number[];
  }[];
  readonly same: readonly (readonly [number, number])[];
};

/** A day that a purge took and that is kept nowhere: another than every day. */
export const UNKNOWN_DAY: DateTime = Object.freeze({ value: "", precision: "day", zone: "" });
const UNKNOWN = -1;

/** Numbers things by their text, each once. */
class Numbers {
  readonly texts: string[] = [];
  readonly #known = new Map<string, number>();
  of(text: string): number {
    const known = this.#known.get(text);
    if (known !== undefined) return known;
    this.#known.set(text, this.texts.length);
    return this.texts.push(text) - 1;
  }
}

/** Takes what an event's date rested on before and after, the documents of an attestation then and now (`null` where nobody
 *  sees it), and the day one gave, and answers what it all comes to, with the id of each attestation by its number. */
export function basisOf(
  was: Rested,
  now: Rested,
  given: {
    readonly then: (by: AttestationId) => readonly string[] | null;
    readonly after: (by: AttestationId) => readonly string[] | null;
    readonly dayOf: (by: AttestationId) => DateTime | null;
  },
): { readonly basis: Basis; readonly ids: readonly AttestationId[] } {
  const [documents, attestations, days, earlier] = [new Numbers(), new Numbers(), new Numbers(), new Numbers()];
  const dates: DateTime[] = [];
  const dayNumber = (day: DateTime | null): number | null => {
    if (day === null) return null;
    if (day.value === UNKNOWN_DAY.value) return UNKNOWN;
    const number = days.of(canonicalJson(plain(day) as unknown as JsonValue));
    dates[number] ??= day;
    return number;
  };
  const rests: { was: RestsOn; now: RestsOn }[] = [];
  const numberOf = (by: AttestationId): number => {
    const number = attestations.of(by);
    rests[number] ??= {
      was: given.then(by)?.map((one) => documents.of(one)) ?? null,
      now: given.after(by)?.map((one) => documents.of(one)) ?? null,
    };
    return number;
  };
  /** The items up to the first whose attestation every member sees. */
  const upToOpen = <T, U extends { readonly by: number }>(items: readonly T[], read: (item: T) => U): readonly U[] => {
    const out: U[] = [];
    for (const item of items) {
      const one = read(item);
      out.push(one);
      if (rests[one.by]?.was?.length === 0) break;
    }
    return out;
  };
  const from = (held: PutOff): PutOffFrom => {
    const read = (list: PutOff["days"]) =>
      upToOpen(list, ({ by, row }) => ({ by: numberOf(by), day: dayNumber(row ?? given.dayOf(by)) }));
    const known = new Map<number, number>();
    const statuses = (list: readonly number[]): readonly number[] =>
      list.flatMap((seq) => {
        const said = held.said[seq];
        if (said === undefined) return [];
        const number =
          known.get(seq) ??
          earlier.of(
            canonicalJson({
              by: numberOf(said.by),
              days: said.days === null ? null : read(said.days),
              after: said.days === null ? [] : statuses(said.after),
            }),
          );
        known.set(seq, number);
        return [number];
      });
    return { days: read(held.days), after: statuses(held.after) };
  };
  const side = (held: Rested): Side => ({
    days: upToOpen(held.days, ({ by, when }) => ({ by: numberOf(by), day: dayNumber(when) })),
    statuses: upToOpen(held.statuses, ({ by, leaves, from: kept }) => ({
      by: numberOf(by),
      leaves,
      ...(leaves === "another_day" ? from(kept) : { days: [], after: [] }),
    })),
    attested: held.attested.map(numberOf),
  });
  const sides = { was: side(was), now: side(now) };
  const before = earlier.texts.map((one) => JSON.parse(one) as Basis["earlier"][number]);
  const daysOf = (lists: readonly (readonly Given[])[]) =>
    new Set(lists.flat().flatMap(({ day }) => (day === null || day === UNKNOWN ? [] : [day])));
  const putOffs = [...sides.was.statuses, ...sides.now.statuses].filter(({ leaves }) => leaves === "another_day");
  const same: [number, number][] = [];
  if (putOffs.length > 0)
    for (const one of daysOf([...putOffs.map((put) => put.days), ...before.map((put) => put.days ?? [])]))
      for (const other of daysOf([sides.was.days, sides.now.days])) {
        const [held, when] = [dates[one], dates[other]];
        if (held !== undefined && when !== undefined && order(held, when) === "undetermined") same.push([one, other]);
      }
  return {
    basis: { documents: documents.texts, rests, ...sides, earlier: before, same },
    ids: attestations.texts as AttestationId[],
  };
}

/** Whether a reader sees an attestation, by its number. */
type Sees = (by: number) => boolean;

/** What an event rescheduled gives as its date for whoever reads that day as its when, and that day or none as the one it
 *  was put off from. */
export function givenFrom({ same }: Basis, from: number | null, when: number): number | null {
  if (from === UNKNOWN) return UNKNOWN;
  return same.some(([one, other]) => one === from && other === when) ? null : when;
}

/** What one reader reads an event's date as, by the attestations they see: its when, and what it gives (`dateGiven`). */
function readBy(basis: Basis, side: Side, sees: Sees): { readonly when: number | null; readonly given: number | null } {
  const seen = <T extends { readonly by: number }>(items: readonly T[]) => items.find(({ by }) => sees(by));
  const when = seen(side.days)?.day ?? null;
  const last = seen(side.statuses);
  if (last === undefined || last.leaves === "when" || when === null) return { when, given: when };
  if (last.leaves === "nothing") return { when, given: null };
  const lastOf = (after: readonly number[]) => seen(after.flatMap((one) => basis.earlier[one] ?? []));
  let { days } = last;
  for (let one = lastOf(last.after); one !== undefined && one.days !== null; one = lastOf(one.after)) days = one.days;
  return { when, given: givenFrom(basis, seen(days)?.day ?? null, when) };
}

/** Whether an event's date moved: `when`, a day read as its when is now another or none; `given`, what it gives to what is
 *  dated by it (`dateGiven`) is another, a day given where there was none being one too. */
export type Move = { readonly when: boolean; readonly given: boolean };

/** How the date moved for whoever saw and sees these attestations. */
export function moveFor(basis: Basis, saw: Sees, sees: Sees): Move {
  const [before, after] = [readBy(basis, basis.was, saw), readBy(basis, basis.now, sees)];
  return { when: before.when !== null && before.when !== after.when, given: before.given !== after.given };
}

/** Whether it moved for a reader who could read the event before: to one who saw no attestation of it the event was
 *  unknown, and a day it has once they see one is no other day than they read. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function movedForReader(basis: Basis, saw: Sees, sees: Sees): boolean {
  const move = moveFor(basis, saw, sees);
  return move.when || (move.given && basis.was.attested.some(saw));
}
