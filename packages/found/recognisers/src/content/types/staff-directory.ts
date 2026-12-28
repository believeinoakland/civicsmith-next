// A staff directory: a document whose body is a list of one organization's people or offices with the points at which
// each is reached. Measured on directories and on four documents a naive matcher takes for one: a candidates' contact
// list (many domains), a meeting schedule naming its coordinators (dated rows: a reference to staff read as membership),
// a business directory naming the city's contact, and a roster with no contact points. Three facts decide: density,
// one organization's domain, and no dates in the same number as the contacts. Self-naming raises likely to certain.
// It cannot see a directory without addresses, and on a two-column page an entry's `line` is that line, never a
// pairing guessed across columns. A directory doesn't say whose a telephone number or a street address is, an office's
// or a person's own, so an entry keeps neither. A number written just as a figure is, "612 345 678", is told by its
// column's heading alone, so the rows of a table are gone down with their headings.

import {
  type ContactFinder,
  type ContactPlace,
  contactFinder,
  headingLabel,
  numberSigns,
  type View,
} from "@civicsmith/found-jurisdictions";
import { type TableDown, tableDown } from "@civicsmith/found-redaction";
import type { Assessment, Change, ContentType, Entity, Reading, Signal } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { diffEntities, entity, intactCount } from "../entities.ts";
import { longNumbers, withoutAddresses } from "../long-numbers.ts";
import { allUses, languagePiece, useRegex, type WordNeeds, wordsLacking } from "../vocab.ts";
import { counted, firstLines, flatCount, spend } from "../windows.ts";

/** The fewest distinct addresses at one domain that make contact points a document's body: below every measured
 *  directory (the smallest held 11) and above every measured reference but the schedule, which dates refuse. */
export const DIRECTORY_FLOOR = 5;
/** The share of distinct addresses at the commonest domain: measured directories sit at 0.88 to 1.00 and the
 *  candidates' list, mostly at one free-mail provider, at 0.61. Mail providers are not enumerated, so a list of
 *  unrelated people all at one provider is a named blind spot. */
export const ONE_ORGANISATION = 0.8;
/** The most distinct addresses read from one document; past it the reading says where it stopped. */
export const ENTRIES_MAX = 10_000;
/** The longest `line` an entry carries; a longer line is cut around the address, and the entry says so. */
export const LINE_MAX = 600;
/** How much beside a cut line is read with it, so that no number or address the cut goes through is kept in part. */
const LINE_BESIDE = 120;

// An address found by its `@`, in work linear in the characters walked.
const EMAIL_AT = /\b[A-Za-z0-9][A-Za-z0-9._%+-]*@((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})\b/y;
const LOCAL = /[A-Za-z0-9._%+-]/;
const WORD = /[A-Za-z0-9_]/;
const ALNUM = /[A-Za-z0-9]/;
const PHONE = /(?:\(\d{3}\)\s?|\b\d{3}[-.\s])?\b\d{3}[-.]\d{4}\b/g;
// A date as a schedule prints it, a month named in the view's language with its day, or three numbers; a bare `08/23`
// revision stamp is not one.
const dateIn = (view: View): RegExp =>
  new RegExp(
    `\\b(?:${languagePiece(view, "months")}|${languagePiece(view, "month_abbreviations")})\\.?\\s+\\d{1,2}\\b|\\b\\d{1,2}\\/\\d{1,2}\\/\\d{2,4}\\b`,
    "gi",
  );

function emailAt(
  raw: string,
  p: number,
  from: number,
): { start: number; end: number; address: string; domain: string } | null {
  let r0 = p;
  while (r0 > from && LOCAL.test(raw[r0 - 1] ?? "")) r0--;
  let s = r0;
  for (; s < p; s++) {
    if (!ALNUM.test(raw[s] ?? "")) continue;
    if (s === 0 || !WORD.test(raw[s - 1] ?? "")) break;
  }
  if (s >= p) return null;
  EMAIL_AT.lastIndex = s;
  const m = EMAIL_AT.exec(raw);
  if (!m) return null;
  return { start: s, end: s + m[0].length, address: m[0], domain: m[1] ?? "" };
}

interface Address {
  readonly address: string;
  readonly domain: string;
  readonly offset: number;
}

// The distinct addresses, case-folded, as far as the ENTRIES_MAX'th; `read` is how far the text was read.
function addresses(raw: string): {
  all: Address[];
  domain: string | null;
  atDomain: number;
  read: number;
  cut: boolean;
} {
  spend(raw.length);
  const all = new Map<string, Address>();
  let read = raw.length;
  let cut = false;
  for (let from = 0, p = raw.indexOf("@"); p >= 0; p = raw.indexOf("@", from)) {
    const m = emailAt(raw, p, from);
    if (!m) {
      from = p + 1;
      continue;
    }
    from = m.end;
    const a = m.address.toLowerCase().replace(/\.+$/, "");
    if (all.has(a)) continue;
    if (all.size >= ENTRIES_MAX) {
      read = m.start;
      cut = true;
      break;
    }
    all.set(a, { address: a, domain: m.domain.toLowerCase().replace(/\.+$/, ""), offset: m.start });
  }
  const byDomain = new Map<string, number>();
  for (const x of all.values()) byDomain.set(x.domain, (byDomain.get(x.domain) ?? 0) + 1);
  let domain: string | null = null;
  let atDomain = 0;
  for (const [d, n] of byDomain)
    if (n > atDomain) {
      domain = d;
      atDomain = n;
    }
  return { all: [...all.values()], domain, atDomain, read, cut };
}

/** The fewest cells of a row that are taken for another table's headings, but where its table has fewer. */
const HEADINGS = 3;
/** The most cells after its first that one number is written over. */
const SPLIT_MAX = 4;

/** A cell of a line: where it stands, and the headings over it, each as it is put before the cell. */
interface Cell {
  readonly from: number;
  readonly to: number;
  readonly leads: readonly string[];
}

/** Goes down the lines of a text once, those whose cells tabs part being the rows of a table. The name of a department
 *  between its rows ends none; where a row without a figure or an address, and no narrower than the table, follows such a
 *  line, it is the headings of another. */
class Rows {
  readonly #raw: string;
  #table: TableDown = tableDown();
  #next = 0;
  #widest = 0;
  #isParted = false;
  constructor(raw: string) {
    this.#raw = raw;
  }
  /** The cells of the line that begins there, none of a line that is no row. Lines are asked for in their order. */
  at(start: number): readonly Cell[] {
    let cells: readonly Cell[] = [];
    while (this.#next <= start) {
      const nl = this.#raw.indexOf("\n", this.#next);
      const end = nl < 0 ? this.#raw.length : nl;
      cells = this.#cells(this.#next, end);
      this.#next = end + 1;
    }
    return cells;
  }
  #cells(start: number, end: number): readonly Cell[] {
    spend(end - start);
    const texts = this.#raw.slice(start, end).split("\t");
    if (texts.length === 1) {
      this.#isParted ||= /\S/.test(texts[0] ?? "");
      return [];
    }
    const filled = texts.flatMap((text, column) => (/\S/.test(text) ? [[column, text] as const] : []));
    const heads = filled.length >= Math.min(HEADINGS, this.#widest) && filled.every(([, text]) => !/[\d@]/.test(text));
    if (this.#isParted && heads) {
      this.#table = tableDown();
      this.#widest = 0;
    }
    this.#isParted = false;
    this.#widest = Math.max(this.#widest, filled.length);
    const beside = this.#table.next(filled);
    let from = start;
    return texts.map((text, column) => {
      const leads = (beside.get(column)?.column ?? []).map(headingLabel).filter((lead) => lead !== "");
      const cell = { from, to: from + text.length, leads };
      from = cell.to + 1;
      return cell;
    });
  }
}

/** Where the last cell ends that a number begun in a cell goes on over: those right after it that hold digits alone and
 *  stand under no other heading. */
function splitOver(raw: string, cells: readonly Cell[], first: number): number {
  const digits = { test: (cell: string) => /^\s*[\d()+-]{1,6}\s*$/.test(numberSigns(cell)) };
  const { from, to, leads } = cells[first] as Cell;
  let last = to;
  if (!digits.test(raw.slice(from, to))) return last;
  for (const next of cells.slice(first + 1, first + 1 + SPLIT_MAX)) {
    const isSame = next.leads.every((lead) => leads.includes(lead));
    if (!isSame || !digits.test(raw.slice(next.from, next.to))) break;
    last = next.to;
  }
  return last;
}

/** A stretch of the text as an entry carries it, its spaces made one: with no telephone number and no street address,
 *  and which of them it held. A cell of `cells` is searched after each heading over it too. A number long enough to be a
 *  telephone's goes even where nothing says what it is, and isn't told as one. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function lineOf(raw: string, from: number, to: number, finder: ContactFinder, cells: readonly Cell[]) {
  const start = Math.max(0, from - LINE_BESIDE);
  const end = to + LINE_BESIDE;
  const seen = raw.slice(start, end);
  spend(seen.length);
  const found: { from: number; to: number; is: ContactPlace["is"] | null }[] = [...finder.in(seen)];
  for (const long of longNumbers(seen)) found.push({ ...long, is: null });
  // The first cell that reaches into the stretch, since a line may hold as many cells as entries.
  let low = 0;
  for (let high = cells.length; low < high; ) {
    const middle = (low + high) >> 1;
    if ((cells[middle] as Cell).to < start) low = middle + 1;
    else high = middle;
  }
  // An address under "Phone / E-mail" is no number, whatever figures it begins with.
  const read = withoutAddresses(seen).replaceAll("~", " ");
  for (let cell = cells[low]; cell !== undefined && cell.from < end; cell = cells[++low]) {
    if (cell.leads.length === 0) continue;
    const base = Math.max(cell.from, start) - start;
    const upTo = (to: number) => read.slice(base, Math.min(to, end) - start);
    const words = [upTo(cell.to)];
    const split = splitOver(raw, cells, low);
    if (split > cell.to) words.push(upTo(split).replace(/\t/g, " "));
    for (const lead of cell.leads)
      for (const one of words.flatMap((text) => (/\d/.test(text) ? finder.in(lead + text) : [])))
        if (one.is === "phone" && one.to > lead.length) {
          const at = base - lead.length;
          found.push({ from: at + Math.max(lead.length, one.from), to: at + one.to, is: one.is });
        }
  }
  const left = found
    .filter((one) => start + one.to > from && start + one.from < to)
    .sort((a, b) => a.from - b.from || b.to - a.to);
  let line = "";
  let at = from - start;
  for (const one of left) {
    line += seen.slice(at, Math.max(at, one.from));
    at = Math.max(at, one.to);
  }
  line += seen.slice(at, Math.max(at, to - start));
  return { line: line.replace(/\s+/g, " ").trim(), leftOut: left.flatMap(({ is }) => is ?? []) };
}

// The title line, when the document names itself as this kind in its first five lines.
// The words are the jurisdiction's `directory_words`; with none, no title is read.
const titleLine = (view: View, raw: string): string | null => {
  const self = useRegex(view, "directory_words", "self_naming");
  return self ? (firstLines(raw, 5).find((l) => self.test(l)) ?? null) : null;
};

// What it reads by: its self-naming words and its language (a schedule's dates). Lacking any of it, it answers its code
// and reads nothing.
const NEEDS: WordNeeds = { keys: { directory_words: allUses("directory_words") }, language: true };

export const staffDirectory: ContentType = counted({
  key: "staff_directory",
  version: 3,
  watching: "membership",
  detect(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { match: false, confidence: "none", why: lacking };
    const raw = String(ctx.text ?? "");
    const { all, domain, atDomain, read, cut } = addresses(raw);
    // Density at one organization's domain is the deciding leg: nothing else makes a directory.
    if (atDomain < DIRECTORY_FLOOR || atDomain / all.length < ONE_ORGANISATION)
      return { match: false, confidence: "none" };
    const signals: Signal[] = [
      {
        code: cut ? "addresses_at_one_domain_cut" : "addresses_at_one_domain",
        count: atDomain,
        ...(domain !== null ? { text: domain } : {}),
      },
    ];
    const seen = cut ? raw.slice(0, read) : raw;
    // A schedule names its contacts; its rows are changes.
    const floor = Math.max(3, atDomain / 2);
    if (flatCount(seen, dateIn(ctx.view), Math.ceil(floor)) >= floor) return { match: false, confidence: "none" };
    spend(seen.length);
    const phones = new Set<string>();
    for (const p of seen.matchAll(PHONE)) {
      if (phones.size >= ENTRIES_MAX) break;
      phones.add(p[0].replace(/\D/g, ""));
    }
    if (phones.size) signals.push({ code: "phone_numbers", count: phones.size });
    const title = titleLine(ctx.view, raw);
    if (title) {
      signals.push({ code: "self_titled", text: title.slice(0, 80) });
      return { match: true, confidence: "certain", signals };
    }
    return { match: true, confidence: "likely", signals };
  },
  // One entry per distinct address, keyed by the bare address: an identifier the document assigns and stable across
  // revisions, where a person's name is not.
  parse(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { entities: [], why: lacking };
    const raw = String(ctx.text ?? "");
    const { all, domain, atDomain, read, cut } = addresses(raw);
    const entities: Entity[] = [];
    const finder = contactFinder(ctx.view);
    const leftBehind = new Set<ContactPlace["is"]>();
    let lineAt = -1;
    let lineEndAt = -1;
    const rows = new Rows(raw);
    let cells: readonly Cell[] = [];
    for (const a of all) {
      if (a.offset > lineEndAt || a.offset < lineAt) {
        lineAt = raw.lastIndexOf("\n", a.offset) + 1;
        const nl = raw.indexOf("\n", a.offset);
        lineEndAt = nl < 0 ? raw.length : nl;
        cells = rows.at(lineAt);
      }
      // A line longer than LINE_MAX is cut around the address, so many addresses on one line are not as many copies.
      const long = lineEndAt - lineAt > LINE_MAX;
      const ws = long ? Math.max(lineAt, Math.min(a.offset - LINE_MAX / 2, lineEndAt - LINE_MAX)) : lineAt;
      const { line, leftOut } = lineOf(raw, ws, long ? ws + LINE_MAX : lineEndAt, finder, cells);
      for (const is of leftOut) leftBehind.add(is);
      entities.push(
        entity(
          a.address,
          "contact",
          line.slice(0, 160) || a.address,
          {
            address: a.address,
            organisation: a.domain === domain,
            line,
            ...(long ? { line_cut: true, line_length: lineEndAt - lineAt } : {}),
          },
          ctx.locate(a.offset),
        ),
      );
    }
    const title = titleLine(ctx.view, raw);
    return {
      entities,
      domain,
      entries: atDomain,
      ...(cut
        ? { entriesCut: true, entriesLimit: ENTRIES_MAX, readTo: read, chars: raw.length, entriesWhy: "entries_cut" }
        : {}),
      title,
      titleWhy: title ? null : "no_title_line",
      ...(leftBehind.size ? { leftOut: [...leftBehind].sort() } : {}),
      alsoSatisfies: ctx.alsoSatisfies(),
      at: ctx.at,
    };
  },
  assess(a: Reading, b: Reading): Assessment {
    if (!a.entities.length || !b.entities.length)
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "directory_unread" };
    const d = diffEntities(a.entities, b.entities);
    const changes: Change[] = [];
    for (const e of d.gone) changes.push(change("item_pulled", { key: e.key, label: e.label }));
    for (const e of d.appeared) changes.push(change("item_added", { key: e.key, label: e.label }));
    for (const x of d.altered)
      changes.push(change("item_changed", { key: x.entity.key, label: x.entity.label, moved: x.moved }));
    const sorted = bySeverity(changes);
    const intact = intactCount(a.entities, b.entities);
    return {
      meaningful: isMeaningful(sorted),
      significance: worstSignificance(sorted),
      changes: sorted,
      confirmed: intact ? { entries: b.entities.length, intact } : null,
      why: sorted.length ? "directory_changes" : "directory_unchanged",
    };
  },
});
