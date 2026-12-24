// A document's own file, read for what its text doesn't hold: a sheet's typed cells, a document's links. It is asked at
// every range whether the file may still be used.
import type { DocumentRefusal, FormatKey } from "@civicsmith/found-formats";
import type { RangeSource } from "@civicsmith/found-formats-container";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { contentRow } from "../names.ts";
import type { State } from "../state.ts";
import type { BodyOf } from "../units.ts";
import { accept, refuse } from "../values.ts";

/** Codes of storage and of file safety that another try, or the file's return to use, may pass. */
export const PASSES: readonly string[] = ["files_unavailable", "file_not_in_use"];

const RANGE = 4 * 1024 * 1024;
/** A document's file as a source of ranges. A range that is refused throws where it is read, which a reader answers with a
 *  code of its own; `refused` then says what it was. */
export type OwnFile = {
  readonly source: RangeSource;
  readonly refused: () => string | null;
};
export async function ownFile(state: State, ctx: CallContext, document: Id<string>): Promise<Outcome<OwnFile, string>> {
  let refused: string | null = null;
  const range = async (offset: number, length: number) => {
    const read = await readForUse(state.given.safety, ctx, document, null, { offset, length });
    if (!read.ok) refused = read.code;
    return read;
  };
  const first = await range(0, 1);
  if (!first.ok) return refuse(first.code);
  const { size } = first.value;
  const read = async (offset: number, length: number): Promise<Uint8Array> => {
    const part = await range(offset, length);
    if (!part.ok) throw new Error("a range of the file was refused");
    return part.value.bytes;
  };
  return accept({ source: { size, read }, refused: () => refused });
}
/** The file whole, a stretch at a time, where it is no larger than given; or why not. */
export async function wholeFile({ source, refused }: OwnFile, most: number): Promise<Outcome<Uint8Array, string>> {
  if (source.size > most) return refuse("over-limit");
  const bytes = new Uint8Array(source.size);
  for (let at = 0; at < bytes.length; at += RANGE) {
    try {
      bytes.set(new Uint8Array((await source.read(at, Math.min(RANGE, bytes.length - at))) as Uint8Array), at);
    } catch (error) {
      const code = refused();
      if (code === null) throw error;
      return refuse(code);
    }
  }
  return accept(bytes);
}
/** What the file is, as the reading that stands was told; `null` where nothing named it. */
export const formatOf = (state: State, of: BodyOf): FormatKey | null =>
  contentRow(state, of)?.profile.format.format ?? null;
/** Why a reader of the file refused it: what refused the file's range, where that was why. */
export const whyRefused = (file: OwnFile, refusal: Pick<DocumentRefusal, "code"> | { readonly code: string }): string =>
  file.refused() ?? refusal.code;
