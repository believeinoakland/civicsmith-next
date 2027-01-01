// The lines of a PDF's page, for a member who means one of them and not the whole page: where each stands, marking one or
// several that follow each other, by the words selected or by pressing, and the page drawn around them.

import {
  type Ask,
  each,
  layout,
  look,
  type PassageShown,
  type Phrase,
  press,
  said,
  state,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { quoteOf } from "./citing.ts";
import { OPS } from "./ops.ts";
import { pageOf, sentences } from "./parts.ts";
import type { Chosen, DocumentView, LineRange, LinesMeant, Reads, Words } from "./seen.ts";

type Unit = Words["items"][number];
type Rect = readonly [number, number, number, number];
/** The most lines one answer gives (`ACQUISITION_PAGE_MAX` of `intake/text`). */
const LINES = 200;
/** The most places of the same words that a member is asked to choose from. */
const AMONG = 8;

/** Asks the words read, and with them where the lines of their page stand: of a document with pages alone. A page with
 *  more lines than one answer gives has the next of them too. */
export const withLines = (document: string, words: Ask<Words>, page: number | null): Ask<Reads["lines"]> =>
  each(words, ({ items }) => {
    const [first] = items;
    const at = page ?? (first === undefined ? null : pageOf(first.place));
    if (at === null || first?.place.kind !== "pdf-page") return [];
    const from = (after: string | null) => look(OPS.linesOf, { document, of: { page: at }, after, limit: LINES });
    return [each(from(null), ({ next }) => (next === null ? [] : [from(next)]))];
  });

/** A line of a page: which of the page's, as its line ends part its words, blank ones counted; and its rectangle. */
type Line = { readonly row: number; readonly rect: Rect };
/** A page whose lines can be marked: its unit, its words line by line, the lines whose place is known, in order, and
 *  whether these are all of them. */
export type PageLines = {
  readonly unit: Unit;
  readonly rows: readonly string[];
  readonly lines: readonly Line[];
  readonly isAll: boolean;
};
const isBlank = (text: string): boolean => text.trim() === "";
const plain = (text: string): string => text.replace(/\s+/gu, "");

/** The lines of a page as they stand in its words; `null` where those read are not of these words, as while another
 *  reading lands, or where nobody knows where they stand. */
export function linesIn(unit: Unit, read: NonNullable<LinesRead>): PageLines | null {
  const { given, each: further } = read;
  const [more] = further;
  const items = [...given.items, ...(more?.is === "read" ? more.value.items : [])];
  const isAll = given.next === null || (more?.is === "read" && more.value.next === null);
  const rows = unit.text.split("\n");
  const written = rows.flatMap((text, row) => (isBlank(text) ? [] : [{ text, row }]));
  // A page that an engine read may begin with words of its own, which are none of the engine's lines.
  const before = isAll ? written.length - items.length : 0;
  const lines = items.flatMap(({ text, source }, at): Line[] => {
    const here = written[at + before];
    const isIts = here !== undefined && plain(here.text) === plain(text) && source.space === "user";
    return isIts ? [{ row: here.row, rect: source.rect as unknown as Rect }] : [];
  });
  return items.length === 0 || lines.length !== items.length ? null : { unit, rows, lines, isAll };
}
type LinesRead = Extract<Reads["lines"]["each"][number], { readonly is: "read" }>["value"] | undefined;

// ---- which lines are meant ----

const SPARE = 1 / 4;
/** How a line stands to a rectangle, by the measure by which its words are then given (`standsIn` of `intake/text`). */
function standing([left, bottom, right, top]: Rect, at: Rect): "in" | "across" | "out" {
  const spare = SPARE * Math.min(right - left, top - bottom);
  const [a, b, c, d] = [left + spare, bottom + spare, right - spare, top - spare];
  if (a >= at[0] && b >= at[1] && c <= at[2] && d <= at[3]) return "in";
  return a < at[2] && at[0] < c && b < at[3] && at[1] < d ? "across" : "out";
}
const around = (lines: readonly Line[]): Rect => [
  Math.min(...lines.map(({ rect }) => rect[0])),
  Math.min(...lines.map(({ rect }) => rect[1])),
  Math.max(...lines.map(({ rect }) => rect[2])),
  Math.max(...lines.map(({ rect }) => rect[3])),
];
/** The lines that the rectangle around some of them holds: these, and any painted over them or within; `null` where that
 *  takes in others that don't follow them, or cuts through one, so that they can't be cited by themselves. */
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
function heldBy(
  { lines }: PageLines,
  [first, last]: LineRange,
): { readonly range: LineRange; readonly rect: Rect } | null {
  let [from, to] = [first, last];
  for (;;) {
    const rect = around(lines.slice(from, to + 1));
    const stands = lines.map((one) => standing(one.rect, rect));
    if (stands.includes("across")) return null;
    const [low, high] = [stands.indexOf("in"), stands.lastIndexOf("in")];
    if (stands.slice(low, high + 1).some((how) => how !== "in")) return null;
    if (low === from && high === to) return { range: [from, to], rect };
    [from, to] = [Math.min(low, from), Math.max(high, to)];
  }
}

/** What the member chose, as the page remembers it. */
type Chose = { readonly passage: Chosen; readonly lines: LinesMeant | null };
const whole = (unit: Unit, text: string): Chosen => ({
  key: `unit-${unit.unit}`,
  place: unit.place,
  text,
  own: unit.text,
});
/** Some lines of a page marked; or, where they can't be by themselves, the page, and that they can't. */
function marking(page: PageLines, range: LineRange): Chose {
  const { unit, rows, lines } = page;
  const held = heldBy(page, range);
  if (held === null) {
    const passage = whole(unit, unit.text);
    return { passage, lines: { on: passage.key, at: null, among: [], why: "apart" } };
  }
  const [first, last] = held.range;
  const text = rows.slice(lines[first]?.row, (lines[last]?.row ?? 0) + 1).join("\n");
  const key = `lines-${unit.unit}-${first}-${last}`;
  const { ref } = unit.place;
  const place = { kind: "pdf-page", ref, page: pageOf(unit.place) ?? 0, rect: held.rect, space: "user" } as const;
  return { passage: { key, place, text, own: text }, lines: { on: key, at: held.range, among: [], why: null } };
}

/** The lines that hold some words, each stretch of them once; `isLost` says that the words stand also, or only, where no
 *  line's place is known. */
function holding(
  { rows, lines }: PageLines,
  words: string,
): { readonly found: readonly LineRange[]; readonly isLost: boolean } {
  const sought = plain(words);
  const rowOf: number[] = [];
  let text = "";
  for (const [row, one] of rows.entries()) {
    const its = plain(one);
    text += its;
    for (let n = 0; n < its.length; n++) rowOf.push(row);
  }
  const found = new Map<string, LineRange>();
  let isLost = sought === "";
  for (let at = sought === "" ? -1 : text.indexOf(sought); at >= 0; at = text.indexOf(sought, at + 1)) {
    const [from, to] = [at, at + sought.length - 1].map((one) => lines.findIndex(({ row }) => row === rowOf[one]));
    if (from === undefined || to === undefined || from < 0 || to < 0) isLost = true;
    else found.set(`${from}-${to}`, [from, to]);
  }
  return { found: [...found.values()], isLost };
}

/** What a member means who selected these words on the page: the line or lines that hold them; the page, where nothing
 *  says which lines those are, with the lines to choose from where the words stand in several. */
// canon:a91wgz — Document
export function meant(page: PageLines, words: string): Chose {
  const passage = whole(page.unit, page.unit.text);
  const { found, isLost } = holding(page, words);
  const [only, ...others] = found;
  if (only === undefined)
    return { passage, lines: isLost ? { on: passage.key, at: null, among: [], why: "apart" } : null };
  if (others.length === 0 && !isLost) return marking(page, only);
  const isMany = found.length > AMONG;
  return { passage, lines: { on: passage.key, at: null, among: isMany ? [] : found, why: isMany ? "many" : "which" } };
}

/** Which lines of the page before the member are marked, `null` for none of them. */
export function markedOn({ memory: { passage, lines } }: DocumentView, page: PageLines | null): LineRange | null {
  if (page === null || lines === null || lines.at === null || lines.on !== passage?.key) return null;
  const [first, last] = lines.at;
  const isHere = lines.on === `lines-${page.unit.unit}-${first}-${last}`;
  return isHere && last < page.lines.length ? lines.at : null;
}

/** The page's words as they are drawn: what stands before the lines marked, these, and what comes after. */
export function parted(page: PageLines, [first, last]: LineRange, over: PassageShown["over"]): readonly PassageShown[] {
  const { unit, rows, lines } = page;
  const [from, to] = [lines[first]?.row ?? 0, (lines[last]?.row ?? 0) + 1];
  const said = over === undefined ? {} : { over };
  const parts = [
    { key: `before-${unit.unit}`, text: rows.slice(0, from).join("\n") },
    { key: `lines-${unit.unit}-${first}-${last}`, text: rows.slice(from, to).join("\n") },
    { key: `after-${unit.unit}`, text: rows.slice(to).join("\n") },
  ].filter(({ key, text }) => key.startsWith("lines-") || !isBlank(text));
  return parts.map((one, at) => ({ ...one, ...(at === 0 && said) }));
}

// ---- by pressing ----

/** The ways from the page to some lines of it, and from these to others, by keyboard and by touch as well. */
// canon:zngj89 — Anything explained on hover is also reachable by keyboard and by touch
export function lineWays(view: DocumentView): View | null {
  const { memory, readings, remember, offers } = view;
  const { passage, lines: chosen } = memory;
  if (passage === null || readings.words.is !== "read" || readings.lines.is !== "read") return null;
  const unit = readings.words.value.items.find(
    (one) => passage.key === `unit-${one.unit}` || passage.key.startsWith(`lines-${one.unit}-`),
  );
  const [read] = readings.lines.value.each;
  if (unit === undefined || read === undefined || unit.text.split("\n").filter((one) => !isBlank(one)).length < 2)
    return null;
  return state(read, (of) => {
    const page = linesIn(unit, of);
    if (page === null)
      return layout(
        "small",
        sentences(
          said("screen.document.lines-untold"),
          // Lines given on their picture stand where nobody can tell on the page; reading again would only tell of a page
          // that an engine read before such places were told, and nothing here says which it is.
          of.given.items.length === 0 && offers(OPS.readAgain) ? said("screen.document.lines-read-again") : null,
        ),
      );
    const at = markedOn(view, page);
    const why = chosen?.on === passage.key ? chosen.why : null;
    const way = (label: Phrase, range: LineRange, key: string): View =>
      press({
        key,
        label,
        means: "screen.document.lines-means",
        tone: "quiet",
        does: () => remember(marking(page, range)),
      });
    if (at === null)
      return together(
        why === null ? null : layout("small", said(WHY[why])),
        layout(
          "acts",
          ...(why === "which" ? (chosen?.among ?? []) : []).map((range) => {
            const words = page.rows.slice(page.lines[range[0]]?.row, (page.lines[range[1]]?.row ?? 0) + 1).join(" ");
            return way(
              { key: "screen.document.lines-these", values: { words: quoteOf(words) } },
              range,
              `among-${range.join("-")}`,
            );
          }),
          way("screen.document.lines-some", [0, 0], "lines-some"),
        ),
      );
    const [first, last] = at;
    const end = page.lines.length - 1;
    const ways: readonly (readonly [Phrase, LineRange | null])[] = [
      ["screen.document.lines-before", first > 0 ? [first - 1, last - 1] : null],
      ["screen.document.lines-after", last < end ? [first + 1, last + 1] : null],
      ["screen.document.lines-more", last < end ? [first, last + 1] : null],
      ["screen.document.lines-less", last > first ? [first, last - 1] : null],
    ];
    return together(
      layout(
        "acts",
        ...ways.map(([label, range], n) => {
          const held = range === null ? null : heldBy(page, range);
          const isOther = held !== null && held.range.join() !== at.join();
          return range !== null && isOther ? way(label, range, `lines-${n}`) : null;
        }),
      ),
      last < end && heldBy(page, [first, last + 1]) === null
        ? layout("small", said("screen.document.lines-next-apart"))
        : null,
      last === end && !page.isAll ? layout("small", said("screen.document.lines-no-further")) : null,
    );
  });
}
const WHY = {
  which: "screen.document.lines-which",
  many: "screen.document.lines-many",
  apart: "screen.document.lines-apart",
} as const satisfies Record<NonNullable<LinesMeant["why"]>, Phrase>;
