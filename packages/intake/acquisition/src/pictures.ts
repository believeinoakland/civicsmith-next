// The pictures that stand beside a document's text: where each is, how its words were read, and every request for one
// that ended. A picture that is a page's whole content is a page, and none of them.
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { PageProducer } from "@civicsmith/found-reading";
import { type Chain, canonicalChain } from "@civicsmith/found-text-chain";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { chainRead } from "./documents.ts";
import { asFlag, asJson, flagIn, jsonIn, numberIn, runIn, type State } from "./state.ts";
import { PICTURE, PICTURE_TRY } from "./tables.ts";
import type { BodyOf } from "./units.ts";

/** How the words that stand of a picture were read. */
export type PictureWords = {
  readonly producer: AsData<PageProducer>;
  readonly chain: Chain;
  readonly partlyLegible: boolean;
  readonly digestChecked: boolean;
  readonly asked: C.ReadingAsked;
};
/** Why a picture has no words, or why the last try gave none, and who asked, `null` where nobody did. */
export type PictureNoWords = {
  readonly why: C.PictureUnread;
  readonly refusal: ForeignCode | null;
  readonly owed: boolean;
  readonly asked: C.ReadingAsked | null;
};
/** A picture beside the text, by its place, cited as text. `anchor` is where the document shows it; `hidden`
 *  whether the file was seen to hide it there; `readable` whether an engine could be given it, whatever this copy has
 *  installed. It has `words` and the `unit` that holds them, and
 *  `triedSince` where a later try gave none; or it is `unread`. */
export type PictureRow = {
  readonly picture: string;
  readonly order: readonly [seq: number, at: number];
  readonly place: Extent;
  readonly anchor: Extent | null;
  readonly hidden: boolean;
  readonly readable: boolean;
  readonly unit: C.UnitNumber | null;
  readonly words: PictureWords | null;
  /** The try (`PictureTryRow.n`) that gave the words that stand. */
  readonly wordsTry: number | null;
  readonly unread: PictureNoWords | null;
  readonly triedSince: (PictureNoWords & { readonly asked: C.ReadingAsked }) | null;
};
/** The name a picture is held by: its canonical place, cited as text, however the place given cites it. */
export const pictureName = (place: Extent): string =>
  canonicalExtent(place.kind === "image" ? { ...place, citedAs: "text" } : place);

const pictureIn = (row: Row): PictureRow => {
  const words = jsonIn<Omit<PictureWords, "chain"> & { readonly chain: string }>(row.words);
  return {
    picture: String(row.picture),
    order: [Number(row.seq), Number(row.at)],
    place: JSON.parse(String(row.place)) as Extent,
    anchor: jsonIn<Extent>(row.anchor),
    hidden: flagIn(row.hidden),
    readable: flagIn(row.readable),
    unit: numberIn(row.unit) as C.UnitNumber | null,
    words: words === null ? null : { ...words, chain: chainRead(words.chain) },
    wordsTry: numberIn(row.words_try),
    unread: jsonIn(row.unread),
    triedSince: jsonIn(row.tried_since),
  };
};
export function pictureNamed(state: State, { document, body }: BodyOf, picture: string): PictureRow | null {
  const row = state.row(
    sql`SELECT * FROM ${PICTURE} WHERE document = ${document} AND body = ${body} AND picture = ${picture}`,
  );
  return row === null ? null : pictureIn(row);
}
export const pictureAt = (state: State, of: BodyOf, place: Extent): PictureRow | null =>
  pictureNamed(state, of, pictureName(place));
export const picturesAfter = (
  state: State,
  { document, body }: BodyOf,
  after: PictureRow["order"] | null,
  most: number,
): readonly PictureRow[] => {
  // One that stands before all the text there is has -1 for its place.
  const [seq, at] = after ?? [-2, 0];
  return state
    .rows(
      sql`SELECT * FROM ${PICTURE} WHERE document = ${document} AND body = ${body} AND (seq, at) > (${seq}, ${at}) ORDER BY seq, at LIMIT ${most}`,
    )
    .map(pictureIn);
};
export const picturesOn = (state: State, { document, body }: BodyOf, page: number): readonly PictureRow[] =>
  state
    .rows(sql`SELECT * FROM ${PICTURE} WHERE document = ${document} AND body = ${body} AND page = ${page}`)
    .map(pictureIn);
/** The pictures whose words were read, for what cites a document. */
export const picturesRead = (state: State, { document, body }: BodyOf): readonly PictureRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${PICTURE} WHERE document = ${document} AND body = ${body} AND words IS NOT NULL ORDER BY seq, at`,
    )
    .map(pictureIn);
/** Writes a picture's row, in place of the one before, as a piece lands it; once it is there, `settlePicture`
 *  (`body.ts`) writes what a request made of it. */
export function putPicture(tx: Transaction, { document, body }: BodyOf, one: PictureRow): void {
  const [seq, at] = one.order;
  const anchor = one.anchor === null ? null : asJson(one.anchor);
  const words = one.words === null ? null : asJson({ ...one.words, chain: canonicalChain(one.words.chain) });
  const unread = one.unread === null ? null : asJson(one.unread);
  const since = one.triedSince === null ? null : asJson(one.triedSince);
  const owed = one.readable && one.words === null && one.unread?.owed === true;
  const page = one.place.kind === "image" ? (one.place.page ?? null) : null;
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${PICTURE} (document, body, picture, seq, at, place, anchor, hidden, page, readable, unit, words, words_try, unread, owed, tried_since) VALUES (${document}, ${body}, ${one.picture}, ${seq}, ${at}, ${asJson(one.place)}, ${anchor}, ${asFlag(one.hidden)}, ${page}, ${asFlag(one.readable)}, ${one.unit}, ${words}, ${one.wordsTry}, ${unread}, ${asFlag(owed)}, ${since})`,
  );
}
/** The pictures beside the text that none has read and a later try may, in order, whatever this copy has installed. One an
 *  engine found no text in is none of them. */
export const picturesUnread = (
  state: State,
  { document, body }: BodyOf,
  most: number | null = null,
): readonly PictureRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${PICTURE} WHERE document = ${document} AND body = ${body} AND owed = 1 ORDER BY seq, at LIMIT ${most ?? -1}`,
    )
    .map(pictureIn);
/** Those of them that asking may read as this copy is now: what `"unread"` asks for. */
export const picturesToAsk = (state: State, of: BodyOf, most: number | null = null): readonly PictureRow[] =>
  state.given.ocr === null ? [] : picturesUnread(state, of, most);
export const picturesOwed = (state: State, of: BodyOf): boolean => picturesToAsk(state, of, 1).length > 0;
export const askable = (state: State, one: PictureRow): C.PictureShown["askable"] => {
  if (!one.readable) return "picture_not_readable";
  return state.given.ocr === null ? "no_ocr_worker" : true;
};

// ---- tries ----

/** One request for a picture that ended, as it is held. */
export type PictureTryRow = {
  readonly n: number;
  readonly asked: C.ReadingAsked;
  readonly ended: Instant;
  readonly producer: AsData<PageProducer> | null;
  readonly gave:
    | { readonly gave: "words"; readonly chain: Chain; readonly digest: Sha256Hex }
    | { readonly gave: "nothing"; readonly why: C.PictureUnread; readonly refusal: ForeignCode | null };
};
/** The tries of a picture, newest first, from before the number given. */
export const pictureTriesBefore = (
  state: State,
  document: string,
  picture: string,
  before: number,
  most: number,
): readonly PictureTryRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${PICTURE_TRY} WHERE document = ${document} AND picture = ${picture} AND n < ${before} ORDER BY n DESC LIMIT ${most}`,
    )
    .map((row) => {
      const gave = JSON.parse(String(row.gave));
      return {
        n: Number(row.n),
        asked: JSON.parse(String(row.asked)),
        ended: String(row.ended) as Instant,
        producer: jsonIn(row.producer),
        gave: gave.gave === "words" ? { ...gave, chain: chainRead(gave.chain) } : gave,
      };
    });
/** Writes that a request for a picture ended, and answers its number, for `wordsTry`. */
export function addPictureTry(
  tx: Transaction,
  document: string,
  picture: string,
  one: Omit<PictureTryRow, "n">,
): number {
  const gave = one.gave.gave === "words" ? { ...one.gave, chain: canonicalChain(one.gave.chain) } : one.gave;
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${PICTURE_TRY} (document, picture, ended, asked, producer, gave) VALUES (${document}, ${picture}, ${one.ended}, ${asJson(one.asked)}, ${one.producer === null ? null : asJson(one.producer)}, ${asJson(gave)}) RETURNING n`,
  );
  return Number(row?.n);
}
