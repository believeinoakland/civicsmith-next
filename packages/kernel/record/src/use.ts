// Whether a document is released for use: asked of the one reader the package that keeps files' verdicts registers, for
// the large files of one version, at each use and never kept.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { HeldFile, RecordKernel, UseReader, UseReaderRegistered, UsesUnreadable } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { isLowerWords } from "./words.ts";

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function registerUseReader(record: RecordKernel, reader: UseReader): Outcome<true, UseReaderRegistered> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.useReader !== null) return refuse("use_reader_registered");
  if (typeof reader !== "function") throw new TypeError("record: a use reader is a function");
  kernel.useReader = reader;
  return accept(true);
}

/** Why a document's version holding those files is not in use, or `null` when it is: it holds no large file, or the
 *  use reader answers them released. No reader, one that throws, or any answer but the two promised, holds it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function heldFor(
  kernel: Kernel,
  document: Id<string>,
  files: readonly HeldFile[],
): ForeignCode | UsesUnreadable | null {
  const digests = new Set<Sha256Hex>();
  for (const file of files) if (file.held === "large") digests.add(file.sha256);
  if (digests.size === 0) return null;
  if (kernel.useReader === null) return "uses_unreadable";
  let answer: unknown;
  try {
    answer = kernel.useReader(document, Object.freeze([...digests]));
  } catch {
    return "uses_unreadable";
  }
  if (typeof answer !== "object" || answer === null) return "uses_unreadable";
  const { use, code } = answer as { readonly use?: unknown; readonly code?: unknown };
  if (use === "released") return null;
  return use === "held" && isLowerWords(code) ? (code as string as ForeignCode) : "uses_unreadable";
}
