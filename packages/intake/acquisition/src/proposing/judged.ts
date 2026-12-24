// What is proposed or stated of a document, held to the document's own words: one judge for a proposal as it comes, for the
// same as it is taken up, and for what a member states. It writes nothing and awaits nothing.
import type { Extent } from "@civicsmith/found-passages";
import type { Purpose, PurposeUnknown } from "@civicsmith/intake-capture";
import { type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { liveFor } from "../calibrating/index.ts";
import { contactsIn } from "../contacts.ts";
import { allStand, placeIn, textAt, wordsStand } from "../places.ts";
import { firstEnded, type HeldText, purposeSeen, textHeld } from "../standing.ts";
import { asJson, type State } from "../state.ts";
import type { BodyOf } from "../units.ts";
import {
  accept,
  CLEANED_MAX,
  FACTS_CHARACTERS,
  isObject,
  NAME_TEXT_MAX,
  NAMES_MAX,
  PARTS_MAX,
  refuse,
  TABLE_CELLS_MAX,
  wordsOf,
} from "../values.ts";

/** Words not found in a text of which more is to come are not said to be missing. */
type NotThere = "quote_not_there" | C.TextWaiting;
export const notThere = (state: State, held: HeldText): NotThere =>
  firstEnded(state, held.document) ? "quote_not_there" : "text_waiting";

// ---- names ----

export type NameJudged = Omit<C.NameStated, "place"> & { readonly place: Extent; readonly machineRead: boolean };
type NamesRefused = C.NamesRefused | C.PlaceRefused | C.TextWaiting;

/** Whether a text shows something and is no longer than one of a name may be. It is kept as sent, never tidied: a key and
 *  a quote are the document's own, letter for letter. */
const isShown = (value: string): boolean =>
  wordsOf(value, NAME_TEXT_MAX) !== null && [...value].length <= NAME_TEXT_MAX;
/** Every text and number in a value, with the names of its fields. */
function* textsIn(value: JsonValue): Generator<string> {
  if (typeof value === "string" || typeof value === "number") yield String(value);
  else if (Array.isArray(value)) for (const one of value) yield* textsIn(one);
  else if (isObject(value))
    for (const [field, one] of Object.entries(value)) {
      yield field;
      yield* textsIn(one as JsonValue);
    }
}
const isFormed = ({ kind, key, label, quote, facts }: C.NameStated): boolean =>
  (key !== null || label !== null) &&
  [kind, quote, key ?? kind, label ?? kind].every(isShown) &&
  asJson(facts).length <= FACTS_CHARACTERS &&
  [...textsIn(facts)].every(isShown);
/** `person` in whatever case it was written, since what is refused of one would else be let in by a capital. */
const isPerson = ({ kind }: C.NameStated): boolean => kind.trim().toLowerCase() === "person";

export function judgeNames(
  state: State,
  held: HeldText,
  names: readonly C.NameStated[],
): Outcome<readonly NameJudged[], NamesRefused, OffendingItems> {
  if (names.length === 0 || names.length > NAMES_MAX || !names.every(isFormed)) return refuse("names_malformed");
  const contacts = contactsIn(state);
  const judged: NameJudged[] = [];
  for (const name of names) {
    const { key, label, quote, facts } = name;
    const place = placeIn(state, held, name.place);
    if (!place.ok) return place;
    const stands = wordsStand(state, held, place.value, quote);
    if (stands === null) return refuse(notThere(state, held));
    if (key !== null && !quote.includes(key)) return refuse("key_not_in_quote");
    if (isPerson(name)) {
      const found = [key ?? "", label ?? "", ...textsIn(facts)].map((text) => contacts(text, true));
      if (found.some(({ phone }) => phone)) return refuse("phone_in_text");
      if (found.some(({ street }) => street)) return refuse("street_address_in_text");
    }
    judged.push({ kind: name.kind, key, label, quote, facts, place: place.value, machineRead: stands.machineRead });
  }
  return accept(judged);
}

// ---- a table ----

const isCount = (value: number): boolean => Number.isSafeInteger(value) && value >= 1;
type Table = Extract<C.ReadingContent, { readonly of: "table" }>;
function isLaidOut({ rows, columns, cells }: Table): boolean {
  if (!isCount(rows) || !isCount(columns) || cells.length === 0 || cells.length > TABLE_CELLS_MAX) return false;
  const isInside = cells.every(
    (one) =>
      [one.row, one.column, one.rows, one.columns].every(isCount) &&
      one.row + one.rows - 1 <= rows &&
      one.column + one.columns - 1 <= columns,
  );
  if (!isInside) return false;
  return cells.every((one, i) =>
    cells
      .slice(i + 1)
      .every(
        (other) =>
          other.row >= one.row + one.rows ||
          one.row >= other.row + other.rows ||
          other.column >= one.column + one.columns ||
          one.column >= other.column + other.columns,
      ),
  );
}
/** The words of a table's cells. An empty cell holds none, and says nothing of the page. */
export const cellWords = (cells: readonly C.TableCellStated[]): readonly string[] => [
  ...new Set(cells.map(({ text }) => text).filter((text) => text.trim() !== "")),
];

// ---- a cleaned text ----

/** A digest of the document's own text at a place, `null` where there is none: the one thing by which it can be told later
 *  whether a cleaned text is still of the words it was made from, being none of them itself. */
export function digestAt(state: State, of: BodyOf, place: Extent): Sha256Hex | null {
  let digest = "";
  let element: number | null = null;
  let held = "";
  // An element's runs are read as one text, as where its words are looked for, so how it was divided changes nothing.
  for (const { unit, text } of textAt(state, of, place)) {
    if (unit.says === "envelope" && place.kind !== "doc-part") continue;
    const [seq] = unit.order;
    if (element !== null && element !== seq) digest = sha256(`${digest}\n${held}`);
    held = element === seq ? held + text : text;
    element = seq;
  }
  return element === null ? null : sha256(`${digest}\n${held}`);
}
/** Whether the text a cleaned one was made from is what stands at its place now; `null` where nothing is read there. */
export function sourceStands(state: State, document: string, place: Extent, digest: Sha256Hex): boolean | null {
  const held = textHeld(state, document);
  if (!held.ok || !placeIn(state, held.value, place).ok) return null;
  const now = digestAt(state, held.value, place);
  if (now === null || now === digest) return now === null ? null : true;
  return firstEnded(state, document) ? false : null;
}

// ---- whatever is proposed ----

export type Judged =
  | { readonly of: "names"; readonly names: readonly NameJudged[] }
  | (Omit<Table, "place"> & { readonly place: Extent })
  | { readonly of: "cleaned"; readonly place: Extent; readonly text: string; readonly digest: Sha256Hex }
  | { readonly of: "parts"; readonly for: Purpose; readonly parts: readonly Extent[] };

/** Holds what is proposed to the document. `program` is the machine's that says a table, `null` where a member does, who
 *  claims a structure in their own name. */
export function judgeProposed(
  state: State,
  ctx: CallContext,
  held: HeldText,
  proposes: C.ReadingProposal["proposes"],
  program: C.ReadingProposal["machine"],
): Outcome<Judged, C.ContentRefused | C.PlaceRefused | C.TextWaiting | PurposeUnknown, OffendingItems> {
  if (proposes.of === "names") {
    const names = judgeNames(state, held, proposes.names);
    return names.ok ? accept({ of: "names", names: names.value }) : names;
  }
  if (proposes.of === "parts") {
    const { for: of, parts } = proposes;
    if (parts.length === 0 || parts.length > PARTS_MAX || (of.question === null && of.project === null))
      return refuse("parts_malformed");
    if (!purposeSeen(state, ctx, of)) return refuse("purpose_unknown");
    const places: Extent[] = [];
    for (const { part, quote } of parts) {
      const place = placeIn(state, held, part);
      if (!place.ok) return place;
      if (quote.trim() === "" || wordsStand(state, held, place.value, quote) === null)
        return refuse(notThere(state, held));
      places.push(place.value);
    }
    return accept({ of: "parts", for: of, parts: places });
  }
  const place = placeIn(state, held, proposes.place);
  if (!place.ok) return place;
  if (proposes.of === "cleaned") {
    const shows = wordsOf(proposes.text, CLEANED_MAX) !== null && [...proposes.text].length <= CLEANED_MAX;
    if (!shows) return refuse("cleaned_malformed");
    const digest = digestAt(state, held, place.value);
    if (digest === null) return refuse(notThere(state, held));
    return accept({ of: "cleaned", place: place.value, text: proposes.text, digest });
  }
  if (place.value.kind !== "pdf-page" || place.value.rect === undefined || !isLaidOut(proposes))
    return refuse("table_malformed");
  // canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
  if (program !== null && liveFor(state, program.function, program.version) === null)
    return refuse("table_engine_unmeasured");
  if (!allStand(state, held, place.value, cellWords(proposes.cells))) return refuse(notThere(state, held));
  return accept({ ...proposes, place: place.value });
}
