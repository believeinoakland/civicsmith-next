// What a case says of where a document that nobody is known to have written may come from, where a member typed an
// address in which a street address stands.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { determineAuthority } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { composed, drafted, finding, wants } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
  "of what else a document may come from no street address in a web address is told": async (state, env) => {
    const w = world(state, env);
    const arrival = { came: "given", from: "The Town Clerk's office", where: null, gave: "office" } as const;
    const { document, bytes } = await bring(w, "Notice of work.", { name: "notice.txt", arrival });
    const otherOrigins = ["https://files.example/412-Elm-Street", "cdn.example"];
    await w.done("ann", determineAuthority, {
      capture: sha256(bytes),
      document: id(document),
      outcome: { status: "undetermined", otherOrigins },
    });
    const made = await composed(w, await drafted(w, [await finding(w, [document])], [document]));
    const [one] = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
    const author = one?.author ?? assert.fail("no author");
    const kept =
      "https://files.example (the rest of this address isn't given here, since a street address, a telephone number or an email address stands in it)";
    assert.equal(
      "basis" in author && author.basis,
      `Its site showed what others supplied too, so who wrote it is not settled: ${kept}, cdn.example.`,
    );
  },
});
