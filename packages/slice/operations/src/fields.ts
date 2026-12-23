// What is wrong with what a member writes in a request or a sweep, field by field. Pure.
import { type FormatKey, formatRows } from "@civicsmith/found-formats";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { FieldFault, FieldFinding, RequestFields, SweepFields } from "../contract.ts";
import { isUnder, keyOf } from "./address.ts";
import { termOf } from "./term.ts";
import { STANDING_LIMITS as MOST, said } from "./values.ts";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const REQUEST_CADENCES = ["hourly", "daily", "weekly", "monthly", "once"];
const SWEEP_CADENCES = ["daily", "weekly", "monthly"];
export const PAGES_AS = ["as_served", "as_seen"];
export const ARCHIVE_SAVES = ["ask", "declined", "team_setting"];
const FORMATS: ReadonlySet<string> = new Set(formatRows.map(({ format }): FormatKey => format));

/** Gathers what is wrong, each check answering what it read where nothing was. */
class Faults {
  readonly found: FieldFinding[] = [];

  add(field: string, fault: FieldFault, at: number | null = null): null {
    this.found.push({ field, at, fault });
    return null;
  }

  /** An object with the keys given and no other. */
  object(field: string, value: unknown, keys: readonly string[]): Loose | null {
    if (!isObject(value)) return this.add(field, "malformed");
    for (const key of Object.keys(value)) if (!keys.includes(key)) this.add(field === "" ? key : field, "malformed");
    return value;
  }

  word(field: string, value: unknown, words: readonly string[]): void {
    if (typeof value !== "string" || !words.includes(value)) this.add(field, "malformed");
  }

  line(field: string, value: unknown, most: number, at: number | null = null): string | null {
    if (typeof value !== "string") return this.add(field, "malformed", at);
    if (/[\n\r\u2028\u2029]/.test(value)) return this.add(field, "blank_or_lines", at);
    return this.text(field, value, most, at);
  }

  text(field: string, value: string, most: number, at: number | null = null): string | null {
    if (value.length > most) return this.add(field, "out_of_bounds", at);
    return said(value, most) ? value : this.add(field, "blank_or_lines", at);
  }

  list(field: string, value: unknown, least: number, most: number): readonly unknown[] {
    if (!Array.isArray(value)) this.add(field, "malformed");
    else if (value.length < least || value.length > most) this.add(field, "out_of_bounds");
    else return value;
    return [];
  }

  /** Whether an item of a list is no repeat of an earlier one. */
  once(field: string, seen: Set<string>, key: string, at: number): boolean {
    if (seen.has(key)) this.add(field, "repeated", at);
    return !seen.has(key) && seen.add(key) !== undefined;
  }

  /** The addresses of a list, each public and none twice. */
  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  addresses(field: string, value: unknown, least: number, most: number): readonly { text: string; at: number }[] {
    const seen = new Set<string>();
    return this.list(field, value, least, most).flatMap((given, at) => {
      if (typeof given !== "string") {
        this.add(field, "malformed", at);
        return [];
      }
      const read = readPublicAddress(given);
      if (!read.ok) {
        this.add(field, read.code, at);
        return [];
      }
      return this.once(field, seen, keyOf(given), at) ? [{ text: given, at }] : [];
    });
  }

  whole(field: string, value: unknown, most: number): number | null {
    if (typeof value !== "number" || !Number.isInteger(value)) return this.add(field, "malformed");
    return value < 1 || value > most ? this.add(field, "out_of_bounds") : value;
  }
}

const REQUEST_KEYS = ["title", "description", "addresses", "weighing", "cadence", "page", "archiveSave"];

// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
export function requestFaults(fields: unknown): readonly FieldFinding[] {
  const faults = new Faults();
  const given = faults.object("", fields, REQUEST_KEYS);
  if (given === null) return faults.found;
  faults.line("title", given.title, MOST.titleChars);
  if (typeof given.description === "string") faults.text("description", given.description, MOST.descriptionChars);
  else if (given.description !== null) faults.add("description", "malformed");
  faults.addresses("addresses", given.addresses, 1, MOST.requestAddresses);
  const weighing = faults.object("weighing", given.weighing, ["classification", "criticality"]);
  if (weighing !== null) {
    faults.word("weighing.classification", weighing.classification, ["fact", "analysis", "judgment"]);
    faults.word("weighing.criticality", weighing.criticality, ["crucial", "supporting"]);
  }
  faults.word("cadence", given.cadence, REQUEST_CADENCES);
  faults.word("page", given.page, PAGES_AS);
  faults.word("archiveSave", given.archiveSave, ARCHIVE_SAVES);
  return faults.found;
}

const SWEEP_KEYS = ["title", "scope", "pages", "terms", "paths", "formats", "cadence", "budget", "archiveSave"];

// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
// canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
export function sweepFaults(fields: unknown): readonly FieldFinding[] {
  const faults = new Faults();
  const given = faults.object("", fields, SWEEP_KEYS);
  if (given === null) return faults.found;
  faults.line("title", given.title, MOST.titleChars);
  const scope = faults
    .addresses("scope", given.scope, 1, MOST.scopePrefixes)
    .filter(({ text, at }) => !/[?#]/.test(text) || faults.add("scope", "prefix_has_query", at) !== null)
    .map(({ text }) => text);
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  const within = (field: string, value: unknown, least: number, most: number) => {
    const read = faults.addresses(field, value, least, most);
    if (scope.length > 0)
      for (const { text, at } of read) if (!isUnder(text, scope)) faults.add(field, "out_of_scope", at);
    return read;
  };
  within("pages", given.pages, 1, MOST.listingPages);
  const terms = new Set<string>();
  faults.list("terms", given.terms, 0, MOST.terms).forEach((value, at) => {
    const term = faults.line("terms", value, MOST.termChars, at);
    if (term === null || !faults.once("terms", terms, term.startsWith("/") ? term : term.toLowerCase(), at)) return;
    const read = termOf(term);
    if (!read.ok) faults.add("terms", read.fault, at);
  });
  within("paths", given.paths, 0, MOST.paths);
  const formats = new Set<string>();
  faults.list("formats", given.formats, 0, MOST.formats).forEach((value, at) => {
    if (typeof value !== "string") faults.add("formats", "malformed", at);
    else if (!FORMATS.has(value)) faults.add("formats", "format_unknown", at);
    else faults.once("formats", formats, value, at);
  });
  faults.word("cadence", given.cadence, SWEEP_CADENCES);
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  const budget = faults.object("budget", given.budget, ["perRun", "backlog"]);
  if (budget !== null) {
    const perRun = faults.whole("budget.perRun", budget.perRun, MOST.fetchesPerRun);
    faults.whole("budget.backlog", budget.backlog, MOST.backlog);
    if (perRun !== null && Array.isArray(given.pages) && perRun <= given.pages.length)
      faults.add("budget.perRun", "budget_below_pages");
  }
  faults.word("archiveSave", given.archiveSave, ARCHIVE_SAVES);
  return faults.found;
}

/** A request's fields, judged. */
export const requestFields = (fields: unknown): RequestFields | null =>
  requestFaults(fields).length === 0 ? (fields as RequestFields) : null;
/** A sweep's fields, judged. */
export const sweepFields = (fields: unknown): SweepFields | null =>
  sweepFaults(fields).length === 0 ? (fields as SweepFields) : null;
