// Of which bytes each document is that a test published or placed an entry of, as the record of a team would say it. A
// world that has no record of its own answers its public docket by it, and what one world published no other is told.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaptureReader, PublicDocket } from "@civicsmith/slice-public-docket";

type Bytes = Map<Id<string>, Sha256Hex>;
const OF_A_DOCKET = new WeakMap<PublicDocket, Bytes>();

/** What a docket about to start is told by, and what says, once it has, that these bytes are its own. */
export function bytesPublished(): {
  readonly captures: CaptureReader;
  readonly areOf: (docket: PublicDocket) => void;
} {
  const bytes: Bytes = new Map();
  return {
    captures: (documents) => documents.map((document) => bytes.get(document) ?? null),
    areOf: (docket) => void OF_A_DOCKET.set(docket, bytes),
  };
}

/** Keeps of which bytes a document is, for the docket it is published by. */
export const documentIsOf = (docket: PublicDocket, document: Id<string>, bytes: Sha256Hex): void => {
  OF_A_DOCKET.get(docket)?.set(document, bytes);
};
