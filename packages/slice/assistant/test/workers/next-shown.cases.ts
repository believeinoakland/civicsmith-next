// A line that may take back the one before it, where it was named itself: it stands once, and the one before says which it is.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { names, onRecord } from "./on-record.ts";

const [PAID, REVERSED] = ["The city paid the vendor.", "It was reversed."] as const;

export const Cases = casesObject({
  // canon:ej0xnp — The assistant answers only from what the team holds
  "a line held back for the next one, which is an answer's sentence too, tells that one's place": async (
    state,
    env,
  ) => {
    const { desk, begin, held, ordered, did, searched, said } = await onRecord(state, env, [
      { name: "Minutes", pages: [`${PAID} ${REVERSED}`] },
    ]);
    const run = await begin();
    const reply = names("all", ["P1.1", "P1.2"]);
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), reply)), { halt: true });
    assert.deepEqual(said(run), [PAID, REVERSED]);
    assert.deepEqual(searched(run).notes, [{ at: 0, why: "next_shown", next: 1 }]);
  },
});
