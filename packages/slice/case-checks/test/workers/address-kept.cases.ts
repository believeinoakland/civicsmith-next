// A document whose name, or the address it came from, holds a street address, as a case states it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { composed, drafted, finding, wants } from "./support.ts";
import { world } from "./world.ts";

const WHY = "a street address or a telephone number stands in it";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a case gives no street address in a document's name or its web address, unless that was public or a member says whose it is":
    async (state, env) => {
      const w = world(state, env);
      const over = async (document: string) => drafted(w, [await finding(w, [document])], [document]);
      const stated = async (draft: string, offices: readonly string[] = []) => {
        const made = await composed(w, draft, {}, "ann", { offices });
        const [one] = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
        if (one === undefined || one.is === "observation") assert.fail("no document");
        return [one.title, one.origin];
      };
      const given = async (text: string, name: string, address: string | null) => {
        const where = address === null ? null : { address };
        const arrival = { came: "given", from: "The Town Clerk's office", where, gave: "office" } as const;
        return (await bring(w, text, { name, arrival })).document;
      };
      const [name, address] = ["Notice 412-Elm-Street.txt", "https://files.example/412-Elm-Street"];
      const notice = await over(await given("Notice of work.", name, address));
      const kept = `https://files.example (the rest of this address isn't given here, since ${WHY})`;
      assert.deepEqual(await stated(notice), [null, kept]);
      assert.deepEqual(await stated(notice, ["412 Elm Street"]), [name, address]);

      // What was public at an address keeps that, and not the name by which an office gave it.
      const page = "https://harbour.example/412-Elm-Street";
      const { document } = await capture(w, page, "Notice of a hearing.");
      await w.pass(SECOND);
      assert.equal(await given("Notice of a hearing.", name, null), document);
      assert.deepEqual(await stated(await over(document)), [null, page]);
    },
});
