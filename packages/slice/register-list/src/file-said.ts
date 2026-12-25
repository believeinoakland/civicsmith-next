// What a register's file says of itself: the period it covers, its own date and its standing, read from its headings,
// its names and its address alone. Nothing is taken from its rows, and what can be read two ways is not told.

import type { FigureStanding } from "@civicsmith/found-calc";
import { governingZone, languageWords, type View } from "@civicsmith/found-jurisdictions";
import type { InformationId } from "@civicsmith/intake-capture";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { teamTime } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { agreed, agreedDay, agreedPeriod, datesReader, type OneOf } from "./period-words.ts";
import { State } from "./state.ts";
import { headingForm } from "./values.ts";

type From = "headings" | "name" | "address";
type Source<T> = { readonly from: From; readonly says: OneOf<T> };

/** The one thing its sources state, with where it stands first; `null` where none does or it can't be told one way. */
function told<T>(sources: readonly Source<T>[], agree: (all: readonly OneOf<T>[]) => OneOf<T>) {
  const one = agree(sources.map(({ says }) => says));
  if (one === null || one === "unsure") return null;
  const from = sources.find(({ says }) => says === one)?.from;
  return from === undefined ? null : { ...one, from };
}

// ---- standing ----

/** The words of a file's source for how final its figures are, by the language they are of. */
const STANDINGS: Readonly<Record<string, Readonly<Record<string, FigureStanding>>>> = {
  en: {
    partial: "partial",
    preliminary: "preliminary",
    prelim: "preliminary",
    provisional: "preliminary",
    final: "final",
    amended: "amended",
    revised: "amended",
  },
};
/** Words that turn the one after or beside them round, so that a text holding one is told of no standing. */
const TURNING = new Set(["not", "non", "un", "semi", "pre", "unofficial", "until", "before"]);
const isSame = (a: FigureStanding, b: FigureStanding): boolean => a === b;
const agreedStanding = (all: readonly OneOf<FigureStanding>[]) => agreed(all, isSame);
/** Reads a text for a standing. A source says it in its own words, and undetermined is what stays where it says none. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function standingReader(view: View): (text: string) => OneOf<FigureStanding> {
  const held = languageWords(view);
  const known = held.ok ? (STANDINGS[held.words.language] ?? {}) : {};
  return (text) => {
    const words = text.match(/\p{L}+/gu) ?? [];
    const said = words.flatMap((word) => {
      const is = Object.hasOwn(known, word.toLowerCase()) ? known[word.toLowerCase()] : undefined;
      return is === undefined ? [] : [{ is, words: word }];
    });
    if (said.length > 0 && words.some((word) => TURNING.has(word.toLowerCase()))) return "unsure";
    return agreedStanding(said);
  };
}

// ---- the texts that are read ----

/** What all columns of amounts say alike by their headings. A year or a word in one other heading is that column's
 *  own, such as the census a tract is of, and so is one that a single column of amounts has and the next has not. */
function byHeadings<T>(
  read: C.RegisterRead,
  headings: readonly string[],
  reads: (heading: string) => OneOf<T>,
  agree: (all: readonly OneOf<T>[]) => OneOf<T>,
): OneOf<T> {
  const amounts = new Set(
    read.columns.flatMap((column) =>
      column.keeps && column.role.holds === "amount" ? [headingForm(column.heading)] : [],
    ),
  );
  const says = headings.filter((heading) => amounts.has(headingForm(heading))).map(reads);
  return says.includes(null) ? null : agree(says);
}
/** What each text that is read says, in the order in which the first that says it is named. */
const sources = <T>(
  read: C.RegisterRead,
  headings: readonly string[],
  names: readonly string[],
  path: string | null,
  reads: (text: string) => OneOf<T>,
  agree: (all: readonly OneOf<T>[]) => OneOf<T>,
): readonly Source<T>[] => [
  { from: "headings", says: byHeadings(read, headings, reads, agree) },
  ...names.map((name) => ({ from: "name" as const, says: reads(name) })),
  ...(path === null ? [] : [{ from: "address" as const, says: reads(path) }]),
];
/** An address without its scheme and host, as a person reads it. */
function pathOf(address: string): string {
  let path = address.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/?#]*/i, "").replace(/#.*$/, "");
  try {
    path = decodeURIComponent(path);
  } catch {
    // A mark that is no character stays as it is written.
  }
  return path;
}
const isText = (value: string | null | undefined): value is string => typeof value === "string" && value !== "";

export const fileSaid: typeof C.fileSaid = (list, ctx, read, part, file) => {
  const state = State.of(list);
  const view = state.given.view();
  const headings = file.told?.headings ?? [];
  const names = [
    file.told?.inside,
    file.name,
    read.files.find((one) => one.part === part)?.name,
    read.files.find((one) => one.part === part)?.inside,
  ].filter(isText);
  const path = file.address === null ? null : pathOf(file.address);
  const datesIn = datesReader(view);
  const period = told(
    sources(read, headings, names, path, (one) => datesIn(one).period, agreedPeriod),
    agreedPeriod,
  );
  const day = told(
    sources(read, headings, names, path, (one) => datesIn(one).day, agreedDay),
    agreedDay,
  );
  return {
    covers:
      period === null
        ? null
        : { covers: { covers: "period", period: period.is }, from: period.from, words: period.words },
    dated: datedBy(state, ctx, view, day, file),
    standing: standingOf(view, read, headings, names, path),
  };
};

function standingOf(
  view: View,
  read: C.RegisterRead,
  headings: readonly string[],
  names: readonly string[],
  path: string | null,
): C.FileStanding {
  const reads = standingReader(view);
  // Of an address, the file's own name and what is asked of it speak of the file; its folders are the site's.
  const last = path === null ? null : path.slice(path.replace(/\?.*$/, "").lastIndexOf("/") + 1);
  const found = told(sources(read, headings, names, last, reads, agreedStanding), agreedStanding);
  if (found === null) return { standing: "undetermined", words: null, passage: null, by: null };
  return { standing: found.is, words: found.words, passage: { in: found.from }, by: null };
}

// ---- the file's own date ----

/** The first that is known: the day the file states, the day its document states it was published, when its source says
 *  it was last changed, and when the source gave it. A day still to come is no file's date. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
// canon:8ghvb1 — Undetermined is a first-class answer
function datedBy(
  state: State,
  ctx: CallContext,
  view: View,
  day: { readonly is: string; readonly words: string } | null,
  file: { readonly document: InformationId | null; readonly changed: string | null; readonly served: Instant | null },
): C.FileDate {
  // A day has begun somewhere up to fourteen hours before it does in UTC.
  const now = state.given.clock.now();
  const today = new Date(now + 14 * 3_600_000).toISOString().slice(0, 10);
  if (day !== null && day.is <= today) {
    const zone = governingZone(view.profiles, null) ?? "UTC";
    return { dated: "stated", on: { value: day.is, precision: "day", zone }, words: day.words };
  }
  const published = file.document === null ? [] : publishedOn(state, ctx, file.document);
  const [on] = published;
  if (on !== undefined && published.every(({ value }) => value === on.value))
    return { dated: "stated", on, words: null };
  const changed = file.changed === null ? null : changedAt(file.changed, now);
  if (changed !== null) return { dated: "changed", on: changed };
  return file.served === null ? { dated: "undetermined" } : { dated: "served", on: file.served };
}
const publishedOn = (state: State, ctx: CallContext, document: InformationId) =>
  teamTime(state.given.time, ctx).document(document)?.published ?? [];
/** A source's own statement of when a file changed, as HTTP writes it or as an instant; `null` for any other text, and
 *  for one still to come. */
function changedAt(written: string, now: number): Instant | null {
  const isKnown =
    /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(written) ||
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(written);
  const at = isKnown ? Date.parse(written) : Number.NaN;
  return Number.isNaN(at) || at > now ? null : instantAt(at, "second");
}
