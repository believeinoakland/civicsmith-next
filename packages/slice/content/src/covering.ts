// What of a person stands in a document, and the copy in which a case covers it: found by shape in the file and in what
// a machine read of its pictures, taken out by `found/redaction`, and read back before it is kept.
import { officeFlavours } from "@civicsmith/found-formats";
import { openPdf } from "@civicsmith/found-formats-pdf";
import { cleanDocument } from "@civicsmith/found-images";
import { type ContactFinder, contactFinder } from "@civicsmith/found-jurisdictions";
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import {
  findPlaces,
  type LookedAt,
  type Place,
  type PlacesFound,
  type RedactRefusal,
  redactFile,
  type Stretch,
} from "@civicsmith/found-redaction";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { passageParts } from "@civicsmith/intake-acquisition";
import type { RemovalPlace } from "@civicsmith/intake-capture";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { COVERED_MARK, type ExtractedUnit, type HomeDetail } from "@civicsmith/slice-case-document";
import type * as C from "../contract.ts";
import { wholeFile } from "./bytes.ts";
import { keepFile } from "./copies.ts";
import { isSupplied, lookAt } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";
import { ContentState, runIn } from "./state.ts";
import { COVERED } from "./tables.ts";
import { json, written } from "./values.ts";
import { type Holder, Viewer } from "./viewer.ts";

type DocumentHolder = Extract<Holder, { is: "document" }>;

const COPY_BYTES = boundOf("document", "clean_bytes");
const WHOLE: Extent = { kind: "document", ref: "document" };

// ---- finding ----

/** Something found in a text: where, and what it is taken for. */
type Found = Stretch & { readonly what: HomeDetail };

const AS: Readonly<Record<"phone" | "street_address", HomeDetail>> = {
  phone: "phone_number",
  street_address: "home_address",
};

/** Whether a run of figures is written as a telephone number is, and not as the figures of a table are, which stand apart
 *  by white space, have a decimal point, or are a code whose digits run together. */
const isWrittenAsNumber = (words: string): boolean =>
  /[+(\p{Pd}]/u.test(words) || /^\d{3}[./]\d{3}[./]\d{4}/.test(words) || /^\d{3} \d{3} \d{4}/.test(words);

/** What looks for both in a text. Of a table's row only an address is told across its cells, as its house number and its
 *  street stand in two, since any two figures beside each other would make a number. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
const lookingBy =
  (finder: ContactFinder) =>
  (text: string, of: LookedAt = "passage"): readonly Found[] =>
    finder.in(text).flatMap(({ is, from, to }): Found[] => {
      const words = text.slice(from, to);
      if (of === "row" && (is === "phone" || !words.includes("\t"))) return [];
      if (is === "phone" && !isWrittenAsNumber(words)) return [];
      // The point after a whole word ends the sentence, and is no abbreviation's.
      return [{ from, to: /\p{L}{5}\.$/u.test(words) ? to - 1 : to, what: AS[is] }];
    });

const finderOf = (state: ContentState): ContactFinder => contactFinder(state.given.jurisdiction().view);

/** A text's letters and digits alone, by which an address is told however it is spaced and marked, with where in the text
 *  each stands. */
function lettersOf(text: string): { readonly letters: string; readonly at: readonly number[] } {
  let letters = "";
  const at: number[] = [];
  for (const { 0: one, index } of text.matchAll(/[\p{L}\p{N}]/gu)) {
    const small = one.toLowerCase();
    letters += small;
    for (let i = 0; i < small.length; i++) at.push(index);
  }
  return { letters, at };
}
const bare = (text: string): string => lettersOf(text).letters;

/** Where the letters given stand in a text. Figures that run on into theirs make another number. */
function placesOf(text: string, sought: readonly string[]): readonly Stretch[] {
  const { letters, at } = lettersOf(text);
  const isFigure = (one: string | undefined): boolean => one !== undefined && /\p{N}/u.test(one);
  return sought.flatMap((one) => {
    const found: Stretch[] = [];
    for (let i = letters.indexOf(one); one !== "" && i >= 0; i = letters.indexOf(one, i + 1)) {
      const end = i + one.length;
      const [from, last] = [at[i], at[end - 1]];
      if (from === undefined || last === undefined) continue;
      const runsOn =
        (isFigure(letters[i]) && isFigure(letters[i - 1]) && at[i - 1] === from - 1) ||
        (isFigure(letters[end - 1]) && isFigure(letters[end]) && at[end] === last + 1);
      if (!runsOn) found.push({ from, to: last + ((text.codePointAt(last) ?? 0) > 0xffff ? 2 : 1) });
    }
    return found;
  });
}

type Refusals = "document_unknown" | "document_not_in_use" | "nothing_captured" | "files_unavailable";
type Opened =
  | { readonly ok: true; readonly holder: DocumentHolder; readonly isPhoto: boolean; readonly file: Uint8Array | null }
  | { readonly ok: false; readonly code: Refusals };

/** A document that is in use, with its file, `null` for one past what a copy is made of. */
async function openedFor(state: ContentState, ctx: CallContext, document: Id<string>): Promise<Opened> {
  const holder = new Viewer(state, ctx).document(document);
  if (holder === null) return { ok: false, code: "document_unknown" };
  if (holder.capture === null) return { ok: false, code: "nothing_captured" };
  if (holder.heldFrom !== null) return { ok: false, code: "document_not_in_use" };
  const bytes = holder.held.bytes ?? 0;
  const is = await lookAt(state, ctx, document, { bytes, mediaType: holder.held.mediaType });
  if (is === null) return { ok: false, code: "files_unavailable" };
  if (is === "photo") return { ok: true, holder, isPhoto: true, file: null };
  const file = await wholeFile(state, ctx, document, bytes, COPY_BYTES);
  return file.ok ? { ok: true, holder, isPhoto: false, file: file.value } : { ok: false, code: file.code };
}

const TOO_LARGE: RedactRefusal = {
  ok: false,
  code: "file_unreadable",
  detail: "too_large",
  place: null,
  shownAt: [],
};
const looked = (finder: ContactFinder, file: Uint8Array | null, declaredType: string | null) =>
  file === null
    ? Promise.resolve<PlacesFound<Found> | RedactRefusal>(TOO_LARGE)
    : findPlaces(file, lookingBy(finder), { declaredType });

/** What a machine read of a picture: its text, or `null` where nobody read it. */
function readIn(state: ContentState, ctx: CallContext, document: Id<string>, at: Extent): string | null {
  const parts = passageParts(state.given.acquiring, ctx, document, at);
  if (!parts.ok) return null;
  const read = [...parts.value].filter(({ machineRead }) => machineRead).map(({ text }) => text);
  return read.length === 0 ? null : read.join("\n");
}

type Detail = {
  readonly what: HomeDetail;
  readonly words: string;
  readonly stands: { readonly at: Extent; readonly places: readonly RemovalPlace[] }[];
};

const keyOfDetail = (what: HomeDetail, letters: string): string => sha256(`${what}\n${letters}`);

/** What was found, each address and number once with every place it stands, and what no reader could look through. */
function gathered(
  state: ContentState,
  ctx: CallContext,
  document: Id<string>,
  finder: ContactFinder,
  { found, unread }: PlacesFound<Found>,
): { readonly details: ReadonlyMap<string, Detail>; readonly unread: C.PrintedDetails["unread"] } {
  const details = new Map<string, Detail>();
  const add = (what: HomeDetail, words: string, at: Extent, places: readonly Place[]): void => {
    const key = keyOfDetail(what, bare(words));
    const held = details.get(key) ?? { what, words: words.replace(/\s+/g, " "), stands: [] };
    held.stands.push({ at, places: places as readonly RemovalPlace[] });
    details.set(key, held);
  };
  for (const { of, words, at, places } of found) add(of.what, words, at, places);
  const pictures = unread.map((at) => {
    const text = readIn(state, ctx, document, at);
    for (const { from, to, what } of text === null ? [] : lookingBy(finder)(text)) {
      const words = (text ?? "").slice(from, to);
      const known = details.get(keyOfDetail(what, bare(words)));
      if (known?.stands.some((one) => extentCovers(at, one.at)) === true) continue;
      // A picture in a document goes whole; where in a page's picture the words stand, no reading says.
      add(what, words, at, at.kind === "image" ? [{ at: "extent", extent: at }] : []);
    }
    return { at, machineRead: text !== null };
  });
  return { details, unread: pictures };
}

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export const printedDetails: typeof C.printedDetails = async (contents, ctx, document) => {
  const state = ContentState.of(contents);
  const opened = await openedFor(state, ctx, document);
  if (!opened.ok) return refuse(opened.code, {});
  const finder = finderOf(state);
  const { readsStreets } = finder;
  if (opened.isPhoto) return accept({ details: [], readsStreets, unread: [{ at: WHOLE, machineRead: false }] });
  const found = await looked(finder, opened.file, opened.holder.held.mediaType);
  if (!found.ok) return refuse("not_looked_through", { why: found.detail });
  const { details, unread } = gathered(state, ctx, document, finder, found);
  return accept({ details: [...details].map(([key, one]) => ({ key, ...one })), readsStreets, unread });
};

// ---- covering ----

/** What a copy is made of: its places, each once, in an order of their own. */
const askedOf = (cover: readonly C.ToCover[]): readonly C.ToCover[] =>
  [...new Map(cover.map((one) => [written(one), one])).entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, one]) => one);
const madeOf = (asked: readonly C.ToCover[]): string => sha256(written(asked));

const rowOf = (state: ContentState, document: string, of: string): Row | null =>
  state.row(sql`SELECT * FROM ${COVERED} WHERE document = ${document} AND of = ${of}`);

const copyFrom = (row: Row): C.CoveredCopy => ({
  digest: String(row.digest) as Sha256Hex,
  bytes: Number(row.bytes),
  format: String(row.format) as C.CoveredCopy["format"],
  covered: json(row.covered),
  leftOut: json(row.left_out),
  unsought: json(row.unsought),
  unread: json(row.unread),
});

/** The covered copy made of these places, or `null` where none is yet. */
export const heldCover = (
  state: ContentState,
  document: Id<string>,
  cover: readonly C.ToCover[],
): C.CoveredCopy | null => {
  const row = rowOf(state, document, madeOf(askedOf(cover)));
  return row === null ? null : copyFrom(row);
};

type Unmade = { readonly why: C.CoverUnmade };
type Made = Omit<C.CoveredCopy, "digest" | "bytes"> & { readonly file: Uint8Array };

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
async function makeCover(
  file: Uint8Array | null,
  { held }: DocumentHolder,
  asked: readonly C.ToCover[],
  toClean: { readonly finder: ContactFinder; readonly letters: readonly string[] } | null,
): Promise<Made | Unmade> {
  const places = asked.map(({ place }) => place as Place);
  const made = file === null ? TOO_LARGE : await redactFile(file, places, { declaredType: held.mediaType });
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
  const copy = {
    format,
    covered: [...new Set(asked.map(({ what }) => what))].sort(),
    leftOut,
    unsought: made.unsought.flatMap((at) => asked[at] ?? []),
    unread,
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

export const coverDocument: typeof C.coverDocument = async (contents, ctx, document, cover) => {
  if (cover.length === 0) throw new TypeError("content: a covered copy covers something");
  const state = ContentState.of(contents);
  const asked = askedOf(cover);
  const of = madeOf(asked);
  const holder = new Viewer(state, ctx).document(document);
  const known = holder === null || holder.heldFrom !== null ? null : rowOf(state, document, of);
  if (known !== null) return accept(copyFrom(known));
  const opened = await openedFor(state, ctx, document);
  if (!opened.ok) return refuse(opened.code, {});
  if (opened.isPhoto) throw new TypeError("content: what a photo covers is its marks'");
  const finder = finderOf(state);
  const found = await looked(finder, opened.file, opened.holder.held.mediaType);
  if (!found.ok) return refuse("cover_refused", { why: refusedAs(found) });
  // What stands at the places asked, by its letters; a place that is none of those found is a member's own.
  const { details } = gathered(state, ctx, document, finder, found);
  const isAsked = new Set(asked.map(({ place }) => written(place)));
  const letters: string[] = [];
  const taken = new Set<string>();
  for (const { words, stands } of details.values())
    for (const { places } of stands) {
      if (places.length === 0 || !places.some((place) => isAsked.has(written(place)))) continue;
      letters.push(bare(words));
      for (const place of places) taken.add(written(place));
    }
  const byHand = asked.map(({ place }) => place).filter((place) => !taken.has(written(place)));
  // What a machine read in a picture has no place of its own there, and goes with the area a member marked on it.
  for (const { words, stands } of details.values())
    if (stands.some(({ at, places }) => places.length === 0 && byHand.some((place) => mayHold(at, place))))
      letters.push(bare(words));
  const toClean = isSupplied(state, document) ? { finder, letters } : null;
  const made = await makeCover(opened.file, opened.holder, asked, toClean);
  if ("why" in made) return refuse("cover_refused", made);
  const { file, ...said } = made;
  const copy: C.CoveredCopy = { ...said, digest: sha256(file), bytes: file.length };
  if (!(await keepFile(state, copy.digest, file))) return refuse("files_unavailable", {});
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${COVERED} (document, of, digest, bytes, format, covered, left_out, unsought, unread, letters, by_hand) VALUES (${document}, ${of}, ${copy.digest}, ${copy.bytes}, ${copy.format}, ${written(copy.covered)}, ${written(copy.leftOut)}, ${written(copy.unsought)}, ${written(copy.unread)}, ${written([...new Set(letters)])}, ${written(byHand)})`,
    ),
  );
  return accept(copy);
};

const refusedAs = ({ code, detail, shownAt }: RedactRefusal): C.CoverUnmade => ({
  by: "redaction",
  code,
  rests: detail,
  place: null,
  shownAt,
});

// ---- the text of a copy ----

const byDigest = (state: ContentState, document: string, copy: string): Row | null =>
  state.row(sql`SELECT letters, by_hand FROM ${COVERED} WHERE document = ${document} AND digest = ${copy} LIMIT 1`);

/** Whether a place covered by hand may stand in a unit: the unit is of that place, or that place of it. An area is of its
 *  page, wherever on it. */
function mayHold(unit: Extent, place: RemovalPlace): boolean {
  if (place.at === "metadata") return false;
  if (place.at !== "extent") return unit.kind === "document" || (unit.kind === "pdf-page" && unit.page === place.page);
  const extent = place.extent as unknown as Extent;
  if (extent.kind === "pdf-page") return unit.kind === "pdf-page" && unit.page === extent.page;
  return extentCovers(unit, extent) || extentCovers(extent, unit);
}

/** A text with a mark in the place of each stretch. */
function marked(text: string, stretches: readonly Stretch[]): string {
  let out = "";
  let at = 0;
  for (const { from, to } of [...stretches].sort((a, b) => a.from - b.from)) {
    if (from < at) {
      at = Math.max(at, to);
      continue;
    }
    out += text.slice(at, from) + COVERED_MARK;
    at = to;
  }
  return out + text.slice(at);
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const coveredText: typeof C.coveredText = (contents, ctx, document, copy) => {
  const state = ContentState.of(contents);
  const holder = new Viewer(state, ctx).document(document);
  if (holder === null) return refuse("document_unknown");
  if (holder.heldFrom !== null) return refuse("document_not_in_use");
  const row = byDigest(state, document, copy);
  if (row === null) return refuse("copy_unknown");
  const read = passageParts(state.given.acquiring, ctx, document, WHOLE);
  if (!read.ok) return read.code === "document_unknown" ? refuse("document_unknown") : refuse("text_waiting");
  const [letters, byHand] = [json<readonly string[]>(row.letters), json<readonly RemovalPlace[]>(row.by_hand)];
  const units: ExtractedUnit[] = [];
  const leftOut: Extent[] = [];
  // An address may run on from one unit into the next, where the reader cut a long one: neither is then given.
  const parts = [...read.value];
  const runsOn = new Set<number>();
  for (let i = 0; i + 1 < parts.length; i++) {
    const [one, other] = [parts[i]?.text ?? "", parts[i + 1]?.text ?? ""];
    const joint = one.slice(-LONGEST) + other.slice(0, LONGEST);
    const seam = Math.min(one.length, LONGEST);
    if (placesOf(joint, letters).some(({ from, to }) => from < seam && to > seam)) {
      runsOn.add(i);
      runsOn.add(i + 1);
    }
  }
  for (const [i, part] of parts.entries()) {
    const place = part.place as Extent;
    if (runsOn.has(i) || byHand.some((one) => mayHold(place, one))) leftOut.push(place);
    else units.push({ extent: place, text: marked(part.text, placesOf(part.text, letters)) });
  }
  return accept({ units, leftOut });
};
/** More characters than an address or a number takes, however it is spaced. */
const LONGEST = 200;

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
export const tellsCovered: typeof C.tellsCovered = (contents, stated, texts) => {
  const state = ContentState.of(contents);
  const letters = stated.flatMap(({ document, copy }) => {
    const row = byDigest(state, document, copy);
    return row === null ? [] : json<readonly string[]>(row.letters);
  });
  return texts.map((text) => placesOf(text, letters).length > 0);
};
