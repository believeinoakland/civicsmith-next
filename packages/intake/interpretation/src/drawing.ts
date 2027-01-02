// What is drawn from a part and given to the packages that hold it: each name to `substrate/entities`, which resolves
// it, and the document's own dates to `substrate/time`, for each request and finding.
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import { type Matchers, matchersOf } from "@civicsmith/found-recognisers";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { appendLook } from "@civicsmith/slice-looks";
import { markReferencesStale, type Resolution, resolve, type Unresolved } from "@civicsmith/substrate-entities";
import { type DatedFact, type DatedFactKind, markDatedFactsStale, recordDatedFacts } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { factsHeld, type Thing, thingsHeld } from "./found.ts";
import { TextGiven } from "./given.ts";
import { referenceOf } from "./looking.ts";
import {
  type Drawn,
  type Ended,
  markGone,
  type PartRead,
  partRead,
  type Run,
  Unanswered,
  writeDrawn,
} from "./running.ts";
import { runIn, type State, unitsAt, WHOLE } from "./state.ts";
import { DRAWN, PART_REASON } from "./tables.ts";
import { isObject, must } from "./values.ts";

/** What is told of a part once everything it holds was drawn: whether its reader was given all of it. */
const ending = (read: PartRead, place: Extent, done: Extract<Ended, { found: number }>): Ended =>
  read.givenAll(place) ? done : { why: "text_given_in_part" };

// ---- names ----

/** A name at one place of a document, as `substrate/entities` is given it. */
export type NameAt = Pick<Thing, "key" | "label"> & { readonly place: Extent };
type Reference = {
  readonly passage: { readonly document: string; readonly extent: Extent };
  readonly text: string;
  readonly key: string | null;
  readonly name: string | null;
};
const referenceAt = (document: string, { key, label, place }: NameAt): Reference => ({
  passage: { document, extent: place },
  text: label ?? key ?? "",
  key,
  name: label,
});
/** What tells one name at one place in any reading. */
export const nameMark = ({ key, label, place }: NameAt): string =>
  sha256(JSON.stringify([canonicalExtent(place), label ?? key, key, label]));
/** A name as `DRAWN` has it, held by the entity it was resolved to, or by none. */
export const drawnName = (document: string, name: NameAt, thing: number, entity: Entity | undefined): Drawn => ({
  mark: nameMark(name),
  given: referenceAt(document, name) as unknown as JsonValue,
  place: name.place,
  held: entity ?? "",
  thing,
});
const markOf = ({ passage, text, key, name }: Resolution["reference"]): string =>
  sha256(JSON.stringify([canonicalExtent(passage.extent as Extent), text, key, name]));

const RANK = "DCBA";
type Entity = Resolution["entity"];
/** The entity that each name was resolved to by the strongest of its resolutions, by the name's mark. */
function resolvedIn(answers: readonly (Resolution | Unresolved)[]): ReadonlyMap<string, Entity> {
  const best = new Map<string, Resolution>();
  for (const answer of answers) {
    if ("unresolved" in answer) continue;
    const mark = markOf(answer.reference);
    const rank = (one: Resolution | undefined): number => RANK.indexOf(one?.grade.letter ?? " ");
    const held = best.get(mark);
    if (held === undefined || rank(answer) > rank(held)) best.set(mark, answer);
  }
  return new Map([...best].map(([mark, { entity }]) => [mark, entity]));
}

/** The most names that one call resolves. */
export const NAMES_AT_ONCE = 500;
/** Asks who or what some names are, at most `NAMES_AT_ONCE`, and answers the entity of each, by its mark, where the team
 *  knows one. `give` calls the op. */
// canon:9h9mg8 — From readings to entities
export async function resolveNames(
  document: string,
  names: readonly NameAt[],
  give: (args: { document: string; references: Reference[] }) => Promise<readonly (Resolution | Unresolved)[]>,
): Promise<ReadonlyMap<string, Entity>> {
  return resolvedIn(await give({ document, references: names.map((name) => referenceAt(document, name)) }));
}
/** Records that names were looked up, one that matched nothing too, each once however often it stands in a document. */
// canon:arfq6z — What each level's looks record
export function recordLookups(
  state: State,
  tx: Transaction,
  ctx: Run["ctx"],
  document: Id<string>,
  names: readonly NameAt[],
  resolved: ReadonlyMap<string, Entity>,
  met: Set<string>,
): void {
  for (const name of names) {
    const reference = referenceOf(name);
    if (reference === null || met.has(reference)) continue;
    met.add(reference);
    const entity = resolved.get(nameMark(name));
    const looked = appendLook(state.given.looks, tx, ctx, {
      at: state.instant(),
      level: "meaning",
      authority: { kind: "derivation", from: [document] },
      subject: { kind: "reference", reference, document },
      state: entity === undefined ? "looked_absent" : "present",
      governed: false,
      condition: null,
      bound: null,
      result: entity === undefined ? null : { kind: "record", id: entity },
      change: null,
      detail: { code: "name_looked_up" satisfies C.KindLookDetail as never, values: {} },
    });
    must(looked, "the look of a name");
  }
}

/** The names in a part, each at the first place in it, with its number in the reading. One whose kind of document gives
 *  no places is in the whole of its document and nowhere else that can be told. */
function namesIn(run: Run, read: PartRead) {
  const names: { readonly n: number; readonly name: NameAt }[] = [];
  let unplaced = 0;
  let placed = 0;
  for (const { n, thing } of thingsHeld(run.state, run.document, 0)) {
    const { key, label, places } = thing;
    if (places.length === 0) unplaced += 1;
    else placed += 1;
    // Nothing is left of its words once a telephone number or a street is left out of them.
    if (key === null && label === null) continue;
    const place = places.length === 0 ? (read.isWhole ? run.place : undefined) : places.find(read.holds);
    if (place !== undefined) names.push({ n, name: { key, label, place } });
  }
  return { names, isPlaceless: unplaced > 0 && placed === 0 };
}

/** Which of the names held to be of a document its new reading gives, and by which number: told as that reading lands, by
 *  every place it names each at, so that one is given still though a part has another place of it first. */
export function renumber(tx: Transaction, document: string, things: readonly Thing[]): void {
  runIn(tx, sql`UPDATE ${DRAWN} SET thing = NULL WHERE document = ${document} AND stated = ''`);
  const rows = runIn(
    tx,
    sql`SELECT n, mark FROM ${DRAWN} WHERE document = ${document} AND stated = '' AND kind = 'names'`,
  );
  if (rows.length === 0) return;
  const numbers = new Map<string, number>();
  for (const [n, { key, label, places }] of things.entries())
    for (const place of places.length === 0 ? [WHOLE] : places) {
      const mark = nameMark({ key, label, place });
      if (!numbers.has(mark)) numbers.set(mark, n);
    }
  for (const row of rows) {
    const thing = numbers.get(String(row.mark));
    if (thing !== undefined) runIn(tx, sql`UPDATE ${DRAWN} SET thing = ${thing} WHERE n = ${Number(row.n)}`);
  }
}
const isNumbered = ({ thing }: Pick<Drawn, "thing">): boolean => thing !== null;

export async function drawNames(run: Run): Promise<boolean> {
  const read = partRead(run);
  const { state, document, ctx } = run;
  const { names, isPlaceless } = read.why === null ? namesIn(run, read) : { names: [], isPlaceless: false };
  const met = new Set<string>();
  let resolved = 0;
  for (let from = 0; from < names.length; from += NAMES_AT_ONCE) {
    const some = names.slice(from, from + NAMES_AT_ONCE);
    const only = some.map(({ name }) => name);
    const entities = await resolveNames(document, only, (args) => run.give(resolve, args));
    run.write((tx) => {
      const drawn = some.map(({ n, name }) => {
        const entity = entities.get(nameMark(name));
        if (entity !== undefined) resolved += 1;
        return drawnName(document, name, n, entity);
      });
      writeDrawn(run, tx, drawn);
      recordLookups(state, tx, ctx, document, only, entities, met);
    });
  }
  // A reader that failed says nothing of what it gave before.
  if (read.why === null || read.why === "place_gone" || read.why === "no_text")
    await markGone(run, read, isNumbered, (rows) =>
      run.give(markReferencesStale, { document, references: rows.map(({ given }) => given) }),
    );
  if (read.why !== null) return run.end({ why: read.why });
  // Nothing says at which place such a document names what it does.
  if (isPlaceless && !read.isWhole) return run.end({ why: "no_reader" });
  return run.end(ending(read, run.place, { found: names.length, resolved }));
}

// ---- dates ----

/** One of a document's own dates: what kind it is, the day, where it is stated and how it was read. */
type Dated = {
  readonly kind: DatedFactKind;
  readonly value: string;
  readonly place: Extent;
  readonly method: string;
};
/** The one date that a document of each kind states of itself, as its reader gives it: of a meeting's papers, the
 *  meeting's; of a report, the one it bears; of a policy, the one it takes effect on. Dates that a document lists of
 *  other things are theirs, and no reader of another kind looks for one that is of a kind time knows. */
// canon:gfac3f — A dated fact is one of a closed list of kinds
export const OWN_DATE: Readonly<
  Record<
    string,
    {
      readonly kind: Extract<DatedFactKind, "meeting" | "issued" | "effective">;
      readonly said: (facts: Thing["facts"]) => { date: JsonValue; place: JsonValue };
    }
  >
> = {
  meeting_agenda: { kind: "meeting", said: ({ date }) => ({ date: date ?? null, place: null }) },
  meeting_minutes: { kind: "meeting", said: ({ date }) => ({ date: date ?? null, place: null }) },
  staff_report: { kind: "issued", said: ({ date }) => ({ date: date ?? null, place: null }) },
  policy: {
    kind: "effective",
    said: ({ header }) => {
      const effective = isObject(header) ? header.effective : null;
      const { date, source } = isObject(effective) ? effective : { date: null, source: null };
      return { date: (date ?? null) as JsonValue, place: (source ?? null) as JsonValue };
    },
  },
};

/** The day that a date gives as a document's reader has it, in words or not; `null` where it gives none. */
export const dayOf = (date: string, dates: Matchers["dates"]): string | null =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : (dates(date)[0]?.date ?? null);

/** The dates a document states of itself, none where its reader found none; or why none can be told. */
function ownDates(run: Run, { found }: PartRead): readonly Dated[] | "no_reader" | "words_lacking" {
  const { state, ctx, document } = run;
  const own = OWN_DATE[found.type ?? ""];
  if (own === undefined) return "no_reader";
  const { date, place } = own.said(factsHeld(state, document));
  if (typeof date !== "string") return [];
  const matchers = matchersOf(state.given.view());
  if (!matchers.ok) return "words_lacking";
  const { dates } = matchers.matchers;
  const value = dayOf(date, dates);
  if (value === null) return [];
  const method = `reader:${found.type}@${found.version}`;
  if (place !== null) return [{ kind: own.kind, value, place: place as unknown as Extent, method }];
  // Its reader doesn't say where it stood: it is where the text first says that day.
  const given = new TextGiven(unitsAt(state, ctx, document, WHOLE) ?? []);
  const at = dates(given.text).find((one) => one.date === value);
  const stands = at === undefined ? null : given.point(at.start);
  return stands === null ? [] : [{ kind: own.kind, value, place: stands.place, method }];
}

/** The reasons for which a part's dates are still to be given. */
const owedFor = (rows: readonly Row[]): readonly string[] => rows.map(({ reason }) => String(reason));
const owed = (part: number) =>
  sql`SELECT reason FROM ${PART_REASON} WHERE part = ${part} AND dates_given = 0 ORDER BY at, reason`;

// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export async function drawDates(run: Run): Promise<boolean> {
  const { state, part, document } = run;
  const read = partRead(run);
  const own = read.why === null ? ownDates(run, read) : [];
  const dates = typeof own === "string" ? [] : own.filter(({ place }) => read.holds(place));
  const markOf = ({ kind, value, place }: Pick<Dated, "kind" | "value" | "place">): string =>
    sha256(JSON.stringify([canonicalExtent(place), kind, value]));
  const letter = run.text().reading.cap?.letter ?? null;
  const facts = dates.map(({ kind, value, place, method }) => ({
    passage: { document, extent: place },
    kind,
    value,
    method,
    grade: letter,
  }));
  const isDrawn = read.why === null && typeof own !== "string";
  // Where nothing can be told, each is owed its dates still: other profiles, or another reading, may tell them.
  let refused: Unanswered | null = null;
  for (const requestedBy of isDrawn ? owedFor(state.rows(owed(part))) : []) {
    let held: readonly DatedFact[] = [];
    try {
      if (facts.length > 0) held = await run.give(recordDatedFacts, { document, requestedBy, facts });
    } catch (failure) {
      // One reason that is refused keeps none of the others from its dates.
      if (!(failure instanceof Unanswered)) throw failure;
      refused = failure;
      continue;
    }
    run.write((tx) => {
      const drawn = dates.flatMap((date, n) => {
        const given = facts[n] as unknown as JsonValue;
        const id = held.find(
          ({ kind, passage }) =>
            kind === date.kind && canonicalExtent(passage.extent as Extent) === canonicalExtent(date.place),
        )?.id;
        return id === undefined ? [] : [{ mark: markOf(date), given, place: date.place, held: id, thing: null }];
      });
      writeDrawn(run, tx, drawn);
      runIn(tx, sql`UPDATE ${PART_REASON} SET dates_given = 1 WHERE part = ${part} AND reason = ${requestedBy}`);
    });
  }
  const still = new Set(dates.map(markOf));
  if (read.why === null || read.why === "place_gone" || read.why === "no_text")
    await markGone(
      run,
      read,
      ({ mark }) => still.has(mark),
      (rows) => run.give(markDatedFactsStale, { document, facts: rows.map(({ held }) => held) }),
    );
  if (refused !== null) throw refused;
  const ended: Ended =
    read.why !== null
      ? { why: read.why }
      : typeof own === "string"
        ? { why: own }
        : ending(read, run.place, { found: dates.length, resolved: null });
  // Somebody may have asked for the part, or cited it, since the reasons were read.
  return run.end(ended, (tx) => !isDrawn || runIn(tx, owed(part)).length === 0);
}
