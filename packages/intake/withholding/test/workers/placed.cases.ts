// Places flagged for redaction, or said to be gone from a member's own copy, that lie outside their document, as the
// package that reads documents judges them: a stand-in's to say here.
import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import { casesObject } from "@civicsmith/workers-test/cases";
import { flagForRedaction, type Removal, redactDocument, redactionsOf, registerPlaceJudge } from "../../contract.ts";
import { TIPS, world } from "./world.ts";

const passage = (para: number): Removal => ({
  place: { at: "extent", extent: { kind: "doc-para", ref: `¶${para + 1}`, para } },
  ...{ class: "other", reason: "It may be private." },
});
const PAGE: Removal = { place: { at: "page", page: 90 }, class: "other", reason: "It may be private." };

export const Cases = casesObject({
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  "a flag or a member's own copy with a place outside the document is refused whole, and nobody asks of one not seen":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "The plan is by J. Doe.");
      const hidden = await w.bring("ann", "The plan of the pier.", { limitedTo: [TIPS] });
      const flag = (who: "assistant" | "bo" | "cy", of: string, ...removals: readonly Removal[]) =>
        w.refused(who, flagForRedaction, { document: of, removals });
      const flagged = async () => (await w.done("bo", redactionsOf, { document })).candidates.length;
      assert.equal(await flag("bo", document, passage(9)), undefined, "nobody judges places yet");
      assert.equal(await flagged(), 1);

      const asked: string[] = [];
      const judge = (of: string, place: Extent) => {
        asked.push(of);
        return place.kind === "doc-para" && place.para > 0;
      };
      registerPlaceJudge(w.withholding, judge);
      assert.throws(() => registerPlaceJudge(w.withholding, judge), TypeError);
      for (const who of ["assistant", "bo"] as const)
        assert.equal(await flag(who, document, passage(0), passage(8)), "arguments_malformed");
      assert.equal(await flagged(), 1);
      const copy = { made: "by_member", upload: await w.uploaded("ann", "The plan is by [removed].") } as const;
      const redacted = { document, removals: [passage(8)], copy };
      assert.equal(await w.refused("ann", redactDocument, redacted), "arguments_malformed");
      assert.equal(await flag("bo", document, passage(0), PAGE), undefined);
      assert.equal(await flagged(), 3);

      asked.length = 0;
      assert.equal(await flag("cy", hidden, passage(8)), "document_unknown");
      assert.deepEqual(asked, []);
    },
});
