// The places in what a machine proposes of a document: kept as they were read, under none of the words they were sent
// with; one kept before that was so, sent back unchanged; and one that names what its document doesn't have.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptReading,
  type NameStated,
  openReadingProposals,
  proposeReading,
  type ReadingProposal,
} from "../../contract.ts";
import { docxOf } from "./files.ts";
import { world } from "./world.ts";

const TEXT = "CITY COUNCIL\nA letter of the Harbor Trust";
const WORDS = "Jane Doe, 12 Elm Street";
const trust = (ref: string): NameStated => ({
  ...{ kind: "institution", key: null, label: "Harbor Trust", quote: "the Harbor Trust", facts: {} },
  place: { kind: "doc-para", ref, para: 1 },
});

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  // canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
  "a place is kept by its own form, and what was kept by another before, sent back unchanged, stands on the text still":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const document = await w.bring(TEXT);
      await w.read(document, "text", TEXT);
      const reading = (ref: string): ReadingProposal => ({
        ...{ document, machine: { function: "a-model", version: "4" } },
        proposes: { of: "names", names: [trust(ref)] },
      });
      const { proposal } = await w.done("assistant", proposeReading, { request: null, proposal: reading(WORDS) });
      assert.ok(proposal);
      const open = async () =>
        (await w.done("ann", openReadingProposals, { request: null, document, after: null, limit: 9 })).items[0];
      assert.deepEqual((await open())?.proposal, reading("¶2"));
      assert.equal(w.holdsWords(WORDS), false);

      // As it was kept before any place was read as it was proposed.
      const { sql } = state.storage;
      const [table, ...more] = [...sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
        .map(({ name }) => String(name))
        .filter((name) => name.includes("interpretation") && name.endsWith("_proposal_text"));
      assert.ok(table !== undefined && more.length === 0);
      sql.exec(`UPDATE "${table}" SET text = replace(text, '¶2', '${WORDS}')`);
      const content = (await open())?.proposal;
      assert.deepEqual(content, reading(WORDS));
      const taken = { uptake: "edited", content: content as ReadingProposal } as const;
      const answer = await w.done("ann", acceptReading, { proposal, taken });
      assert.ok(answer.taken === "stated" && answer.reading.holds.of === "names");
      assert.deepEqual(
        answer.reading.holds.names.map(({ place, stands }) => [place, stands]),
        [[trust("¶2").place, { on: "text", grade: "C" }]],
      );
    },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a proposal whose place has an element that the document doesn't is refused with that, and nothing of it is kept":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const file = docxOf(["A letter of the Harbor Trust"]);
      const document = await w.bring(file);
      await w.readFile(document, "docx", file);
      const place = { kind: "doc-part", ref: "part", part: "word/document.xml", element: WORDS };
      const proposal: ReadingProposal = {
        ...{ document, machine: { function: "a-model", version: "4" } },
        proposes: { of: "names", names: [{ ...trust("¶1"), place }] },
      };
      const answer = await w.ask("assistant", proposeReading, { request: null, proposal });
      assert.ok(!answer.ok && answer.code === "place_outside", JSON.stringify(answer));
      const { outside } = answer as { readonly outside?: unknown };
      assert.deepEqual(outside, { code: "extent_outside", field: "element", value: WORDS, figure: null });
      const { items } = await w.done("ann", openReadingProposals, { request: null, document, after: null, limit: 9 });
      assert.deepEqual(items, []);
      assert.equal(w.holdsWords(WORDS), false);
    },
});
