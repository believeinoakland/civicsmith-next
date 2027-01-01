// What a member quotes from a document that the quotation's sentence cites goes with that document, from every version and
// approved file, and the letter that holds it is approved no more.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { beforeApproving, FILINGS_PACKAGE, lettersQuoting, reviseText } from "../../contract.ts";
import { mark } from "./cited.ts";
import { approve, prepare, readAs, says } from "./saying.ts";
import { opened, world } from "./world.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "a quotation reads as the member wrote it, goes with the document it is from, and leaves a letter that nobody can send":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination } = await oneOfEach(w);
      const action = await opened(w, office, { tier: "file_freely" });
      const cites = [{ determination }];
      const quoting = "The minutes say: “No lease was published [by anybody] in May.”";
      // Without marks the same words are the member's own.
      const own = "No lease was published in May.";
      const letter = `${quoting} ${own} Please answer us.`;
      const marks = [mark(quoting, { cites }), mark(own, { cites })];
      const { text, words, blanks } = await prepare(w, action, letter, { marks });
      assert.deepEqual([words.words, blanks], [letter, []]);
      const { approval } = await approve(w, text);
      assert.equal(approval.file?.words, letter);
      // Given back as it was read, it is still that document's.
      const again = await readAs(w, text);
      const next = `${letter} Thank you.`;
      await w.done("ann", reviseText, { text, seen: again.seen, states: says(next, { marks }) });
      await approve(w, text);
      const item = async () => (await w.items("ann", FILINGS_PACKAGE)).length;
      const letters = async () => (await w.done("ann", lettersQuoting, { document })).letters;
      assert.deepEqual([await item(), await letters()], [1, [{ text, action, sent: false, approved: true }]]);

      await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It names a child." });
      await w.settle();
      const after = await readAs(w, text);
      const left = after.words.words ?? "";
      assert.equal(
        left,
        next.replace("No lease was published [", "{{quoted_a}} [").replace("] in May.”", "] {{quoted_b}}”"),
      );
      assert.deepEqual(
        after.blanks.map((one) => [one.name, one.value, "why" in one ? one.why : null]),
        [
          ["quoted_a", null, "passage_removed"],
          ["quoted_b", null, "passage_removed"],
        ],
      );
      assert.deepEqual([after.approvedBy, after.approvals[0]?.file, await item()], [[], null, 0]);
      const first = (await readAs(w, text, "ann", 1)).words.words;
      assert.ok(first?.includes("“{{quoted_a}} [by anybody] {{quoted_b}}”"), String(first));
      const { refusedFor } = await w.done("ann", beforeApproving, { text });
      assert.ok(refusedFor.some(({ code }) => code === "passage_removed"));
      const states = says(left, {});
      assert.equal(await w.refused("ann", reviseText, { text, seen: after.seen, states }), "blank_unknown");
    },
});
