// What the published record answers of a case, and how a file came at first. It applies no sight: what is published is
// anybody's.
import { bounds, localDay } from "@civicsmith/found-civil-time";
import { governingZone } from "@civicsmith/found-jurisdictions";
import { arrivalsOf, heldDocuments } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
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
import type { State } from "./state.ts";
import { GRANT_ENDED } from "./tables.ts";
import { isObject, must, plain } from "./values.ts";

type Edition = ReturnType<typeof editionsOf>[number];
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
const editionAt = (state: State, ref: EditionRef) =>
  must(publishedEdition(state.given.publication, ref), "a published edition");
/** The zone the team is in. */
const zoneOf = (state: State): string => governingZone(state.given.jurisdiction().view.profiles, null) ?? "UTC";
/** The local day of an instant where the team is. */
export function dayOf(state: State, instant: Instant): EntryDay {
  const zone = zoneOf(state);
  const day = localDay(instantAt(Date.parse(instant), "second"), zone);
  if (typeof day !== "string") throw new TypeError(`docket: no local day in ${zone} (${day.refused})`);
  return day;
}

/** The first instant of a day where the team is. */
export function firstInstantOf(state: State, day: EntryDay): Instant {
  const its = bounds({ value: day, precision: "day", zone: zoneOf(state) });
  if ("refused" in its || its.earliest === null) throw new TypeError(`docket: ${day} is no day`);
  return must(parseInstant(its.earliest), "a day's first instant");
}

// ---- the public docket ----

export function entryAt(state: State, of: Id<"CASE">, entry: number): PublishedEntry | null {
  const found = docketEntryAt(state.given.publication, of, entry);
  return found.ok ? found.value : null;
}
/** Every entry of a published case's docket, oldest first. */
function* entriesOf(state: State, of: Id<"CASE">): Generator<PublishedEntry> {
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
/** A grant of standing: `said` is to whom and why, `null` where an order withholds the entry that gave it. */
type Grant = Omit<C.StandingGiven, "holder" | "reason"> & {
  readonly said: Pick<C.StandingGiven, "holder" | "reason"> | null;
};
/** Every grant of standing on a docket, oldest first, whatever an order withholds. What an entry under an order ended is
 *  ended: which grant that was `GRANT_ENDED` alone still says. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function grantsOf(state: State, of: Id<"CASE">): readonly Grant[] {
  const given: Grant[] = [];
  const ended = new Map<number, { readonly by: number; readonly day: EntryDay }>();
  for (const one of entriesOf(state, of)) {
    const body = "entry" in one.says ? one.says.entry.body : null;
    if (one.kind === "standing_withdrawn") {
      const grant = body?.kind === "standing_withdrawn" ? body.grant : grantEndedBy(state, of, one.entry);
      if (grant !== null) ended.set(grant, { by: one.entry, day: one.date });
    } else if (one.kind === "standing_granted") {
      const said = body?.kind === "standing_granted" ? { holder: body.holder, reason: body.reason } : null;
      given.push({ grant: one.entry, said, from: one.date, ended: null });
    }
  }
  return given.map((one) => ({ ...one, ended: ended.get(one.grant) ?? null }));
}
/** The standing given on a docket as anyone is told it. */
export const standingGiven = (state: State, of: Id<"CASE">): readonly C.StandingGiven[] =>
  grantsOf(state, of).flatMap(({ said, grant, from, ended }) =>
    said === null ? [] : [{ grant, ...said, from, ended }],
  );
function grantEndedBy(state: State, of: Id<"CASE">, entry: number): number | null {
  const [row] = state.rows(sql`SELECT grant_entry FROM ${GRANT_ENDED} WHERE case_id = ${of} AND by_entry = ${entry}`);
  return row === undefined ? null : Number(row.grant_entry);
}

// ---- whom an edition names ----

/** What an edition shows now: its facts, a `Withholding` in place of each that an order withholds; `null` where it shows
 *  nothing. */
function shownFacts(state: State, ref: EditionRef): unknown {
  const { document } = editionAt(state, ref);
  if (document.shown === "whole") return document.document;
  return document.shown === "in_part" ? document.facts : null;
}
/** A published case's title as its newest edition shows it now, `null` where it shows none. */
export function titleOf(state: State, of: CaseHeld): string | null {
  const facts = shownFacts(state, { case: of.case, edition: of.newest.edition });
  const title = isObject(facts) ? facts.title : null;
  return typeof title === "string" && title.trim() !== "" ? title : null;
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
const isWithholding = (value: unknown): boolean =>
  isObject(value) && ["part", "at", "effect", "by"].every((key) => Object.hasOwn(value, key));
function* textsIn(value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (typeof value === "object" && value !== null && !isWithholding(value))
    for (const one of Object.values(value)) yield* textsIn(one);
}
/** Whether an edition names somebody in these words: whole ones, whatever their case and spacing. `null` where that can't
 *  be told: what is shown of it now doesn't, and it was deleted, or an order withholds some of it. */
export function namedIn(state: State, ref: EditionRef, name: string): boolean | null {
  // A hyphen isn't among them: under the flag `u` it can't be escaped.
  const words = plain(name).replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
  if (words === "") return false;
  const whole = new RegExp(`(?<![\\p{L}\\p{N}])${words}(?![\\p{L}\\p{N}])`, "u");
  for (const one of textsIn(shownFacts(state, ref))) if (whole.test(plain(one))) return true;
  return editionAt(state, ref).document.shown === "whole" ? false : null;
}

// ---- how a file came ----

type CameBy = { readonly signedIn: boolean; readonly supplied: boolean };
/** How a file came at first, through what it was taken or made from: each is true too where that can't be told. */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
export const cameBy = (state: State, ctx: CallContext, document: Id<string>): CameBy =>
  howCame(state, ctx, document) ?? { signedIn: true, supplied: true };
/** `null` for a document that is no longer held, whose arrivals went with it. */
function howCame(state: State, ctx: CallContext, document: Id<string>): CameBy | null {
  const { capturing } = state.given;
  const arrivals = arrivalsOf(capturing, document);
  /** Whether the system made a redacted copy, and not a member who brought it. That is told of one making alone, and to
   *  whoever may see the copy. */
  const isMadeHere = (): boolean =>
    arrivals.filter(({ came }) => came === "redacted").length === 1 &&
    heldDocuments(capturing, ctx, [document])[0]?.redacted?.made === "here";
  const all = arrivals.map(({ came, from, signedIn }): CameBy => {
    const maySigned = signedIn !== false;
    // Made from another: a page's part, a file of an archive, a redacted copy, or a part of a register's file.
    if (from !== null) {
      const { signedIn: isSigned, supplied } = howCame(state, ctx, from) ?? { signedIn: maySigned, supplied: true };
      return { signedIn: isSigned, supplied: supplied || (came === "redacted" && !isMadeHere()) };
    }
    switch (came) {
      case "given":
      case "in_person":
      case "pulled":
      case "cited":
        return { signedIn: false, supplied: true };
      case "with_page":
      case "unpacked":
      case "redacted":
        return { signedIn: maySigned, supplied: true };
      default:
        return { signedIn: maySigned, supplied: came === "own_browser" || came === "imported" };
    }
  });
  if (all.length === 0) return null;
  return { signedIn: all.some((one) => one.signedIn), supplied: all.some((one) => one.supplied) };
}
