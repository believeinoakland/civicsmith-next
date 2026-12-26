// What is said of a kind of action.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { kindNow } from "../../contract.ts";
import { heldOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "a kind is what the profile says of it, its stages in the words an entry has": (state, env) => {
    const held = heldOf(world(state, env, { jurisdiction: "test-port-ellery" }));
    const asks = kindNow(held, "records_request");
    assert.deepEqual(asks?.stages, ["request", "denial", "reconsideration", "reconsideration_decision"]);
    assert.deepEqual(
      [asks?.tier, asks?.own, asks?.evidenceSeeking, asks?.guide],
      ["file_with_caution", "records_request", true, "missing"],
    );
    assert.equal(kindNow(held, "commitment_claim")?.tier, "not_without_counsel");
    assert.equal(kindNow(held, "recognition_letter")?.recognition, true);
  },
  // canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
  "the product's own kinds stand where the profile has none, undetermined, and no other does": (state, env) => {
    const held = heldOf(world(state, env, { jurisdiction: "test-port-ellery" }));
    const own = kindNow(held, "request_for_comment");
    assert.deepEqual([own?.tier, own?.evidenceSeeking, own?.stages, own?.guide], ["undetermined", true, null, null]);
    assert.equal(kindNow(held, "other")?.evidenceSeeking, false);
    assert.equal(kindNow(held, "grand_jury"), null);
  },
});
