// A document whose name or address holds somebody's home address or telephone number, as a packet that leaves the team calls
// it, and a letter whose approver left that in.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, type Who } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { calledOutside } from "../../contract.ts";
import { world } from "./world.ts";

const SITE = "https://files.example";
const PAGE = "https://harbour.example/412-Elm-Street";

export const Cases = casesObject({
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a document is called by its whole name or address, whatever of a person stands in it, and to one who may not see it by none":
    async (state, env) => {
      const w = world(state, env);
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
        return [one?.name, one?.address, one?.linkKept];
      };

      const complaint = await given("The pier leaks.", "Complaint 412 Elm Street.txt", `${SITE}/complaint`);
      assert.deepEqual(await called(complaint), ["Complaint 412 Elm Street.txt", `${SITE}/complaint`, false]);
      const voicemail = await given("Call me back.", "510-555-0134 voicemail.txt", null);
      assert.deepEqual(await called(voicemail), ["510-555-0134 voicemail.txt", null, false]);
      const resolution = await given("Resolved.", "Resolution 88412.txt", null);
      assert.deepEqual(await called(resolution), ["Resolution 88412.txt", null, false]);
      const map = await given("A map.", "map.txt", `${SITE}/412-Elm-Street.txt`);
      assert.deepEqual(await called(map), ["map.txt", `${SITE}/412-Elm-Street.txt`, false]);
      const unnamed = await given("A plan.", null, `${SITE}/plans/412-Elm-Street.txt`);
      assert.deepEqual(await called(unnamed), [null, `${SITE}/plans/412-Elm-Street.txt`, false]);
      const letter = await given("Dear J.", "Letter_to_J_Doe_1221-Oak-St-Apt-4.txt", `${SITE}/7`, "person");
      assert.deepEqual(await called(letter), ["Letter_to_J_Doe_1221-Oak-St-Apt-4.txt", null, false]);

      const notice = "Notice of work.";
      const { document: page } = await capture(w, PAGE, notice);
      assert.deepEqual(await called(page), [null, PAGE, false]);
      await w.pass(SECOND);
      assert.equal(await given(notice, "Notice 412 Elm Street.txt", null), page);
      assert.deepEqual(await called(page), ["Notice 412 Elm Street.txt", PAGE, false]);

      // Whoever may not see one learns nothing of its name.
      const { document: limited } = await bring(w, "A note.", { name: "412 Elm Street.txt", limitedTo: [TIPS] });
      assert.deepEqual(await called(limited), ["412 Elm Street.txt", null, false]);
      assert.deepEqual(await called(limited, "cy"), [null, null, false]);
    },
});
