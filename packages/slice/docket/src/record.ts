// What the published record answers of a case, and of a document that an entry would carry. It applies no sight: what is
// published is anybody's.
import { bounds, localDay } from "@civicsmith/found-civil-time";
import { governingZone } from "@civicsmith/found-jurisdictions";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, parseInstant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type Carried, CONTENT_PAGE_MAX, carry } from "@civicsmith/slice-content";
import {
  docketEntryAt,
  docketOf,
  type EditionRef,
  type EntryCapture,
  type EntryCopy,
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
const isWithheldWhole = (state: State, ref: EditionRef): boolean => editionAt(state, ref).document.shown === "withheld";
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

/** The first instant from which something may have been withdrawn that came to the team on a day and was brought in at
 *  that instant: that one, where it was the same day, as is taken where no day is stated. */
export function givenFrom(state: State, at: Instant, received: EntryDay | null): Instant {
  if (received === null || received === dayOf(state, at)) return at;
  const day = bounds({ value: received, precision: "day", zone: zoneOf(state) });
  if ("refused" in day || day.earliest === null) throw new TypeError(`docket: ${received} is no day`);
  return must(parseInstant(day.earliest), "a day's first instant");
}

// ---- how a document came ----

/** One arrival, as `intake/sources` is asked of it: the document it is an arrival of, when, and who brought it. */
export type Came = { readonly of: Id<string>; readonly at: Instant; readonly by: Actor | null };
/** One in which a person gave it: to a member, or through the inbox. */
export type Given = { readonly came: Came; readonly isPulled: boolean };
/** Each arrival in which a person gave a document, or what it was made from. */
export function givenArrivals(state: State, document: Id<string>): readonly Given[] {
  const followed = new Set<string>();
  const follow = (of: Id<string>): readonly Given[] => {
    if (followed.has(of)) return [];
    followed.add(of);
    return arrivalsOf(state.given.capturing, of).flatMap(({ at, by, came, from }) => {
      if (from !== null) return follow(from);
      return came === "given" || came === "pulled" ? [{ came: { of, at, by }, isPulled: came === "pulled" }] : [];
    });
  };
  return follow(document);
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
  // A hyphen isn't among them: under the flag `u` it can't be escaped.
  const words = plain(name).replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
  if (words === "") return false;
  const whole = new RegExp(`(?<![\\p{L}\\p{N}])${words}(?![\\p{L}\\p{N}])`, "u");
  for (const one of textsIn(shownFacts(state, ref))) if (whole.test(plain(one))) return true;
  return false;
}

// ---- the copy an entry carries ----

/** How a file came at first, through what it was taken or made from. */
export function cameBy(state: State, document: Id<string>): { readonly signedIn: boolean; readonly supplied: boolean } {
  const all = arrivalsOf(state.given.capturing, document).map(({ came, from, signedIn }) => {
    const maySigned = signedIn !== false;
    switch (came) {
      case "given":
      case "in_person":
      case "pulled":
      case "cited":
        return { signedIn: false, supplied: true };
      case "with_page":
      case "unpacked":
      case "redacted":
        return from === null ? { signedIn: maySigned, supplied: true } : cameBy(state, from);
      default:
        return { signedIn: maySigned, supplied: came === "own_browser" || came === "imported" };
    }
  });
  return { signedIn: all.some((one) => one.signedIn), supplied: all.some((one) => one.supplied) };
}

/** What an entry carries of a document: the file as it was captured; a copy made of it, with its size; or none, by the
 *  bar that says why. */
export type ToCarry =
  | { readonly is: "capture" }
  | { readonly is: "copy"; readonly copy: EntryCopy; readonly bytes: number }
  | { readonly is: "none"; readonly bar: C.PlacingBar };
export type Copies = ReadonlyMap<string, ToCarry>;
/** What an entry carries of each document that the team adds itself, by its id, as a published case would. Nothing else
 *  chooses the file. Of a document missing here nothing can be told or carried. What others sent goes as they sent it,
 *  and isn't asked. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
export async function copyToCarry(state: State, ctx: CallContext, documents: readonly Id<string>[]): Promise<Copies> {
  const found = new Map<string, ToCarry>();
  const asked = [...new Set(documents)];
  for (let from = 0; from < asked.length; from += CONTENT_PAGE_MAX) {
    const some = asked.slice(from, from + CONTENT_PAGE_MAX);
    // What is printed of anyone's home is the docket's own to ask (`PrintedDetails`), so nothing is to be covered here.
    const given = await carry(state.given.contents, ctx, some, () => []);
    for (const [i, one] of given.entries()) if (one !== null) found.set(some[i] as string, toCarry(one));
  }
  return found;
}
function toCarry(one: Carried): ToCarry {
  switch (one.as) {
    case "whole":
      return { is: "capture" };
    case "cleaned_copy":
      return { is: "copy", copy: { as: one.as, copy: one.copy, nothingToClean: one.same }, bytes: one.bytes };
    case "photo_copy": {
      const { digest, bytes, pixels, covered } = one.copy;
      return { is: "copy", copy: { as: one.as, copy: digest, pixels, covered }, bytes };
    }
    case "waiting":
      return { is: "none", bar: "copy_being_made" };
    case "unchecked":
      return { is: "none", bar: "photo_unchecked" };
    case "held":
      return { is: "none", bar: "document_not_in_use" };
    default:
      return { is: "none", bar: "copy_impossible" };
  }
}
/** Whether a home address stands uncovered in a document that is no redacted copy, going by the copy that goes of it: in
 *  all but a photo in which areas are covered. While no copy can go nothing is said of it. */
export const leavesUncovered = (its: ToCarry | undefined): boolean =>
  its?.is !== "none" && !(its?.is === "copy" && its.copy.as === "photo_copy" && its.copy.covered);
/** The digest of the file an entry carries, `null` where it carries none. */
export const fileCarried = (captured: EntryCapture | null): Sha256Hex | null =>
  captured?.carried === true ? (captured.copy?.copy ?? captured.sha256) : null;
