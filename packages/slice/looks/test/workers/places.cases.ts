// The place of a passage that a look names: kept as it was read, under none of the words it was sent with; and one place,
// whatever form a person reads of it, is one subject.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type LookSubject, readLook, recordLead, recordLeadLook, subjectsLooked } from "../../contract.ts";
import { absent, append, ask, capture, logged, onPage, refusedWith, show, world, written } from "./support.ts";

const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a look names a passage by the place's own form, and one place read in two forms is one subject": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "bo");
    const { document } = capture(w, "minutes");
    const at = (ref: string) =>
      ({ kind: "passage", passage: { document, extent: { ...onPage(2), ref } } }) as const satisfies LookSubject;
    const look = logged(w, absent(w, { subject: at(WORDS), state: "partial", result: at(WORDS) }));
    const read = readLook(w.looks, w.ctx.bo, look);
    assert.ok(read.ok);
    assert.deepEqual([read.value.subject, read.value.result], [at("page 2"), at("page 2")]);

    const [found] = subjectsLooked(w.looks, w.ctx.bo, "documents", [
      { subject: at("p. 2"), entered: null, trace: "none" },
    ]);
    assert.ok(found?.looked);
    assert.equal(found.latest.id, look);
  },

  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  "a place that is none is refused as a malformed look is, and as the result of a look on a lead": async (s) => {
    const w = await world(s);
    const { document } = capture(w, "minutes");
    const none = { kind: "passage", passage: { document, extent: { note: WORDS } } } as const;
    refusedWith(append(w, absent(w, { subject: none })), "look_malformed");
    refusedWith(append(w, absent(w, { state: "partial", result: none })), "look_malformed");
    const { lead } = written(await ask(w, "ann", recordLead, { words: "a towing contract", locator: null }));
    const looked = { lead, at: null, state: "present", result: none, words: "asked the clerk" } as const;
    refusedWith(await ask(w, "ann", recordLeadLook, looked), "result_unknown");
  },
});
