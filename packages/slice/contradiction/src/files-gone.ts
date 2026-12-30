// The consumer that removes what was read in a letter's file that gave way while the letter stays, which `given-way.ts`
// hides from the commit in which it did: by `whenExpunged` of `kernel/passages`, on the ground and in the name of the
// act that its giving way followed. Of a document that goes itself `consumer.ts` hears, and nothing is done here. What
// a litigation hold stops waits, hidden all the while.
import { whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { renameStood, stoodIn } from "./stood.ts";
import { EXPUNGED } from "./tables.ts";
import { type Left, leftOf, takeOut } from "./taking-out.ts";
import { lookAgain } from "./write.ts";

/** Before that of every package beneath, whose rows an ordinary run so finds, and before `contradiction-sides`. */
const PHASE = must(parsePhase(5), "the phase of what follows a file that gave way");

const lookAt = (state: ContradictionState, tx: Transaction, left: readonly Left[]): void =>
  lookAgain(
    Eyes.whole(state),
    tx,
    left.map(({ candidate }) => candidate),
  );

/** The consumer `contradiction-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const filesGone = (state: ContradictionState): ConsumerSpec =>
  whenExpunged({
    ...{ store: state.given.store, record: state.given.record, clock: state.given.clock },
    ...{ producedBy: PRODUCED_BY, name: "contradiction-expunged", phase: PHASE, tables: EXPUNGED },
    files: true,
    held: (_tx, _ctx, went) =>
      went.filter((one) => one.went === "file" && (leftOf(state, one).length > 0 || stoodIn(state, one).length > 0)),
    // What it moves for a reader is told once, though a hold may keep the rows.
    marks: (tx, _ctx, went) => {
      for (const one of went) if (one.went === "file") lookAt(state, tx, leftOf(state, one));
    },
    remove: () => {},
    under: [],
    stays: () => [],
    // A candidate is of no one document, so what goes of it goes by the hold's answer for the whole store.
    elsewhere: (went) =>
      went.went === "file"
        ? [
            {
              over: { form: "whole" },
              remove: (tx, _ctx, { ground, by, hold }) => {
                for (const left of leftOf(state, went)) takeOut(state, { tx, by, ground, hold }, went.document, left);
                renameStood(state, tx, went);
              },
            },
          ]
        : [],
  });
