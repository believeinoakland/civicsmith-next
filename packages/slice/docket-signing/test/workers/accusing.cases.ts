// What the team writes for an entry of the public docket says what happened: it accuses nobody, and says of nobody whether
// they followed a rule.

import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { fileOf, MINUTES, published } from "@civicsmith/world-docket/cases";
import { unprepared } from "./support.ts";
import { world } from "./world.ts";

const LIED = "The clerk lied to the board.";
const accepted = { code: "accepted", tells: [] };

export const Cases = casesObject({
  // canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a disclosure and a reason that accuse somebody are refused, with the text and the words": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const own = { edition: 1, drafted: null, document: null, answers: null } as const;
    const disclosing = (says: string) => unprepared(w, { place: "disclosure", case: of, says, ...own });
    const withdrawing = (reason: string) => unprepared(w, { place: "withdrawal", case: of, editions: 1, reason });
    const refused = (field: string, ...words: readonly string[]) => ({
      code: "words_accuse",
      tells: [["field", field], ...words.map((one) => ["forbidden_word", one])],
    });
    assert.deepEqual(await disclosing(LIED), refused("says", "lied"));
    assert.deepEqual(await disclosing("The board violated the charter."), refused("says", "violated"));
    // In quotation marks too, since nothing here tells whether a document has the words.
    assert.deepEqual(await disclosing("The audit says: “the clerk lied to the board”."), refused("says", "lied"));
    assert.deepEqual(await disclosing("The clerk's minutes differ from the recording."), accepted);
    assert.deepEqual(await withdrawing(LIED), refused("reason", "lied"));
    assert.deepEqual(await withdrawing("Two of its dates are wrong."), accepted);
  },

  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "the reason of a deletion is not judged for its wording": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const what = { material: fileOf(MINUTES), from: 1 } as const;
    const deletion = { place: "deletion", case: of, what, ground: { is: "unlawful_to_hold" } } as const;
    assert.deepEqual(await unprepared(w, { ...deletion, reason: "It is unlawful to hold." }), accepted);
  },
});
