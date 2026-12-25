// The newer documents of a document's address: asked of the one reader the package that keeps each address's captures
// registers, at each use and never kept.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import {
  keepAt,
  keptAt,
  type RecordHold,
  type RecordKernel,
  recordPlace,
  startingAt,
} from "@civicsmith/kernel-record-declared";
import type { NewerDocumentsReader, NewerDocumentsReaderRegistered } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** Where a record keeps the reader registered with it. */
const READER = recordPlace<NewerDocumentsReader>();

// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
export function registerNewerDocumentsReader(
  record: RecordKernel,
  reader: NewerDocumentsReader,
): Outcome<true, NewerDocumentsReaderRegistered> {
  if (startingAt(record, READER) !== null) return refuse("newer_documents_reader_registered");
  if (typeof reader !== "function") throw new TypeError("passages: a reader of newer documents is a function");
  keepAt(record, READER, reader);
  return accept(true);
}

/** The documents the source served at the address of the one given after it last served that one, newest first, or
 *  `null` when its address's history was not read: no reader, one that throws, or an answer that is no list of ids. */
// canon:pr6j14 — "No newer version" is said only where the version history was read
export function newerDocuments(hold: RecordHold, document: Id<string>): readonly Id<string>[] | null {
  const reader = keptAt(hold, READER);
  if (reader === null) return null;
  let answer: unknown;
  try {
    answer = reader(document);
  } catch {
    return null;
  }
  if (!Array.isArray(answer) || !answer.every((one) => typeof one === "string" && one !== "")) return null;
  return (answer as readonly Id<string>[]).filter((one) => one !== document);
}
