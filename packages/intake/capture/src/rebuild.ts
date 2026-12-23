// What capture does over its own tables once a team's copy is put back: each file a document holds is kept and given to
// whoever judges files again, and each document is marked due, so that what is made of it is made again by the consumer
// that makes it, once the document is in use.
import { type OwnerRebuild, sql } from "@civicsmith/kernel-store";
import type { Capturing } from "../contract.ts";
import { holdAgain } from "./keep.ts";
import { PACKAGE_NAME } from "./names.ts";
import { CaptureState, runIn } from "./state.ts";
import { COMPANION, DIGEST, DOCUMENT, FILE, FILE_GIVEN, LINK, PAGE_PLAN } from "./tables.ts";

/** How many documents one call takes up. */
const BATCH = 100;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export function captureRebuild(capturing: Capturing): OwnerRebuild {
  const state = CaptureState.of(capturing);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([PAGE_PLAN, LINK, DIGEST, COMPANION].map(({ name }) => String(name))),
    inPart: Object.freeze([FILE, FILE_GIVEN].map(({ name }) => String(name))),
    rebuild: (after: string | null): string | null =>
      state.write(null, (tx) => {
        const documents = runIn(
          tx,
          sql`SELECT seq, document, capture FROM ${DOCUMENT} WHERE seq > ${Number(after ?? 0)} ORDER BY seq LIMIT ${BATCH}`,
        );
        for (const { document, capture } of documents) {
          holdAgain(state, tx, String(document));
          if (capture !== null)
            runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE document = ${String(document)}`);
        }
        return documents.length < BATCH ? null : String(documents.at(-1)?.seq);
      }),
  });
}
