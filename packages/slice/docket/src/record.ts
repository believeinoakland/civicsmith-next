// What the published record answers of a case, and of a document that an entry would carry. It applies no sight: what is
// published is anybody's.
import { localDay } from "@civicsmith/found-civil-time";
import { governingZone } from "@civicsmith/found-jurisdictions";
import type { HeldDocument } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import {
  docketEntryAt,
  docketOf,
  type EditionRef,
  type EntryDay,
  editionsOf,
  type PublishedEntry,
  type PublishedPage,
  type PublishedPosition,
  publishedEdition,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { maybe, type State } from "./state.ts";
import { PLACED } from "./tables.ts";
import { isObject, must, plain } from "./values.ts";

export type Edition = ReturnType<typeof editionsOf>[number];
/** A published case: its project, and every edition of it, oldest first, however it stands. */
export type CaseHeld = {
  readonly case: Id<"CASE">;
  readonly project: Id<string>;
  readonly editions: readonly Edition[];
  readonly newest: Edition;
};

/** A published case by the id a caller named, or `null` for `case_unknown`. */
export function caseOf(state: State, asked: string): CaseHeld | null {
  const of = asked as Id<"CASE">;
  const editions = editionsOf(state.given.publication, of);
  const newest = editions.at(-1);
  if (newest === undefined) return null;
  return { case: of, project: editionAt(state, { case: of, edition: newest.edition }).project, editions, newest };
}
/** A published edition as anyone may see it. */
export const editionAt = (state: State, ref: EditionRef) =>
  must(publishedEdition(state.given.publication, ref), "a published edition");
export const isWithheldWhole = (state: State, ref: EditionRef): boolean =>
  editionAt(state, ref).document.shown === "withheld";
/** The case's newest standing edition, by the contract's own rule: an older one never takes its place. */
export function newestStanding(state: State, of: CaseHeld): Edition | null {
  const { edition, standing } = of.newest;
  if (standing.withdrawn || standing.deletedBy !== null) return null;
  return isWithheldWhole(state, { case: of.case, edition }) ? null : of.newest;
}

/** The zone the team is in. */
export const zoneOf = (state: State): string => governingZone(state.given.jurisdiction().view.profiles, null) ?? "UTC";
/** The local day of an instant where the team is. */
export function dayOf(state: State, instant: Instant): EntryDay {
  const zone = zoneOf(state);
  const day = localDay(instantAt(Date.parse(instant), "second"), zone);
  if (typeof day !== "string") throw new TypeError(`docket: no local day in ${zone} (${day.refused})`);
  return day;
}

// ---- the public docket ----

export function entryAt(state: State, of: Id<"CASE">, entry: number): PublishedEntry | null {
  const found = docketEntryAt(state.given.publication, of, entry);
  return found.ok ? found.value : null;
}
/** Every entry of a published case's docket, oldest first. */
export function* entriesOf(state: State, of: Id<"CASE">): Generator<PublishedEntry> {
  let after: PublishedPosition | null = null;
  do {
    const page: PublishedPage<PublishedEntry> = must(
      docketOf(state.given.publication, of, after, 200),
      "a page of a docket",
    );
    yield* page.items;
    after = page.next;
  } while (after !== null);
}
/** The standing given on a docket, oldest first, save what an entry under an order gave. What one under an order ended
 *  is ended: which grant that was is known by the docket's own row alone. */
export function standingGiven(state: State, of: Id<"CASE">): readonly C.StandingGiven[] {
  const given: C.StandingGiven[] = [];
  const ended = new Map<number, { readonly by: number; readonly day: EntryDay }>();
  for (const one of entriesOf(state, of)) {
    const body = "entry" in one.says ? one.says.entry.body : null;
    if (one.kind === "standing_withdrawn") {
      const grant = body?.kind === "standing_withdrawn" ? body.grant : referred(state, of, one.entry).grant;
      if (typeof grant === "number") ended.set(grant, { by: one.entry, day: one.date });
    } else if (body?.kind === "standing_granted")
      given.push({ grant: one.entry, holder: body.holder, reason: body.reason, from: one.date, ended: null });
  }
  return given.map((one) => ({ ...one, ended: ended.get(one.grant) ?? null }));
}
/** The ids and numbers that an entry placed here names, whatever an order withholds of it since. */
export function referred(state: State, of: Id<"CASE">, entry: number): Readonly<Record<string, unknown>> {
  const [row] = state.rows(sql`SELECT refers FROM ${PLACED} WHERE case_id = ${of} AND entry = ${entry}`);
  return JSON.parse(maybe(row?.refers) ?? "{}");
}
/** Whether the docket still has to quote an edition: it has one before it, is neither deleted nor withheld whole, and no
 *  entry that stands quotes it. */
export function editionOwed(state: State, of: CaseHeld, newer: number): boolean {
  const place = of.editions.findIndex(({ edition }) => edition === newer);
  const found = of.editions[place];
  if (found === undefined || place === 0 || found.standing.deletedBy !== null) return false;
  if (isWithheldWhole(state, { case: of.case, edition: newer })) return false;
  return !state
    .rows(sql`SELECT entry, answers FROM ${PLACED} WHERE case_id = ${of.case} AND place = 'new_edition'`)
    .some(
      ({ entry, answers }) =>
        JSON.parse(String(answers)).newer === newer && entryAt(state, of.case, Number(entry))?.takenBack === null,
    );
}

// ---- whom an edition names ----

/** What an edition shows now: its facts, a `Withholding` in place of each that an order withholds; `null` where it shows
 *  nothing. */
export function shownFacts(state: State, ref: EditionRef): unknown {
  const { document } = editionAt(state, ref);
  if (document.shown === "whole") return document.document;
  return document.shown === "in_part" ? document.facts : null;
}
/** Each office a finding of an edition is against and each person it names, as it is shown now, once each. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function subjectsNamed(state: State, ref: EditionRef): readonly string[] {
  const facts = shownFacts(state, ref);
  if (!isObject(facts)) return [];
  // An order may withhold a name, what it stands in, or the whole list.
  const each = (list: unknown) => (Array.isArray(list) ? list : []).filter(isObject);
  const names = [
    ...each(facts.chain).map(({ againstOffice }) => (isObject(againstOffice) ? againstOffice.office : null)),
    ...each(facts.people).map(({ name }) => name),
  ];
  return [...new Set(names.filter((name) => typeof name === "string"))];
}
export const isWithholding = (value: unknown): boolean =>
  isObject(value) && ["part", "at", "effect", "by"].every((key) => Object.hasOwn(value, key));
export function* textsIn(value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (typeof value === "object" && value !== null && !isWithholding(value))
    for (const one of Object.values(value)) yield* textsIn(one);
}
/** Whether an edition, as it is shown now, names somebody in these words: whole ones, whatever their case and spacing. */
export function namedIn(state: State, ref: EditionRef, name: string): boolean {
  const words = plain(name).replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");
  if (words === "") return false;
  const whole = new RegExp(`(?<![\\p{L}\\p{N}])${words}(?![\\p{L}\\p{N}])`, "u");
  for (const one of textsIn(shownFacts(state, ref))) if (whole.test(plain(one))) return true;
  return false;
}

// ---- the copy an entry carries ----

/** Which file an entry carries of a document: the capture itself, as the public entry's format says it is. `null` for a
 *  source cited and never captured. */
export const copyToCarry = (document: HeldDocument): Sha256Hex | null => document.capture;
