// What is removed of a document that is expunged: every row of it, a tombstone in the place of each table's; and what an
// AI's run proposed of another, once something that it had read is.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { despiteHoldWithWords, forgetsWords } from "@civicsmith/kernel-passages";
import { expunge, sql } from "@civicsmith/kernel-store";
import { type SetAside, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { READING_FREE_WORDS } from "./ops.ts";
import { sentOf, takenAs } from "./proposals.ts";
import { runIn, State } from "./state.ts";
import { PROPOSAL, PROPOSAL_TEXT, TABLES } from "./tables.ts";

export const forgetDocument =
  (state: State): DocumentForgetter =>
  (tx, document, ground, by, hold) => {
    const own = state.join(tx);
    for (const table of TABLES) {
      if (table.bundleColumn === null) continue;
      const left = expunge(own, table, { [table.bundleColumn]: document }, ground, by, hold);
      if (!left.ok && left.code !== "nothing_to_expunge")
        throw new TypeError(`interpretation: what is held of a document could not be removed (${left.code})`);
    }
  };

/** Removes the words of what a run proposed, once something it had read is expunged, where they are its own: a proposal
 *  still open goes whole; of one decided they go, unless a member took it up as it was; and of any, why it was set
 *  aside. What a member took up is their stated reading, and stays. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetReadingWords = (state: State): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE is_machine = 1 AND by_actor = ${by} AND at >= ${from}`,
      )) {
        const key = { proposal: String(row.proposal) };
        const sent = sentOf(state, key.proposal);
        const goes = sent !== null && withoutFreeWords(READING_FREE_WORDS, sent, takenAs(row)) === null;
        if (goes) rows.take(PROPOSAL_TEXT, key);
        if (goes && row.stands === "open") {
          rows.take(PROPOSAL, key);
          continue;
        }
        const aside = row.aside === null ? null : (JSON.parse(String(row.aside)) as SetAside);
        if (goes || row.reason !== null || (aside?.reason ?? null) !== null)
          rows.put(PROPOSAL, key, row, {
            reason: null,
            aside: aside === null ? null : JSON.stringify({ ...aside, reason: null } satisfies SetAside),
          });
      }
    },
  });
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const readingWordsExpungedUnderHold: typeof C.readingWordsExpungedUnderHold = (interpreting, after, limit) =>
  despiteHoldWithWords(State.of(interpreting).given.store, PACKAGE_NAME, [], [PROPOSAL], after, limit);
