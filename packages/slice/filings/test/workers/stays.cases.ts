// What whoever approves a letter is asked of a sentence of fact with a figure that is in nothing it cites: why it stays, in
// their own words; and that nobody is asked twice of what nothing changed in.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { approveText } from "../../contract.ts";
import { approve, prepare, readAs, revise, approving as told } from "./saying.ts";
import { opened, words, world } from "./world.ts";

export const Cases = casesObject({
  // canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
  "a figure that nothing bears out is asked about once of each who approves, and the reason is read with the approval":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const figure = "The repair cost $90,000.";
      const { text } = await prepare(w, action, `${figure} Please answer us.`);
      const asked = async (who: "ann" | "bo") => {
        const { refusedFor, stays } = await told(w, text, who);
        return [refusedFor, stays.map(({ sentence, missing, said }) => [sentence, missing, said?.words ?? null])];
      };
      assert.deepEqual(await asked("ann"), [[], [[figure, "$90,000", null]]]);
      const approving = async (stays: readonly { sentence: string; why: ReturnType<typeof words> }[]) => {
        const { seen } = await readAs(w, text);
        return w.refused("ann", approveText, {
          text,
          seen,
          credit: { level: "team" },
          stays,
          details: [],
          listsNobody: [],
        });
      };
      const why = words("The clerk read it out to me.");
      assert.equal(await approving([]), "sentence_stay_unsaid");
      assert.equal(await approving([{ sentence: "Please answer us.", why }]), "sentence_unknown");
      assert.equal(await approving([{ sentence: figure, why }]), "accepted");
      const read = async () =>
        (await readAs(w, text, "bo")).approvals.at(-1)?.stays.map((one) => [one.sentence, one.missing, one.why.words]);
      assert.deepEqual(await read(), [[figure, "$90,000", why.words]]);

      // The next version has the very same sentence, so she isn't asked again; he is, and so is she once it changes.
      await revise(w, text, `${figure} Please answer us soon.`);
      assert.deepEqual(await asked("ann"), [[], [[figure, "$90,000", why.words]]]);
      assert.deepEqual(await asked("bo"), [[], [[figure, "$90,000", null]]]);
      assert.equal(await approving([]), "accepted");
      assert.deepEqual(await read(), [[figure, "$90,000", why.words]]);
      const other = "The repair cost $91,000.";
      await revise(w, text, other);
      assert.deepEqual(await asked("ann"), [[], [[other, "$91,000", null]]]);
      await approve(w, text);
    },
});
