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
  DocumentStructure,
  DocumentTotals,
  PieceBudget,
  UnitsPiece,
  Unread,
} from "../contract.ts";
import type { CursorState } from "./cursor.ts";
import type { FileSource } from "./source.ts";
import { type Element, refused } from "./units.ts";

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

/** A text as its reader is given it: its first window already read (at most `limit.reading.window_bytes`, the whole
 * file when it is no longer), and the charset its source declared. */
export interface TextFile extends FileSource {
  readonly format: DocumentFormat;
  readonly first: Uint8Array;
  readonly charset: string | null;
  breathe(): Promise<void>;
}

/** A section read: its elements in document order, each named by its own place, those that show nothing left out of the
 * count; what of it was not read; and its paragraphs, where the format counts them, empty ones included. */
export type SectionRead = {
  readonly ok: true;
  readonly elements: readonly Element[];
  readonly unread: readonly Unread[];
  readonly paragraphs?: number;
};

/** A section of an office file: the bytes it takes in the file, by which progress is told, and its reading, the same
 * each time it is asked. */
export interface Section {
  readonly bytes: number;
  read(): Promise<SectionRead | DocumentRefusal>;
}

/** An office file opened: its title, its sections in the order their text is given, what of the whole file is known at
 * once to be unread, and what it holds beside its text. */
export interface OfficeOpened {
  readonly ok: true;
  readonly title: string | null;
  readonly sections: readonly Section[];
  readonly unread: readonly Unread[];
  structure(): Promise<DocumentStructure | DocumentRefusal>;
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
  structure(): Promise<DocumentStructure | DocumentRefusal>;
}

/** The reader of an office format. */
export type OfficeReader = (file: OfficeFile) => Promise<OfficeOpened | DocumentRefusal>;
/** The reader of a text format. */
export type TextReader = (file: TextFile) => Promise<TextOpened | DocumentRefusal>;

/** A reader that is not there: the document is refused by code, so its reading fails as such. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export const readerAbsent = async (file: { readonly format: DocumentFormat }): Promise<DocumentRefusal> =>
  refused("reader-absent", file.format);
