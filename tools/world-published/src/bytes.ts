// Of which bytes each document is that a test published or placed an entry of, as the record of a team would say it. A
// world that has no record of its own answers the public docket by it.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaptureReader } from "@civicsmith/slice-public-docket";

const BYTES = new Map<Id<string>, Sha256Hex>();

/** Keeps of which bytes a document is. */
export const documentIsOf = (document: Id<string>, bytes: Sha256Hex): void => {
  BYTES.set(document, bytes);
};

export const bytesPublished: CaptureReader = (documents) => documents.map((document) => BYTES.get(document) ?? null);
