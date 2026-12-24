// What the published record answers of a case and its docket. It applies no sight: what is published is anybody's.
import { localDay } from "@civicsmith/found-civil-time";
import { governingZone } from "@civicsmith/found-jurisdictions";
import { type Id, type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type CaseDocument, type ChainFinding, readCaseFilePath } from "@civicsmith/slice-case-document";
import {
  docketEntryAt,
  docketOf,
  type EditionRef,
  type EntryCapture,
  type EntryCopy,
  type EntryDay,
  editionAsSigned,
  editionsOf,
  type PublishedCase,
  type PublishedEntry,
  type PublishedPage,
  type PublishedPosition,
  publishedCases,
  publishedEdition,
  type Withholding,
} from "@civicsmith/slice-publication";
import { maybe, type State } from "./state.ts";
import { PLACED } from "./tables.ts";
import { isObject, must } from "./values.ts";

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
/** Every published case. */
export function* casesOf(state: State): Generator<PublishedCase> {
  let after: PublishedPosition | null = null;
  do {
    const page: PublishedPage<PublishedCase> = publishedCases(state.given.publication, null, after, 200);
    yield* page.items;
    after = page.next;
  } while (after !== null);
}
/** A published edition as anyone may see it. */
export const editionAt = (state: State, ref: EditionRef) =>
  must(publishedEdition(state.given.publication, ref), "a published edition");
const isWithheldWhole = (state: State, ref: EditionRef): boolean => editionAt(state, ref).document.shown === "withheld";
/** Whether what an order withholds of an edition is all of it, or its text. */
export const isOfWhole = ({ part, at }: Withholding): boolean =>
  at === null &&
  (part.part === "edition" || (part.part === "file" && readCaseFilePath(part.path)?.is === "case_document"));
/** The case's newest standing edition, by the contract's own rule: an older one never takes its place. */
export function newestStanding(state: State, of: CaseHeld): Edition | null {
  const { edition, standing } = of.newest;
  if (standing.withdrawn || standing.deletedBy !== null) return null;
  return isWithheldWhole(state, { case: of.case, edition }) ? null : of.newest;
}
/** What an edition shows now: its facts, a `Withholding` in place of each that an order withholds; `null` where it shows
 *  nothing. */
export function shownFacts(state: State, ref: EditionRef): unknown {
  const { document } = editionAt(state, ref);
  if (document.shown === "whole") return document.document;
  return document.shown === "in_part" ? document.facts : null;
}
/** The findings of an edition, as its chain has them. */
export const findingsOf = ({ findings, chain }: CaseDocument): readonly ChainFinding[] =>
  findings.flatMap(({ key }) => chain.find((one) => one.key === key) ?? []);
/** The questions an edition published as its findings, whatever an order withholds of it, by which it is judged what the
 *  case is about. Those of a deleted one, of which no text is held, are kept with its deletion. */
export function questionsOf(state: State, of: Id<"CASE">, { edition, standing }: Edition): readonly string[] {
  if (standing.deletedBy !== null) {
    const { findings } = referred(state, standing.deletedBy.case, standing.deletedBy.entry);
    return Array.isArray(findings) ? findings.map(String) : [];
  }
  const signed = editionAsSigned(state.given.publication, { case: of, edition });
  return findingsOf(must(signed, "an edition that is held").document).map(({ inquiry }) => inquiry);
}
export const isWithholding = (value: unknown): boolean =>
  isObject(value) && ["part", "at", "effect", "by"].every((key) => Object.hasOwn(value, key));
/** Every text of what is shown, and none of what is withheld. */
export function* textsIn(value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (typeof value === "object" && value !== null && !isWithholding(value))
    for (const one of Object.values(value)) yield* textsIn(one);
}

/** The zone the team is in. */
export const zoneOf = (state: State): string => governingZone(state.given.jurisdiction().view.profiles, null) ?? "UTC";
/** The local day of an instant where the team is. */
export function dayOf(state: State, instant: Instant): EntryDay {
  const zone = zoneOf(state);
  const day = localDay(instantAt(Date.parse(instant), "second"), zone);
  if (typeof day !== "string") throw new TypeError(`docket signing: no local day in ${zone} (${day.refused})`);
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
/** The digest of the file an entry carries, `null` where it carries none. */
export const fileCarried = (captured: EntryCapture | null): Sha256Hex | null =>
  captured?.carried === true ? (captured.copy?.copy ?? captured.sha256) : null;
/** Whether the copy an entry carries is another file than the captured one. A cleaned copy of a file with nothing to clean
 *  is that file. */
export const isMade = (copy: EntryCopy | null): copy is EntryCopy =>
  copy !== null && !(copy.as === "cleaned_copy" && copy.nothingToClean);
/** What this package keeps of what an entry names (`PLACED`), whatever an order withholds of the entry since. */
export function referred(state: State, of: Id<"CASE">, entry: number): Readonly<Record<string, unknown>> {
  const [row] = state.rows(sql`SELECT refers FROM ${PLACED} WHERE case_id = ${of} AND entry = ${entry}`);
  return JSON.parse(maybe(row?.refers) ?? "{}");
}
/** The one edition an earlier entry concerns, or the newest of those. */
export function editionOfEntry(state: State, of: Id<"CASE">, entry: number): number | null {
  const held = entryAt(state, of, entry);
  if (held === null) return null;
  const its = ("entry" in held.says ? held.says.entry : referred(state, of, entry)).edition;
  if (typeof its === "number") return its;
  return isObject(its) && typeof its.through === "number" ? its.through : null;
}
/** Whether an entry has ended a grant of standing. */
export function isEnded(state: State, of: Id<"CASE">, grant: number): boolean {
  for (const { kind, says, entry } of entriesOf(state, of)) {
    if (kind !== "standing_withdrawn") continue;
    const body = "entry" in says ? says.entry.body : referred(state, of, entry);
    if ("grant" in body && body.grant === grant) return true;
  }
  return false;
}
/** The later editions that the docket still has to quote, oldest first: each that has one before it, is neither deleted
 *  nor withheld whole, and that no entry which stands quotes. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function editionsOwed(state: State, of: CaseHeld): readonly Edition[] {
  const quoted = new Set<unknown>();
  for (const { kind, says, entry, takenBack } of entriesOf(state, of.case)) {
    if (kind !== "new_edition" || takenBack !== null) continue;
    const body = "entry" in says ? says.entry.body : referred(state, of.case, entry);
    if ("newer" in body) quoted.add(body.newer);
  }
  return of.editions
    .slice(1)
    .filter(
      ({ edition, standing }) =>
        !quoted.has(edition) && standing.deletedBy === null && !isWithheldWhole(state, { case: of.case, edition }),
    );
}
