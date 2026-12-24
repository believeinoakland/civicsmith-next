// The rows of documents, readings and work, read and shaped.
import type { DocumentFacts } from "@civicsmith/found-passages";
import type { PageProducer, ReadingProvenance, StatedWhy } from "@civicsmith/found-reading";
import { type Chain, canonicalChain, readChain } from "@civicsmith/found-text-chain";
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Instant, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { ContentUnread, DocumentProfile, ReadingAsked, ReadingId, TextComplete } from "../contract.ts";
import { factsFrom } from "./places.ts";
import type { AcquisitionState } from "./state.ts";
import { DOCUMENT, READING, WORK } from "./tables.ts";
import { json, jsonOrNull, textOrNull } from "./values.ts";

export interface DocumentRow {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly mediaType: string | null;
  readonly released: Instant;
  readonly current: ReadingId | null;
}

/** What of a reading was not read, summed up as its last piece landed or a picture was read. */
export interface LeftUnread {
  readonly complete: TextComplete;
  readonly pictures: number;
  readonly onlyPictures: boolean;
  readonly overLimit: boolean;
  /** The pages a later reading may read, and of them those that wait for the PDF worker. */
  readonly owed: number;
  readonly owedPdf: number;
  /** Of them, those that only a reading of the whole document reads, with whatever workers a copy has. */
  readonly owedWhole: number;
  /** The rest of the document was lost. */
  readonly rest: boolean;
}

/** What the reader of a document's kind found of the document whole. */
export interface ContentHeld {
  readonly type: string | null;
  readonly facts: Readonly<Record<string, JsonValue>>;
  readonly factsMachineRead: boolean;
  readonly why: ContentUnread | null;
  readonly ofPart: boolean;
}

export type ReadingState = "landing" | "held" | "refused" | "failed";

export interface ReadingRow {
  readonly no: number;
  readonly reading: ReadingId;
  readonly document: Id<string>;
  readonly purpose: string;
  readonly state: ReadingState;
  readonly past: boolean;
  readonly began: Instant;
  readonly ended: Instant | null;
  readonly profile: DocumentProfile | null;
  readonly chain: Chain | null;
  readonly provenance: ReadingProvenance | null;
  readonly producers: readonly PageProducer[];
  readonly facts: DocumentFacts | null;
  readonly content: ContentHeld | null;
  readonly left: LeftUnread | null;
  readonly why: StatedWhy | null;
  readonly asked: ReadingAsked | null;
  readonly row: Row;
}

export const askedOf = (row: Row): ReadingAsked | null =>
  row.asked_by === null || row.asked_by === undefined
    ? null
    : { by: String(row.asked_by) as Actor, at: String(row.asked_at) as Instant, reason: String(row.asked_reason) };

/** A chain as a row keeps it. */
export const chainWritten = (chain: Chain | null): string | null => (chain === null ? null : canonicalChain(chain));

/** The chain a row keeps. It was a chain when it was kept, so a refusal is a defect. */
export function chainOf(value: unknown): Chain | null {
  const stored = jsonOrNull<unknown>(value);
  if (stored === null) return null;
  const read = readChain(stored);
  if (!read.ok) throw new TypeError(`acquisition: a chain held is refused (${read.code})`);
  return read.chain;
}

export const documentOf = (row: Row): DocumentRow => ({
  document: String(row.document) as Id<string>,
  capture: String(row.capture) as Sha256Hex,
  bytes: Number(row.bytes),
  mediaType: textOrNull(row.media_type),
  released: String(row.released) as Instant,
  current: textOrNull<ReadingId>(row.current),
});

export const readingOf = (row: Row): ReadingRow => ({
  no: Number(row.reading_no),
  reading: String(row.reading) as ReadingId,
  document: String(row.document) as Id<string>,
  purpose: String(row.purpose),
  state: String(row.state) as ReadingState,
  past: Number(row.past) === 1,
  began: String(row.began) as Instant,
  ended: textOrNull<Instant>(row.ended),
  profile: jsonOrNull<DocumentProfile>(row.profile),
  get chain() {
    return chainOf(row.chain);
  },
  get provenance() {
    return jsonOrNull<ReadingProvenance>(row.provenance);
  },
  producers: json<readonly PageProducer[]>(row.producers),
  get facts() {
    return row.facts === null || row.facts === undefined ? null : factsFrom(row.facts);
  },
  content: jsonOrNull<ContentHeld>(row.content),
  left: jsonOrNull<LeftUnread>(row.left_unread),
  why: jsonOrNull<StatedWhy>(row.why),
  asked: askedOf(row),
  row,
});

export const documentRow = (state: AcquisitionState, document: string): DocumentRow | null => {
  const row = state.row(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);
  return row === null ? null : documentOf(row);
};

/** What capture calls a document now, and the address it has it at. */
export const named = (
  state: AcquisitionState,
  document: Id<string>,
): { readonly name: string | null; readonly address: string | null } => {
  const [facts] = documentFacts(state.given.capturing, [document]);
  return { name: facts?.name ?? null, address: facts?.address ?? null };
};

export const readingRow = (state: AcquisitionState, reading: string | null): ReadingRow | null => {
  const row = reading === null ? null : state.row(sql`SELECT * FROM ${READING} WHERE reading = ${reading}`);
  return row === null ? null : readingOf(row);
};

/** The document's current reading, whatever its state, or `null` while nothing of it is read. */
export const currentReading = (state: AcquisitionState, document: string): ReadingRow | null =>
  readingRow(state, documentRow(state, document)?.current ?? null);

export type WorkFor = "first" | "asked";

export const workRow = (state: AcquisitionState, document: string, kind: WorkFor): Row | null =>
  state.row(sql`SELECT * FROM ${WORK} WHERE document = ${document} AND kind = ${kind}`);
