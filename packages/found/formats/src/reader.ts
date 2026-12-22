// What `openDocument` asks of a format's reader. Each folder beside this file exports one, and `open.ts` holds the one
// table that names them. A reader is given a file already measured against its limit and told to be its format; it
// answers a refusal by code and never throws for what the bytes hold.
//
// Two shapes, after how a format's text is read. An office file is a list of sections (a body, a footnotes part, a
// slide, a sheet), each read whole by itself; the pieces, the cursor, the counts and the budget are `pager.ts`'s. A
// text is read in byte windows, and its reader fills each piece and keeps its own place.

import type { Container, PartName, Source } from "@civicsmith/found-formats-container";
import type {
  DocumentFormat,
  DocumentHead,
  DocumentRefusal,
  DocumentTotals,
  PieceBudget,
  TextEncodingRead,
  UnitsPiece,
  Unread,
} from "../contract.ts";
import type { CursorState } from "./cursor.ts";
import type { Ole } from "./ole/index.ts";
import type { FileSource } from "./source.ts";
import type { StructureReader } from "./structure.ts";
import type { Element, ParagraphElement } from "./units.ts";

/** An office file as its reader is given it: its container's directory read, its main part known. `breathe` is awaited
 * between slices of long work, and never rejects. */
export interface OfficeFile {
  readonly format: DocumentFormat;
  readonly variant: string | null;
  readonly source: Source;
  readonly container: Container;
  readonly mainPart: PartName;
  breathe(): Promise<void>;
}

/** An office file from before 2007 as its reader is given it: the compound file it is, its directory read. `breathe` is
 * as an office file's. */
export interface CompoundFile {
  readonly format: DocumentFormat;
  readonly ole: Ole;
  breathe(): Promise<void>;
}

/** A text as its reader is given it: its first window already read (at most `limit.reading.window_bytes`, the whole
 * file when it is no longer), and the charset its source declared. */
export interface TextFile extends FileSource {
  readonly format: DocumentFormat;
  readonly first: Uint8Array;
  readonly charset: string | null;
  breathe(): Promise<void>;
}

/** A section read: its elements in document order, each named by its own place, those that show nothing left out of the
 * count; what of it was not read; and its paragraphs, where the format counts them, empty ones included. A section too
 * long to be held gives a window of its elements: `window` says which the first given is, from zero, and how many the
 * section has, all of which show something.
 *
 * One of which not all can be held at once is given by stretches, each with its own elements, unread and paragraphs, as a
 * section of its own would be: `next` says where the one after this begins, for the reader alone to read, and is absent
 * with the last. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export type SectionRead = {
  readonly ok: true;
  readonly elements: readonly (Element | ParagraphElement)[];
  readonly window?: { readonly from: number; readonly count: number };
  readonly unread: readonly Unread[];
  readonly paragraphs?: number;
  readonly next?: CursorState;
};

/** A section of an office file: the bytes it takes in the file, by which progress is told, and its reading, the same
 * each time it is asked. `from` is the element asked for: a section given by windows answers at least that one. `stretch`
 * is the `next` of the stretch before, null for the first; a cursor held it, so its reader checks it, and answers
 * `cursor-differs` for one that begins none. */
export interface Section {
  readonly bytes: number;
  read(from: number, stretch: CursorState): Promise<SectionRead | DocumentRefusal>;
}

/** An office file opened: its variant, where its reader and not its container tells it, its title, how its text is
 * decoded where its parts do not state it, its sections in the order their text is given, what of the whole file is known
 * at once to be unread, and what it holds beside its text. */
export interface OfficeOpened {
  readonly ok: true;
  readonly variant?: string | null;
  readonly title: string | null;
  readonly encoding?: TextEncodingRead | null;
  readonly sections: readonly Section[];
  readonly unread: readonly Unread[];
  readonly structure: StructureReader;
}

/** A piece of a text: a `UnitsPiece` whose `next` is the reader's state. */
export type TextPiece = Omit<UnitsPiece, "next" | "totals"> & {
  readonly next: CursorState | null;
  readonly totals: DocumentTotals | null;
};

/** A text opened. `units` takes `null` for the first piece, else a state it gave, which it checks: it answers
 * `cursor-differs` for one that is not a place in this file. */
export interface TextOpened {
  readonly ok: true;
  readonly head: Pick<DocumentHead, "title" | "dialect" | "encoding" | "head">;
  units(state: CursorState | null, budget: PieceBudget | undefined): Promise<TextPiece | DocumentRefusal>;
  readonly structure: StructureReader;
}

/** The reader of an office format. */
export type OfficeReader = (file: OfficeFile) => Promise<OfficeOpened | DocumentRefusal>;
/** The reader of an office format from before 2007. */
export type CompoundReader = (file: CompoundFile) => Promise<OfficeOpened | DocumentRefusal>;
/** The reader of a text format. */
export type TextReader = (file: TextFile) => Promise<TextOpened | DocumentRefusal>;
