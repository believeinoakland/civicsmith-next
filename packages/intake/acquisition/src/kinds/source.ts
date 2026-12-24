// What a kind's reader is given of a document: its own words, each stretch leading back to its unit, and, for the kinds
// that need what units don't keep, the file again; with where the document is of and how it came.
import type { FormatKey } from "@civicsmith/found-formats";
import { decodeText } from "@civicsmith/found-formats-container";
import type { PageRecord } from "@civicsmith/found-reading";
import { glyphs } from "@civicsmith/found-recognisers";
import { type Arrived, arrivalsOf, heldDocuments, transportOf } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { aboutOf, pagesAfter } from "../body.ts";
import type { State } from "../state.ts";
import { type BodyOf, type UnitOrder, type UnitRow, unitsWalked } from "../units.ts";
import { KIND_CHARACTERS } from "../values.ts";

// ---- how it came ----

/** Whether a document came by a member's own act: made in their browser, or fetched for them signed in, which nothing
 *  unattended ever is. One such arrival is enough. A file given is none, and where it can't be told whether a fetch was
 *  signed in, it wasn't. What it rests on is told to nobody. */
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export const isMembersAct = (arrivals: readonly Pick<Arrived, "came" | "by" | "signedIn">[]): boolean =>
  arrivals.some(
    ({ came, by, signedIn }) => came === "own_browser" || (came === "fetched" && signedIn === true && by !== null),
  );

/** What is known of a document beside its text. `address` is `null` too where it was cut back, since what is left names
 *  no one document. Neither it nor a header may be kept or told. `servedAt` is when its source gave it, `null` for a
 *  file somebody brought, of which nobody knows. */
export type Origin = {
  readonly address: string | null;
  readonly mediaType: string | null;
  readonly charset: string | null;
  readonly headers: Readonly<Record<string, string>>;
  readonly servedAt: Instant | null;
  readonly memberCapture: boolean;
};
export function originOf(state: State, ctx: CallContext, document: Id<string>): Origin {
  const { capturing } = state.given;
  const [held] = heldDocuments(capturing, ctx, [document]);
  const transport = transportOf(capturing, ctx, document);
  const last = transport.ok ? transport.value.at(-1) : undefined;
  const headers = Object.fromEntries((last?.headers ?? []).map(({ name, value }) => [name.toLowerCase(), value]));
  const arrivals = arrivalsOf(capturing, document);
  const served = arrivals.find(({ came }) => came === "fetched" || came === "own_browser");
  const mediaType = held?.mediaType ?? null;
  return {
    address: held?.addressCut === false ? held.address : null,
    mediaType,
    charset: charsetOf(headers["content-type"] ?? null) ?? charsetOf(mediaType),
    headers,
    servedAt: served?.at ?? null,
    memberCapture: isMembersAct(arrivals),
  };
}
const charsetOf = (mediaType: string | null): string | null =>
  /;\s*charset\s*=\s*"?([^\s;"]+)/i.exec(mediaType ?? "")?.[1] ?? null;

// ---- its own words ----

/** A document's own words as one text: its units' in order, an element's runs joined by nothing and elements by a line's
 *  end; none of its envelope's, and none that an engine read in a picture beside it. Unit `i` stands from `from[i]` up
 *  to `to[i]`. */
export type OwnText = {
  readonly text: string;
  readonly units: readonly Pick<UnitRow, "unit" | "place" | "machineRead" | "kind">[];
  readonly from: readonly number[];
  readonly to: readonly number[];
  /** It is more than a reader takes, and ends early, at a unit's end. */
  readonly isCut: boolean;
  /** Where its last unit stands, `null` for one of none. */
  readonly through: UnitOrder | null;
};
export const isOwn = (one: UnitRow): boolean => one.says === "document" && one.order[1] === 0;
/** The units given, as one text of at most `KIND_CHARACTERS`. */
export function ownText(units: Iterable<UnitRow>): OwnText {
  const parts: string[] = [];
  const kept: Pick<UnitRow, "unit" | "place" | "machineRead" | "kind">[] = [];
  const from: number[] = [];
  const to: number[] = [];
  let length = 0;
  let last: number | null = null;
  let isCut = false;
  let through: UnitOrder | null = null;
  for (const one of units) {
    if (!isOwn(one)) continue;
    const [seq] = one.order;
    const between = last === null || last === seq ? "" : "\n";
    if (length + between.length + one.text.length > KIND_CHARACTERS) {
      isCut = true;
      break;
    }
    parts.push(between, one.text);
    from.push(length + between.length);
    length += between.length + one.text.length;
    to.push(length);
    kept.push({ unit: one.unit, place: one.place, machineRead: one.machineRead, kind: one.kind });
    last = seq;
    through = one.order;
  }
  return { text: parts.join(""), units: kept, from, to, isCut, through };
}
/** The unit an offset of the text falls in, `null` for one between two or past the end. */
export function unitAt({ from, to }: Pick<OwnText, "from" | "to">, offset: number): number | null {
  let low = 0;
  let high = from.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (offset < (from[middle] ?? 0)) high = middle - 1;
    else if (offset >= (to[middle] ?? 0)) low = middle + 1;
    else return middle;
  }
  return null;
}
export const hasMachineText = ({ units }: OwnText): boolean => units.some(({ machineRead }) => machineRead);

// The runtime's own, which no library this package compiles against names.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };
const encoder = new TextEncoder();
const DATASETS: ReadonlySet<string | null> = new Set(["delimited", "xlsx", "xls", "ods"]);
/** The digests of a body's text whole, however long: `own`, of its rows where it is a table (each sheet's name, then a
 *  line a row with its number), else of its own words, `null` where there are none; `pictures`, of what an engine read
 *  in the pictures beside them, `null` where none was read; and `all`, of every unit it holds, the envelope's too, with
 *  what each is; and whether a machine read any of its own words. */
// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export function digestsOf(
  state: State,
  of: BodyOf,
  format: FormatKey | null,
): {
  readonly own: { readonly of: "text" | "dataset"; readonly digest: Sha256Hex } | null;
  readonly pictures: Sha256Hex | null;
  readonly all: Sha256Hex;
  readonly machineRead: boolean;
} {
  const isDataset = DATASETS.has(format);
  const own = startSha256();
  const pictures = startSha256();
  const all = startSha256();
  let sheet: string | null = null;
  let last: number | null = null;
  let hasOwn = false;
  let hasPictures = false;
  let machineRead = false;
  const feed = (text: string) => void own.update(encoder.encode(text));
  for (const one of unitsWalked(state, of)) {
    const said = encoder.encode(`${one.kind} ${one.hidden} ${one.text.length}\n${one.text}\n`);
    all.update(said);
    if (one.kind === "picture-words") {
      pictures.update(said);
      hasPictures = true;
    }
    machineRead ||= isOwn(one) && one.machineRead;
    if (!isOwn(one) || (isDataset && one.kind !== "sheet-rows")) continue;
    hasOwn = true;
    if (!isDataset) {
      if (last !== null && last !== one.order[0]) feed("\n");
      feed(one.text);
    } else {
      const named = one.place.kind === "sheet-range" ? one.place.sheet : "";
      if (named !== sheet) feed(`${named}\n`);
      sheet = named;
      const lines = one.text.split("\n");
      const rows = one.lineRows ?? [];
      feed(rows.length === lines.length ? lines.map((line, i) => `${rows[i]}\t${line}\n`).join("") : `${one.text}\n`);
    }
    [last] = one.order;
  }
  const told = hasOwn ? ({ of: isDataset ? "dataset" : "text", digest: own.digest() } as const) : null;
  return { own: told, pictures: hasPictures ? pictures.digest() : null, all: all.digest(), machineRead };
}

/** Whether more of a text is undetermined than was decoded, so that reading it would misrepresent it. */
export const isUndetermined = (text: string, undetermined: number): boolean => undetermined > glyphs(text);
/** How many characters of a page nobody could decode; a mark for a picture on it counts none. */
export const undecodedOn = ({ marks }: PageRecord): number =>
  marks.reduce((sum, mark) => sum + (mark.rect === undefined && mark.imageShare === undefined ? mark.count : 0), 0);
/** How much of a body's text could not be decoded: of a document with pages by its pages, of any other by its encoding. */
export const undeterminedOf = (state: State, of: BodyOf, pages: readonly PageRecord[]): number =>
  pages.length > 0
    ? pages.reduce((sum, page) => sum + undecodedOn(page), 0)
    : (aboutOf(state, of).encoding?.replaced ?? 0);
export const pageRecords = (state: State, of: BodyOf): readonly PageRecord[] =>
  pagesAfter(state, of, -1, Number.MAX_SAFE_INTEGER).map(({ record }) => record);

// ---- its file ----

/** A document's file as a reader is given it: at most `KIND_CHARACTERS` bytes, `isCut` where it holds more. */
export type FileRead = { readonly bytes: Uint8Array; readonly isCut: boolean };
/** Reads a document's file, asking at that moment whether it is still in use. `null` where it no longer is, or is gone;
 *  `unreachable` where the team's own storage doesn't give it, which may pass. */
export async function fileOf(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): Promise<FileRead | "unreachable" | null> {
  const read = await readForUse(state.given.safety, ctx, document, null, { offset: 0, length: KIND_CHARACTERS });
  if (read.ok) return { bytes: read.value.bytes, isCut: read.value.size > read.value.bytes.length };
  // A file of no bytes has no first one to read from.
  if (read.code === "range_malformed") return { bytes: new Uint8Array(), isCut: false };
  if (read.code === "file_not_in_use" || read.code === "document_unknown") return null;
  if (read.code === "file_absent" || read.code === "files_unavailable") return "unreachable";
  throw new TypeError(`acquisition: a document's file was refused (${read.code})`);
}
/** A page's markup, `null` in an encoding nobody here decodes. */
export function markupOf({ bytes }: FileRead, charset: string | null): string | null {
  const decoded = decodeText(bytes, { declared: charset, kind: "html" });
  return decoded.ok ? decoded.text : null;
}

/** All a kind is told by and read from. At a first piece `own` is what that holds, with no units, and `pages` is none. */
export type Source = {
  readonly document: Id<string>;
  readonly format: FormatKey | null;
  readonly origin: Origin;
  readonly own: OwnText;
  readonly undetermined: number;
  readonly pages: readonly PageRecord[];
  /** What was read of the file, for the kinds that take it; `null` where none does. */
  readonly file: FileRead | null;
  readonly markup: string | null;
};
