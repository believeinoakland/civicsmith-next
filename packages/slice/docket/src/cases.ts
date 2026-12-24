// Published cases as the docket reads them: which edition is a case's newest standing one, who owns its project, whom an
// edition names as it is shown now, and the case's entries.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import {
  docketEntryAt,
  docketOf,
  type EditionRef,
  nextDocketEntry,
  type PublishedEntry,
  type PublishedPosition,
} from "@civicsmith/slice-public-docket";
import {
  editionAsSigned,
  editionsOf,
  type PublishedEdition,
  publishedCases,
  publishedEdition,
} from "@civicsmith/slice-publication";
import type { EditionsNamed } from "../contract.ts";
import { type DocketState, isSession, owns } from "./state.ts";
import { isObject, type Loose } from "./values.ts";

/** A published case: its id, its project and its newest edition's number. */
export type Case = { readonly id: Id<"CASE">; readonly project: Id<string>; readonly newest: number };

/** The case an id from outside names, `null` for one with no published edition. */
export function caseOf(state: DocketState, id: string): Case | null {
  const { publication } = state.given;
  const next = nextDocketEntry(publication, id as Id<"CASE">);
  if (!next.ok) return null;
  const newest = next.value.newestEdition;
  const edition = publishedEdition(publication, { case: id as Id<"CASE">, edition: newest });
  return edition.ok ? { id: id as Id<"CASE">, project: edition.value.project, newest } : null;
}

export function editionOf(state: DocketState, of: string, edition: number): PublishedEdition | null {
  if (!Number.isSafeInteger(edition) || edition < 1) return null;
  const read = publishedEdition(state.given.publication, { case: of as Id<"CASE">, edition });
  return read.ok ? read.value : null;
}

/** Every published case, the most recently published first. */
export function* everyCase(state: DocketState): Generator<Case> {
  for (let after: PublishedPosition | null = null; ; ) {
    const page = publishedCases(state.given.publication, null, after, 200);
    for (const one of page.items) yield { id: one.case, project: one.project, newest: one.newest };
    after = page.next;
    if (after === null) return;
  }
}
/** The cases whose project the member calling owns. */
export const casesOwned = (state: DocketState, ctx: CallContext): readonly Case[] =>
  isSession(ctx) ? [...everyCase(state)].filter(({ project }) => owns(state, ctx.caller, project)) : [];

/** A case's newest standing edition: its newest, where that is neither withdrawn, deleted nor withheld whole. An older
 *  one never takes its place. */
export function newestStanding(state: DocketState, { id, newest }: Case): PublishedEdition | null {
  const edition = editionOf(state, id, newest);
  if (edition === null || edition.standing.withdrawn) return null;
  return edition.document.shown === "deleted" || edition.document.shown === "withheld" ? null : edition;
}
/** A case's newest edition that stands or may again: neither withdrawn nor deleted, which are for good, though an order
 *  withhold it, since a later one may end that. What is read once and not again is kept for it. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export function newestToStand(state: DocketState, { id, newest }: Case): PublishedEdition | null {
  const edition = editionOf(state, id, newest);
  return edition === null || edition.standing.withdrawn || edition.document.shown === "deleted" ? null : edition;
}
/** The facts of an edition as it was signed, `null` for one deleted. Nothing of them is shown as they stand. */
export function signedFacts(state: DocketState, ref: EditionRef): CaseDocument | null {
  const read = editionAsSigned(state.given.publication, ref);
  return read.ok ? read.value.document : null;
}
export const publishedAt = (state: DocketState, { case: of, edition }: EditionRef): Instant | null =>
  editionsOf(state.given.publication, of).find((one) => one.edition === edition)?.publishedAt ?? null;

/** The editions an act names, by number; `null` where the last it names is not the newest. */
export function editionsNamed(one: Case, named: EditionsNamed): readonly number[] | null {
  if (typeof named === "number")
    return Number.isSafeInteger(named) && named >= 1 && named <= one.newest ? [named] : null;
  return named.through === one.newest ? Array.from({ length: one.newest }, (_, i) => i + 1) : null;
}

export function entryAt(state: DocketState, of: string, entry: number): PublishedEntry | null {
  if (!Number.isSafeInteger(entry) || entry < 1) return null;
  const read = docketEntryAt(state.given.publication, of as Id<"CASE">, entry);
  return read.ok ? read.value : null;
}
/** Every entry of a case's public docket, oldest first. */
export function* entriesOf(state: DocketState, of: string): Generator<PublishedEntry> {
  for (let after: PublishedPosition | null = null; ; ) {
    const page = docketOf(state.given.publication, of as Id<"CASE">, after, 200);
    if (!page.ok) return;
    yield* page.value.items;
    after = page.value.next;
    if (after === null) return;
  }
}

// ---- whom an edition names ----

/** The facts of an edition as they are shown now, `null` where nothing of them is. */
function shownFacts(state: DocketState, of: string, edition: number): unknown {
  const read = editionOf(state, of, edition)?.document;
  if (read?.shown === "whole") return read.document;
  return read?.shown === "in_part" ? read.facts : null;
}
/** Whether a value stands where an order withholds something, and says only which order that is. */
const isWithholding = (value: Loose): boolean =>
  ["part", "at", "effect", "by"].every((key) => Object.hasOwn(value, key));

function* texts(value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (Array.isArray(value)) for (const one of value) yield* texts(one);
  else if (isObject(value) && !isWithholding(value)) for (const one of Object.values(value)) yield* texts(one);
}
const isWordAt = (text: string, at: number): boolean =>
  at >= 0 && at < text.length && /[\p{L}\p{N}]/u.test(text[at] ?? "");

/** Whether a name stands in an edition's text as it is shown now, in the words given and as a run of whole words. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function namesIn(state: DocketState, of: string, edition: number, name: string): boolean {
  for (const text of texts(shownFacts(state, of, edition)))
    for (let at = text.indexOf(name); at !== -1; at = text.indexOf(name, at + 1))
      if (!isWordAt(text, at - 1) && !isWordAt(text, at + name.length)) return true;
  return false;
}

/** Whom an edition names that a response can be from as its subject: each office a finding is against, and each person. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function subjectsIn(state: DocketState, of: string, edition: number): readonly string[] {
  const facts = shownFacts(state, of, edition);
  if (!isObject(facts)) return [];
  const listOf = (value: unknown): readonly Loose[] => (Array.isArray(value) ? value.filter(isObject) : []);
  const offices = listOf(facts.chain).map(({ againstOffice }) =>
    isObject(againstOffice) ? againstOffice.office : null,
  );
  const people = listOf(facts.people).map(({ name }) => name);
  return [...new Set([...offices, ...people].filter((name) => typeof name === "string"))];
}
