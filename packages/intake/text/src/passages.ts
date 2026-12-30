// The text at a place of a document: which units stand there, or which part of them, for whoever cites it or looks for
// words in it.
import { unitKinds } from "@civicsmith/found-formats";
import { canonicalExtent, type Extent, extentRelation, type PdfPageExtent } from "@civicsmith/found-passages";
import { type Chain, derivationCap } from "@civicsmith/found-text-chain";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ANSWER_BYTES, keptFor, textFor } from "./asking.ts";
import { cut } from "./cells.ts";
import { outsideOf } from "./cited.ts";
import {
  type Among,
  accountOf,
  indexed,
  linesAt,
  machineRead,
  type Order,
  pageAt,
  spotOf,
  type UnitKept,
  unitsOf,
  wordsRead,
} from "./held.ts";
import { completeOf, readAt } from "./missing.ts";
import { showing, spotOfPicture } from "./picture-places.ts";
import { comesBefore, isRunOf, meets, sheetOf } from "./places.ts";
import { type Body, State } from "./state.ts";
import { BESIDE } from "./tables.ts";
import { accept, bytesOf, refuse, unpacked } from "./values.ts";

// ---- which units stand at a place ----

/** The units a place is looked for among, `null` for all of the text's. */
function amongAt(place: Extent): Among | null {
  switch (place.kind) {
    case "pdf-page":
      return { by: "page", is: place.page };
    case "doc-para":
      return { by: "spot", is: spotOf(place) };
    case "slide-shape":
      return { by: "place", field: "slide", is: place.slide };
    case "sheet-cell":
    case "sheet-range":
      return { by: "place", field: "sheet", is: place.sheet };
    case "doc-table":
      return { by: "cell", field: "table", is: place.table };
    case "doc-part":
      return { by: "place", field: "part", is: place.part };
    default:
      return null;
  }
}
/** Whether an element of a part is another, or a run of that one. */
const isOfElement = (whole: string, element: string): boolean => element === whole || isRunOf(whole, element);
/** Whether a unit is of a place, or the place inside the unit; `null` for neither. */
function standsAt(place: Extent, unit: UnitKept): "in" | "around" | null {
  if (unit.atSeq > 0) return null;
  if (place.kind === "document") return "in";
  if (place.kind === "sheet-cell" || place.kind === "sheet-range") return meets(place, unit.place) ? "in" : null;
  if (place.kind === "doc-part") {
    if (unit.place.kind !== "doc-part" || unit.place.part !== place.part) return null;
    if (isOfElement(place.element, unit.place.element)) return "in";
    return isOfElement(unit.place.element, place.element) ? "around" : null;
  }
  const at = place.kind === "doc-table" ? unit.cell : unit.place;
  if (at === null) return null;
  const relation = extentRelation(place, at);
  return relation === "same" || relation === "narrower" ? "in" : relation === "wider" ? "around" : null;
}
/** The document's own units at a place, none of them a picture's words. Where none is of the place, those around it: a
 *  shape whose words its slide's unit has, or a run of what is whole now. */
function* unitsAt(state: State, body: Body, place: Extent): Generator<UnitKept> {
  const among = amongAt(place);
  let isAround = true;
  for (const unit of unitsOf(state, body, { among }))
    if (standsAt(place, unit) === "in") {
      isAround = false;
      yield unit;
    }
  if (!isAround || among === null) return;
  for (const unit of unitsOf(state, body, { among })) if (standsAt(place, unit) === "around") yield unit;
}
const pageWhole = ({ rect: _, space: __, ...page }: PdfPageExtent): Extent => page;

/** Where a text is read from to begin at a place in it: just before the first unit there, the words of a picture that
 *  the place shows among them; where none is, before what follows the place; and `null`, from the start, where nothing
 *  tells where it lies among the units, so that no word at it or after it is left out. */
export function beginningAt(state: State, body: Body, place: Extent): Order | null {
  const before = ({ seq, atSeq, n }: Order): Order => ({ seq, atSeq, n: n - 1 });
  const read = wordsRead(state, body);
  const picture = spotOfPicture(place);
  if (picture !== null) {
    const unit = read.get(picture)?.unit;
    if (unit !== undefined) return before(unit);
  }
  if (place.kind === "image") {
    if (place.page !== undefined) return { seq: place.page, atSeq: -1, n: 0 };
    // Of several pictures the file doesn't say which of its places shows which.
    const shown = showing(state, body).map(({ at }) => (at === null ? null : beginningAt(state, body, at)));
    return shown.reduce(
      (first, one) => (first === null || one === null ? null : earlier(one, first)),
      shown[0] ?? null,
    );
  }
  const [own] = unitsAt(state, body, place.kind === "pdf-page" ? pageWhole(place) : place);
  const shown = [...read.values()].find(({ unit: { anchor } }) => anchor !== null && meets(place, anchor))?.unit;
  const first = own === undefined || shown === undefined ? (own ?? shown) : earlier(own, shown);
  if (first !== undefined) return before(first);
  if (place.kind === "pdf-page") return { seq: place.page, atSeq: -1, n: 0 };
  if (place.kind === "envelope" && place.at !== null) return beginningAt(state, body, place.at);
  if (place.kind === "envelope" || place.kind === "doc-part") {
    // Its element's name doesn't say which others of the part it stands between.
    const [ofPart] = unitsOf(state, body, { among: { by: "place", field: "part", is: place.part } });
    return ofPart === undefined ? null : before(ofPart);
  }
  return following(state, body, place);
}
const earlier = <O extends Order>(a: O, b: O): O => ((a.seq - b.seq || a.atSeq - b.atSeq || a.n - b.n) <= 0 ? a : b);
/** Where what follows a place without words begins: after the last unit that comes before it. */
function following(state: State, body: Body, place: Extent): Order | null {
  let [last, next]: [Order | null, UnitKept | null] = [null, null];
  for (const unit of unitsOf(state, body)) {
    // A picture stands where the place that shows it does.
    const at = unit.tried !== null ? unit.anchor : place.kind === "doc-table" ? unit.cell : unit.place;
    const isBefore = at === null ? null : comesBefore(at, place);
    if (isBefore) {
      [last, next] = [unit, null];
      continue;
    }
    // What hangs at an earlier place, as a slide's notes do, comes before it too.
    const hangsBefore = isBefore === null && unit.anchor !== null && comesBefore(unit.anchor, place) === true;
    if (next === null && !hangsBefore && (last !== null || isBefore === false)) next = unit;
    if (isBefore === false) break;
  }
  return next === null ? last : { seq: next.seq, atSeq: next.atSeq, n: next.n - 1 };
}

// ---- the text there ----

const partOf = (unit: UnitKept, chain: Chain | null): C.PassagePart => {
  const { kind, says, place, text, machineRead, hidden } = indexed(unit, chain);
  return { kind, says, place, text, machineRead, hidden } as C.PassagePart;
};
/** The lines an engine read inside a rectangle of a page. Of one that crosses its edge `read` tells (`readAt`). */
function* linesWithin(state: State, body: Body, rect: PdfPageExtent, isMachines: boolean): Generator<C.PassagePart> {
  for (const { place, text, isInside } of linesAt(state, body, rect))
    if (isInside)
      yield { kind: "body", says: "document", place, text, machineRead: isMachines, hidden: false } as C.PassagePart;
}
/** What stands at a place of a sheet, block of rows by block of rows, each cut to the place. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
function* cellsAt(state: State, body: Body, place: Extent, chain: Chain | null): Generator<C.PassagePart> {
  let block: UnitKept[] = [];
  const given = function* (): Generator<C.PassagePart> {
    const [first] = block;
    if (first === undefined) return;
    const pieces = cut(block, place);
    if (pieces === null) for (const unit of block) yield partOf(unit, chain);
    else for (const piece of pieces) yield { ...partOf(first, chain), ...piece } as C.PassagePart;
    block = [];
  };
  for (const unit of unitsAt(state, body, place)) {
    if (block[0] !== undefined && block[0].seq !== unit.seq) yield* given();
    block.push(unit);
  }
  yield* given();
}
type EnvelopeItem = {
  readonly place: Extent | null;
  readonly item: "tracked-change" | "comment" | "speaker-note" | "hidden-slide" | "hidden-shape";
  readonly change?: "insertion" | "deletion";
  readonly text: string | null;
};
/** An item the file carries beside its text, by the place it is listed at. What was inserted is the document's own. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
function* envelopeAt(state: State, body: Body, place: Extent, isMachines: boolean): Generator<C.PassagePart> {
  const key = canonicalExtent(place);
  const rows = state.rows(
    sql`SELECT item FROM ${BESIDE[body.side]} WHERE body = ${body.body} AND list = 'envelope' AND item ->> '$.place.kind' = 'envelope' ORDER BY n`,
  );
  for (const row of rows) {
    const { place: at, item, change, text } = unpacked(String(row.item)) as EnvelopeItem;
    if (at === null || text === null || text.trim() === "" || canonicalExtent(at) !== key) continue;
    if (item === "hidden-slide" || item === "hidden-shape") continue;
    const kind = item !== "tracked-change" ? item : change === "deletion" ? "tracked-deletion" : "body";
    const { says } = unitKinds[kind];
    yield { kind, says, place: at, text, machineRead: isMachines, hidden: false } as C.PassagePart;
  }
}
/** Whether a sheet's rows are what a place names. */
const isOfSheet = (place: Extent): boolean => sheetOf(place) !== null;

/** The pieces of a text at a place, a picture's words at its own alone. */
function* partsAt(state: State, body: Body, place: Extent): Generator<C.PassagePart> {
  const { chain } = accountOf(state, body);
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  const picture = spotOfPicture(place);
  if (picture !== null) {
    const words = wordsRead(state, body).get(picture);
    if (words !== undefined) yield partOf(words.unit, chain);
    return;
  }
  if (isOfSheet(place)) return yield* cellsAt(state, body, place, chain);
  if (place.kind === "envelope") return yield* envelopeAt(state, body, place, machineRead(chain, null));
  if (place.kind === "pdf-page" && place.rect !== undefined) {
    let isPlaced = false;
    for (const line of linesWithin(state, body, place, machineRead(chain, place.page))) {
      isPlaced = true;
      yield line;
    }
    if (isPlaced) return;
    // canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
    for (const unit of unitsAt(state, body, pageWhole(place))) yield partOf(unit, chain);
    return;
  }
  for (const unit of unitsAt(state, body, place)) yield partOf(unit, chain);
}

type Standing = {
  readonly body: Body;
  readonly parts: Iterable<C.PassagePart>;
  readonly read: C.PassageText["read"];
};
type NotThere = C.NoText | C.PlaceOutside | C.PlaceNotText | "document_unknown" | "document_not_in_use";
/** The text at a place as a call may be given it: its pieces, read as they are walked, and how much of it was read. */
function standing(
  text: C.TextKeeping,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
): Outcome<Standing, NotThere, Partial<C.PlaceFinding>> {
  const state = State.of(text);
  const held = textFor(state, ctx, document);
  if (!held.ok) return refuse(held.code);
  const body = held.value;
  const bounds = outsideOf(state, body, place);
  if (bounds !== null) return refuse("place_outside", { bounds });
  // canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
  if (place.kind === "image" && place.citedAs !== "text") return refuse("place_not_text");
  const parts = { [Symbol.iterator]: () => partsAt(state, body, place) };
  const [first] = parts;
  return accept({ body, parts, read: readAt(state, body, place, first !== undefined) });
}

export const passageParts: typeof C.passageParts = (text, ctx, document, place) => {
  const there = standing(text, ctx, document, place);
  return there.ok ? accept(Object.assign(there.value.parts, { read: there.value.read })) : there;
};

/** How legible the page of a part is that a machine read, by the page's own account, which `pagesOf` gives; `null` where
 *  that has none, or the part is of no page. */
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
function legibilityIn(state: State, body: Body) {
  const known = new Map<number, C.PassageText["parts"][number]["legibility"]>();
  return ({ place, machineRead }: Pick<C.PassagePart, "place" | "machineRead">) => {
    if (!machineRead || place.kind !== "pdf-page") return null;
    const { page } = place;
    let its = known.get(page);
    if (its === undefined) {
      const { legible = null, partlyLegible = false } = pageAt(state, body, page)?.record ?? {};
      its = legible === null ? null : { legible, partlyLegible };
      known.set(page, its);
    }
    return its;
  };
}

export const passageText: typeof C.passageText = (text, ctx, document, place) => {
  const there = standing(text, ctx, document, place);
  if (!there.ok) return there;
  const { body, read } = there.value;
  const state = State.of(text);
  const isKept = keptFor(state, ctx)(document);
  if (isKept?.(place) === true) return refuse("not_a_session");
  const picture = spotOfPicture(place);
  const words = picture === null ? null : wordsRead(state, body).get(picture);
  // canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
  if (words === undefined) return refuse("place_not_text");
  const legibilityOf = legibilityIn(state, body);
  const parts: C.PassageText["parts"][number][] = [];
  let [size, characters] = [0, 0];
  for (const { hidden: _, ...part } of there.value.parts) {
    // What is given for a place may be of a wider one, as a whole page for a part of it.
    if (isKept?.(part.place as Extent) === true) return refuse("not_a_session");
    size += bytesOf(part.text);
    characters += part.text.length;
    // What an answer can't carry is counted and not kept.
    if (size <= ANSWER_BYTES) parts.push({ ...part, legibility: legibilityOf(part) });
  }
  if (size > ANSWER_BYTES) return refuse("passage_over", { characters });
  const chain = words === null ? accountOf(state, body).chain : words.chain;
  return accept({
    reading: body.reading,
    parts,
    read,
    // canon:h12s7h — The cap is computed; a caller never declares it
    cap: chain === null ? null : words === null ? derivationCap(chain, place) : derivationCap(chain),
    machineRead: parts.some((part) => part.machineRead),
  });
};

// ---- whether a text holds a value ----

/** Which element of a document a unit is a run of, and which run. */
function runOf(place: Extent): { readonly spot: string; readonly run: number } {
  if (place.kind !== "doc-part") return { spot: spotOf(place), run: (place as { readonly run?: number }).run ?? 0 };
  const [, element, run] = /^(.*), part (\d+)$/su.exec(place.element) ?? [];
  if (element === undefined) return { spot: spotOf(place), run: 0 };
  return { spot: spotOf({ ...place, element }), run: Number(run) - 1 };
}
export const textReader: typeof C.textReader = (text) => async (ctx, document, value) => {
  const state = State.of(text);
  const held = textFor(state, ctx, document);
  if (!held.ok) return null;
  const body = held.value;
  // A seam may divide what is written as one: the end of a run is looked at again with the run after it.
  let [spot, run, end] = ["", -1, ""];
  for (const { place, text: words } of unitsOf(state, body)) {
    const at = runOf(place);
    const isNext = at.spot === spot && at.run === run + 1;
    const here = isNext ? end + words : words;
    if (here.includes(value)) return true;
    [spot, run, end] = [at.spot, at.run, value.length > 1 ? here.slice(1 - value.length) : ""];
  }
  // canon:8ghvb1 — Undetermined is a first-class answer
  return body.side === "waiting" || completeOf(state, body) === "partial" ? null : false;
};
