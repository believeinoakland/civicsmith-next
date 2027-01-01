// An address and a telephone number that a document writes with signs in them that show nothing.
import assert from "node:assert/strict";
import { COVERED_MARK } from "@civicsmith/slice-case-facts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { coverDocument, printedDetails, readCopy } from "../../contract.ts";
import { id, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "an address and a number with a soft hyphen or a blank of no width in them are found, and covered whole": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const text =
      "Ann Lee, of 12 Qu\u00aday Street, spoke.\n\nShe lives at 14\u200bQuay Street. Ask 510-555-01\u00ad34 for her.\n";
    const document = id(await w.fetched("ann", "minutes.txt", text, "text/plain"));
    const ctx = await w.as("ann");
    const { details } = value(await printedDetails(w.renditions, ctx, document));
    assert.deepEqual(
      details.map(({ what, words }) => [what, words]),
      [
        ["home_address", "12 Qu\u00aday Street"],
        ["home_address", "14\u200bQuay Street"],
        ["phone_number", "510-555-01\u00ad34"],
      ],
    );
    const places = details.flatMap(({ what, stands }) =>
      stands.flatMap((one) => one.places.map((place) => ({ what, place }))),
    );
    const { digest } = value(await coverDocument(w.renditions, ctx, document, places));
    const { bytes } = value(await readCopy(w.renditions, ctx, document, digest, { offset: 0, length: 1_000_000 }));
    assert.equal(
      new TextDecoder().decode(bytes),
      `Ann Lee, of ${COVERED_MARK}, spoke.\n\nShe lives at ${COVERED_MARK}. Ask ${COVERED_MARK} for her.\n`,
    );
  },
});
