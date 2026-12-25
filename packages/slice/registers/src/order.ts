// Where a file stands among those of the same data, worked out by one function from all of them; and which of two files
// is the better. Pure.
import { compare, dayRange, parseEdtf, type When } from "@civicsmith/found-civil-time";
import type { FileDate, FileStanding } from "@civicsmith/slice-register-list";

/** A file to be placed: `n` grows with each that is brought in, and `on` is the date it goes by, `null` for none. */
export type Placing = { readonly n: number; readonly on: When | null };

const UTC_SECOND = /\.\d+Z$/;
const isInstant = (when: When): when is string => typeof when === "string";
/** Which of two dates is the later, `null` where that can't be told. Two instants are compared to the millisecond, which
 *  `compare` doesn't read. */
export function laterOf(a: When, b: When): "a" | "b" | null {
  if (isInstant(a) && isInstant(b)) {
    const [one, other] = [Date.parse(a), Date.parse(b)];
    return one === other ? null : one > other ? "a" : "b";
  }
  const second = (when: When): When => (isInstant(when) ? when.replace(UTC_SECOND, "Z") : when);
  const compared = compare(second(a), second(b));
  return compared === "after" ? "a" : compared === "before" ? "b" : null;
}

const DAY = 86_400_000;
/** How finely a date is given, as the time it spans, and when it begins; without an end, as long as there is. */
function spanOf(on: When): { readonly begins: number; readonly spans: number } {
  if (isInstant(on)) return { begins: Date.parse(on), spans: 0 };
  const band =
    on.precision === "edtf"
      ? parseEdtf(on.value)
      : { earliest: on.value.slice(0, 10), latest: on.value.slice(0, 10) };
  const open = { begins: Number.NEGATIVE_INFINITY, spans: Number.POSITIVE_INFINITY };
  if ("refused" in band || band.earliest === null || band.latest === null) return open;
  const days = dayRange(band.earliest, band.latest, on.zone, "2000-01-01T00:00:00Z");
  if ("refused" in days) return open;
  const [from, to] = [Date.parse(days.start), Date.parse(days.end)];
  if (on.precision !== "minute" && on.precision !== "second") return { begins: from, spans: to - from };
  const [hours = 0, minutes = 0, seconds = 0] = on.value.slice(11).split(":").map(Number);
  const into = ((hours * 60 + minutes) * 60 + seconds) * 1000;
  return { begins: from + Math.min(into, DAY), spans: on.precision === "minute" ? 60_000 : 1000 };
}

/** Each file's place, counted from 1, or `null` out of order (`FileOrder`): the finely dated first, of those dated as
 *  finely the one that begins later, of two of one date the first brought in; and each has a place where it can be told
 *  from all placed before it. Those placed stand apart from each other, so one that lies between two neighbors lies
 *  apart from all. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
export function placesOf(files: readonly Placing[]): ReadonlyMap<number, number | null> {
  const dated = files.flatMap(({ n, on }) => (on === null ? [] : [{ n, on, ...spanOf(on) }]));
  dated.sort((a, b) => (a.spans === b.spans ? b.begins - a.begins || a.n - b.n : a.spans < b.spans ? -1 : 1));
  const inOrder: (typeof dated)[number][] = [];
  for (const file of dated) {
    let [low, high] = [0, inOrder.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      const later = laterOf(file.on, (inOrder[middle] as (typeof dated)[number]).on);
      if (later === null) break;
      if (later === "a") low = middle + 1;
      else high = middle;
    }
    if (low === high) inOrder.splice(low, 0, file);
  }
  const places = new Map<number, number | null>(files.map(({ n }) => [n, null]));
  inOrder.forEach(({ n }, at) => {
    places.set(n, at + 1);
  });
  return places;
}

/** The date a file goes by: a member's; of one this program read at its source, when the source gave it; else its own. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
export const goesBy = (dated: FileDate, givenBySource: string | null): When | null =>
  dated.dated === "member" ? dated.on : (givenBySource ?? (dated.dated === "undetermined" ? null : dated.on));

const MORE_FINAL: readonly FileStanding["standing"][] = ["final", "amended"];
const LESS_FINAL: readonly FileStanding["standing"][] = ["partial", "preliminary"];
export type Judged = { readonly standing: FileStanding["standing"]; readonly on: When | null };
/** Whether the first of two files of the same data is the better: by their standings where these tell, else by their
 *  dates, and never where neither does. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export function isBetter(a: Judged, b: Judged): boolean {
  if (MORE_FINAL.includes(a.standing) && LESS_FINAL.includes(b.standing)) return true;
  if (LESS_FINAL.includes(a.standing) && MORE_FINAL.includes(b.standing)) return false;
  return a.on !== null && b.on !== null && laterOf(a.on, b.on) === "a";
}
