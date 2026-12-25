// What a register's file says of itself: the period it covers, its own date and its standing, read from its headings,
// its names and its address alone. Nothing is taken from its rows, and what can be read two ways is not told.

import { governingZone, type View } from "@civicsmith/found-jurisdictions";
import type { InformationId } from "@civicsmith/intake-capture";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { teamTime } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { agreedDay, agreedPeriod, agreedStanding, type OneOf, type Says, saysReader } from "./period-words.ts";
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
/** The texts of an address without its scheme and host, as a person reads them: its path, and each thing asked of it. */
function textsOf(address: string): readonly [path: string, ...asked: string[]] {
  const bare = address.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/?#]*/i, "").replace(/#.*$/, "");
  const [path = "", ...query] = bare.split("?");
  const asked = query.join("?").split("&");
  return [readable(path), ...asked.map((one) => readable(one.replaceAll("+", " ")))];
}
function readable(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    // A mark that is no character stays as it is written.
    return text;
  }
}
const isText = (value: string | null | undefined): value is string => typeof value === "string" && value !== "";

export const fileSaid: typeof C.fileSaid = (list, ctx, read, part, file) => {
  const state = State.of(list);
  const { view, words } = state.now();
  const says = saysReader(view, words);
  const headings = file.told?.headings ?? [];
  // What a member calls a part of a register they named is their word and not the source's.
  const listed = read.listed === "profiles" ? read.files.find((one) => one.part === part) : undefined;
  const names = [file.told?.inside, file.name, listed?.name, listed?.inside].filter(isText);
  const [path, ...asked] = file.address === null ? [""] : textsOf(file.address);
  /** What every text says of one thing, in the order in which the first that says it is named. */
  const from = <T>(take: (says: Says) => OneOf<T>, agree: (all: readonly OneOf<T>[]) => OneOf<T>, address: string) =>
    told<T>(
      [
        { from: "headings", says: byHeadings(read, headings, (one) => take(says(one)), agree) },
        ...names.map((name) => ({ from: "name" as const, says: take(says(name, true)) })),
        ...[address, ...asked].map((one) => ({ from: "address" as const, says: take(says(one)) })),
      ],
      agree,
    );
  const period = from((one) => one.period, agreedPeriod, path);
  const day = from((one) => one.day, agreedDay, path);
  // Of an address, the file's own name and what is asked of it speak of the file; its folders are the site's.
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  const standing = from((one) => one.standing, agreedStanding, path.slice(path.lastIndexOf("/") + 1));
  return {
    covers:
      period === null
        ? null
        : { covers: { covers: "period", period: period.is }, from: period.from, words: period.words },
    dated: datedBy(state, ctx, view, day, file),
    standing:
      standing === null
        ? { standing: "undetermined", words: null, passage: null, by: null }
        : { standing: standing.is, words: standing.words, passage: { in: standing.from }, by: null },
  };
};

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
