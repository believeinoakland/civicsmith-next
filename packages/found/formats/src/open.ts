// Opening a document: its size against its format's limit, its bytes against the format asked for, then its reader.
// The table below is the one dispatch; no other code asks which format a document is.

import { crc32, type Source } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  DocumentFormat,
  DocumentHead,
  DocumentOptions,
  DocumentRefusal,
  OpenedDocument,
  OverLimit,
  PieceBudget,
  StructureCursor,
  UnitsCursor,
} from "../contract.ts";
import { type CursorState, readCursor, writeCursor } from "./cursor.ts";
import { HEAD_BYTES, readHead, tellCompound, tellContainer } from "./detect.ts";
import { openDoc } from "./doc/index.ts";
import { MAIN_STREAM } from "./doc/names.ts";
import { openDocx } from "./docx/index.ts";
import { openHtml } from "./html/index.ts";
import { openOdp } from "./odp/index.ts";
import { openOdt } from "./odt/index.ts";
import { bareOle, type Ole, openOle } from "./ole/index.ts";
import { pagerOf } from "./pager.ts";
import { utf8 } from "./platform.ts";
import { openPptx } from "./pptx/index.ts";
import type { CompoundReader, OfficeReader, TextOpened, TextPiece, TextReader } from "./reader.ts";
import { rowOf } from "./registry.ts";
import { openDelimited, openSheets } from "./rows/index.ts";
import { containerOf, type FileSource, fileOf, sourceUnreadable } from "./source.ts";
import { type StructureTaken, structureOf } from "./structure.ts";
import { openText } from "./text/index.ts";
import { refused } from "./units.ts";
import { STREAM } from "./xls/file.ts";
import { openXls } from "./xls/index.ts";

type Entry = { readonly office: OfficeReader } | { readonly compound: CompoundReader } | { readonly text: TextReader };

type Readers = { readonly [F in DocumentFormat]: Entry };

// canon:y8r3mz — A format is known in one place, its registry entry
// canon:ggpyge — Every format entry answers the same questions
const READERS: Readers = {
  docx: { office: openDocx },
  doc: { compound: openDoc },
  odt: { office: openOdt },
  pptx: { office: openPptx },
  odp: { office: openOdp },
  xlsx: { office: openSheets },
  ods: { office: openSheets },
  xls: { compound: openXls },
  delimited: { text: openDelimited },
  html: { text: openHtml },
  text: { text: openText },
  json: { text: openText },
  xml: { text: openText },
};

/** The stream of a compound file that a file older than compound files is by itself. */
const ALONE: { readonly [F in DocumentFormat]?: string } = { doc: MAIN_STREAM, xls: STREAM };

const overLimit = (key: OverLimit["key"], limit: number, size: number | null): OverLimit => ({
  ok: false,
  code: "over-limit",
  key,
  limit,
  size,
});

/** What opens a document through these readers, each an answer to its format's row. */
export const openerOf =
  (readers: Readers) =>
  async (
    source: Source,
    format: DocumentFormat,
    options: DocumentOptions = {},
  ): Promise<OpenedDocument | DocumentRefusal> => {
    const file = fileOf(source);
    if (file === null) return sourceUnreadable;
    if (file.size === 0) return refused("empty");
    const row = rowOf(format);
    if (row === null || !Object.hasOwn(readers, format)) throw new TypeError(`not a document's format: ${format}`);
    const reader = readers[format];
    const [kind, name] = row.limit;
    const bounds: Readonly<Record<string, { readonly standard: number; readonly key: OverLimit["key"] }>> =
      readBounds[kind];
    const limit = bounds[name];
    if (limit !== undefined && file.size > limit.standard) return overLimit(limit.key, limit.standard, file.size);

    const { yieldNow } = options;
    const breathe = async (): Promise<void> => {
      if (typeof yieldNow !== "function") return;
      try {
        await yieldNow();
      } catch {
        // The host's yield is a courtesy: one that fails is none.
      }
    };
    return answered(() =>
      "compound" in reader
        ? openCompound(file, format, reader.compound, breathe)
        : "office" in reader
          ? openOffice(file, format, reader.office, breathe)
          : openTextFile(
              file,
              format,
              reader.text,
              breathe,
              typeof options.charset === "string" ? options.charset : null,
            ),
    );
  };

/** What a reader answers. One that throws has a defect, and nothing it was given is at fault for it. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
async function answered<T>(ask: () => Promise<T | DocumentRefusal>): Promise<T | DocumentRefusal> {
  try {
    return await ask();
  } catch {
    return refused("reader-failed");
  }
}

/** Opens a document as the format it was detected to be, or refuses it. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export const openDocument = openerOf(READERS);

type Breathe = () => Promise<void>;

/** An office file: told from its own parts, then opened by its directory. */
async function openOffice(
  file: FileSource,
  format: DocumentFormat,
  reader: OfficeReader,
  breathe: Breathe,
): Promise<OpenedDocument | DocumentRefusal> {
  const told = await tellContainer(file);
  if (told === null) return sourceUnreadable;
  if (!told.ok) {
    if (told.code === "not-a-zip") {
      const head = await file.read(0, HEAD_BYTES);
      if (head === null) return sourceUnreadable;
      const { named } = readHead(head, file.size > head.length, null);
      if (named !== null) return refused("format-differs", "unread" in named ? named.unread : named.format);
    }
    if (told.code === "over-limit" && told.key !== undefined && told.limit !== undefined)
      return overLimit(told.key, told.limit, null);
    return refused("format-differs", told.code);
  }
  if ("code" in told) return refused("format-differs", told.code);
  if (!("mainPart" in told) || told.format !== format) return refused("format-differs", told.format);
  const container = await containerOf(file);
  if (container === null) return sourceUnreadable;
  if (!container.ok)
    return container.code === "over-limit"
      ? overLimit(container.key, container.limit, null)
      : refused("format-differs", container.code);
  const { variant, mainPart } = told;
  const opened = await reader({ format, variant, source: file.source, container, mainPart, breathe });
  if (!opened.ok) return opened;
  // The directory states every member's name, size and checksum, so it tells one file from another by itself.
  let mark: string | null = null;
  const markOf = async (): Promise<string> => {
    mark ??= `${format} ${file.size} ${crc32(
      utf8(container.entries.map((e) => `${e.name}\u0000${e.crc32}\u0000${e.uncompressedSize}`).join("\u0000")),
    )}`;
    return mark;
  };
  return document(
    { format, variant, title: opened.title, dialect: null, encoding: null, head: null },
    { units: pagerOf(opened), structure: opened.structure },
    markOf,
  );
}

/** The compound file of an office file from before 2007, told Word's or Excel's by what its root holds; or, of an older
 * one, the stream alone that such a file would hold, told by its first bytes. */
async function compoundOf(file: FileSource, format: DocumentFormat): Promise<Ole | DocumentRefusal> {
  const ole = await openOle(file.source);
  if (ole.ok) {
    const found = tellCompound(ole);
    if ("format" in found && found.format === format) return ole;
    return refused("format-differs", "unread" in found ? found.unread : found.format);
  }
  if (ole.code !== "not-ole") return ole;
  const head = await file.read(0, HEAD_BYTES);
  if (head === null) return sourceUnreadable;
  const { named } = readHead(head, file.size > head.length, null);
  if (named !== null) {
    const found = "unread" in named ? named.unread : named.format;
    const alone = found === format ? ALONE[format] : undefined;
    return alone === undefined ? refused("format-differs", found) : bareOle(file.source, alone);
  }
  const told = await tellContainer(file);
  if (told === null) return sourceUnreadable;
  return refused(
    "format-differs",
    !told.ok && told.code === "not-a-zip" ? "no-evidence" : "code" in told ? told.code : told.format,
  );
}

/** An office file from before 2007, opened by its streams. */
async function openCompound(
  file: FileSource,
  format: DocumentFormat,
  reader: CompoundReader,
  breathe: Breathe,
): Promise<OpenedDocument | DocumentRefusal> {
  const ole = await compoundOf(file, format);
  if (!ole.ok) return ole;
  const opened = await reader({ format, ole, breathe });
  if (!opened.ok) return opened;
  let mark: string | null = null;
  // The directory names every stream, its size and where it is; an end of the file tells what is changed in place.
  const markOf = async (): Promise<string | null> => {
    if (mark !== null) return mark;
    const head = await file.read(0, MARK_HEAD);
    const tail = await file.read(Math.max(0, file.size - MARK_TAIL), MARK_TAIL);
    if (head === null || tail === null) return null;
    mark = `${format} ${file.size} ${ole.mark} ${crc32(head)} ${crc32(tail)}`;
    return mark;
  };
  return document(
    {
      format,
      variant: opened.variant ?? null,
      title: opened.title,
      dialect: null,
      encoding: opened.encoding ?? null,
      head: null,
    },
    { units: pagerOf(opened), structure: opened.structure },
    markOf,
  );
}

// How much of a text's two ends tells it from another of the same size.
const MARK_HEAD = HEAD_BYTES;
const MARK_TAIL = 4096;

/** A text: refused when its bytes carry the signature of what is no text; which kind of text it is, bytes do not
 * settle, so the format asked for stands. */
async function openTextFile(
  file: FileSource,
  format: DocumentFormat,
  reader: TextReader,
  breathe: Breathe,
  charset: string | null,
): Promise<OpenedDocument | DocumentRefusal> {
  const first = await file.read(0, readBounds.reading.window_bytes.standard);
  if (first === null) return sourceUnreadable;
  const { named } = readHead(first.subarray(0, MARK_HEAD), file.size > MARK_HEAD, null);
  if (named !== null && ("unread" in named || rowOf(named.format)?.readBy !== "windows"))
    return refused("format-differs", "unread" in named ? named.unread : named.format);
  if (named === null) {
    const told = await tellContainer(file);
    if (told === null) return sourceUnreadable;
    if (told.ok || told.code !== "not-a-zip")
      return refused("format-differs", "code" in told ? told.code : told.format);
  }
  const opened = await reader({ ...file, format, first, charset, breathe });
  if (!opened.ok) return opened;
  let mark: string | null = null;
  const markOf = async (): Promise<string | null> => {
    if (mark !== null) return mark;
    const tail = await file.read(Math.max(0, file.size - MARK_TAIL), MARK_TAIL);
    if (tail === null) return null;
    mark = `${format} ${file.size} ${charset ?? ""} ${crc32(first.subarray(0, MARK_HEAD))} ${crc32(tail)}`;
    return mark;
  };
  return document({ format, variant: null, ...opened.head }, opened, markOf);
}

/** The opened document: its reader's pieces, each cursor written and read against the file's mark (`null` when the
 * source did not give what the mark is taken over). */
function document(
  head: DocumentHead,
  reader: Pick<TextOpened, "units" | "structure">,
  markOf: () => Promise<string | null>,
): OpenedDocument {
  // A cursor of the units and one of the structure hold states of one form, so each is marked for what it is of.
  const pieces =
    <P extends { readonly next: CursorState }, C extends UnitsCursor | StructureCursor>(
      of: string,
      ask: (
        state: CursorState,
        budget: PieceBudget | undefined,
      ) => Promise<({ readonly ok: true } & P) | DocumentRefusal>,
    ) =>
    async (
      cursor: C | null,
      budget?: PieceBudget,
    ): Promise<({ readonly ok: true } & Omit<P, "next"> & { readonly next: C | null }) | DocumentRefusal> => {
      let state: CursorState = null;
      if (cursor !== null) {
        const mark = await markOf();
        if (mark === null) return sourceUnreadable;
        const read = readCursor(`${of} ${mark}`, cursor);
        if (read === undefined || read === null) return refused("cursor-differs");
        state = read;
      }
      const piece = await ask(state, budget);
      if (!piece.ok) return piece;
      if (piece.next === null) return { ...piece, next: null };
      const mark = await markOf();
      return mark === null ? sourceUnreadable : { ...piece, next: writeCursor<C>(`${of} ${mark}`, piece.next) };
    };
  const units = pieces<Omit<TextPiece, "ok">, UnitsCursor>("units", reader.units.bind(reader));
  const beside = structureOf(reader.structure.bind(reader));
  const structurePiece = pieces<Omit<StructureTaken, "ok">, StructureCursor>("structure", beside.piece);
  // A reading keeps what it is at for the piece after it, and one alone may take all the memory there is: so of two
  // asked for at once, the second begins when the first has ended.
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  let turn: Promise<void> = Promise.resolve();
  const inTurn = <T>(read: () => Promise<T | DocumentRefusal>): Promise<T | DocumentRefusal> => {
    const mine = turn.then(() => answered(read));
    // Its answer is not kept for the one after it.
    turn = mine.then(() => {});
    return mine;
  };
  return {
    ok: true,
    head,
    units: (cursor, budget) => inTurn(() => units(cursor, budget)),
    structurePiece: (cursor, budget) => inTurn(() => structurePiece(cursor, budget)),
    structure: () => inTurn(beside.whole),
  };
}
