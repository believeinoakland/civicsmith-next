// The newer documents of a document's address: asked of the one reader the package that keeps each address's captures
// registers, at each use and never kept.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { NewerDocumentsReader, NewerDocumentsReaderRegistered, RecordKernel } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
export function registerNewerDocumentsReader(
  record: RecordKernel,
  reader: NewerDocumentsReader,
): Outcome<true, NewerDocumentsReaderRegistered> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.newerDocuments !== null) return refuse("newer_documents_reader_registered");
  if (typeof reader !== "function") throw new TypeError("record: a reader of newer documents is a function");
  kernel.newerDocuments = reader;
  return accept(true);
}

/** The documents the source served at the address of the one given after it last served that one, newest first, or
 *  `null` when its address's history was not read: no reader, one that throws, or an answer that is no list of ids. */
// canon:pr6j14 — "No newer version" is said only where the version history was read
export function newerDocuments(kernel: Kernel, document: Id<string>): readonly Id<string>[] | null {
  let answer: unknown;
  try {
    answer = kernel.newerDocuments?.(document);
  } catch {
    return null;
  }
  if (!Array.isArray(answer) || !answer.every((one) => typeof one === "string" && one !== "")) return null;
  return (answer as readonly Id<string>[]).filter((one) => one !== document);
}
