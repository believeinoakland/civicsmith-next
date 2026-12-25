// What the exported rows name; and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { heldQuestion, questionsFrom, versionRole } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { owe, State } from "./state.ts";
import { TABLES, TO_INTERPRET } from "./tables.ts";
import { accept } from "./values.ts";

// The rows name questions, legs, documents and projects by id, and hold an account's own words: no file, no text under
// its digest, and no entry of a history.
export const CITING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** How many questions one call goes through. */
const BATCH = 50;
/** No table is made whole again from another, and what is still to be interpreted is owed anew. The feeds that
 *  `inquiry-newer` reads begin at their start, since how far each was read stays behind; a pairing that is kept already
 *  is told no more for that. The feed of what was removed under a hold goes on from its own rows, none of which goes. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const citingRebuild: typeof C.citingRebuild = (citing) => {
  const state = State.of(citing);
  const any = { states: null, about: null, askedIn: null, norm: null, opened: null, awaitedBy: null };
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [TO_INTERPRET.name],
    rebuild: (after) => {
      const page = questionsFrom(state.given.held, any, after === null ? null : Number(after), BATCH);
      state.transact(null, (tx) => {
        for (const id of page.questions) {
          const question = heldQuestion(state.given.held, state.given.whole(), id);
          if (!question.ok) continue;
          const { live, versions } = question.value;
          const counting = versions.filter((one) => versionRole(one).counts);
          for (const { target } of [live, ...counting].flatMap(({ legs }) => legs))
            owe(tx, id, target, state.instant());
        }
        return accept(true);
      });
      return page.next === null ? null : String(page.next);
    },
  };
};
