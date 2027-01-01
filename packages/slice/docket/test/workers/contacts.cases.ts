// What a machine finds in a filing's document of homes and telephones, and what holds the filing until that is settled.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world-docket";
import { type FilingStated, filings, mayPublish, restateFiling, weigh } from "../../contract.ts";
import { world } from "./world.ts";

const LETTER = "Write to Kim Lee at 12 Elm Street, or call (510) 555-0143.\n";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  "each address and number a machine finds holds a filing until it is covered or a member says why it is no person's":
    async (state, env) => {
      const w = await world(state, env);
      const paper = await w.fetched("letter?sig=1", LETTER);
      const states = (more: object = {}) =>
        w.states("disclosure", { origin: "The city's letter", printed: { is: "none" }, ...more });
      const { filing } = await w.file(states(), w.on(paper));
      const found = async () => {
        const { contacts, bars } = await w.shown(filing);
        const all = (contacts?.found ?? []).map(({ what, words, why }) => [what, words, why]);
        return { all: all.toSorted(([, a], [, b]) => (String(a) < String(b) ? -1 : 1)), bars };
      };
      const goes = async () => {
        const ctx = await w.as("bo");
        const answer = mayPublish(w.docket, ctx, value(await weigh(w.docket, ctx, { filing, as: "whole" })));
        return answer.may ? "goes" : answer.why;
      };
      const restate = async (said: FilingStated, copy: string | null = null) => {
        const { seen } = await w.shown(filing, "bo");
        await w.done("bo", restateFiling, { filing, seen, states: said as never, why: "I looked.", copy });
      };
      const [number, street] = ["(510) 555-0143", "12 Elm Street"];
      assert.deepEqual(await found(), {
        all: [
          ["phone_number", number, null],
          ["home_address", street, null],
        ],
        bars: ["contact_unsaid"],
      });
      // A list looks through no document, and says neither.
      const { items } = await w.done("ann", filings, { case: w.edition.case, stands: null, after: null, limit: 10 });
      assert.deepEqual(
        items.map(({ contacts, bars }) => [contacts, bars]),
        [[null, []]],
      );
      assert.deepEqual(await goes(), [{ bar: "contact_unsaid" }]);

      const why = "It is the clerk's office.";
      const keyOf = async (words: string) =>
        (await w.shown(filing)).contacts?.found.find((one) => one.words === words)?.key ?? assert.fail(words);
      const first = { key: await keyOf(street), why };
      await restate(states({ looked: [first] }));
      assert.deepEqual((await found()).bars, ["contact_unsaid"], "one of two");
      await restate(states({ looked: [first, { key: await keyOf(number), why }] }));
      assert.deepEqual(await found(), {
        all: [
          ["phone_number", number, why],
          ["home_address", street, why],
        ],
        bars: [],
      });
      assert.equal(await goes(), "goes");
      // What was said is taken back by stating the filing anew without it.
      await restate(states({ looked: [first] }));
      assert.deepEqual((await found()).bars, ["contact_unsaid"], "taken back");

      // What is still to be read in a redacted copy is asked of that copy, whatever was said of it.
      const copy = await w.redacted(paper, "identity", LETTER.replace(street, "[covered]"));
      await w.settle();
      await restate(states({ printed: { is: "covered" } }), copy);
      assert.deepEqual(await found(), { all: [["phone_number", number, null]], bars: ["contact_unsaid"] });
    },
});
