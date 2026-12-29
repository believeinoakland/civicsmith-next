// What of a person stands in a document, and the copy in which a case covers it: found by shape in the file and in what
// a machine read of its pictures, taken out by `found/redaction`, and read back before it is kept.
import { detectFormat, officeFlavours } from "@civicsmith/found-formats";
import { openPdf } from "@civicsmith/found-formats-pdf";
import { cleanDocument } from "@civicsmith/found-images";
import { type ContactFinder, contactFinder, headingLabel, personHeading } from "@civicsmith/found-jurisdictions";
import { canonicalExtent, type Extent, extentCovers } from "@civicsmith/found-passages";
import {
  type CellBeside,
  findPlaces,
  type LookedAt,
  type Place,
  type PlacesFound,
  type RedactRefusal,
  redactFile,
  type Stretch,
} from "@civicsmith/found-redaction";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { FilesUnavailable } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import { citedFacts, passageParts } from "@civicsmith/intake-text";
import type { RemovalPlace } from "@civicsmith/intake-withholding";
import { type Id, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { wholeFile } from "./bytes.ts";
import { copyOf, keepFile, nameFile } from "./copies.ts";
import { type CopyText, textOfCopy } from "./copy-text.ts";
import { keepText } from "./covered-text.ts";
import { Unheaded } from "./figures.ts";
import { isSupplied, lookAt } from "./kinds.ts";
import { bare } from "./letters.ts";
import { type ListedPlaces, listedPlaces, Tables, TOLD_MOST, tablesTold } from "./listed.ts";
import { accept, refuse } from "./outcome.ts";
import { RenditionsState, runIn } from "./state.ts";
import { COVERED } from "./tables.ts";
import { bit, written } from "./values.ts";
import { inUse, isRegisterFile, type NotUsable, type Usable } from "./viewer.ts";

const COPY_BYTES = boundOf("document", "clean_bytes");
const WHOLE: Extent = { kind: "document", ref: "document" };

// ---- finding ----

/** What is found by its shape. What tells who a listed person is has none, and is what a member marks. */
type Shaped = C.PrintedDetail["what"];
/** Something found in a text: where, and what it is taken for. */
type Found = Stretch & { readonly what: Shaped };

const AS: Readonly<Record<"phone" | "street_address", Shaped>> = {
  phone: "phone_number",
  street_address: "home_address",
};

/** The letters of each telephone number that stands in a run of figures, without what is joined to it, such as a
 *  country's code, a footnote's figure or the end of a range; and of one that a country's code is parted from, as it is
 *  written within its country too, with a 0 before it or none. */
const numbersWithin = (words: string): readonly string[] => {
  const northAmerican = /(?<!\d)(?:\d{3}[^\d\t]{0,3})?\d{3}[^\d\t]{0,3}\d{4}(?!\d)|(?<=(?<!\d)1?)\d{10}(?!\d)/gu;
  const own = bare(/^\(?(?:\+|00|011)\D?\d{1,3}(?!\d)(?<own>.*)$/su.exec(words)?.groups?.own ?? "").replace(/^0/u, "");
  return [...[...words.matchAll(northAmerican)].map(([one]) => bare(one)), ...(own === "" ? [] : [own, `0${own}`])];
};

const contactsIn = (finder: ContactFinder, text: string): readonly Found[] =>
  finder.in(text).map(({ is, from, to }) => ({
    from,
    // The point after a whole word ends the sentence, and is no abbreviation's.
    to: /\p{L}{5}\.$/u.test(text.slice(from, to)) ? to - 1 : to,
    what: AS[is],
  }));

/** The fewest digits that a word beside them says are a telephone's. */
const DIGITS = /(?:\d\D*){5}/u;

/** The telephone numbers of a table's cell that what stands beside it tells: a heading of its column, the first cell of
 *  its row, the words before it in its row, or the next cell. What is found must stand in the one cell, since any two
 *  figures beside each other would make a number. */
function toldBeside(finder: ContactFinder, cell: string, beside: CellBeside): readonly Found[] {
  if (!DIGITS.test(cell)) return [];
  const { column, row, before, after } = beside;
  const leads = new Set([
    ...column.map(headingLabel),
    row === null ? "" : `${row}\t`,
    before === "" ? "" : `${before}\t`,
  ]);
  leads.delete("");
  const asked = [...leads].map((lead) => [lead, lead + cell] as const);
  if (after !== "") asked.push(["", `${cell}\t${after}`]);
  const found: Found[] = [];
  for (const [lead, text] of asked) {
    found.push(
      ...contactsIn(finder, text)
        .map(({ from, to, what }) => ({ from: from - lead.length, to: to - lead.length, what }))
        .filter(({ from, to, what }) => what === "phone_number" && from >= 0 && to <= cell.length),
    );
    // One that takes all the figures of the cell leaves nothing for another word to tell.
    if (found.some(({ from, to }) => !/\d/.test(cell.slice(0, from) + cell.slice(to)))) break;
  }
  return found;
}

/** What was found, in order and apart: those that share a character are one, taken for what the longest is. */
function apart(found: readonly Found[]): readonly Found[] {
  const all: Found[] = [];
  for (const one of [...found].sort((a, b) => a.from - b.from)) {
    const last = all.at(-1);
    if (last === undefined || one.from >= last.to) all.push(one);
    else {
      const { what } = one.to - one.from > last.to - last.from ? one : last;
      all[all.length - 1] = { from: last.from, to: Math.max(last.to, one.to), what };
    }
  }
  return all;
}

/** Where the figures that no heading was told for are gathered, and whether the file is a plain text, or JSON or XML. */
type Gathering = { readonly in: Unheaded; readonly isText: boolean; readonly isData: boolean };
/** Columns that a paragraph sets by its blanks alone. */
const COLUMNS = /\S(?:\t| {3,})\S/;
function gather(
  { in: unheaded, isText, isData }: Gathering,
  text: string,
  beside: CellBeside | null,
  at: Extent,
): void {
  if (isData) {
    if (beside !== null) unheaded.addValue(at, text);
  } else if (beside !== null) {
    // A cell under no heading is settled by nothing.
    if (beside.column.length > 0) unheaded.settle(at, text);
  }
  // Of a page's menus no place is told, and a picture's words are gathered as they are read.
  else if (at.kind === "pdf-page" || (at.kind !== "document" && (isText || COLUMNS.test(text)))) unheaded.add(at, text);
}

/** What looks for both in a text: whatever the finder finds, which alone says what a telephone number is, and in a
 *  table's cell besides that whatever it finds there by what stands beside the cell. Of a table's row itself only an
 *  address is told, as its house number and its street stand in two cells. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
const lookingBy =
  (finder: ContactFinder, unheaded: Gathering | null = null) =>
  (text: string, of: LookedAt = "passage", beside: CellBeside | null = null, at: Extent = WHOLE): readonly Found[] => {
    if (unheaded !== null && of === "passage") gather(unheaded, text, beside, at);
    const found = contactsIn(finder, text);
    if (of === "row")
      return found.filter(({ what, from, to }) => what === "home_address" && text.slice(from, to).includes("\t"));
    return beside === null ? found : apart([...found, ...toldBeside(finder, text, beside)]);
  };

const finderOf = (state: RenditionsState): ContactFinder => contactFinder(state.given.jurisdiction().view);

type Opened = { readonly usable: Usable; readonly isPhoto: boolean; readonly file: Uint8Array | null };

/** A document that is in use, with its file, `null` for a photo's and for one past what a copy is made of. */
async function openedFor(
  state: RenditionsState,
  ctx: CallContext,
  { document, held }: Usable,
): Promise<Outcome<Opened, NotUsable | FilesUnavailable>> {
  const bytes = held.bytes ?? 0;
  const { is } = await lookAt(state, ctx, document, { bytes, mediaType: held.mediaType });
  const file = is === null || is === "photo" ? accept(null) : await wholeFile(state, ctx, document, bytes, COPY_BYTES);
  const usable = inUse(state, ctx, document);
  if (!usable.ok) return usable;
  if (is === null || !file.ok) return refuse("files_unavailable");
  return accept({ usable: usable.value, isPhoto: is === "photo", file: file.value });
}

const TOO_LARGE: RedactRefusal = {
  ok: false,
  code: "file_unreadable",
  detail: "too_large",
  place: null,
  shownAt: [],
};
/** Looks through a file, and gathers where it tells no headings, where that is asked. */
const looked = async (
  finder: ContactFinder,
  file: Uint8Array | null,
  declaredType: string | null,
  unheaded: Unheaded | null = null,
  tables: Tables | null = null,
): Promise<PlacesFound<Found> | RedactRefusal> => {
  if (file === null) return TOO_LARGE;
  const read = unheaded === null ? null : await detectFormat(file, declaredType);
  const format = read?.ok === true ? read.format : null;
  const gathering = unheaded && {
    in: unheaded,
    isText: format === "text",
    isData: format === "json" || format === "xml",
  };
  const looking = lookingBy(finder, gathering);
  return findPlaces(
    file,
    (text, of, beside, at, cell) => {
      // What a page's markup says again beside its passages is of no place, and was told with them.
      if (cell !== null && of === "passage" && at.kind !== "document") tables?.add(text, at, cell);
      return looking(text, of, beside, at);
    },
    { declaredType },
  );
};

/** What a machine read of a picture: its text, `null` where it read none, and whether that is all that stands there. */
function readIn(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  at: Extent,
): { readonly text: string | null; readonly isAll: boolean } {
  const parts = passageParts(state.given.text, ctx, document, at);
  if (!parts.ok) return { text: null, isAll: false };
  const read = [...parts.value].filter(({ machineRead }) => machineRead).map(({ text }) => text);
  return read.length === 0
    ? { text: null, isAll: false }
    : { text: read.join("\n"), isAll: parts.value.read === "whole" };
}

type Detail = {
  readonly what: Shaped;
  readonly words: string;
  readonly stands: { readonly at: Extent; readonly places: readonly RemovalPlace[] }[];
};

const keyOfDetail = (what: Shaped, letters: string): string => sha256(`${what}\n${letters}`);

/** What was found, each address and number once with every place it stands, and what no reader could look through. */
function gathered(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  finder: ContactFinder,
  { found, unread }: PlacesFound<Found>,
  unheaded: Unheaded | null = null,
): { readonly details: ReadonlyMap<string, Detail>; readonly unread: C.PrintedDetails["unread"] } {
  const details = new Map<string, Detail>();
  const add = (what: Shaped, words: string, at: Extent, places: readonly Place[]): void => {
    const key = keyOfDetail(what, bare(words));
    const held = details.get(key) ?? { what, words: words.replace(/\s+/g, " "), stands: [] };
    held.stands.push({ at, places: places as readonly RemovalPlace[] });
    details.set(key, held);
  };
  for (const { of, words, at, places } of found) add(of.what, words, at, places);
  const pictures = unread.map((at) => {
    const { text, isAll } = readIn(state, ctx, document, at);
    if (text !== null) unheaded?.add(at, text);
    // What the document's own text shows on the same page is as a rule the very same, read again; but no more of it than
    // stands there.
    const own = new Map<string, number>();
    for (const { from, to, what } of text === null ? [] : lookingBy(finder)(text)) {
      const words = (text ?? "").slice(from, to);
      const key = keyOfDetail(what, bare(words));
      const left =
        own.get(key) ??
        (details.get(key)?.stands ?? []).filter((one) => one.places.length > 0 && extentCovers(at, one.at)).length;
      own.set(key, left - 1);
      if (left > 0) continue;
      // A picture in a document goes whole; where in a page's picture the words stand, no reading says.
      add(what, words, at, at.kind === "image" ? [{ at: "extent", extent: at }] : []);
    }
    return { at, machineRead: isAll };
  });
  return { details, unread: pictures };
}

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export const printedDetails: typeof C.printedDetails = async (renditions, ctx, document) => {
  const state = RenditionsState.of(renditions);
  const usable = inUse(state, ctx, document);
  if (!usable.ok) return usable;
  if (isRegisterFile(state, document)) return refuse("not_looked_through", {});
  const opened = await openedFor(state, ctx, usable.value);
  if (!opened.ok) return opened;
  const finder = finderOf(state);
  const { readsStreets } = finder;
  const { isPhoto, file } = opened.value;
  const headingSays = personHeading(state.given.jurisdiction().view);
  const readsHeadings = headingSays !== null;
  if (isPhoto)
    return accept({
      details: [],
      readsStreets,
      readsHeadings,
      tables: [],
      tablesMore: 0,
      unread: [{ at: WHOLE, machineRead: false }],
      unheaded: [],
      hidden: [],
      hiddenMore: 0,
    });
  const gathering = new Unheaded(finder);
  const tables = new Tables();
  const found = await looked(finder, file, usable.value.held.mediaType, gathering, tables);
  const still = inUse(state, ctx, document);
  if (!still.ok) return still;
  if (!found.ok) return refuse("not_looked_through", { why: found.detail });
  const { details, unread } = gathered(state, ctx, document, finder, found, gathering);
  const unheaded = gathering.without([...details.values()].map(({ words }) => words));
  return accept({
    details: [...details].map(([key, one]) => ({ key, ...one })),
    readsStreets,
    readsHeadings,
    ...tablesTold(tables.read(headingSays)),
    unread,
    unheaded,
    hidden: found.hidden.slice(0, TOLD_MOST),
    hiddenMore: Math.max(0, found.hidden.length - TOLD_MOST),
  });
};

// ---- covering ----

/** A place as it is compared with another: by its fields, in whatever order they are given, and an extent among them by
 *  its canonical form. */
function placeKey(place: RemovalPlace): string {
  const fields =
    place.at === "extent" ? { ...place, extent: canonicalExtent(place.extent as unknown as Extent) } : place;
  return written(Object.entries(fields).sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** What a case covers in a document: the places a member marked or let stand as found, and what they said of lists. */
export type Covering = { readonly places: readonly C.ToCover[]; readonly listed: C.ListedCover | null };
export const NOTHING: Covering = { places: [], listed: null };
export const isNothing = ({ places, listed }: Covering): boolean => places.length === 0 && listed === null;
/** What was said of lists, `null` where nothing goes by it. */
export const listedOf = (listed: C.ListedCover | null): C.ListedCover | null =>
  listed !== null && (listed.tables.length > 0 || listed.names.length > 0) ? listed : null;

/** The places a copy is made of, each once, in an order of their own, by what each is found by. */
const askedBy = (cover: readonly C.ToCover[]): readonly (readonly [key: string, one: C.ToCover])[] =>
  [...new Map(cover.map((one) => [`${one.what} ${placeKey(one.place)}`, one] as const))].sort(([a], [b]) =>
    a < b ? -1 : 1,
  );
/** What a covered copy is found by: the places it was made of, and the reading by which it is known what stood there: of
 *  the same page, read anew, a machine may have read another number, which the copy covers as well; and what was said of
 *  its lists. */
export function placesKey(state: RenditionsState, document: Id<string>, { places, listed }: Covering): string {
  const facts = citedFacts(state.given.text, document);
  const reading = facts.ok ? String(facts.value.reading) : facts.code;
  return sha256(
    written([reading, ...askedBy(places).map(([key]) => key), ...(listed === null ? [] : [written(listed)])]),
  );
}

type Unmade = { readonly why: C.CoverUnmade };
type Made = Omit<C.CoveredCopy, "digest" | "bytes"> & { readonly file: Uint8Array };

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
async function makeCover(
  file: Uint8Array | null,
  { held }: Usable,
  asked: readonly C.ToCover[],
  byHand: readonly RemovalPlace[],
  list: ListedPlaces | null,
  toClean: { readonly finder: ContactFinder; readonly letters: readonly string[] } | null,
): Promise<Made | Unmade> {
  const own = new Set(asked.map(({ place }) => placeKey(place)));
  const ofList = new Map((list?.places ?? []).map((one) => [placeKey(one.place), one] as const));
  // What was marked or found by its shape is looked for everywhere, also where a list's column holds it.
  const all = [...asked, ...[...ofList].flatMap(([key, one]) => (own.has(key) ? [] : [one]))];
  const places = all.map(({ place }) => place as Place);
  // The words of a column may stand elsewhere, as a race may that is somebody's name; whole names were looked for there.
  const mayStand = all.flatMap(({ what }, at) => (at >= asked.length || what === "person_fact" ? [at] : []));
  // What a member marked by eye may lie on a scan, whose words the page can hold again unseen.
  const bySight = asked.flatMap(({ place }, at) => (byHand.includes(place) ? [at] : []));
  const options = { declaredType: held.mediaType, shownElsewhere: "refuse_others", mayStand, bySight } as const;
  const made = file === null ? TOO_LARGE : await redactFile(file, places, options);
  if (!made.ok)
    return {
      why: {
        by: "redaction",
        code: made.code,
        rests: made.detail,
        place: made.place === null ? null : (asked[made.place] ?? null),
        shownAt: made.shownAt,
      },
    };
  const { format, leftOut, unread } = made;
  const links = list === null ? [] : await list.linksIn(made.bytes, format);
  // The letters of a telephone number are all as wide.
  const followed = made.followed.flatMap(({ place, rest }) => (all[place]?.what === "phone_number" ? [] : [rest]));
  const copy = {
    format,
    covered: [...new Set([...asked, ...(list?.places ?? [])].map(({ what }) => what))].sort(),
    leftOut,
    unsought: made.unsought.flatMap((at) => asked[at] ?? []),
    unread,
    elsewhere: list?.elsewhere ?? [],
    elsewhereMore: list?.elsewhereMore ?? 0,
    followed: followed.slice(0, TOLD_MOST) as unknown as C.CoveredCopy["followed"],
    followedMore: Math.max(0, followed.length - TOLD_MOST),
    links: links && links.slice(0, TOLD_MOST),
    linksMore: Math.max(0, (links?.length ?? 0) - TOLD_MOST),
  };
  if (toClean === null) return { ...copy, file: made.bytes };
  const cleaned = await cleanDocument(made.bytes, { openPdf, flavours: officeFlavours });
  if (!cleaned.ok) return { why: { by: "cleaning", code: cleaned.code } };
  if (cleaned.clean) return { ...copy, file: made.bytes };
  // The copy was proved before it was cleaned, so what was written since is read again.
  const again = await looked(toClean.finder, cleaned.bytes, made.mediaType);
  const isTold = !again.ok || again.found.some(({ words }) => toClean.letters.includes(bare(words)));
  return isTold ? { why: { by: "cleaning", code: "still_shown" } } : { ...copy, file: cleaned.bytes };
}

/** What stands at the places asked, by its letters; and the places at which nothing was found, which a member marked. */
function standingAt(
  details: ReadonlyMap<string, Detail>,
  asked: readonly C.ToCover[],
): { readonly letters: readonly string[]; readonly byHand: readonly RemovalPlace[] } {
  const isAsked = new Set(asked.map(({ place }) => placeKey(place)));
  const taken = new Set<string>();
  const known = new Set<string>();
  for (const { words, stands } of details.values())
    for (const { places } of stands) {
      const named = places.map(placeKey);
      if (!named.some((place) => isAsked.has(place))) continue;
      taken.add(bare(words));
      for (const place of named) known.add(place);
    }
  const byHand = asked.map(({ place }) => place).filter((place) => !known.has(placeKey(place)));
  // What a machine read in a picture has no place of its own there, and goes with the area a member marked on its page.
  const marked = new Set(byHand.map(pageAt));
  for (const { words, stands } of details.values())
    if (stands.some(({ at, places }) => places.length === 0 && at.kind === "pdf-page" && marked.has(at.page)))
      taken.add(bare(words));
  // A number that others are joined to is told by itself as well.
  for (const { what, words } of details.values())
    if (what === "phone_number" && taken.has(bare(words))) for (const one of numbersWithin(words)) taken.add(one);
  return { letters: [...taken], byHand };
}

/** The page of a PDF that a place is on, `null` for a place on none. */
function pageAt(place: RemovalPlace): number | null {
  if (place.at === "metadata") return null;
  const { page } = place.at === "extent" ? (place.extent as { readonly page?: unknown }) : place;
  return typeof page === "number" ? page : null;
}
const pagesOf = (places: readonly RemovalPlace[]): ReadonlySet<number> =>
  new Set(places.flatMap((place) => pageAt(place) ?? []));

const stillShown = (at: readonly Extent[]): Unmade => ({
  why: {
    by: "redaction",
    code: "removal_unproven",
    rests: "still_shown",
    place: null,
    shownAt: at.slice(0, TOLD_MOST) as unknown as readonly AsData<Extent>[],
  },
});
/** What tells the copy's kind to whoever reads it, for the kinds that their bytes don't tell. */
const DECLARED: Partial<Record<C.CoveredCopy["format"], string>> = {
  delimited: "text/csv",
  json: "application/json",
  xml: "application/xml",
  html: "text/html",
  text: "text/plain",
};

/** What goes of the lists in a file by what a member said of them, or why it can't: a name stands in a picture or in a
 *  web page's menus, where no place takes it out and the member marked nothing. */
async function listIn(
  state: RenditionsState,
  ctx: CallContext,
  { document, held }: Usable,
  file: Uint8Array,
  tables: Tables,
  listed: C.ListedCover,
  unread: readonly Extent[],
  asked: readonly C.ToCover[],
): Promise<ListedPlaces | Unmade> {
  const { view } = state.given.jurisdiction();
  const pictures = unread.flatMap((at) => {
    const { text } = readIn(state, ctx, document, at);
    return text === null ? [] : [{ at, text }];
  });
  const list = await listedPlaces(file, held.mediaType, view, tables.read(personHeading(view)), listed, pictures);
  if ("by" in list) return { why: list };
  if ("ok" in list) return { why: refusedAs(list) };
  const marked = pagesOf(asked.map(({ place }) => place));
  const left = list.unplaced.filter((at) => at.kind !== "pdf-page" || !marked.has(at.page));
  return left.length > 0 ? stillShown(left) : list;
}

/** The text of a copy made of a file, or that the copy can't be shown to say what it should. */
async function readBack(
  file: Uint8Array | null,
  { held }: Usable,
  made: Made,
  asked: readonly C.ToCover[],
  byHand: readonly RemovalPlace[],
  list: ListedPlaces | null,
): Promise<CopyText | Unmade> {
  // A whole name that stands there still stood where nothing found it before.
  const again =
    list === null ? null : await findPlaces(made.file, list.namesIn, { declaredType: DECLARED[made.format] ?? null });
  if (again !== null && (!again.ok || again.found.length > 0))
    return stillShown(again.ok ? again.found.map(({ at }) => at) : []);
  const unread = pagesOf(made.unread.map((extent) => ({ at: "extent", extent })));
  const charset = /;\s*charset\s*=\s*"?([^\s;"]+)/i.exec(held.mediaType ?? "")?.[1] ?? null;
  const text =
    file &&
    (await textOfCopy(file, made.file, made.format, charset, {
      cut: pagesOf(asked.map(({ place }) => place)),
      unread,
      untold: new Set([...pagesOf(byHand)].filter((page) => unread.has(page))),
    }));
  return (
    text ?? {
      why: { by: "redaction", code: "removal_unproven", rests: "copy_differs", place: null, shownAt: [] },
    }
  );
}

type Uncovered = Exclude<Awaited<ReturnType<typeof C.coverDocument>>, { readonly ok: true }>;

/** Makes the copy of the places asked and keeps it, unless one stands by then; or answers why there is none. One whose
 *  document came to count as a member's meanwhile, or as fetched, is not kept, and is to be made again; nor is one of a
 *  document filed as a register's meanwhile. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function coverOnce(
  state: RenditionsState,
  ctx: CallContext,
  usable: Usable,
  covering: Covering,
): Promise<Uncovered | null> {
  const { document } = usable;
  const { listed } = covering;
  const asked = askedBy(covering.places).map(([, one]) => one);
  const of = placesKey(state, document, covering);
  const opened = await openedFor(state, ctx, usable);
  if (!opened.ok) return opened;
  const { isPhoto, file } = opened.value;
  if (isPhoto) throw new TypeError("renditions: what a photo covers is its marks'");
  const finder = finderOf(state);
  const tables = new Tables();
  const found = await looked(finder, file, usable.held.mediaType, null, tables);
  if (!found.ok) return refuse("cover_refused", { why: refusedAs(found) });
  const { letters, byHand } = standingAt(gathered(state, ctx, document, finder, found).details, asked);
  const list = listed && file && (await listIn(state, ctx, usable, file, tables, listed, found.unread, asked));
  if (list !== null && "why" in list) return refuse("cover_refused", list);
  const isCleaned = isSupplied(state, document);
  const isChanged = (): boolean =>
    isRegisterFile(state, document) ||
    isSupplied(state, document) !== isCleaned ||
    placesKey(state, document, covering) !== of;
  const toClean = isCleaned ? { finder, letters } : null;
  const made = await makeCover(file, usable, asked, byHand, list, toClean);
  if (!inUse(state, ctx, document).ok || isChanged()) return null;
  if ("why" in made) return refuse("cover_refused", made);
  const places = [...asked, ...(list?.places ?? [])];
  const text = await readBack(file, usable, made, places, byHand, list);
  if (!inUse(state, ctx, document).ok || isChanged()) return null;
  if ("why" in text) return refuse("cover_refused", text);
  const { file: bytes, elsewhere, elsewhereMore, followed, followedMore, links, linksMore, ...said } = made;
  const beside = { elsewhere, elsewhereMore, followed, followedMore, links, linksMore };
  const digest = sha256(bytes);
  if (!(await keepFile(state, digest, bytes))) return refuse("files_unavailable", {});
  if (!inUse(state, ctx, document).ok || isChanged() || copyOf(state, document, { covering: of }) !== null) return null;
  state.write(null, (tx) => {
    // A file that was removed since it was put is put again.
    if (!nameFile(state, tx, digest)) return;
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${COVERED} (document, of, digest, bytes, format, cleaned, covered, left_out, unsought, unread, letters, listed, beside) VALUES (${document}, ${of}, ${digest}, ${bytes.length}, ${said.format}, ${bit(isCleaned)}, ${written(said.covered)}, ${written(said.leftOut)}, ${written(said.unsought)}, ${written(said.unread)}, ${written(letters.map((one) => ({ letters: one })))}, ${listed === null ? null : written(listed)}, ${written(beside)})`,
    );
    keepText(tx, document, digest, text);
  });
  return null;
}

export const coverDocument: typeof C.coverDocument = async (renditions, ctx, document, places, lists = null) => {
  const cover = { places, listed: listedOf(lists) };
  if (isNothing(cover)) throw new TypeError("renditions: a covered copy covers something");
  const copy = await coverUnlessRegister(RenditionsState.of(renditions), ctx, document, cover);
  if (copy === null) throw new TypeError("renditions: a register's kept file has no copy");
  return copy;
};

/** Finds or makes the copy of some places; `null` of a register's kept file, which a document may be filed as while its
 *  copy is made. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export async function coverUnlessRegister(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  cover: Covering,
): Promise<Awaited<ReturnType<typeof C.coverDocument>> | null> {
  for (;;) {
    const covering = placesKey(state, document, cover);
    const usable = inUse(state, ctx, document);
    if (!usable.ok) return usable;
    if (isRegisterFile(state, document)) return null;
    const stands = copyOf(state, document, { covering });
    if (stands !== null) return accept(stands.copy);
    const refused = await coverOnce(state, ctx, usable.value, cover);
    // A file that was put and then not named, or that the copy it stands in place of named, is the consumer's to clear.
    await state.arm();
    if (refused !== null) {
      const still = inUse(state, ctx, document);
      return still.ok ? refused : still;
    }
  }
}

const refusedAs = ({ code, detail, shownAt }: RedactRefusal): C.CoverUnmade => ({
  by: "redaction",
  code,
  rests: detail,
  place: null,
  shownAt,
});
