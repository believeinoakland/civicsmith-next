// A captured file as this program's own readers read it: by ranges, each asked of file safety anew, so that a file that
// goes out of use gives no byte more.
import type { RangeSource } from "@civicsmith/found-formats-container";
import type { PdfRangeSource } from "@civicsmith/found-formats-pdf";
import type { StepFailed } from "@civicsmith/found-reading";
import { type objectForUse, readForUse } from "@civicsmith/intake-file-safety";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { State } from "./state.ts";

/** A document that was captured, with what is read of it. */
export type HeldFile = HeldDocument & {
  readonly capture: NonNullable<HeldDocument["capture"]>;
  readonly bytes: number;
};
/** Why a file gave no bytes: it is out of use, or its document is held no more; or what keeps it did not give it, which
 *  says nothing of the file. */
export type FileKept = "out" | "gone" | StepFailed;

export const notGiven = (code: string): StepFailed => ({
  ok: false,
  code,
  again: true,
  ended: false,
  unavailable: true,
});
type Refusal<F extends (...given: never[]) => Promise<unknown>> = Extract<
  Awaited<ReturnType<F>>,
  { readonly ok: false }
>["code"];
/** What a refusal to give a file says of it, `null` for one that a well-made call never gets. */
export function keptBy(code: Refusal<typeof readForUse> | Refusal<typeof objectForUse>): FileKept | null {
  if (code === "file_not_in_use") return "out";
  if (code === "document_unknown") return "gone";
  return code === "file_absent" || code === "files_unavailable" ? notGiven(code) : null;
}

/** Whether a code a reading was refused with says that the file was not given, and nothing of the file: this program's
 *  storage's, or a worker's. */
export const isFileNotGiven = (code: string): boolean => NOT_GIVEN.has(code);
const NOT_GIVEN: ReadonlySet<string> = new Set([
  "file_absent",
  "files_unavailable",
  "file-not-found",
  "part-not-found",
  "file-unreadable",
  "store-not-bound",
]);

/** Many small reads of one place, as of an archive's directory, are one read of the storage. */
const WINDOW = 1024 * 1024;

export class FileSource implements RangeSource {
  readonly size: number;
  /** What the last read was refused for, `null` where it gave. */
  kept: FileKept | null = null;
  readonly #read: (offset: number, length: number) => ReturnType<typeof readForUse>;
  readonly #windows: { readonly from: number; readonly bytes: Uint8Array }[] = [];
  constructor(state: State, ctx: CallContext, document: Id<string>, size: number) {
    this.size = size;
    this.#read = (offset, length) => readForUse(state.given.safety, ctx, document, null, { offset, length });
  }
  async read(offset: number, length: number): Promise<Uint8Array> {
    if (length <= 0) return new Uint8Array();
    if (length >= WINDOW) return this.#give(offset, length);
    const held = this.#windows.find(({ from, bytes }) => offset >= from && offset + length <= from + bytes.length);
    if (held !== undefined) return held.bytes.subarray(offset - held.from, offset - held.from + length);
    const bytes = await this.#give(offset, Math.min(WINDOW, Math.max(length, this.size - offset)));
    this.#windows.unshift({ from: offset, bytes });
    this.#windows.length = Math.min(this.#windows.length, 2);
    return bytes.subarray(0, length);
  }
  async #give(offset: number, length: number): Promise<Uint8Array> {
    const got = await this.#read(offset, length).catch(() => ({ ok: false, code: "files_unavailable" }) as const);
    if (got.ok) return got.value.bytes;
    this.kept = keptBy(got.code);
    // The reader takes any rejection as a file it could not read; whoever asked it looks at `kept` first.
    throw new Error(`acquisition: the file was not given (${got.code})`);
  }
}
/** The file as the reader of PDFs takes it. */
export const rangesOf = (source: FileSource): PdfRangeSource => ({
  size: source.size,
  readRange: (offset, length) => source.read(offset, length),
});
