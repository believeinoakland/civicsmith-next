// The place of a passage that a member's look names: kept as it was read, under none of the words it was sent with, here
// and in the log; and a place that is none, or that its document doesn't have, is refused.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { looking, world } from "./support.ts";

const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a member's look names a passage by the place's own form, and never by words that were sent": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("The lease, signed.");
    const step = await w.plan("Look for the contract itself", { start: true });
    const at = (extent: object) => ({ kind: "passage", passage: { document, extent } }) as never;
    const place = { kind: "doc-para", ref: "¶1", para: 0 };
    const sent = at({ ...place, ref: WORDS });
    const look = await w.look(step, { subject: sent, state: "present", result: sent });
    assert.deepEqual(look.subject, at(place));
    assert.deepEqual(w.keeps(WORDS), []);
    await w.settle();
    const [taken] = await w.looked(step);
    assert.deepEqual([taken?.logged?.subject, taken?.logged?.result], [at(place), at(place)]);

    const none = at({ note: WORDS });
    const code = (given: object) => w.refused("ann", C.recordStepLook, { ...looking(step), ...given });
    assert.equal(await code({ subject: none }), "subject_refused");
    assert.equal(await code({ state: "present", result: none }), "result_unknown");
    // Within the log's bound as it is sent, and past it with the form that it would be told by.
    const long = at({ kind: "sheet-cell", ref: WORDS, sheet: "s".repeat(200_000), cell: "A1" });
    assert.equal(await code({ subject: long }), "subject_refused");
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a place that a document which was read doesn't have is refused, and of one not read yet it is taken": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The lease, signed.");
    const unread = await w.arrived("The lease, as it was sent.");
    const step = await w.plan("Look for the contract itself", { start: true });
    const at = (of: string) =>
      ({ kind: "passage", passage: { document: of, extent: { kind: "doc-para", ref: "¶1000", para: 999 } } }) as never;
    const code = (given: object) => w.refused("ann", C.recordStepLook, { ...looking(step), ...given });
    assert.deepEqual(
      [
        await code({ subject: at(document) }),
        await code({ state: "present", result: at(document) }),
        await code({ subject: at(unread) }),
      ],
      ["subject_refused", "result_unknown", "accepted"],
    );
  },
});
