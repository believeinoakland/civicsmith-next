// Removing all that is held of a document or a member's observation that is expunged, in the transaction of whoever
// expunges it: from what every question knows and what it told, and from what a question was asked to look in.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { StandingAsk } from "../contract.ts";
import { beginAgain, makeRoom } from "./looking.ts";
import { runIn, type StandingState } from "./state.ts";
import { KNOWN, QUESTION } from "./tables.ts";
import { parsed, written } from "./values.ts";

/** What is asked, without one thing it names to look in. */
function without(ask: StandingAsk, gone: string): StandingAsk {
  const less = <W extends { readonly in: string }>(within: W): W =>
    "documents" in within
      ? { ...within, documents: (within.documents as readonly string[]).filter((one) => one !== gone) }
      : within;
  return "search" in ask
    ? { search: { ...ask.search, within: less(ask.search.within) } }
    : { findInThis: { ...ask.findInThis, within: less(ask.findInThis.within) } };
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: StandingState) =>
  (open: Transaction, gone: string): void => {
    const tx = state.join(open);
    runIn(tx, sql`DELETE FROM ${KNOWN} WHERE thing = ${gone}`);
    makeRoom(tx, null);
    for (const { question, ask } of runIn(tx, sql`SELECT question, ask FROM ${QUESTION} WHERE instr(ask, ${gone}) > 0`))
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET ask = ${written(without(parsed(ask), gone))} WHERE question = ${String(question)}`,
      );
    // The position a look goes on from is opaque here, and may be that of what is gone.
    beginAgain(tx);
  };
