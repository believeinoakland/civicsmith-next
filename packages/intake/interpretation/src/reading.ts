// The reader of a document's kind, run over the document's own words before its text lands.
import type { View } from "@civicsmith/found-jurisdictions";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import {
  type ContentType,
  type Entity,
  glyphs,
  type ReadContext,
  type Reading,
  type SourceRef,
  type Stretch,
} from "@civicsmith/found-recognisers";
import type { BodyText } from "@civicsmith/intake-text";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { READ, WordsLacking } from "./civic.ts";
import { Contacts, type Leaving } from "./contacts.ts";
import { Found, type StretchKept, type Thing } from "./found.ts";
import { isOwnText, TextGiven, type UnitGiven } from "./given.ts";
import { aboutDocument, budgetSheets, contextOf, FileNotHad, kindsFor, readsMarkup } from "./kinds.ts";
import { Landing, type State } from "./state.ts";
import { asJson, isObject } from "./values.ts";

/** Every text a thing found holds. */
const textsIn = (value: unknown): readonly string[] => {
  if (typeof value === "string") return [value];
  return typeof value === "object" && value !== null ? Object.values(value).flatMap(textsIn) : [];
};
/** The places a thing was read at, each once: of a line of a budget, its cell; of any other, the units its reader read
 *  it in. */
function placesOf(entity: Entity, given: TextGiven): readonly { place: Extent; machineRead: boolean }[] {
  const places = new Map<string, { place: Extent; machineRead: boolean }>();
  const words = [entity.key, ...textsIn(entity.label), ...textsIn(entity.facts)];
  for (const source of entity.occurrences ?? [entity.source ?? null]) {
    if (source === null) continue;
    const cell = source as unknown as { readonly cell?: string; readonly sheet?: string | null };
    if (cell.cell !== undefined) {
      const place = { kind: "sheet-cell", sheet: cell.sheet ?? "", cell: cell.cell } as Extent;
      places.set(canonicalExtent(place), { place, machineRead: false });
      continue;
    }
    const piece = given.pieceOf(source);
    if (piece !== undefined)
      places.set(canonicalExtent(piece.place), {
        place: piece.place,
        machineRead: given.mayBeMachines(piece, words),
      });
  }
  return [...places.values()];
}

function stretchOf(stretch: Stretch, given: TextGiven): StretchKept | null {
  const keyed = given.point(stretch.keyed);
  if (keyed === null) return null;
  const point = (offset: number | null | undefined) =>
    offset === null || offset === undefined ? null : given.point(offset);
  return { opens: point(stretch.opens), keyed, ends: point(stretch.ends) };
}

/** One thing found as it is kept, without what is left out of it. */
function thingOf(entity: Entity, given: TextGiven, leaving: Leaving, machineRead: boolean): Thing {
  const label = entity.label === null ? null : leaving.text(entity.label);
  const key = entity.key === "" ? null : leaving.key(entity.key);
  const facts = leaving.facts(asJson(entity.facts) as Thing["facts"]);
  const places = placesOf(entity, given);
  const stretches = (entity.stretch === undefined ? [] : [entity.stretch, ...(entity.stretchesAgain ?? [])]).flatMap(
    (stretch) => stretchOf(stretch, given) ?? [],
  );
  return {
    kind: entity.kind,
    key,
    label,
    facts,
    places: places.map(({ place }) => place),
    machineRead: places.length === 0 ? machineRead : places.some((one) => one.machineRead),
    ...(stretches.length === 0 ? {} : { stretches }),
  };
}

/** What a reading says of the document whole: all of it but what stands elsewhere. */
function factsOf(
  { entities: _, why: _w, at: _a, alsoSatisfies: _s, [READ]: _r, ...facts }: Reading,
  given: TextGiven,
): Thing["facts"] {
  return placed(asJson(facts), given) as Thing["facts"];
}
/** A fact with each `source` in it as the place it is, since a reader hands back what `locate` answered, which names a
 *  piece of the text given. */
function placed(value: JsonValue, given: TextGiven): JsonValue {
  if (Array.isArray(value)) return value.map((one: JsonValue) => placed(one, given));
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([name, one]) => [
      name,
      name === "source" && isObject(one) && (one.kind === "pdf-page" || one.kind === "doc-para")
        ? asJson(given.pieceOf(one as SourceRef)?.place ?? null)
        : placed(one as JsonValue, given),
    ]),
  );
}

const isUndetermined = (text: string): boolean => {
  let undetermined = 0;
  for (let at = text.indexOf("\ufffd"); at !== -1; at = text.indexOf("\ufffd", at + 1)) undetermined += 1;
  return undetermined > glyphs(text);
};

/** The text that a reader is run over: what the document was judged to be, its units, and whether any of its own text is
 *  missing. */
export type TextRead = Pick<BodyText, "profile" | "whole"> & { readonly units: Iterable<UnitGiven> };
/** What running a kind's reader gave, before anything is left out of it: the reader and its whole reading, or why there
 *  is none; and the text it was given, `null` where the kind has no reader. */
export type Ran = {
  readonly type: string | null;
  readonly version: string | null;
  readonly why: C.ContentUnread | null;
  readonly ofPart: boolean;
  readonly given: TextGiven | null;
  readonly of: { readonly reader: ContentType; readonly reading: Reading } | null;
};

/** Runs the reader of a document's kind over a text. The units are walked before anything is waited for, unless the text
 *  was already made of them (`made`). */
export async function runReader(
  state: State,
  ctx: CallContext,
  document: string,
  text: TextRead,
  view: View,
  made: TextGiven | null = null,
): Promise<Ran> {
  const { kind, format, stack } = text.profile;
  const { type, version } = kind;
  const nothing = (
    why: C.ContentUnread,
    given: TextGiven | null = null,
    by: number | string | null = version,
    ofPart = !text.whole,
  ): Ran => ({ type, version: by === null ? null : String(by), why, ofPart, given, of: null });
  if (type === null) {
    // Nothing reads it, so no more of a long text is walked than tells whether there is any.
    for (const unit of text.units)
      if (isOwnText(unit)) return nothing(kind.why === "text_undetermined" ? "text_undetermined" : "no_reader");
    return nothing("no_text");
  }
  const given = made ?? new TextGiven(text.units);
  if (given.pieces.length === 0) return nothing("no_text", given);
  if (isUndetermined(given.text)) return nothing("text_undetermined", given);
  const known = await aboutDocument(state, ctx, document, format.format);
  const goesByMarkup = format.format === "html" && readsMarkup(type);
  // The page's words alone would tell of nothing found, which isn't so; whoever called tries again.
  if (goesByMarkup && known.markup === null) throw new FileNotHad(document);
  const names = new Set(given.pieces.flatMap(({ place }) => (place.kind === "sheet-range" ? [place.sheet] : [])));
  const sheets = type === "budget_table" ? await budgetSheets(state, ctx, document, format.format, [...names]) : null;
  const reader = kindsFor({ ...known, sheets })
    .all()
    .find((one) => one.key === type);
  if (reader?.parse === undefined) return nothing("no_reader", given);
  const ofPart = !text.whole || given.cutAt !== null || (goesByMarkup && known.markupCut);
  const pages = given.pages();
  const context: ReadContext = {
    text: given.text,
    ...contextOf(view, known, stack),
    pages: pages.length === 0 ? [given.text] : pages,
    at: known.at,
    locate: given.locate,
    alsoSatisfies: () => kind.also,
    supplied: { document: given.text, ...(pages.length === 0 ? {} : { pages }) },
  };
  let reading: Reading;
  try {
    reading = reader.parse(context);
  } catch (failure) {
    return nothing(failure instanceof WordsLacking ? "words_lacking" : "reader_failed", given, reader.version, ofPart);
  }
  if (reading.why !== undefined) return nothing("words_lacking", given, reader.version, ofPart);
  return { type, version: String(reader.version), why: null, ofPart, given, of: { reader, reading } };
}

async function foundIn(state: State, ctx: CallContext, document: string, text: BodyText): Promise<Found> {
  const view = state.given.view();
  const { given, of, ...ran } = await runReader(state, ctx, document, text, view);
  if (of === null || given === null) return new Found(document, ran);
  const contacts = new Contacts(view);
  const machineRead = given.pieces.some((piece) => piece.machineRead);
  return new Found(document, {
    ...ran,
    cutAt: given.cutAt,
    machineRead,
    facts: contacts.leaving(ran.type).facts(factsOf(of.reading, given)),
    things: of.reading.entities.map((entity) => thingOf(entity, given, contacts.leaving(ran.type), machineRead)),
  });
}

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export const readAsKind: typeof C.readAsKind = async (kinds, ctx, document, text) =>
  (await foundIn(Landing.of(kinds), ctx, document, text)) as object as C.KindFound;
