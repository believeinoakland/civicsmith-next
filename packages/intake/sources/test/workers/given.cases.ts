// Whether a person gave a document, as what these packages offer of their locked tables answers it (`OwnerLocked`).
import assert from "node:assert/strict";
import { inboxLocked } from "@civicsmith/intake-inbox";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { sourcesLocked } from "../../contract.ts";
import { id, TIPS, world } from "./support.ts";

const PAGE = "https://records.example.gov/budget";

export const Cases = casesObject({
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "a document that a person gave is told as given once it is gone too, and so is a copy made from it, and no other is":
    async (state, env) => {
      const w = await world(state, env);
      const letter = await w.bring("ann", "a letter", { limitedTo: [TIPS] });
      await w.given("ann", letter, "someone_new");
      const copy = await w.redacted("ann", letter, "a let");
      const sent = await w.pulled("ann", (await w.knocked("a memo")).receipt);
      const own = await w.bring("ann", "a note");
      await w.given("ann", own, "no_one");
      const unsaid = await w.bring("ann", "a list");
      const page = await w.fetched("ann", PAGE, "a budget");
      await w.settle();
      const all = [letter, copy, sent, own, unsaid, page];
      const told = () =>
        [sourcesLocked(w.sources), inboxLocked(w.inbox)].map(({ givenBy }) =>
          all.map((document) => givenBy?.(id(document))),
        );
      const given = [
        [true, true, true, false, false, false],
        [false, false, true, false, false, false],
      ];
      assert.deepEqual(told(), given);

      for (const document of all)
        await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "promised" });
      await w.settle();
      assert.deepEqual(told(), given);
    },
});
