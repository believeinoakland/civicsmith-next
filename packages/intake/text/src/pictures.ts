// The pictures that stand beside a document's text: where each stands, what was read of it, and how the words of one
// land. A picture is named by one place whatever it is asked for or cited as, and `spot` is that place's form.
import { countWords, type StructureLists, type Unread } from "@civicsmith/found-formats";
import { type Extent, extentRelation, type ImageExtent } from "@civicsmith/found-passages";
import { unreadStands } from "@civicsmith/found-reading";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { dropFromIndex, tellEnded } from "./clearing.ts";
import { landingOf, needsBoth, useRefused } from "./gate.ts";
import {
  accountOf,
  indexed,
  missedOf,
  pagesIn,
  spotOf,
  type Tried,
  type UnitKept,
  wordsRead,
  writeLines,
  writeUnits,
} from "./held.ts";
import { numbersFor } from "./pieces.ts";
import { type Body, LandingHold, type State, Writing } from "./state.ts";
import { BESIDE, ENDED, LINES, MISSED, PICTURE_TRY, UNIT } from "./tables.ts";
import { accept, packed, promised, refuse, unpacked } from "./values.ts";

/** One picture beside a text. `at` is the one place that shows it, `null` where the file ties it to none; `after` how
 *  many pictures of the document stand before it. */
export type Beside = {
  readonly spot: string;
  readonly place: ImageExtent;
  readonly at: Extent | null;
  readonly after: number;
  /** Whether an engine can be given it. */
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  readonly readable: boolean;
};

/** A picture's place as text, which its words are cited at. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
const asText = (place: ImageExtent): ImageExtent => ({ ...place, citedAs: "text" });
/** The one form of a picture's place, `null` for a place of any other kind. */
export const spotOfPicture = (place: Extent): string | null => (place.kind === "image" ? spotOf(asText(place)) : null);

/** The pictures the text of a page shows, by its account; the same place twice is one of several there. A page that
 *  has no text is a page, and no picture beside one. */
function* paintedOn(state: State, body: Body, encrypted: boolean): Generator<Omit<Beside, "after">> {
  for (const { record } of pagesIn(state, body)) {
    if (record.glyphs === 0 || record.unreadPictures === 0) continue;
    const { page } = record;
    const places = record.marks.flatMap(({ reason, rect }) =>
      reason === "image-unread" && rect !== undefined ? [rect] : [],
    );
    const found = new Map<string, { readonly place: ImageExtent; count: number }>();
    for (const rect of places) {
      const place = asText({ kind: "image", ref: `image on page ${page + 1}`, page, rect, space: "user" });
      const seen = found.get(spotOf(place));
      if (seen === undefined) found.set(spotOf(place), { place, count: 1 });
      else seen.count += 1;
    }
    const at: Extent = { kind: "pdf-page", ref: `p. ${page + 1}`, page };
    for (const [spot, { place, count }] of found) yield { spot, place, at, readable: count === 1 && !encrypted };
  }
}
type ImageRef = NonNullable<StructureLists["images"]>[number];
/** The kinds of picture an engine is given (`picturePixels` of `found/images`). */
const DECODED: readonly string[] = ["image/jpeg", "image/png"];
/** The places of a document without pages that show a picture, as its reader stated them. */
const showing = (state: State, body: Body): readonly Unread[] =>
  missedOf(state, body).flatMap((missed) =>
    missed.of === "part" && missed.said.code === "picture-unread" ? [missed.said] : [],
  );
/** The pictures of an office file: the members of its container, where any place shows one. The file says which member
 *  stands where only when there is one of each. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
function* containedIn(state: State, body: Body): Generator<Omit<Beside, "after">> {
  const images = state
    .rows(sql`SELECT item FROM ${BESIDE[body.side]} WHERE body = ${body.body} AND list = 'images' ORDER BY n`)
    .map(({ item }) => unpacked(String(item)) as ImageRef);
  if (images.length === 0) return;
  const shown = showing(state, body);
  if (shown.length === 0) return;
  const found = new Map(images.map((image) => [String(image.part), image]));
  const only = found.size === 1 && shown.length === 1 ? (shown[0]?.at ?? null) : null;
  for (const { ref, part, mime } of found.values()) {
    const place = asText({ kind: "image", ref, part });
    yield { spot: spotOf(place), place, at: only, readable: DECODED.includes(mime) };
  }
}
/** Every picture beside a text, in the document's order. */
export function* picturesBeside(state: State, body: Body): Generator<Beside> {
  let after = 0;
  for (const one of paintedOn(state, body, isEncrypted(state, body))) yield { ...one, after: after++ };
  for (const one of containedIn(state, body)) yield { ...one, after: after++ };
}
const isEncrypted = (state: State, body: Body): boolean =>
  state.rows(
    sql`SELECT 1 FROM ${MISSED[body.side]} WHERE body = ${body.body} AND of = 'note' AND said ->> '$.code' = 'encrypted' LIMIT 1`,
  ).length > 0;

// ---- what was read of them ----

/** The last request for each picture of a document, by the picture's place. */
export const lastTries = (state: State, document: Id<string>): ReadonlyMap<string, Tried> =>
  new Map(
    state
      .rows(sql`SELECT n, spot, asked, read FROM ${PICTURE_TRY} WHERE document = ${document} ORDER BY n`)
      .map(({ n, spot, asked, read }) => [
        String(spot),
        { n, spot, asked: unpacked(String(asked)), read: unpacked(String(read)) } as unknown as Tried,
      ]),
  );

/** Whether a picture can be asked for here now. One no engine can be given is told so whatever the copy has. */
export const askableOf = (state: State, { readable }: Beside): C.PictureShown["askable"] =>
  !readable ? "picture_not_readable" : state.given.ocr ? true : "no_ocr_worker";
/** Why a picture is unread by the last request for it, `undefined` for none, and whether asking again may read it. */
// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
export function unreadBy(
  state: State,
  beside: Beside,
  last: Tried | undefined,
): { readonly why: C.PictureUnread; readonly owed: boolean } {
  const why =
    last !== undefined && !last.read.ok ? last.read.unread : state.given.ocr ? "not-reached" : "no-ocr-worker";
  return { why, owed: beside.readable && unreadStands[why] === "owed" };
}

export const picturesStand: typeof C.picturesStand = function* (landing, document) {
  const state = LandingHold.of(landing);
  const body = state.told(document);
  if (body?.side !== "held") return;
  const read = wordsRead(state, body);
  const tries = lastTries(state, document);
  for (const beside of picturesBeside(state, body)) {
    const isRead = read.has(beside.spot);
    yield {
      picture: beside.place,
      read: isRead,
      owed: !isRead && unreadBy(state, beside, tries.get(beside.spot)).owed,
      askable: askableOf(state, beside),
    } as C.PictureStands;
  }
};

// ---- where the words of one stand in the text ----

/** How far into its document a place is, where a number of its own says so. */
const ordinal = (place: Extent): number | null =>
  place.kind === "doc-para" ? place.para : place.kind === "slide-shape" ? place.slide : null;
const sheetOf = (place: Extent): string | null =>
  place.kind === "sheet-cell" || place.kind === "sheet-range" ? place.sheet : null;

/** Where the words of a text's pictures stand in it: after the page or the paragraph that shows each, and at the end
 *  where the file ties one to no place; and whether the file hides them, as it hides what shows them. */
export function placer(
  state: State,
  body: Body,
): (beside: Beside) => Pick<UnitKept, "seq" | "atSeq" | "anchor" | "hidden" | "page"> {
  type Unit = { readonly seq: number; readonly place: Extent; readonly hidden: boolean };
  let units: readonly Unit[] | null = null;
  let hides: readonly Extent[] | null = null;
  const all = () =>
    (units ??= state
      .rows(
        sql`SELECT seq, place, hidden FROM ${UNIT[body.side]} WHERE body = ${body.body} AND at_seq = 0 ORDER BY seq, n`,
      )
      .map(({ seq, place, hidden }) => ({
        seq: Number(seq),
        place: unpacked(String(place)) as Extent,
        hidden: hidden === 1,
      })));
  const isOf = (at: Extent, place: Extent) =>
    ["same", "narrower", "wider"].includes(extentRelation(at, place)) ||
    (sheetOf(at) !== null && sheetOf(at) === sheetOf(place));
  const seqAt = (at: Extent): number => {
    const of = all().findLast(({ place }) => isOf(at, place));
    if (of !== undefined) return of.seq;
    const here = ordinal(at);
    const before = all().findLast(
      ({ place }) => here !== null && place.kind === at.kind && (ordinal(place) ?? here) < here,
    );
    // Shown before any words of its kind, it stands before them all.
    return before?.seq ?? (here === null ? end() : -1);
  };
  const end = () => (all().at(-1)?.seq ?? -1) + 1;
  /** Whether the file hides a place: a hidden slide or shape holds it, or all the words there are hidden. */
  const isHidden = (at: Extent | null): boolean => {
    if (at === null) return false;
    hides ??= state
      .rows(
        sql`SELECT item FROM ${BESIDE[body.side]} WHERE body = ${body.body} AND list = 'envelope' AND item ->> '$.item' IN ('hidden-slide', 'hidden-shape')`,
      )
      .flatMap(({ item }) => (unpacked(String(item)) as { readonly at: Extent | null }).at ?? []);
    if (hides.some((one) => ["same", "narrower"].includes(extentRelation(one, at)))) return true;
    const words = all().filter(({ place }) => isOf(at, place));
    return words.length > 0 && words.every(({ hidden }) => hidden);
  };
  return ({ place, at, after }) => {
    const atSeq = after + 1;
    if (place.page !== undefined) return { seq: place.page, atSeq, anchor: at, hidden: false, page: place.page };
    if (at !== null) return { seq: seqAt(at), atSeq, anchor: at, hidden: isHidden(at), page: null };
    const shown = showing(state, body);
    return { seq: end(), atSeq, anchor: null, hidden: shown.every((one) => isHidden(one.at)), page: null };
  };
}

// ---- a picture lands ----

/** One request in the one form it is told by. */
const askedOf = ({ by, at, reason }: C.ReadingAsked): string => packed({ by, at, reason });

export const landPicture: typeof C.landPicture = (landing, tx, ctx, document, gave) => {
  const state = LandingHold.of(landing);
  const refused = useRefused(state, ctx, document);
  if (refused !== null) return refuse(refused);
  if (landingOf(state, document) !== null) return refuse("reading_under_way");
  if (state.isRegisterFile(document)) return refuse("text_not_read");
  const body = state.told(document);
  if (body === null) return refuse("text_waiting");
  const { chain, why } = accountOf(state, body);
  if (why !== null) return refuse("text_not_read");
  const asked = askedOf(gave.asked);
  if (body.reading !== gave.reading || hasEnded(state, document, asked)) return refuse("landing_over");
  const spot = spotOfPicture(gave.picture);
  const beside = [...picturesBeside(state, body)].find((one) => one.spot === spot);
  if (beside === undefined) return refuse("picture_absent");
  const again = state.rows(
    sql`SELECT 1 FROM ${PICTURE_TRY} WHERE document = ${document} AND spot = ${beside.spot} AND asked = ${asked}`,
  );
  if (again.length > 0) return accept(true);

  const { read } = gave;
  if (read.ok) needsBoth(state);
  const w = new Writing(state, tx, document);
  const [row] = w.run(
    sql`INSERT INTO ${PICTURE_TRY} (document, spot, place, asked, ended, read, digest, digest_checked) VALUES (${document}, ${beside.spot}, ${packed(beside.place)}, ${asked}, ${w.at}, ${packed({ ...read, text: undefined, lines: undefined })}, ${read.ok ? sha256(read.text) : null}, ${gave.digestChecked ? 1 : 0}) RETURNING n`,
  );
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (!read.ok) return accept(true);
  const { text } = read;
  promised(text.trim() !== "", "a picture was read, and no word of it is given");
  const before = wordsRead(state, body).get(beside.spot)?.chain ?? null;
  dropPicture(w, body, beside.spot);
  const unit: UnitKept = {
    ...placer(state, body)(beside),
    n: numbersFor(w, 1),
    kind: "picture-words",
    place: beside.place,
    text,
    lead: "",
    numbers: null,
    level: null,
    cell: null,
    lineRows: null,
    words: countWords(text),
    tried: Number(row?.n),
  };
  writeUnits(w, body, [unit]);
  writeLines(w, body, beside.spot, read.lines);
  w.index.take(tx, document, body.reading, [indexed(unit, chain)]);
  const stays = { reading: body.reading, chain };
  const pictures = [{ place: beside.place, before, now: read.chain }];
  w.listener(tx, { document, capture: body.capture, before: stays, now: stays, pages: [], pictures });
  return accept(true);
};
/** Takes the words of one picture from a text, with their lines. */
function dropPicture(w: Writing, body: Body, spot: string): void {
  const gone = w.run(
    sql`DELETE FROM ${UNIT[body.side]} WHERE body = ${body.body} AND spot = ${spot} AND at_seq > 0 RETURNING n`,
  );
  dropFromIndex(w, gone);
  w.run(sql`DELETE FROM ${LINES[body.side]} WHERE body = ${body.body} AND spot = ${spot}`);
}

/** Forgets what was asked of pictures that a text shows no more, and takes the words of any from it; returns those
 *  whose words stood in the text given and are gone, as the listener is told. */
export function settlePictures(w: Writing, body: Body, stood: Body): C.ReadingChanged["pictures"] {
  const asked = w.state.rows(sql`SELECT DISTINCT spot FROM ${PICTURE_TRY} WHERE document = ${w.document}`);
  if (asked.length === 0) return [];
  const shown = new Set([...picturesBeside(w.state, body)].map(({ spot }) => spot));
  const lost = [...wordsRead(w.state, stood)].filter(([spot]) => !shown.has(spot));
  for (const { spot } of asked) {
    if (shown.has(String(spot))) continue;
    dropPicture(w, body, String(spot));
    w.run(sql`DELETE FROM ${PICTURE_TRY} WHERE document = ${w.document} AND spot = ${String(spot)}`);
  }
  return lost.map(([, { unit, chain }]) => ({ place: unit.place, before: chain, now: null }));
}

// ---- a request ends ----

const hasEnded = (state: State, document: Id<string>, asked: string): boolean =>
  state.rows(sql`SELECT 1 FROM ${ENDED} WHERE document = ${document} AND asked = ${asked}`).length > 0;
export const endPictures: typeof C.endPictures = (landing, tx, document, request) => {
  const state = LandingHold.of(landing);
  const asked = askedOf(request);
  if (!state.isHeld(document) || hasEnded(state, document, asked)) return;
  const body = state.told(document);
  // Of a text cleared or refused meanwhile there is no reading to name.
  const reading = body?.side === "held" && accountOf(state, body).why === null ? body.reading : null;
  tellEnded(new Writing(state, tx, document), reading, reading, asked);
};
