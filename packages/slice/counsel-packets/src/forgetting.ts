// Removing for good an AI's own words in the theories that one run proposed, once something that the run had read is
// expunged. What a packet holds is a member's, and stays.
import { askHoldOf, expunge, sql } from "@civicsmith/kernel-store";
import { askedToForget, type WordsForgetter } from "@civicsmith/kernel-work";
import { keepRemoved, wentOf } from "./remove.ts";
import { runIn, type State } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { heldOf, leftBy, saidBy } from "./theories.ts";
import { accept, keyOf } from "./values.ts";

/** Of one open or set aside, all it says; of one that a packet took, what the member didn't make their own; and of each,
 *  why it was set aside. Who set it aside and when stay, and so does what a member wrote in a packet. The hold is asked
 *  for the whole team, since what these words rest on is another thing than their packet. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetTheoryWords =
  (state: State): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: member } = on;
    const over = { form: "whole" } as const;
    return askHoldOf(state.given.store, askedToForget(on, over), (hold) =>
      state.transact(null, (tx): Awaited<ReturnType<WordsForgetter>> => {
        let isAnyGone = false;
        for (const row of runIn(
          tx,
          sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from} ORDER BY n`,
        )) {
          const held = heldOf(row);
          const { proposal, packet } = held;
          const said = saidBy(state, proposal);
          const left = said === null ? null : leftBy(state, held, said);
          const takes = (slot: string) => expunge(tx, PROPOSAL_WORDS, { proposal, slot, packet }, ground, member, hold);
          const went = wentOf([takes("reason"), ...(left === said ? [] : [takes("proposal")])]);
          if (!went.ok) return went;
          if (!went.value) continue;
          isAnyGone = true;
          // What is left goes with its packet in a purge, as before.
          if (left !== null && left !== said)
            runIn(
              tx,
              sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, slot, packet, words) VALUES (${proposal}, 'proposal', ${packet}, ${keyOf(left)})`,
            );
          // Nobody gave a reason here: it follows the removal of something else.
          keepRemoved(state, tx, { what: proposal, project: null, over }, ground, "", member, hold);
        }
        return accept(isAnyGone);
      }),
    );
  };
