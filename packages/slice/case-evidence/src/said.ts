// What of a document's source, its reading and its coverings was decided or can be told now: each answers at once and
// waits for nothing, so that the turn that states a case can ask it again.

import { arrivalsOf, arrivalsUntold } from "@civicsmith/intake-capture";
import { type Attribution, attributionOf, daysGiven as daysTold, restsOf } from "@civicsmith/intake-sources";
import { citedFacts } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type CaseDay, dayOf, type HowTheyKnow } from "@civicsmith/slice-case-facts";
import { observationsNamed } from "@civicsmith/slice-content";
import type { ListedCover, ToCover } from "@civicsmith/slice-renditions";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { wordId } from "./credit.ts";
import { lookStands } from "./standing.ts";
import type { State } from "./state.ts";
import { CREDIT_SIGHT, KNOWS, KNOWS_WORDS, LEFT_OUT, LOOK } from "./tables.ts";
import { fromJson, unique } from "./values.ts";

// ---- what an owner left out, and said ----

/** The newest act on each thing an owner may leave out of a draft's case of one document, by what it is. */
export function leftOutRows(state: State, { project, draft }: C.DraftHere, document: string) {
  const rows = state.rows(
    project,
    sql`SELECT what, left_out, act FROM ${LEFT_OUT} WHERE project = ${project} AND draft = ${draft} AND document = ${document} ORDER BY act`,
  );
  return new Map(
    rows.map((row) => [String(row.what) as C.LeavesOut, { out: Number(row.left_out) === 1, act: Number(row.act) }]),
  );
}
export const leftOutOf = (state: State, draft: C.DraftHere, document: string): readonly C.LeavesOut[] =>
  [...leftOutRows(state, draft, document)].flatMap(([what, { out }]) => (out ? [what] : []));

/** What an owner last said of how a source knows, `null` for not yet, and for words expunged since; with the act. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export function knowsOf(state: State, { project, draft }: C.DraftHere, material: string) {
  const [row] = state.rows(
    project,
    sql`SELECT k.act, k.says, w.words FROM ${KNOWS} k LEFT JOIN ${KNOWS_WORDS} w ON w.project = k.project AND w.act = k.act WHERE k.project = ${project} AND k.draft = ${draft} AND k.material = ${material} ORDER BY k.act DESC LIMIT 1`,
  );
  if (row === undefined) return { act: null, says: null, knows: null };
  const knows: HowTheyKnow | null =
    row.says === "not_safe" ? { notSafeToSay: true } : row.words == null ? null : { words: String(row.words) };
  return { act: Number(row.act), says: String(row.says), knows };
}

// ---- who gave it ----

const UNTOLD = ["withheld", "undetermined"] as const;
/** Whether who gave a document is withheld in a case: nobody may be named, or it can't be told whether anyone may. */
const isUntold = (rests: string): boolean => (UNTOLD as readonly string[]).includes(rests);

/** What a case may tell of who gave a document, or of the source an observation relays; `null` where the call may not
 *  see it. It is asked last, in the turn that answers (rule: withheld first, consent last). */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export function sourceHere(
  state: State,
  ctx: CallContext,
  draft: C.DraftHere,
  id: Id<string>,
  vouching: readonly Actor[],
): C.SourceHere | null {
  const howTheyKnow = knowsOf(state, draft, id).knows;
  if (id.startsWith("OBS")) {
    const one = observationsNamed(state.given.contents, ctx, [id])[0];
    if (one == null) return null;
    const withheld = one.relays === "unnamed";
    return {
      rests: withheld ? "withheld" : "no_source",
      timestamps: withheld ? "day_end" : "any",
      genuine: null,
      withheld,
      sources: [],
      howTheyKnow,
      unsaid: [],
    };
  }
  const told = attributionOf(state.given.sources, ctx, id, "public");
  if (!told.ok) return null;
  const { sources, ...rest } = told.value;
  const withheld = isUntold(rest.rests);
  const unsaid = vouching.filter((member) =>
    askedOfSource(told.value, member).some((source) => sightNoted(state, draft.project, id, member, source) !== false),
  );
  return {
    ...rest,
    withheld,
    sources: sources.map(({ source: _, ...one }) => one),
    howTheyKnow,
    unsaid: unsaid.map((member) => wordId(state, draft.project, id, member)),
  };
}
/** The sources a case would withhold of a document of which a member hasn't said whether they know them. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export const askedOfSource = ({ rests, sources }: Attribution, member: Actor): readonly Id<string>[] =>
  isUntold(rests)
    ? sources
        .filter((one) => one.withheld !== null && !one.said.some(({ by }) => by === member))
        .map(({ source }) => source as Id<string>)
    : [];
/** Whether a member may see a source, as they last chose their level; `null` where no choice of theirs noted it. */
export function sightNoted(
  state: State,
  project: string,
  document: string,
  member: Actor,
  source: string,
): boolean | null {
  const [row] = state.rows(
    project,
    sql`SELECT sees FROM ${CREDIT_SIGHT} WHERE project = ${project} AND document = ${document} AND member = ${member} AND source = ${source}`,
  );
  return row === undefined ? null : Number(row.sees) === 1;
}

/** A document and all that its bytes came through, however far, those that no arrival tells of included. */
function waysOf(state: State, document: Id<string>): readonly Id<string>[] {
  const { capturing } = state.given;
  const found: Id<string>[] = [document];
  // It grows as it is gone through.
  for (const one of found) {
    const from = arrivalsOf(capturing, one).flatMap((arrived) => (arrived.from === null ? [] : [arrived.from]));
    for (const next of [...from, ...arrivalsUntold(capturing, one)]) if (!found.includes(next)) found.push(next);
  }
  return found;
}
/** The days, by UTC, on which a person gave a document, or what it was made from: when it came in, and when it reached
 *  the team, whatever the call may see of it. */
export function daysGiven(state: State, document: Id<string>): readonly CaseDay[] {
  const { sources, capturing } = state.given;
  const { days, whole } = daysTold(sources, document);
  const held = (whole ? [] : waysOf(state, document)).flatMap((one) =>
    arrivalsOf(capturing, one).flatMap(({ came, at }) => (came === "given" || came === "pulled" ? [dayOf(at)] : [])),
  );
  return unique([...(days as readonly unknown[] as readonly CaseDay[]), ...held]);
}

/** The days, by UTC, on which material came in from a source that a case doesn't name, whatever the call may see. Of a
 *  document it may not see no source can be told, so each day a person gave it counts, unless it stands on an arrival
 *  that no person made. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export function daysOf(state: State, ctx: CallContext, id: Id<string>): readonly CaseDay[] {
  const { sources, contents, whole } = state.given;
  if (id.startsWith("OBS")) {
    const one = observationsNamed(contents, whole(), [id])[0];
    return one?.relays === "unnamed" ? [dayOf(one.at)] : [];
  }
  const told = attributionOf(sources, ctx, id, "public");
  if (!told.ok) {
    const rests = restsOf(sources, whole(), id, "public");
    return rests.ok && rests.value === "no_source" ? [] : daysGiven(state, id);
  }
  // Where one who gave it may be named and another may not, only the timestamps say so.
  if (!isUntold(told.value.rests) && told.value.timestamps !== "day_end") return [];
  const receipts = told.value.sources.flatMap((one) => one.receipts.map(({ day }) => day as unknown as CaseDay));
  return unique([...daysGiven(state, id), ...receipts]);
}

// ---- what is covered in it ----

/** Which reading of a document stands, as a look is kept with it: its id, or why there is none. */
const readingNow = (state: State, document: Id<string>): string => {
  const facts = citedFacts(state.given.text, document);
  return facts.ok ? String(facts.value.reading) : facts.code;
};
type Said = { readonly notPersonal: readonly string[]; readonly marked: readonly ToCover[] };
export type Look = Said & {
  readonly act: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly lists: C.ListsSaid;
  readonly covers: readonly ToCover[];
};
/** The newest act by which somebody looked through a document for a draft, whether or not it still counts. */
export function lookActOf(state: State, { project, draft }: C.DraftHere, document: string): number | null {
  const [row] = state.rows(
    project,
    sql`SELECT max(act) AS act FROM ${LOOK} WHERE project = ${project} AND draft = ${draft} AND document = ${document}`,
  );
  return row?.act == null ? null : Number(row.act);
}
/** The newest look through a document for a draft, with how it stands by the table in `standing.ts`. */
function lastLook(state: State, { project, draft }: Pick<C.DraftHere, "project" | "draft">, document: Id<string>) {
  const [row] = state.rows(
    project,
    sql`SELECT * FROM ${LOOK} WHERE project = ${project} AND draft = ${draft} AND document = ${document} ORDER BY act DESC LIMIT 1`,
  );
  const said = listsSaid(row);
  const stands = lookStands({
    over: row === undefined ? null : String(row.reading),
    now: readingNow(state, document),
    saysOfLists: said !== null,
    factsStand: said?.is !== "covered" || said.material.every((key) => factKeys(state, { project, draft }).has(key)),
  });
  return { row, said, stands };
}
/** What was said of lists, `null` where nobody was asked, or, of one that is a list, of its columns. */
const listsSaid = (row: Row | undefined): C.ListsSaid | null => {
  const said = row?.lists == null ? null : fromJson<{ readonly is: string; readonly tables?: unknown }>(row.lists);
  return said === null || (said.is === "covered" && said.tables === undefined) ? null : (said as C.ListsSaid);
};
/** The facts that a draft says are material to its case, by their keys. */
const factKeys = (state: State, { project, draft }: Pick<C.DraftHere, "project" | "draft">): ReadonlySet<string> =>
  new Set(
    draftHeld(state.given.caseDrafts, project, draft)?.parts.person_facts.words?.map(({ key }) => String(key)) ?? [],
  );
/** The look through a document that counts for a draft; `null` for nobody. */
// canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export function lookOf(state: State, draft: C.DraftHere, document: Id<string>): Look | null {
  const { row, said, stands } = lastLook(state, draft, document);
  if (row === undefined || said === null || stands !== "looked") return null;
  return {
    act: Number(row.act),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    lists: said,
    ...saidIn(row),
    covers: fromJson(row.covers),
  };
}
/** What `slice/renditions` covers of the lists in a document, by what a member said of them; `null` for nothing. */
export const listedBy = (lists: C.ListsSaid): ListedCover | null =>
  lists.is === "none"
    ? null
    : {
        tables: lists.tables.flatMap(({ key, columns }) => (columns === null ? [] : [{ key, columns }])),
        names: lists.names,
        visible: lists.visible,
      };
const saidIn = (row: Row): Said => ({ notPersonal: fromJson(row.not_personal), marked: fromJson(row.marked) });
/** What was marked, and said to be no person's, over the document as it reads now, also in a look that counts for nothing
 *  since nobody was asked then of lists, or a fact left readable is material no more: whoever looks next is shown it, and
 *  decides anew. */
export function saidBefore(
  state: State,
  draft: C.DraftHere,
  document: Id<string>,
): Said & { readonly lists: C.ListsSaid | null } {
  const { row, said, stands } = lastLook(state, draft, document);
  if (row === undefined || stands === "nobody" || stands === "read_otherwise")
    return { notPersonal: [], marked: [], lists: null };
  return { ...saidIn(row), lists: said };
}
export { readingNow };
