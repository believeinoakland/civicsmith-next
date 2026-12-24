// Removing all that is held of a document that is expunged, in the transaction of whoever expunges it: from what every
// question knows and what it told, and from the documents a question was asked to look in.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { sql } from "@civicsmith/kernel-store";
import type { StandingAsk } from "../contract.ts";
import { beginAgain, makeRoom } from "./looking.ts";
import { runIn, type StandingState } from "./state.ts";
import { KNOWN, QUESTION } from "./tables.ts";
import { parsed, written } from "./values.ts";

/** What is asked, without a document it names. */
function without(ask: StandingAsk, document: string): StandingAsk {
  const less = <W extends { readonly in: string }>(within: W): W =>
    "documents" in within
      ? { ...within, documents: (within.documents as readonly string[]).filter((one) => one !== document) }
      : within;
  return "search" in ask
    ? { search: { ...ask.search, within: less(ask.search.within) } }
    : { findInThis: { ...ask.findInThis, within: less(ask.findInThis.within) } };
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: StandingState): DocumentForgetter =>
  (open, document) => {
    const tx = state.join(open);
    runIn(tx, sql`DELETE FROM ${KNOWN} WHERE thing = ${document}`);
    makeRoom(tx, null);
    for (const { question, ask } of runIn(
      tx,
      sql`SELECT question, ask FROM ${QUESTION} WHERE instr(ask, ${document}) > 0`,
    ))
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET ask = ${written(without(parsed(ask), document))} WHERE question = ${String(question)}`,
      );
    // The position a look goes on from is opaque here, and may be the document's.
    beginAgain(tx);
  };
