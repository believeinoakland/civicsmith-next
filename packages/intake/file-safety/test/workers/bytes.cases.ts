// Whether a file's stored bytes are still those captured: what a reading of them whole answers, what moves a file from
// one state to another, and since when it is sound again.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { judgeBytes, objectForUse, soundSince, useChangesAfter } from "../../contract.ts";
import { at, bytesOf, DAY, HOUR, heldOpen, MINUTE, refusedWith, value, type World, world } from "./support.ts";

/** More than one call reads. */
const LARGE = "a".repeat(8 * 1_048_576 + 5);

/** Has the storage hold a file as a case says, counting where each reading of its bytes began. It answers from memory,
 *  so that no reading of a large file takes time that the cases' clock doesn't know of. */
function storage(w: World, body: string) {
  const held = bytesOf(body);
  const says = {
    read: [] as number[],
    /** Whether others of the same size are held in their place. */
    altered: false,
    size: held.length,
    /** Why it gives nothing, and what every reading waits for. */
    code: null as "file_absent" | "files_unavailable" | null,
    waits: null as ((offset: number) => Promise<void>) | null,
  };
  const raw: World["start"]["raw"] = {
    size: async () => (says.code === "file_absent" ? { ok: false, code: says.code } : { ok: true, value: says.size }),
    read: async (_, offset, length) => {
      says.read.push(offset);
      await says.waits?.(offset);
      if (says.code !== null) return { ok: false, code: says.code };
      const got = held.slice(offset, offset + length);
      return { ok: true, value: says.altered ? got.map((byte) => byte ^ 1) : got };
    },
  };
  Object.assign(w.start, { raw });
  return says;
}

const judge = async (w: World, document: Id<string>, since: number) =>
  judgeBytes(w.safety, await w.as("ann"), document, null, at(since));

/** What the feed says of a document, in order. */
const changesOf = (w: World, document: Id<string>) =>
  useChangesAfter(w.safety, null, 100)
    .changes.filter((one) => one.document === document)
    .map(({ use }) => use);

export const Cases = casesObject({
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "bytes are the captured ones where a reading begun since they were doubted found them whole, and two who ask cost one":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.scanned("ann", "the minutes");
      const stored = storage(w, "the minutes");
      const doubted = w.clock.now();
      const both = await Promise.all([judge(w, document, doubted), judge(w, document, doubted)]);
      assert.deepEqual(both.map(value), ["captured", "captured"]);
      w.clock.advance(MINUTE);
      assert.equal(value(await judge(w, document, doubted)), "captured");
      assert.equal(stored.read.length, 1);
      // That reading says nothing of a later doubt, which costs another once the file has rested, however often asked.
      const again = w.clock.now();
      for (let i = 0; i < 3; i += 1) assert.equal(value(await judge(w, document, again)), "under_way");
      assert.equal(stored.read.length, 1);
      await w.pass(HOUR);
      assert.equal(value(await judge(w, document, again)), "captured");
      assert.equal(stored.read.length, 2);
      assert.equal(await w.why(document), null);
    },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  // canon:tnxf4b — The removal of cited material is never silent
  "bytes found to be others withdraw the file at once, and what cites its document is flagged": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    storage(w, "the minutes").altered = true;
    assert.equal(value(await judge(w, document, w.clock.now())), "altered");
    assert.equal(await w.why(document), "file_altered");
    assert.deepEqual(changesOf(w, document), ["released", "withdrawn"]);
    assert.deepEqual(await w.flagged(), [`source_status ${document}`]);
    assert.equal(w.alarm(), at(w.clock.now()), "capture is told at the next firing");
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file too large for a call is still being read, and the scan ends that": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", LARGE);
    storage(w, LARGE);
    const doubted = w.clock.now();
    assert.equal(value(await judge(w, document, doubted)), "under_way");
    await w.settle();
    assert.equal(value(await judge(w, document, doubted)), "captured");
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:amzw46 — A claim carries its time and expires by itself
  "a reading goes on where one cut short left it, and a file found altered is read each day until it is its own again":
    async (state, env) => {
      const first = await world(state, env);
      const document = await first.scanned("ann", LARGE);
      const doubted = first.clock.now();
      const cut = storage(first, LARGE);
      assert.equal(value(await judge(first, document, doubted)), "under_way");
      // The storage answers the first piece, and the object ends as it is asked for the next.
      cut.waits = (offset) => (offset === 0 ? Promise.resolve() : new Promise(() => undefined));
      await first.fire();
      assert.equal(cut.read.length, 2);

      const w = await world(state, env, { startedAt: first.clock.now() });
      const stored = storage(w, LARGE);
      assert.equal(value(await judge(w, document, doubted)), "under_way");
      stored.code = "files_unavailable";
      await w.pass(21 * MINUTE);
      assert.equal(value(await judge(w, document, doubted)), "under_way");
      stored.code = null;
      await w.pass(10 * MINUTE);
      assert.equal(value(await judge(w, document, doubted)), "captured");
      assert.deepEqual([...new Set(stored.read)], [cut.read[1]], "nothing read before is read again");

      stored.code = "file_absent";
      refusedWith(await judge(w, document, w.clock.now()), "file_absent");
      stored.code = null;
      assert.equal(await w.why(document), null);

      // Others are found while it is read: that reading, begun before, ends unheard.
      const { ended, end } = heldOpen();
      stored.waits = () => ended;
      await w.pass(HOUR);
      assert.equal(value(await judge(w, document, w.clock.now())), "under_way");
      await w.fire();
      stored.size = 1;
      refusedWith(await objectForUse(w.safety, await w.as("ann"), document, null), "file_not_in_use");
      stored.size = LARGE.length;
      end();
      stored.waits = null;
      await w.pass(HOUR);
      assert.equal(await w.why(document), "file_altered");

      stored.altered = true;
      await w.pass(DAY);
      stored.code = "file_absent";
      await w.pass(DAY);
      stored.code = null;
      assert.equal(await w.why(document), "file_altered");
      assert.deepEqual(changesOf(w, document), ["released", "withdrawn"], "it was told of once");
      stored.altered = false;
      const scans = w.scanner.called("scan").length;
      await w.pass(DAY);
      assert.equal(await w.why(document), null);
      assert.equal(w.scanner.called("scan").length, scans + 1, "it is scanned as soon as it is its own again");
    },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file altered and mended is sound since it was found whole again, and one never altered since no instant": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    const stored = storage(w, "the minutes");
    value(await judge(w, document, w.clock.now()));
    assert.equal(soundSince(w.safety, document, null), null);
    stored.altered = true;
    await w.pass(HOUR);
    assert.equal(value(await judge(w, document, w.clock.now())), "altered");
    assert.equal(soundSince(w.safety, document, null), null);
    stored.altered = false;
    await w.pass(DAY);
    const since: Instant | null = soundSince(w.safety, document, null);
    const back = useChangesAfter(w.safety, null, 100).changes.at(-1);
    assert.deepEqual([back?.document, back?.use, back?.at], [document, "released", since]);
  },
});
