// What a citation of a document is judged against: the facts of its container, whether a place lies in it, its chain, and
// the chain of each picture's words.
import { formatRows } from "@civicsmith/found-formats";
import {
  checkExtentBounds,
  type DocumentFacts,
  type Extent,
  type ExtentBounds,
  type Rect,
} from "@civicsmith/found-passages";
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { accountOf, pageAt, pagesIn, says, wordsRead } from "./held.ts";
import { pageOf } from "./places.ts";
import { type Body, State } from "./state.ts";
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
