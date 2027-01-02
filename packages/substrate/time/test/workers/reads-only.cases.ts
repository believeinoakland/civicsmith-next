// Whether what rested on a paper that is gone is told to somebody who only reads the project that it was limited to.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { seenOrGone } from "../../contract.ts";
import { document, expungeDocument, PROJECT_A, world } from "./support.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what rested on a limited paper that is gone is told to who joined its project, and not to who only reads it": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const paper = document(w, [PROJECT_A]);
    await expungeDocument(w, paper, { ground: "confidential" });
    const reads = { ...ann, sight: { ...ann.sight, readsOnly: [PROJECT_A] } };
    const told = [ann, reads, bo].map((ctx) => seenOrGone(w.time, ctx, paper as Id<string>, []));
    assert.deepEqual(told, [true, false, false]);
  },
});
