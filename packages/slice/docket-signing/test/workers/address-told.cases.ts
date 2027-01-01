// An entry that says by an address of the web where its document came from, in which a street address stands.
import assert from "node:assert/strict";
import { fileToDocket } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { prepared } from "./support.ts";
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
});
