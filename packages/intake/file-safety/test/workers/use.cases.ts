// Whether a file may be used: from its arrival to its scan, what keeps it out, what withdraws it, and what is told then.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  objectForUse,
  readForUse,
  scannerState,
  useChangesAfter,
  useOf,
  useReader,
  verdictNotes,
} from "../../contract.ts";
import {
  at,
  bytesOf,
  CLEAN,
  DAY,
  foundAs,
  HOUR,
  id,
  MINUTE,
  refusedWith,
  START,
  TIPS,
  value,
  WEEK,
  warnedOf,
  world,
} from "./support.ts";

const OPENING = { offset: 0, length: 100 };

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
  "a file is out of use from its arrival, saying since when, and in use once it is scanned clean": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "the minutes");
    w.clock.advance(MINUTE);
    assert.deepEqual(await w.use("ann", document), {
      use: "held",
      why: "awaiting_scan",
      since: at(START),
      limit: null,
      next: ["wait"],
    });
    const ann = await w.as("ann");
    refusedWith(await readForUse(w.safety, ann, document, null, OPENING), "file_not_in_use", { why: "awaiting_scan" });
    refusedWith(await objectForUse(w.safety, ann, document, null), "file_not_in_use", { why: "awaiting_scan" });
    const held = value(heldAndVisible(w.start.record, ann, document));
    assert.equal(held.held === "bundle" && held.heldFor, "awaiting_scan");

    await w.settle();
    const use = await w.use("ann", document);
    assert.deepEqual(use, { use: "released", since: at(w.clock.now()), by: "clear_verdict", releases: [] });
    const read = value(await readForUse(w.safety, ann, document, null, { offset: 4, length: 100 }));
    assert.deepEqual([new TextDecoder().decode(read.bytes), read.size], ["minutes", 11]);
    const object = value(await objectForUse(w.safety, ann, document, sha256("the minutes")));
    assert.deepEqual([object.bytes, object.digest], [11, sha256("the minutes")]);
    assert.equal(object.key, w.start.keyOf("captured", sha256("the minutes")));
    refusedWith(await readForUse(w.safety, ann, document, null, { offset: 50, length: 1 }), "range_malformed");
  },
});
