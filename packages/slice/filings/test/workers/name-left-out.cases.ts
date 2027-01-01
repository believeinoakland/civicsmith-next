// A document whose name or address holds somebody's home address or telephone number, in a letter or a packet that leaves
// the team.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, type Who } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { DRAFTS_FORGETTERS } from "@civicsmith/world-drafts";
import { calledOutside } from "../../contract.ts";
import { world } from "./world.ts";

const SITE = "https://files.example";
const PAGE = "https://harbour.example/412-Elm-Street";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a document is called by no name or address that holds a home address or a telephone number, unless it was public":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      const given = async (
        text: string,
        name: string | null,
        address: string | null,
        gave: "office" | "person" = "office",
      ) => {
        const [from, where] = [
          gave === "office" ? "The Town Clerk's office" : "a friend",
          address === null ? null : { address },
        ];
        return (await bring(w, text, { name, arrival: { came: "given", from, where, gave } })).document;
      };
      const called = async (document: string, who: Who = "ann") => {
        const [one] = await w.done(who, calledOutside, { documents: [document] });
        assert.equal(one?.document, document);
        return [one?.name, one?.address, one?.linkKept, one?.leftOut];
      };

      const complaint = await given("The pier leaks.", "Complaint 412 Elm Street.txt", `${SITE}/complaint`);
      assert.deepEqual(await called(complaint), [null, `${SITE}/complaint`, false, true]);
      const voicemail = await given("Call me back.", "510-555-0134 voicemail.txt", null);
      assert.deepEqual(await called(voicemail), [null, null, false, true]);
      const resolution = await given("Resolved.", "Resolution 88412.txt", null);
      assert.deepEqual(await called(resolution), ["Resolution 88412.txt", null, false, false]);
      const map = await given("A map.", "map.txt", `${SITE}/412-Elm-Street.txt`);
      assert.deepEqual(await called(map), ["map.txt", null, false, false]);
      const unnamed = await given("A plan.", null, `${SITE}/plans/412-Elm-Street.txt`);
      assert.deepEqual(await called(unnamed), [null, null, false, true]);
      const letter = await given("Dear J.", "Letter_to_J_Doe_1221-Oak-St-Apt-4.txt", `${SITE}/7`, "person");
      assert.deepEqual(await called(letter), [null, null, false, true]);

      // What the team fetched from a page that anybody can open keeps its address, and the name that an office gave it.
      const notice = "Notice of work.";
      const { document: page } = await capture(w, PAGE, notice);
      assert.deepEqual(await called(page), [null, PAGE, false, false]);
      await w.pass(SECOND);
      assert.equal(await given(notice, "Notice 412 Elm Street.txt", null), page);
      assert.deepEqual(await called(page), ["Notice 412 Elm Street.txt", PAGE, false, false]);

      // Whoever may not see one learns nothing of its name.
      const { document: limited } = await bring(w, "A note.", { name: "412 Elm Street.txt", limitedTo: [TIPS] });
      assert.deepEqual(await called(limited), [null, null, false, true]);
      assert.deepEqual(await called(limited, "cy"), [null, null, false, false]);
    },
});
