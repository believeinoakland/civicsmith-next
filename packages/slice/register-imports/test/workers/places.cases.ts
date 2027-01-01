// The place of the passage by which a member states a file's standing as an import is planned: kept as it was read, under
// none of the words it was sent with.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type PartSettled, planImport, REGISTER_IMPORTS_PACKAGE } from "../../contract.ts";
import { brought, EVERY, named, PART, sourcesOf, world } from "./world.ts";

const FILE = "Contributor,Amount,Filing ID\nAda Lane,100.00,F-1\n";
const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a standing stated for a plan names the place of its words by the place's own form, and never by words that were sent":
    async (state, env) => {
      const w = world(state, env);
      const { register } = await named(w);
      sourcesOf(w).at.set("https://records.example.gov/contributions.csv", { body: FILE, etag: '"b"' });
      const document = await brought(w, "Final results are certified.\n");
      const passage = { in: "document", document, place: { kind: "document", ref: WORDS } } as const;
      const stated: PartSettled = {
        part: PART,
        covers: { covers: "period", period: { unit: "year", start: "2024-01-01", end: "2024-12-31" } },
        date: null,
        standing: { standing: "final", words: "Final results", passage },
      };
      await w.done("ann", planImport, {
        ...{ register, parts: null, filter: EVERY, from: { at: "source" }, for: "team" },
        ...{ stated: [stated], by: "estimate" },
      });
      const kept = (words: string) => w.keeps(REGISTER_IMPORTS_PACKAGE, words).length > 0;
      assert.deepEqual([kept("Final results"), kept(WORDS)], [true, false]);
    },
});
