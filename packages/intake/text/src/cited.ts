// What a citation of a document is judged against: the facts of its container, whether a place lies in it, whether the
// names in one are its own, its chain, and the chain of each picture's words.
import { formatRows } from "@civicsmith/found-formats";
import {
  checkExtentBounds,
  type DocPartExtent,
  type DocumentFacts,
  type Extent,
  type ExtentBounds,
  type ExtentOutside,
  type Rect,
  readExtent,
} from "@civicsmith/found-passages";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { HIDDEN_FIELDS } from "@civicsmith/intake-withholding";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accountOf, lastUnit, pageAt, pagesIn, says, spotOf, wordsRead } from "./held.ts";
import { readAt } from "./missing.ts";
import { pageOf } from "./places.ts";
import { type Body, State } from "./state.ts";
import { BESIDE, MISSED } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** What is known of the document a text is of, but for the pictures on its pages, which their accounts have. A text that
 *  nobody finished has what its reader told as it went. */
// canon:2j973e — A container's extents have three states, and are never zero
export function factsKept(state: State, body: Body): DocumentFacts {
  const end = says(state, body, "structureEnd") as { readonly facts: DocumentFacts } | null;
  const kept = says(state, body, "facts") ?? end?.facts ?? null;
  if (kept !== null) return { ...kept, pages: kept.pages ?? body.pages, pageImages: null };
  const format = says(state, body, "profile")?.format.format ?? null;
  return {
    container: formatRows.find((row) => row.format === format)?.container ?? null,
    pages: body.pages,
    pageBoxes: null,
    paragraphs: null,
    slides: null,
    shapes: null,
    tables: null,
    sheets: null,
    parts: null,
    pageImages: null,
  };
}
function factsOf(state: State, body: Body): DocumentFacts {
  const facts = factsKept(state, body);
  if (facts.container !== "pdf") return facts;
  const painted = new Map<number, readonly Rect[]>();
  for (const { record } of pagesIn(state, body))
    if (record.pictures !== null) painted.set(record.page, record.pictures);
  return { ...facts, pageImages: painted };
}
/** How a place is refused that lies outside the document a text is of, `null` for one that is in it, or may be. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export function outsideOf(
  state: State,
  body: Body,
  place: Extent,
): Exclude<ExtentBounds, { readonly ok: true }> | null {
  const facts = factsKept(state, body);
  const page = place.kind === "image" && facts.container === "pdf" ? pageOf(place) : null;
  const painted = page === null ? null : (pageAt(state, body, page)?.record.pictures ?? null);
  const pageImages = page === null || painted === null ? null : new Map([[page, painted]]);
  const bounds = checkExtentBounds(place, { ...facts, pageImages });
  return bounds.ok ? null : bounds;
}

/** Why no text of a document can be given to whoever asks without a context, whether or not it is in use. */
export function textKnown(state: State, document: Id<string>): Outcome<Body, C.NoText> {
  if (state.isRegisterFile(document)) return refuse("text_not_read");
  const body = state.told(document);
  if (body !== null) return accountOf(state, body).why === null ? accept(body) : refuse("text_not_read");
  const arrivals = arrivalsOf(state.given.capturing, document);
  const isCited = arrivals.length > 0 && arrivals.every(({ came }) => came === "cited");
  return refuse(isCited ? "nothing_captured" : "text_waiting");
}

export const citedFacts: typeof C.citedFacts = (text, document) => {
  const state = State.of(text);
  const known = textKnown(state, document);
  if (!known.ok) return known;
  const body = known.value;
  // canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
  if (body.side === "waiting") return refuse("reading_under_way");
  return accept({
    capture: body.capture,
    reading: body.reading,
    facts: factsOf(state, body),
    chain: accountOf(state, body).chain,
    pictures: [...wordsRead(state, body).values()].map(({ unit, chain }) => ({ place: unit.place, chain })),
  });
};

// ---- the names in a place ----

/** What a reader adds to a name: which of several alike it is, and which run of its piece. */
const ADDED = /(?: #\d+)?(?:, part \d+)?$/u;
/** Whether an element's name is one that the readers give, which holds no words of anybody's: its part's own, or one of
 *  theirs with a number. */
function isGiven(place: DocPartExtent, element: string): boolean {
  if (element === place.part.trim()) return true;
  const read = readExtent({ ...place, element, ref: element });
  return read.ok && read.extent.ref === element;
}
/** Where an item beside a text, or one that wasn't read, says that it stands. */
const PLACES = JSON.stringify(["place", "from", "to", "after", "at"]);
/** Whether anything told beside a text stands at an element of a part. Readers keep the white space around a name. */
function standsBeside(state: State, body: Body, { part, element }: DocPartExtent): boolean {
  const [beside, missed] = [BESIDE[body.side], MISSED[body.side]];
  const trimmed = element.trim();
  return (
    state.rows(
      sql`SELECT 1 FROM ${beside}, json_each(${PLACES}) AS field WHERE body = ${body.body} AND item ->> ('$.' || field.value || '.part') = ${part} AND item ->> ('$.' || field.value || '.element') IN (${element}, ${trimmed}) LIMIT 1`,
    ).length > 0 ||
    state.rows(
      sql`SELECT 1 FROM ${missed} WHERE body = ${body.body} AND said ->> '$.at.part' = ${part} AND said ->> '$.at.element' IN (${element}, ${trimmed}) LIMIT 1`,
    ).length > 0
  );
}
/** Whether an element may be one of its document: it is named so, something stands there, or the reading can't tell. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:8ghvb1 — Undetermined is a first-class answer
function mayHave(state: State, body: Body, { parts }: DocumentFacts, sent: DocPartExtent): boolean {
  const own = parts?.find((one) => one.trim() === sent.part.trim());
  const place = own === undefined ? sent : { ...sent, part: own };
  const element = place.element.trim();
  const names = [element, element.replace(ADDED, "")].filter((name) => name !== "");
  // Where no list of its parts is held, as when its pictures couldn't be listed, a part is known by its words alone. Any
  // other may be anybody's word, and its name then tells nothing.
  const isPart =
    own !== undefined || lastUnit(state, body, { by: "place", field: "part", is: place.part }) !== undefined;
  if (isPart && names.some((name) => isGiven(place, name))) return true;
  const isRead = (name: string): boolean =>
    lastUnit(state, body, { by: "spot", is: spotOf({ ...place, element: name }) }) !== undefined;
  if (names.some((name) => isRead(name) || isRead(`${name}, part 1`))) return true;
  return standsBeside(state, body, place) || readAt(state, body, place, false) !== "whole";
}

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export const nameOutside: typeof C.nameOutside = (text, document, place) => {
  if (place.kind !== "doc-part" && place.kind !== "envelope") return null;
  const state = State.of(text);
  const known = textKnown(state, document);
  if (!known.ok || known.value.side === "waiting") return null;
  const body = known.value;
  const facts = factsKept(state, body);
  const outside = (field: string, value: string): ExtentOutside => ({
    ...{ ok: false, code: "extent_outside", field, value, figure: null },
  });
  // No reader of a PDF names a part of one, so any name is its sender's own.
  if (facts.container === "pdf") return outside("part", place.part);
  if (place.kind === "doc-part") return mayHave(state, body, facts, place) ? null : outside("element", place.element);
  if (place.name === null || says(state, body, "structureEnd") === null) return null;
  // No reader names an item, and a property of the file is named by its format.
  const isNamed = place.item === "core-property" && HIDDEN_FIELDS.includes(place.name.trim());
  return isNamed ? null : outside("name", place.name);
};
