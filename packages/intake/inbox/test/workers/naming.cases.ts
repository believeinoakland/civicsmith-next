// Which messages give the number of what somebody sent before.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { discardItems, messagesNaming } from "../../contract.ts";
import { bytesOf, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
  "a file of nothing but numbers is taken in like any other, and the first 200 of them are found": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const nth = (n: number): string => `INBX-2026-${String(n).padStart(16, "0")}`;
    const all = Array.from({ length: 120_000 }, (_, n) => nth(n)).join("\n");
    const { receipt } = await w.knocked("", {
      material: { file: bytesOf(all), name: "a.txt", mediaType: "text/plain" },
    });
    const naming = async (of: string) => (await w.done("ann", messagesNaming, { of })).messages;
    assert.deepEqual(
      [await naming(nth(0)), await naming(nth(199)), await naming(nth(200))],
      [[receipt], [receipt], []],
    );
  },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:m3nb22 — A count is a disclosure
  "a message that gives a receipt's number is found by it, in its words or its note, as far as the call may see it":
    async (state, env) => {
      const w = await world(state, env);
      const { receipt } = await w.knocked("The fee was waived.");
      const other = await w.knocked("Another thing entirely.");
      const naming = async (who: "ann" | "cy", of: string = receipt) =>
        (await w.done(who, messagesNaming, { of })).messages;
      assert.deepEqual(await naming("ann"), []);

      w.clock.advance(1000);
      const first = await w.knocked(`We take back ${receipt.toUpperCase()}, please.`);
      w.clock.advance(1000);
      const second = await w.knocked("See my note.", { note: `It is about ${receipt} and ${other.receipt}.` });
      assert.deepEqual(await naming("ann"), [second.receipt, first.receipt]);
      assert.deepEqual(await naming("ann", other.receipt), [second.receipt]);
      assert.deepEqual(await naming("ann", "INBX"), []);
      const named = async (who: "ann" | "cy", of: string) => (await w.done(who, messagesNaming, { of })).names;
      assert.deepEqual(await named("ann", first.receipt), [receipt]);
      assert.deepEqual(await named("ann", second.receipt), [receipt, other.receipt]);
      assert.deepEqual([await named("ann", receipt), await named("ann", "INBX")], [[], []]);

      // However its parts are set apart, in a plain text handed over too; and by the document that its file became.
      w.clock.advance(1000);
      const bare = receipt.slice("INBX-".length).replace("-", " \u2013 ");
      const third = await w.knocked("", {
        material: { file: bytesOf(`Take back ${bare}.`), name: "a.txt", mediaType: "text/plain" },
      });
      assert.deepEqual(await naming("ann"), [third.receipt, second.receipt, first.receipt]);
      const document = await w.pulled("bo", receipt, [TIPS]);
      assert.deepEqual(await naming("ann", document), [third.receipt, second.receipt, first.receipt]);
      assert.deepEqual(await naming("cy", document), [], "one who may not see the document");
      await w.done("ann", discardItems, { items: [third.receipt], reason: "We have read it." });

      await w.done("ann", discardItems, { items: [first.receipt], reason: "We have read it." });
      await w.pulled("bo", second.receipt, [TIPS]);
      assert.deepEqual(
        [await naming("ann"), await naming("cy")],
        [
          [third.receipt, second.receipt, first.receipt],
          [third.receipt, first.receipt],
        ],
      );
      // The response itself was pulled for a project that cy doesn't see.
      assert.deepEqual([await named("cy", second.receipt), await named("cy", first.receipt)], [[], []]);
    },
});
