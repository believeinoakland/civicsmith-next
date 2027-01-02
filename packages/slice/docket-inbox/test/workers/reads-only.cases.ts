// Whom a response suggested from a limited paper is told to: whoever has joined its project, and nobody who only reads it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import { State } from "../../src/state.ts";
import { isTold } from "../../src/suggestions.ts";
import { reaction, suggested } from "./suggestions.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what is suggested from a limited paper is seen by who joined its project, and not by who only reads it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.read("The Rowing Club says that nobody voted.");
    const own = State.of(w.docketInbox);
    const held = await suggested(w, "run", reaction(of, document));
    const bo = await w.as("bo");
    const reads = { ...bo, sight: { ...bo.sight, readsOnly: [TIPS] } };
    const seen = () => [bo, reads].map((ctx) => isTold(own, ctx, held));
    assert.deepEqual(seen(), [true, true]);
    await w.limit(document, [TIPS]);
    assert.deepEqual(seen(), [true, false]);
  },
});
