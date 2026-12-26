// The text as it is read: its units in order, those a search names, and the lines an engine read of a page or a picture.
import type { Extent } from "@civicsmith/found-passages";
import type { PageProducer } from "@civicsmith/found-reading";
import { useOf } from "@civicsmith/intake-file-safety";
import type { NotASession } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  given,
  keptFor,
  keyAfter,
  type Listed,
  orKept,
  type PageAsked,
  pageOf,
  placeGiven,
  textFor,
} from "./asking.ts";
import { outsideOf } from "./cited.ts";
import { ACQUISITION_PAGE_MAX, ASSISTANT_READS } from "./declare.ts";
import { landingOf } from "./gate.ts";
import {
  accountOf,
  indexed,
  linesIn,
  type Order,
  pageAt,
  pageSpot,
  producersOf,
  type UnitKept,
  unitOf,
  unitsOf,
  wordsRead,
} from "./held.ts";
import { beginningAt } from "./passages.ts";
import { picturesBeside, spotOfPicture } from "./picture-places.ts";
import { type Body, State } from "./state.ts";
import { UNIT } from "./tables.ts";
import { accept, must, promised, refuse } from "./values.ts";

type Answer<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;
type OfText = C.NoText | "document_unknown" | "document_not_in_use" | "position_malformed";

/** Whether more of a document's text is still to land. */
export const isLanding = (state: State, body: Body): boolean =>
  body.side === "waiting" || landingOf(state, body.document)?.reads === "pages";

// ---- one unit ----

/** Shows the units of one text, each with who produced it: of a page, whoever read that page; of a picture, the engine
 *  that read it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function shower(state: State, body: Body): (unit: UnitKept) => C.UnitShown {
  const { chain } = accountOf(state, body);
  const pictures = wordsRead(state, body);
  const byPicture = new Map([...pictures.values()].map(({ unit, read }) => [unit.n, [read.producer]]));
  let whole: readonly PageProducer[] | null = null;
  const pages = new Map<number, readonly PageProducer[]>();
  const ofPage = (page: number): readonly PageProducer[] => {
    const known = pages.get(page) ?? pageAt(state, body, page)?.record.producers ?? [];
    pages.set(page, known);
    return known;
  };
  return (unit) => {
    const { level, cell, anchor, lineRows, page } = unit;
    const producers = byPicture.get(unit.n) ?? (page === null ? (whole ??= producersOf(state, body)) : ofPage(page));
    return { ...indexed(unit, chain), level, cell, anchor, lineRows, producers } as C.UnitShown;
  };
}

// ---- the text in order ----

export type ReadAsked = Omit<PageAsked, "after"> & {
  readonly from: null | { readonly after: string } | { readonly place: JsonValue };
};
type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Read = AnswerOf<typeof C.readText>;
export async function readRun(
  state: State,
  ctx: CallContext,
  asked: ReadAsked,
): Answer<Read, OfText | C.PlaceRefused | NotASession> {
  const { document, from, limit } = asked;
  const text = textFor(state, ctx, document);
  if (!text.ok) return text;
  const body = text.value;
  const list = `text ${document}`;
  let start: Order | null = null;
  if (from !== null && "place" in from) {
    const place = placeGiven(from.place);
    if (!place.ok) return place;
    const bounds = outsideOf(state, body, place.value);
    if (bounds !== null) return refuse("place_outside", { outside: bounds });
    start = beginningAt(state, body, place.value);
  } else if (from !== null) {
    const after = keyAfter(list, from.after);
    if (!after.ok) return after;
    const [seq = 0, atSeq = 0, n = 0] = after.value ?? [];
    start = { seq, atSeq, n };
  }

  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  const pages = new Set<number>();
  const isKept = keptFor(state, ctx)(document);
  const units = given<C.UnitShown>((unit) => isKept?.(unit.place as Extent) === true, shownFrom(state, body, start));
  const page = pageOf(ctx, list, null, limit, units.items, {
    items: body.pages === null ? ASSISTANT_READS.units : ACQUISITION_PAGE_MAX,
    isOver: ({ place }) => {
      const on = (place as { readonly page?: number }).page;
      if (on !== undefined) pages.add(on);
      return pages.size > ASSISTANT_READS.pages;
    },
  });
  const read = orKept(page, units.leftOut);
  if (!read.ok) return read;
  const use = must(useOf(state.given.safety, ctx, document as Id<string>, null), "whether a document is in use");
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  const releases = use.use === "released" ? use.releases : [];
  return accept({ ...read.value, stillReading: isLanding(state, body), releases } as Read);
}
function* shownFrom(state: State, body: Body, from: Order | null): Generator<Listed<C.UnitShown>> {
  const show = shower(state, body);
  for (const unit of unitsOf(state, body, { from }))
    yield { key: [unit.seq, unit.atSeq, unit.n], item: show(unit), says: `${unit.lead}${unit.text}` };
}

// ---- the units a search names ----

// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export const unitsNamed: typeof C.unitsNamed = (text, ctx, units) => {
  const state = State.of(text);
  promised(units.length <= ACQUISITION_PAGE_MAX, "more units were asked for than one call answers");
  type Told = {
    readonly body: Body;
    readonly show: (unit: UnitKept) => C.UnitShown;
    readonly isKept: ReturnType<ReturnType<typeof keptFor>>;
  };
  const keptIn = keptFor(state, ctx);
  const texts = new Map<string, Told | null>();
  const toldOf = (document: Id<string>): Told | null => {
    const known = texts.get(document);
    if (known !== undefined) return known;
    const held = textFor(state, ctx, document);
    const told = held.ok ? { body: held.value, show: shower(state, held.value), isKept: keptIn(document) } : null;
    texts.set(document, told);
    return told;
  };
  return units.map(({ document, unit }) => {
    const told = toldOf(document);
    if (told === null) return null;
    const { body, show, isKept } = told;
    const [row] = state.rows(sql`SELECT * FROM ${UNIT[body.side]} WHERE body = ${body.body} AND n = ${unit}`);
    const shown = row === undefined ? null : show(unitOf(row));
    return shown === null || isKept?.(shown.place as Extent) === true ? null : shown;
  });
};

// ---- the lines an engine read ----

export type LinesAsked = PageAsked & { readonly of: { readonly page: number } | { readonly picture: JsonValue } };
type LineShown = AnswerOf<typeof C.linesOf>["items"][number];
export async function linesRun(
  state: State,
  ctx: CallContext,
  asked: LinesAsked,
): Answer<C.AcquisitionPage<LineShown>, OfText | C.PlaceRefused | C.PictureAbsent | NotASession> {
  const { document, of, limit } = asked;
  const text = textFor(state, ctx, document);
  if (!text.ok) return text;
  const body = text.value;
  const place = placeGiven("page" in of ? { kind: "pdf-page", ref: "a page", page: of.page } : of.picture);
  if (!place.ok) return place;
  let spot: string;
  if ("page" in of) {
    const bounds = outsideOf(state, body, place.value);
    if (bounds !== null) return refuse("place_outside", { outside: bounds });
    spot = pageSpot(of.page);
  } else {
    const named = spotOfPicture(place.value);
    if (named === null || ![...picturesBeside(state, body)].some((one) => one.spot === named))
      return refuse("picture_absent");
    spot = named;
  }
  if (keptFor(state, ctx)(document)?.(place.value) === true) return refuse("not_a_session");
  const list = `lines ${document} ${spot}`;
  const after = keyAfter(list, asked.after);
  if (!after.ok) return after;
  return accept(pageOf(ctx, list, null, limit, linesShown(state, body, spot, (after.value?.[0] ?? -1) + 1)));
}
function* linesShown(state: State, body: Body, spot: string, from: number): Generator<Listed<LineShown>> {
  for (const [n, line] of linesIn(state, body, spot, from))
    yield { key: [n], item: line as LineShown, says: line.text };
}
