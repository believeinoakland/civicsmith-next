// An address in the words of a case that the team has published, which anybody reads.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id } from "@civicsmith/world";
import { addressStands, showDocument, tryAddress } from "../../contract.ts";
import { AI, address, RUN, world } from "./world.ts";

export const Cases = casesObject({
  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "an address that a published case shows is found, and never told as in a confidential document": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.begin();
    const one = "https://city.example.org/minutes";
    showDocument(w.web, RUN, id("CASE-2026-aaaaaaaaaaaaaaaa/editions/2"), [`See ${one}.`]);
    const ctx = await w.as(AI);
    assert.equal(addressStands(w.web, ctx, RUN, address(one))?.is, "found");
    assert.equal(tryAddress(w.web, ctx, RUN, address(one), "capture").ok, true);
  },
});
