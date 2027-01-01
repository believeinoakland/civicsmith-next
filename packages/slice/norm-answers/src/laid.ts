// What members laid, read out of the record into the form in which `found/rule-questions` takes it: the words from the
// documents as they read now, and nothing of what a member said but which document, which kind and which piece. It says
// nothing of whether a thing counts here or stands: whoever chooses the rows asks that.
//
// Rule: slots. Each document of a thing laid has its place in it: `of` for a passage and the keeper's writing;
// `listed:<n>` and `held:<n>` for a look, and `term:<key>` for the piece that gives a term. The parts of a slot are
// `shows`, `day`, `inFavor`, `against`, `present`, `dated` and `mark:<n>`, and of a term `term`.
import { type Passage, passageWithin } from "@civicsmith/found-passages";
import {
  type DocumentLaid,
  daysIn,
  type Laid,
  mayBeDay,
  OUTCOME_METHOD,
  type RecordLooked,
  type RuleQuestion,
  standsIn,
  sumsIn,
  termStands,
  type WordsRead,
  wholeSentences,
} from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { contentNamed, type PieceAsked, type PieceNamed } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import {
  type Asks,
  hides,
  isChecked,
  overUnitsBy,
  placesIn,
  runningOver,
  runsOver,
  searchedIn,
  spaced,
  textAt,
  wordsIn,
} from "./found.ts";
import type { ListHeld } from "./list.ts";
import { onceIn } from "./once.ts";
import { enteredHeld, gradeHeld, transportHeld } from "./recorded.ts";
import { idOf, type State } from "./state.ts";
import { LAID_DOCUMENT, LAID_PIECE } from "./tables.ts";
import { dayOfInstant, orNullText } from "./values.ts";

type Read = WordsRead<Id<string>>;
/** A document in a slot, and the pieces given with it, by part. */
export type Slot = {
  readonly slot: string;
  readonly document: string;
  readonly as: string;
  readonly day: string | null;
  readonly gone: string | null;
  readonly pieces: ReadonlyMap<string, PieceAsked>;
};

type Part = readonly [string, PieceAsked | null];
const slotOf = (slot: string, of: C.DocumentAsLaid, day: string | null, parts: readonly Part[]): Slot => ({
  slot,
  document: of.document,
  as: of.as,
  day,
  gone: null,
  pieces: new Map(
    [...parts, ["dated", of.dated] as const, ...of.marks.map((mark, n) => [`mark:${n}`, mark] as const)].flatMap(
      ([part, piece]) => (piece === null ? [] : [[part, piece] as const]),
    ),
  ),
});
/** What a member asks to lay, by slots. */
export function slotsOf(lays: C.LaidAsked): readonly Slot[] {
  if (lays.lays === "look")
    return [
      ...lays.listed.map((of, n) => slotOf(`listed:${n}`, of, null, [])),
      ...lays.held.map(({ day, of }, n) => slotOf(`held:${n}`, of, day, [])),
      ...lays.terms.map(({ term, piece }) =>
        slotOf(`term:${term}`, { document: piece.document, as: "", marks: [], dated: null }, null, [["term", piece]]),
      ),
    ];
  const { votes } = lays;
  const counts: readonly Part[] =
    votes === null
      ? []
      : [
          ["inFavor", votes.inFavor],
          ["against", votes.against],
          ["present", votes.present],
        ];
  return [slotOf("of", lays.of, null, [["shows", lays.shows], ["day", lays.day], ...counts])];
}
const numberOf = (name: string): number => Number(name.slice(name.indexOf(":") + 1));
const ordered = <T>(each: readonly (readonly [string, T])[], of: string): readonly T[] =>
  each
    .filter(([name]) => name.startsWith(`${of}:`))
    .sort(([one], [other]) => numberOf(one) - numberOf(other))
    .map(([, value]) => value);
/** The same the other way: what `lay` was given, less the papers and the terms of a look that are gone; `null` where the
 *  passage is, or every paper of the look. */
export function asLaid(lays: C.LaidAsked["lays"], all: readonly Slot[]): C.LaidAsked | null {
  const slots = all.filter(({ gone }) => gone === null);
  const ofSlot = ({ document, as, pieces }: Slot): C.DocumentAsLaid => ({
    document,
    as,
    marks: ordered([...pieces], "mark"),
    dated: pieces.get("dated") ?? null,
  });
  if (lays === "look") {
    const named = slots.map((one) => [one.slot, one] as const);
    const listed = ordered(named, "listed").map(ofSlot);
    const terms = slots.flatMap(({ slot, pieces }) => {
      const piece = slot.startsWith("term:") ? pieces.get("term") : undefined;
      return piece === undefined ? [] : [{ term: slot.slice("term:".length), piece }];
    });
    const held = ordered(named, "held").map((one) => ({ day: one.day ?? "", of: ofSlot(one) }));
    return listed.length + held.length === 0 ? null : { lays, listed, held, terms };
  }
  const [slot] = slots;
  const shows = slot?.pieces.get("shows");
  if (slot === undefined || shows === undefined) return null;
  const [inFavor, against] = [slot.pieces.get("inFavor"), slot.pieces.get("against")];
  return {
    lays,
    of: ofSlot(slot),
    shows,
    day: slot.pieces.get("day") ?? null,
    votes:
      inFavor === undefined || against === undefined
        ? null
        : { inFavor, against, present: slot.pieces.get("present") ?? null },
  };
}
/** What was laid, by slots, as it is kept: the pieces of a document that went are gone with it. */
export function slotsHeld(state: State, laid: string): readonly Slot[] {
  const pieces = state.rows(sql`SELECT * FROM ${LAID_PIECE} WHERE laid = ${laid} ORDER BY slot, part`);
  return state.rows(sql`SELECT * FROM ${LAID_DOCUMENT} WHERE laid = ${laid} ORDER BY slot`).map((row) => ({
    slot: String(row.slot),
    document: String(row.document),
    as: String(row.as_kind),
    day: orNullText(row.day),
    gone: orNullText(row.gone),
    pieces: new Map(
      pieces
        .filter((one) => one.slot === row.slot)
        .map((one) => [String(one.part), { document: String(one.document), address: String(one.address) }]),
    ),
  }));
}

// ---- words and documents as they are read ----

/** The words of a piece, `null` where they aren't there whole, or no more as its document reads now: the file's own, a machine's, or a machine's that a member
 *  checked against the page. */
export function pieceRead(state: State, piece: PieceAsked | undefined): Read | null {
  if (piece === undefined) return null;
  return onceIn(state, null, `held piece ${canonicalJson([piece.document, piece.address])}`, () =>
    pieceNow(state, piece),
  );
}
function pieceNow(state: State, piece: PieceAsked): Read | null {
  const { contents, whole } = state.given;
  const [held = null] = contentNamed(contents, whole(), [piece as unknown as PieceNamed]);
  if (held === null || held.withdrawn || held.text.words === null || !held.text.whole) return null;
  const passage: Passage<Id<string>> = { document: held.document, extent: held.place };
  const { words, stretches } = held.text;
  // A piece keeps the words it was made with: where its document reads otherwise there now, it can't be read.
  const now = textAt(state, passage);
  if (now === null ? !held.current : !spaced(now.words).includes(spaced(words))) return null;
  if (!stretches.some(({ machineRead }) => machineRead)) return { passage, words, text: "own" };
  return { passage, words, text: isChecked(state, held.document, held.place, words) ? "checked" : "machine" };
}
/** The words of a piece widened to the whole sentences of the text it stands in, as a member can't cut away what makes
 *  them doubtful. Where the words stand there more than once, all that lies between is taken with them; `null` where they
 *  can't be found again. */
function sentencesRead(state: State, { list, place }: ListHeld, question: string, read: Read | null): Read | null {
  if (read === null) return null;
  const { document, extent } = read.passage;
  const { units } = searchedIn(state, document);
  const own = units.find((unit) => passageWithin({ document, extent }, [{ document, extent: unit.place }]));
  const text = own?.text.includes(read.words) === true ? own.text : units.map((unit) => unit.text).join("\n");
  const starts: number[] = [];
  for (let at = text.indexOf(read.words); at >= 0; at = text.indexOf(read.words, at + 1)) starts.push(at);
  if (starts.length === 0) return null;
  const whole = starts.map((start) =>
    wholeSentences(list, question, text, { start, end: start + read.words.length }, place),
  );
  const [start, end] = [Math.min(...whole.map((one) => one.start)), Math.max(...whole.map((one) => one.end))];
  // What is added may have been read by a machine where the piece itself was checked.
  const isMachine = end - start > read.words.length && units.some((unit) => unit.read === "machine");
  return { ...read, words: text.slice(start, end), text: isMachine ? "machine" : read.text };
}
/** The one day that a text gives, `null` for none, several or one that can't be told. */
function oneDay({ place }: ListHeld, words: string | undefined): string | null {
  const days = [...new Set(words === undefined ? [] : daysIn(words, place).map(({ day }) => day))];
  return days.length === 1 ? (days[0] ?? null) : null;
}
/** The day on which a copy was had, in the zone of the list's place. */
export function hadOn(state: State, { zone }: ListHeld, document: string): string | null {
  const entered = enteredHeld(state, idOf(document));
  return entered === null ? null : dayOfInstant(entered, zone);
}
type System = {
  readonly hosts?: readonly string[];
  readonly path?: { readonly re: string; readonly flags?: string };
  readonly republishes?: boolean;
  readonly whose?: readonly string[];
};
const ADDRESS = /^https?:\/\/([^/:?#@]+)(?::\d+)?([/?][^#]*)?(?:#|$)/i;
/** Whether a copy was fetched from a system that the profile of the list's place says is one of the list's bodies' own,
 *  by the address that served it. One that somebody brought wasn't, and of a system that names no body it isn't told. */
function hadFrom(state: State, { list, place }: ListHeld, document: string): DocumentLaid["had"] {
  const fetched = transportHeld(state, idOf(document));
  const systems = (place.view.systems ?? []) as unknown as readonly System[];
  const lists = (place.view.rule_lists ?? []) as unknown as readonly { list: string; whose: readonly string[] }[];
  const theirs = new Set(lists.filter((one) => one.list === list.list).flatMap(({ whose }) => whose));
  const isOwn = (address: string): boolean => {
    const [, host, at = "/"] = ADDRESS.exec(address) ?? [];
    const named = systems.filter(
      ({ hosts, path }) =>
        host !== undefined &&
        hosts?.includes(host.toLowerCase()) === true &&
        (path === undefined || new RegExp(path.re, path.flags).test(at)),
    );
    return (
      named.length > 0 &&
      named.every(({ republishes, whose }) => republishes !== true && whose?.some((body) => theirs.has(body)) === true)
    );
  };
  return fetched.ok && fetched.value.some(({ servedFrom }) => isOwn(servedFrom)) ? "from_body" : "otherwise";
}
/** What a copy of a document is worth as evidence, by its letter; `null` for one without, as a member's own account. */
export const letterOf = (state: State, document: string): DocumentLaid["copy"] => {
  const grade = gradeHeld(state, idOf(document));
  return grade.ok ? grade.value.letter : null;
};
/** The words by which a document gives its own day, `null` where none were given or they don't give one day, where a
 *  machine read them and nobody checked them, and of a copy without a letter: these count for nothing. */
export function datedBy(state: State, held: ListHeld, { document, pieces }: Slot): Read | null {
  const read = pieceRead(state, pieces.get("dated"));
  const isEvidence = read !== null && read.text !== "machine" && letterOf(state, document) !== null;
  return isEvidence && oneDay(held, read.words) !== null ? read : null;
}
/** The day that a document gives as its own, `null` where none is known. */
export const ownDay = (state: State, held: ListHeld, slot: Slot): string | null =>
  oneDay(held, datedBy(state, held, slot)?.words);
/** Whether a call itself reads the words by which a document gives its own day. */
export function isDayRead({ given }: State, ctx: CallContext, { pieces }: Slot): boolean {
  const piece = pieces.get("dated");
  const [read = null] = piece === undefined ? [] : contentNamed(given.contents, ctx, [piece as unknown as PieceNamed]);
  return read !== null && !read.withdrawn && read.text.words !== null;
}
/** A document as it is laid. `byThen` says that its kind shows a thing only by a day: that of its copy, where it gives
 *  none itself; `handed`, how it reached the team by its members' words, where it wasn't fetched from the body itself. */
function documentLaid(
  state: State,
  held: ListHeld,
  slot: Slot,
  byThen: boolean,
  handed: DocumentLaid["had"] | null = null,
): DocumentLaid<Id<string>> {
  const had = hadFrom(state, held, slot.document);
  const letter = letterOf(state, slot.document);
  const given = ownDay(state, held, slot);
  return {
    document: idOf(slot.document),
    as: slot.as,
    marks: [...slot.pieces].flatMap(([part, piece]) =>
      part.startsWith("mark:") ? (pieceRead(state, piece) ?? []) : [],
    ),
    copy: letter,
    had: had === "from_body" ? had : (handed ?? had),
    dated: given ?? (byThen && letter !== null ? hadOn(state, held, slot.document) : null),
  };
}

// ---- a passage, and the keeper's writing ----

/** What a question asks of a document of one act alone, as a search: kept for this list, by this place's words and these
 *  fixed steps, each of which a release may change. */
export const asksOf = ({ ref, list, place, placeSha }: ListHeld, question: string): Asks => ({
  key: `${OUTCOME_METHOD} ${placeSha} ${ref.sha256} ${question}`,
  find: (text) => standsIn(list, question, text, place),
});

/** An amount of money as it is read. */
export type Sum = NonNullable<ReturnType<typeof sumsIn>[number]["figure"]>;
/** What is given of a document that several passages of it share: the words of each laid before the question, and what a
 *  member said of each sum in it. */
export type OfDocument = {
  readonly laid: readonly Read[];
  readonly said: (sum: Sum) => string | null;
};
/** Every sum of money in a document from which an amount is laid, whatever it is called, with what a member said that it
 *  is. One that stands only where units are joined, as a sign in one cell and its digits in the next, and that nothing
 *  laid holds whole, leaves the document read in part. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
function sumsLaid(
  state: State,
  { place }: ListHeld,
  document: string,
  { laid, said }: OfDocument,
): Laid<Id<string>>["sums"] {
  const { units, through } = searchedIn(state, document);
  const find = (text: string) => sumsIn(text, place);
  const within = units.flatMap((unit) => find(unit.text).map(({ start, end }) => wordsIn(document, unit, start, end)));
  const { held, isOther } = overUnitsBy(state, document, { key: "sums", find }, laid);
  const each = [...within, ...held].map((read) => {
    const [{ figure = null } = {}] = find(read.words);
    return { read, said: figure === null ? null : said(figure) };
  });
  const isHiding = hides(state, document, (text) => find(text).length > 0);
  return { each, through: isOther || isHiding ? "part" : through };
}
/** The words that a passage shows, widened to whole sentences, `null` where they are not there, or where another piece
 *  that a member gave with it, as of its day or a count, can't be read. */
export const shownIn = (state: State, held: ListHeld, question: string, { pieces }: Slot): Read | null =>
  [...pieces].every(([part, piece]) => part.startsWith("mark:") || pieceRead(state, piece) !== null)
    ? sentencesRead(state, held, question, pieceRead(state, pieces.get("shows")))
    : null;
/** Something laid as a passage, whose words are there. A document of one act alone is searched whole; one in which
 *  something stands only where units are joined was read in part, unless a passage laid holds it. */
export function passageLaid(
  state: State,
  held: ListHeld,
  question: RuleQuestion,
  {
    laid,
    slot,
    shows,
    of,
    handed,
  }: { laid: string; slot: Slot; shows: Read; of: OfDocument; handed: DocumentLaid["had"] | null },
): Laid<Id<string>> {
  const at = (part: string): Read | null => pieceRead(state, slot.pieces.get(part));
  const kind = question.settledBy.find(({ document }) => document === slot.as);
  const [inFavor, against] = [at("inFavor"), at("against")];
  const base = {
    laid,
    of: documentLaid(state, held, slot, kind?.gives === "by_then", handed),
    shows,
    day: sentencesRead(state, held, question.question, at("day")),
    votes: inFavor === null || against === null ? null : { inFavor, against, present: at("present") },
    sums: question.takes.kind === "figure" ? sumsLaid(state, held, slot.document, of) : null,
  };
  if (kind?.ofOneAct !== true) return { ...base, elsewhere: [], through: null };
  const asks = asksOf(held, question.question);
  const found = placesIn(state, slot.document, asks);
  const elsewhere = found.places.flatMap(([n, start, end]) => {
    const unit = found.in.units[n];
    return unit === undefined ? [] : [wordsIn(slot.document, unit, start, end)];
  });
  const { isOther } = overUnitsBy(state, slot.document, asks, of.laid);
  const isHiding = hides(state, slot.document, (text) => asks.find(text).length > 0);
  return { ...base, elsewhere, through: isOther || isHiding ? "part" : found.in.through };
}

// ---- a look ----

/** The words in which a calendar names the one year it is of: those of the first unit that names a year outside a day,
 *  where every such unit names that one; else `null`. */
function yearRead(document: string, units: ReturnType<typeof searchedIn>["units"], { place }: ListHeld): Read | null {
  const naming = units.flatMap((unit) => {
    const days = daysIn(unit.text, place);
    const years = [...unit.text.matchAll(/(?<!\d)(?:19|20)\d{2}(?!\d)/g)].filter(
      ({ index }) => !days.some(({ start, end }) => index >= start && index < end),
    );
    return years.length === 0 ? [] : [{ unit, years: years.map(([year]) => year) }];
  });
  const [first] = naming;
  return first !== undefined && new Set(naming.flatMap(({ years }) => years)).size === 1
    ? wordsIn(document, first.unit)
    : null;
}
/** Whether a paper laid as a list of a record's days gives none, whatever it says of them; or the words given for the day
 *  it was made don't tell that day now, without which it would seem to reach further than it does. */
export function isListUntold(state: State, held: ListHeld, listed: Slot): boolean {
  if (!listed.slot.startsWith("listed:")) return false;
  const { units } = searchedIn(state, listed.document);
  const isDated = !listed.pieces.has("dated") || letterOf(state, listed.document) === null;
  return (
    !units.some(({ text }) => daysIn(text, held.place).some(({ day }) => day !== null)) ||
    !(isDated || datedBy(state, held, listed) !== null)
  );
}
/** Whether a text names a day, or one that can't be told and may be that. */
function namesDay(units: ReturnType<typeof searchedIn>["units"], day: string, { place }: ListHeld): boolean {
  const isIt = (one: string | null, words: string) => (one === null ? mayBeDay(words, day, place) : one === day);
  return (
    units.some(({ text }) => daysIn(text, place).some((one) => isIt(one.day, text.slice(one.start, one.end)))) ||
    runningOver(units, (text) => daysIn(text, place)).some((one) => isIt(one.day, one.words))
  );
}
/** A look through a record. The terms are as the act's own documents write them; the days listed, how far a list reaches
 *  and the items that name the act are found here. A list begins by the first day it lists and reaches the last, but
 *  one that the list says is of a year and that names it (`year`), and never past the day it was made or, where it gives none, the day its copy was had. Its papers are searched by the terms
 *  of the other looks before the question too, `beside`: by whichever a paper names the act, it does. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function lookLaid(
  state: State,
  held: ListHeld,
  question: RuleQuestion,
  looked: string,
  slots: readonly Slot[],
  beside: readonly Slot[] = [],
): RecordLooked<Id<string>> {
  const of = (kind: string) => slots.filter(({ slot }) => slot.startsWith(`${kind}:`));
  const absence = "absence" in question.takes ? question.takes.absence : null;
  const ownWords = (absence?.terms ?? []).flatMap((one) => ("words" in one ? one.words : []));
  const terms = of("term").flatMap(({ slot, pieces }) => {
    const read = pieceRead(state, pieces.get("term"));
    return read === null ? [] : [{ term: slot.slice("term:".length), read }];
  });
  const listed = of("listed").flatMap((slot) => {
    const { units, through } = searchedIn(state, slot.document);
    const document = documentLaid(state, held, slot, false);
    const found = units.map((unit) => ({ unit, days: daysIn(unit.text, held.place) }));
    // A day that can't be told may be one of the record's, so of a list that holds one only a part was read.
    // So may one that runs over two units, as a month in one cell and its day in the next.
    const isUntold =
      found.some((one) => one.days.some(({ day }) => day === null)) ||
      runningOver(units, (text) => daysIn(text, held.place)).length > 0 ||
      hides(state, slot.document, (text) => daysIn(text, held.place).length > 0);
    const days = found.flatMap(({ unit, days: all }) =>
      all.flatMap(({ start, end, day }) =>
        day === null ? [] : [{ day, read: wordsIn(slot.document, unit, start, end) }],
      ),
    );
    const sorted = days.map(({ day }) => day).sort();
    const [begins, last, made] = [sorted[0], sorted.at(-1), document.dated ?? hadOn(state, held, slot.document)];
    // One that lists no day tells nothing here, and stands unread before the question (`outcome.ts`).
    if (begins === undefined || last === undefined || made === null) return [];
    return [
      {
        of: document,
        through: isUntold ? ("part" as const) : through,
        days,
        begins,
        reaches: last < made ? last : made,
        year: yearRead(slot.document, units, held),
      },
    ];
  });
  const others = beside.flatMap(({ pieces }) => pieceRead(state, pieces.get("term"))?.words ?? []);
  const sought = [...new Set([...terms.map(({ read }) => read.words), ...others, ...ownWords])];
  const isNamed = (text: string): boolean => sought.some((words) => termStands(text, words));
  const heldDays = of("held").map((slot) => {
    const { units, through } = searchedIn(state, slot.document);
    const named = units.filter(({ text }) => isNamed(text)).map((unit) => wordsIn(slot.document, unit));
    // Where a term runs over two units the items that name it aren't told by themselves, and a paper that names days and
    // not this one isn't shown to be of it: neither was read whole for what is asked.
    const isOver = sought.some((words) => runsOver(units, words, termStands)) || hides(state, slot.document, isNamed);
    const day = slot.day ?? "";
    const isOfDay = absence?.listed === null || namesDay(units, day, held);
    const as = documentLaid(state, held, slot, false);
    return { day, of: as, through: isOver || !isOfDay ? ("part" as const) : through, named };
  });
  return { looked, listed, held: heldDays, terms };
}
