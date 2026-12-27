// What is proposed or stated of a document, judged before it is held and again as it is taken up: its form, its places,
// its words against the document's own, and what is left out of all that is named.
import { type FigureStanding, figureStandings } from "@civicsmith/found-calc";
import { type CivilPeriodUnit, civilPeriod, civilPeriodUnits, namedPeriod, span } from "@civicsmith/found-civil-time";
import { telephoneHeadings } from "@civicsmith/found-jurisdictions";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import { appendStep, type Cap, type Chain, derivationCap } from "@civicsmith/found-text-chain";
import type { Purpose } from "@civicsmith/intake-capture";
import { citedFacts, type NoText, type PlaceRefused, type TextHeld } from "@civicsmith/intake-text";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { placeGiven, typeOf } from "./asking.ts";
import { type Beside, besideCells, headed, keysOf, namedAgain, QUOTED, saidUnder } from "./beside.ts";
import { Contacts } from "./contacts.ts";
import { CLEANED_MAX, DATA_MAX, NAMES_MAX, PARTS_MAX, TABLE_CELLS_MAX } from "./declare.ts";
import { factsHeld, foundLast, thingsHeld } from "./found.ts";
import { TextGiven } from "./given.ts";
import { saidOf } from "./measured.ts";
import { type State, seesPurpose, textStands, unitsAt, WHOLE } from "./state.ts";
import { digestAt, quotesAt, quotesStand, stillStands } from "./stated.ts";
import {
  accept,
  type Check,
  facts,
  isObject,
  json,
  lengthOf,
  number,
  orNull,
  parser,
  refuse,
  shows,
  text,
} from "./values.ts";

export type Proposes = C.ReadingProposal["proposes"];
type Machine = C.ReadingProposal["machine"];
type Form = Outcome<true, "arguments_malformed" | "grade_offered", OffendingItems>;

// ---- its form ----

/** The longest text of a name, in characters. */
const TEXT_MAX = 2_000;

/** Which one of a list a refusal is about, counted from 1. */
const nth = (n: number): RefusalFact => ({ name: "position", value: n + 1 });
const fieldOf = (code: string): RefusalFact => ({ name: "field", code });
const over = (size: number, bound: number): readonly RefusalFact[] => [
  { name: "size", value: size },
  { name: "bound", value: bound },
];

/** What something is for: a question and a project, each `null` where there is none. Whether the call sees them, the act
 *  judges. */
export const purpose: Check = (value) =>
  isObject(value) &&
  Object.keys(value).length === 2 &&
  [value.question, value.project].every((id) => id === null || (text(id) && id !== ""));
const isFor = ({ question, project }: Purpose): boolean => question !== null || project !== null;

const NAME = parser<C.NameStated>({
  kind: text,
  key: orNull(text),
  label: orNull(text),
  place: json,
  quote: text,
  facts,
});
const CELL = parser<C.TableCellStated>({ row: number, column: number, rows: number, columns: number, text });
const PART = parser<C.PartsToInterpret["parts"][number]>({ part: json, quote: text });
const all =
  (one: (value: unknown) => { readonly ok: boolean }): Check =>
  (value) =>
    Array.isArray(value) && value.every((item) => one(item).ok);
/** The most subjects that data is of. */
export const SUBJECTS_MAX = 20;
export const PERIOD_UNITS: readonly CivilPeriodUnit[] = [...civilPeriodUnits, "named"];
type Stated = Exclude<FigureStanding, "undetermined">;
export const STANDINGS: readonly Stated[] = figureStandings.filter((one): one is Stated => one !== "undetermined");
const oneOf =
  (list: readonly unknown[]): Check =>
  (value) =>
    list.includes(value);
const said = (fields: Readonly<Record<string, Check>>): Check =>
  orNull((value) => parser({ ...fields, place: json, quote: text })(value).ok);
const isSubject = (value: unknown) =>
  parser(isObject(value) && "entity" in value ? { entity: text } : { name: text })(value);
const DATA = parser<C.DataStated>({
  part: json,
  measures: said({ what: text, of: all(isSubject) }),
  period: said({ unit: oneOf(PERIOD_UNITS), start: text, end: text }),
  standing: said({ is: oneOf(STANDINGS) }),
});
const OF: Readonly<Record<string, Check>> = {
  table: (value) => parser({ of: text, place: json, rows: number, columns: number, cells: all(CELL) })(value).ok,
  cleaned: (value) => parser({ of: text, place: json, text })(value).ok,
  parts: (value) => parser({ of: text, for: purpose, parts: all(PART) })(value).ok,
};
/** Whether a grade is offered for what is proposed. A fact that a document states may be called anything. */
const offersGrade = (value: unknown): boolean => isObject(value) && ("grade" in value || "grades" in value);

/** The form of a list of things said of a document, as they came from outside. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
const listForm =
  (one: (value: unknown) => { readonly ok: boolean }) =>
  (list: unknown): Form => {
    if (!Array.isArray(list)) return refuse("arguments_malformed");
    const graded = list.findIndex(offersGrade);
    if (graded !== -1) return refuse("grade_offered", { facts: [nth(graded)] });
    return all(one)(list) ? accept(true) : refuse("arguments_malformed");
  };
export const namesForm = listForm(NAME);
export const dataForm = listForm(DATA);
/** The form of a proposal, as it came from outside. */
export function proposalForm(value: unknown): Form {
  if (!isObject(value)) return refuse("arguments_malformed");
  const { proposes } = value;
  if (offersGrade(value) || offersGrade(proposes)) return refuse("grade_offered");
  const machine = orNull((one) => parser({ function: text, version: text })(one).ok);
  if (!parser({ document: text, machine, proposes: isObject })(value).ok) return refuse("arguments_malformed");
  if (!isObject(proposes)) return refuse("arguments_malformed");
  if (proposes.of === "names")
    return parser({ of: text, names: json })(proposes).ok ? namesForm(proposes.names) : refuse("arguments_malformed");
  if (proposes.of === "data")
    return parser({ of: text, data: json })(proposes).ok ? dataForm(proposes.data) : refuse("arguments_malformed");
  const isOf = typeof proposes.of === "string" && Object.hasOwn(OF, proposes.of) ? OF[proposes.of] : undefined;
  return isOf?.(proposes) ? accept(true) : refuse("arguments_malformed");
}

// ---- what it earns ----

/** Words alone, as a name is written, whoever sent them as a key: they identify nothing, as a number, a code or an
 *  address does. */
const IS_WORDS = /^[\p{L}\p{M}\s.,'\u2019&()/-]*$/u;
/** What a name earns: its key was found in the document's words as it was judged. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
export const gradeOf = ({ key }: Pick<C.NameStated, "key">): C.NameGrade =>
  key === null || IS_WORDS.test(key) ? "C" : "B";
export const gradesOf = (proposes: Proposes): readonly C.NameGrade[] =>
  proposes.of === "names" ? proposes.names.map(gradeOf) : [];

/** The machine's step, which carries no letter: nobody measures how faithful what a model proposes is. */
const aiStep = ({ function: engine, version }: NonNullable<Machine>) =>
  ({ step: "ai", engine, version, cap: null, calibration: null }) as const;
/** The cap of what is proposed at a place, `null` for the whole document, by the chain of the text there with the
 *  machine's step after it. */
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export function capAt(state: State, document: string, place: Extent | null, machine: Machine): Cap {
  const cited = citedFacts(state.given.text, document as Id<string>);
  const nowhere: Cap = { letter: null, undetermined: "none_measured" };
  if (!cited.ok || cited.value.chain === null) return nowhere;
  const canonical = place === null ? null : canonicalExtent(place);
  // The words read in a picture have a chain of their own.
  const picture = cited.value.pictures.find((one) => canonicalExtent(one.place) === canonical);
  const chain: Chain = picture?.chain ?? cited.value.chain;
  const at = place === null || picture !== undefined ? undefined : place;
  if (machine === null) return derivationCap(chain, at);
  const added = appendStep(chain, aiStep(machine));
  if (!added.ok) throw new TypeError(`interpretation: a machine's step was refused (${added.code})`);
  return derivationCap(added.chain, at);
}

// ---- judging it ----

/** What a judgment rests on: the call, and the document's text, read to its end. */
export type Of = {
  readonly state: State;
  readonly ctx: CallContext;
  readonly document: string;
  readonly text: TextHeld;
};
/** The text of a document whose first reading has ended, before which nothing in it can be cited, nor its chain be told;
 *  or why there is none. */
export function textRead(
  state: State,
  ctx: CallContext,
  document: string,
): Outcome<TextHeld, "document_unknown" | "document_not_in_use" | NoText, OffendingItems> {
  const held = textStands(state, ctx, document);
  if (held.ok) return held.value.stands === "read" ? held : refuse("text_waiting");
  return held;
}

/** Why something said of the document is refused for a telephone number or a street in it. A number goes by the document
 *  too: by the words quoted, by the headings of its tables and by the names of a register's fields, which name it where
 *  what is said of it doesn't. */
const contactsOf = ({ state, ctx, document, text }: Of, quotes: readonly string[] = []) => {
  const last = foundLast(state, document);
  const contacts = new Contacts(state.given.view(), function* () {
    for (const words of quotes) yield { leads: QUOTED, words };
    const given = new TextGiven(unitsAt(state, ctx, document, WHOLE) ?? []);
    if (last !== null) yield* namedAgain(factsHeld(state, document).proceeding, given);
    for (const { thing } of last === null ? [] : thingsHeld(state, document, 0)) yield* keysOf([thing]);
    yield* headed(given, telephoneHeadings(state.given.view()));
  });
  const type = last?.type ?? typeOf(text);
  return (thing: string | null, words: string, beside?: Iterable<Beside>) =>
    contacts.refused(type, thing, words, beside);
};
/** Whether a key stands in some words as an identifier does, and is no piece of a longer number or word there. */
function isStated(key: string, quote: string): boolean {
  const joins = (a = "", b = ""): boolean => /^(?:\p{Nd}\p{Nd}|\p{Script=Latin}\p{Script=Latin})$/u.test(a + b);
  for (let at = quote.indexOf(key); at !== -1; at = quote.indexOf(key, at + 1)) {
    const end = at + key.length;
    if (!joins(quote[at - 1], key[0]) && !joins(key.at(-1), quote[end])) return true;
  }
  return false;
}

type Judged<K extends string> = Outcome<true, K, OffendingItems>;
/** The refusal of a place, with what tells which place it was. */
const at = (which: readonly RefusalFact[], { code, ok, ...told }: { ok: false; code: PlaceRefused } & OffendingItems) =>
  ({ ok, code, ...told, facts: [...which, ...(told.facts ?? [])] }) as const;

/** The texts of a name that aren't the document's own words, each with the field it is in, and with what it stands
 *  under there: a fact's name says what the fact is, whoever gave it that name, and so does the kind of a name. */
function* textsOf({
  kind,
  key,
  label,
  facts: said,
}: C.NameStated): Iterable<readonly [field: string, words: string, beside: readonly Beside[]]> {
  yield ["kind", kind, []];
  for (const [words, beside] of saidUnder(key, [kind])) yield ["key", words, beside];
  for (const [words, beside] of saidUnder(label, [kind])) yield ["label", words, beside];
  for (const [words, beside] of saidUnder(said)) yield ["facts", words, beside];
}
/** Judges what names a document is proposed or stated to give. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
export function judgeNames(of: Of, names: readonly C.NameStated[]): Judged<C.NamesRefused | PlaceRefused> {
  const { state, ctx, document } = of;
  if (names.length === 0 || names.length > NAMES_MAX)
    return refuse("names_malformed", { facts: over(names.length, NAMES_MAX) });
  for (const [n, name] of names.entries()) {
    if (name.key === null && name.label === null) return refuse("names_malformed", { facts: [nth(n)] });
    for (const [field, words] of [...textsOf(name), ["quote", name.quote, []] as const]) {
      const size = lengthOf(words);
      if (shows(words) && size <= TEXT_MAX) continue;
      const long = size > TEXT_MAX ? over(size, TEXT_MAX) : [];
      return refuse("names_malformed", { facts: [nth(n), fieldOf(field), ...long] });
    }
    const place = placeGiven(state, ctx, document, name.place);
    if (!place.ok) return at([nth(n)], place);
  }
  const still = stillStands(state, ctx, document, { of: "names", names }, null);
  const contactIn = contactsOf(
    of,
    names.map(({ quote }) => quote),
  );
  for (const [n, name] of names.entries()) {
    if (still[n] !== true) return refuse("quote_not_there", { facts: [nth(n)] });
    if (name.key !== null && !isStated(name.key, name.quote)) return refuse("key_not_in_quote", { facts: [nth(n)] });
    for (const [field, words, beside] of textsOf(name)) {
      const contact = contactIn(name.kind.trim().toLowerCase(), words, beside);
      if (contact !== null) return refuse(contact, { facts: [nth(n), fieldOf(field)] });
    }
  }
  return accept(true);
}

/** The days from one local day to another. */
function daysTo(start: string, end: string): number | null {
  const days = span(`${start}T00:00:00Z`, `${end}T00:00:00Z`, { unit: "days" });
  return "min" in days ? days.min : null;
}
/** Whether a period is one of its unit. On which day a week or a fiscal year begins is its body's to say, and not asked;
 *  that the one has seven days, and the other ends on the day before the date it began on a year earlier, is the same
 *  for all. */
function isPeriod({ unit, start, end }: NonNullable<C.DataStated["period"]>): boolean {
  if ("refused" in namedPeriod(start, end)) return false;
  if (unit === "named") return true;
  if (unit === "week") return daysTo(start, end) === 6;
  if (unit === "fiscal_year")
    return daysTo(end, `${String(Number(start.slice(0, 4)) + 1).padStart(4, "0")}${start.slice(4)}`) === 1;
  const whole = civilPeriod({ date: start, unit });
  return "end" in whole && whole.start === start && whole.end === end;
}
/** The texts of what data measures, each with the field it is in: they aren't the document's own words. */
const measuredTexts = ({ measures }: C.DataStated): readonly { readonly field: string; readonly words: string }[] => {
  if (measures === null) return [];
  const names = measures.of.flatMap((one) => ("name" in one ? [{ field: "of", words: one.name }] : []));
  return [{ field: "what", words: measures.what }, ...names];
};
/** Judges what a document is proposed or stated to say of its data. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
export function judgeData(
  of: Of,
  data: readonly C.DataStated[],
): Judged<C.NamesRefused | C.DataRefused | PlaceRefused> {
  const { state, ctx, document } = of;
  if (data.length === 0 || data.length > DATA_MAX)
    return refuse("data_malformed", { facts: over(data.length, DATA_MAX) });
  const about = (n: number, says: string, field: string | null = null): readonly RefusalFact[] => [
    nth(n),
    { name: "said", code: says },
    ...(field === null ? [] : [fieldOf(field)]),
  ];
  for (const [n, one] of data.entries()) {
    const said = saidOf(one);
    if (said.length === 0) return refuse("data_malformed", { facts: [nth(n)] });
    const texts = [
      ...measuredTexts(one).map(({ field, words }) => ({ which: about(n, "measures", field), words })),
      ...said.map(({ says, quote }) => ({ which: about(n, says, "quote"), words: quote })),
    ];
    for (const { which, words } of texts) {
      const size = lengthOf(words);
      if (shows(words) && size <= TEXT_MAX) continue;
      return refuse("data_malformed", { facts: [...which, ...(size > TEXT_MAX ? over(size, TEXT_MAX) : [])] });
    }
    const subjects = one.measures?.of ?? [];
    if (one.measures !== null && (subjects.length === 0 || subjects.length > SUBJECTS_MAX))
      return refuse("data_malformed", {
        facts: [...about(n, "measures", "of"), ...over(subjects.length, SUBJECTS_MAX)],
      });
    if (one.period !== null && !isPeriod(one.period)) return refuse("data_malformed", { facts: about(n, "period") });
    for (const subject of subjects) {
      if (!("entity" in subject) || state.dimensions === null) continue;
      if (!entityOf(state.dimensions.entities, ctx, subject.entity).ok)
        return refuse("entity_unknown", { facts: about(n, "measures", "of") });
    }
    const placed = [...(one.part === null ? [] : [{ says: "part", place: one.part }]), ...said];
    for (const { says, place: given } of placed) {
      const place = placeGiven(state, ctx, document, given);
      if (!place.ok) return at(about(n, says), place);
    }
  }
  const contactIn = contactsOf(
    of,
    data.flatMap(({ measures }) => (measures === null ? [] : [measures.quote])),
  );
  for (const [n, one] of data.entries()) {
    const said = saidOf(one);
    const stand = quotesStand(state, ctx, document, said);
    for (const [i, { says }] of said.entries())
      if (stand[i] !== true) return refuse("quote_not_there", { facts: about(n, says) });
    for (const { field, words } of measuredTexts(one)) {
      const contact = contactIn(null, words);
      if (contact !== null) return refuse(contact, { facts: about(n, "measures", field) });
    }
  }
  return accept(true);
}

const isCount = (value: number): boolean => Number.isSafeInteger(value) && value >= 1;
type Table = Extract<Proposes, { readonly of: "table" }>;
const cellAt = ({ row, column }: C.TableCellStated): readonly RefusalFact[] => [
  { name: "row", value: row },
  { name: "column", value: column },
];
/** The first cell that is no cell of the table, or lies over one before it. */
function misplaced({ rows, columns, cells }: Table): C.TableCellStated | undefined {
  const isIn = (cell: C.TableCellStated): boolean =>
    [cell.row, cell.column, cell.rows, cell.columns].every(isCount) &&
    cell.row + cell.rows - 1 <= rows &&
    cell.column + cell.columns - 1 <= columns;
  const meet = (a: C.TableCellStated, b: C.TableCellStated): boolean =>
    a.row < b.row + b.rows &&
    b.row < a.row + a.rows &&
    a.column < b.column + b.columns &&
    b.column < a.column + a.columns;
  return cells.find((cell, n) => !isIn(cell) || cells.slice(0, n).some((other) => meet(cell, other)));
}
function judgeTable(of: Of, table: Table, machine: Machine): Judged<C.ContentRefused | PlaceRefused> {
  const { state, ctx, document } = of;
  // canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
  if (machine !== null && state.above?.measured(machine.function, machine.version) !== true)
    return refuse("table_engine_unmeasured");
  const place = placeGiven(state, ctx, document, table.place);
  if (!place.ok) return place;
  if (place.value.kind !== "pdf-page" || place.value.rect === undefined)
    return refuse("table_malformed", { facts: [fieldOf("place")] });
  const { cells } = table;
  if (cells.length === 0 || cells.length > TABLE_CELLS_MAX)
    return refuse("table_malformed", { facts: over(cells.length, TABLE_CELLS_MAX) });
  for (const field of ["rows", "columns"] as const)
    if (!isCount(table[field])) return refuse("table_malformed", { facts: [fieldOf(field)] });
  const wrong = misplaced(table);
  if (wrong !== undefined) return refuse("table_malformed", { facts: cellAt(wrong) });
  const there = quotesAt(
    state,
    ctx,
    document,
    place.value,
    cells.map(({ text: words }) => words),
  );
  const contactIn = contactsOf(of);
  const beside = besideCells(cells);
  for (const cell of cells) {
    if (there?.has(cell.text) !== true) return refuse("quote_not_there", { facts: cellAt(cell) });
    const contact = contactIn(null, cell.text, beside.get(cell));
    if (contact !== null) return refuse(contact, { facts: cellAt(cell) });
  }
  return accept(true);
}
function judgeCleaned(
  of: Of,
  { place: given, text: words }: Extract<Proposes, { readonly of: "cleaned" }>,
): Judged<C.ContentRefused | PlaceRefused> {
  const { state, ctx, document } = of;
  const size = lengthOf(words);
  if (!shows(words) || size > CLEANED_MAX) return refuse("cleaned_malformed", { facts: over(size, CLEANED_MAX) });
  const place = placeGiven(state, ctx, document, given);
  if (!place.ok) return place;
  // Nothing is cleaned where nothing was read.
  if (digestAt(state, ctx, document, place.value) === null) return refuse("quote_not_there");
  // Its own rows have headings too, which the page they were read on may not tell apart.
  const cleaned = { kind: "body", says: "document", place: place.value, text: words, machineRead: true } as const;
  const contact = contactsOf(of)(
    null,
    words,
    headed(new TextGiven([cleaned]), telephoneHeadings(of.state.given.view())),
  );
  return contact === null ? accept(true) : refuse(contact);
}
function judgeParts(of: Of, proposed: C.PartsToInterpret): Judged<C.ContentRefused | PlaceRefused | "purpose_unknown"> {
  const { state, ctx, document } = of;
  const { parts } = proposed;
  if (parts.length === 0 || parts.length > PARTS_MAX)
    return refuse("parts_malformed", { facts: over(parts.length, PARTS_MAX) });
  if (!isFor(proposed.for)) return refuse("parts_malformed", { facts: [fieldOf("for")] });
  if (!seesPurpose(state, ctx, proposed.for)) return refuse("purpose_unknown");
  for (const [n, { part, quote }] of parts.entries()) {
    const place = placeGiven(state, ctx, document, part);
    if (!place.ok) return at([nth(n)], place);
    if (!shows(quote) || quotesAt(state, ctx, document, place.value, [quote])?.has(quote) !== true)
      return refuse("quote_not_there", { facts: [nth(n)] });
  }
  return accept(true);
}
/** Judges what is proposed of a document, by the program that proposes it where one does. */
export function judgeProposed(
  of: Of,
  proposes: Proposes,
  machine: Machine,
): Judged<C.ContentRefused | PlaceRefused | "purpose_unknown"> {
  if (proposes.of === "names") return judgeNames(of, proposes.names);
  if (proposes.of === "data") return judgeData(of, proposes.data);
  if (proposes.of === "table") return judgeTable(of, proposes, machine);
  return proposes.of === "cleaned" ? judgeCleaned(of, proposes) : judgeParts(of, proposes);
}

/** Whether what is asked for says what it is for, as parts to interpret must. */
export const isPurposed = ({
  seeks,
  for: purposed,
}: {
  readonly seeks: string;
  readonly for: Purpose | null;
}): boolean => seeks !== "parts" || (purposed !== null && isFor(purposed));
