// What a search tells of a figure whose amount or year its passage wasn't found to have, or that was read from such a one.
import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FigureInText, registerFigureReader } from "../../contract.ts";
import { document, fact, pkg, value, world } from "./support.ts";

const ALL = { types: null, terms: null, entities: null, documents: null, fields: [], on: null, order: null } as const;

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a figure found says what wasn't found of it, or of the one beneath, only where that is known and its text isn't kept from the call":
    async (s) => {
      let found: FigureInText = { amount: null, period: null };
      const w = await world(s, {
        before: (money) => value(registerFigureReader(money, async () => found)),
      });
      const doc = document(w);
      const expected = new Map<string, readonly string[]>();
      for (const [inText, parts] of [
        [{ amount: false, period: true }, ["amount_unfound"]],
        [{ amount: true, period: false }, ["period_unfound"]],
        [{ amount: null, period: null }, []],
      ] as const) {
        found = inText;
        const root = await fact(w, doc);
        expected.set(root, parts);
        expected.set(await fact(w, doc, { source: { fact: root } }), parts.length === 0 ? [] : ["beneath_unfound"]);
      }
      const told = (ctx: typeof w.ctx.ann) =>
        new Map(
          value(findIn(w.reader, ctx, pkg("substrate-money"), { ...ALL, after: null, limit: 50 })).items.map(
            ({ record, shown }) => [
              String(record),
              shown.flatMap(({ part, value: is }) => (part.endsWith("_unfound") && is === true ? [part] : [])),
            ],
          ),
        );
      assert.deepEqual(told(w.ctx.ann), expected);
      assert.deepEqual(told(w.ctx.assistant), expected);
      w.keptPlaces.set(doc, () => true);
      assert.deepEqual([...told(w.ctx.assistant).values()].flat(), []);
      assert.deepEqual(told(w.ctx.ann), expected);
    },
});
