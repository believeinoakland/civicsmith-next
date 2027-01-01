// An entry that says by an address of the web where its document came from, in which a street address stands.
import assert from "node:assert/strict";
import type { InformationId } from "@civicsmith/intake-capture";
import { fileToDocket } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { bodyOf, prepared } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "an owner is told of a street address in the web address that an entry gives, before they sign it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.fetched("roll?sig=1", "Kim Lee, 41, holds a berth.\n");
    const files = { kind: "disclosure", case: of, edition: 1, reason: "It bears on the lease." } as const;
    const origin = "https://files.example/permits/412-Elm-Street.pdf";
    const states = { ...files, says: "We held this roll.", drafted: null, origin, printed: { is: "none" } } as const;
    const { filing } = await w.done("ann", fileToDocket, { states, rests: { document, came: null } });
    const { told } = await prepared(w, { place: "filing", filing });
    assert.deepEqual(told.contacts.found, [{ is: "street_address", in: "origin", words: "412 Elm Street" }]);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "the address that a document was captured at is stated without a street address in it, unless it was public there":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const says = "We held this notice.";
      const stated = async (document: InformationId) => {
        const on = { document, origin: null, printed: { is: "none" } } as const;
        const asked = { place: "disclosure", case: of, edition: 1, says, drafted: null, document: on } as const;
        const made = await prepared(w, { ...asked, answers: null });
        return [bodyOf(made, "disclosure").captured?.origin, made.told.contacts.found.length];
      };
      const where = { address: "https://files.example/permits/412-Elm-Street.txt" };
      const arrival = { came: "given", from: "The Town Clerk's office", where, gave: "office" } as const;
      const why = "a street address or a telephone number stands in it";
      const kept = `https://files.example (the rest of this address isn't given here, since ${why})`;
      assert.deepEqual(await stated((await w.read("Notice of work.\n", { arrival })) as InformationId), [kept, 0]);
      const page = await w.fetched("412-Elm-Street", "Notice of a hearing.\n");
      const open = "https://city.example.org/412-Elm-Street";
      assert.deepEqual(await stated(page as InformationId), [open, 1]);
    },
});
