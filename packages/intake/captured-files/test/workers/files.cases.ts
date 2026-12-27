import assert from "node:assert/strict";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import * as storeContract from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holding, putBack, rebuilt } from "@civicsmith/workers-test/copies";
import {
  armFiles,
  CAPTURE_LIMITS,
  capturedFilesRebuild,
  type FileNaming,
  nameFile,
  namingOf,
  partsNamed,
  rawFiles,
  registerFileUse,
  startCapturedFiles,
  waitsOutside,
  whyOutOfUse,
} from "../../contract.ts";
import { asDocument, bytesOf, codeOf, DAY, doc, inParts, joined, MiB, stream, value, world } from "./world.ts";

const text = (words: string) => new TextEncoder().encode(words);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const waitingCopy = (copy: string): FileNaming => ({
  as: "waiting_copy",
  document: doc(1),
  copy,
  name: null,
  mediaType: null,
  fetched: false,
});

export const Cases = casesObject({
  "a file kept as its bytes arrive is known by them, and read by range": async (state, env) => {
    const w = await world(state, env);
    const bytes = text("The Board approved the lease.\n");
    const kept = value(await w.kept.keep(stream(bytes.subarray(0, 9), bytes.subarray(9)), sha256(bytes)));
    assert.deepEqual(kept, { capture: sha256(bytes), bytes: bytes.length, kind: "text", format: "text" });
    assert.deepEqual(w.kept.known(kept.capture), kept);
    const raw = rawFiles(w.keeping);
    assert.equal(value(await raw.size(kept.capture)), bytes.length);
    assert.deepEqual(value(await raw.read(kept.capture, 4, 1000)), bytes.slice(4));
    assert.equal(codeOf(await raw.read(kept.capture, bytes.length, 1)), "range_malformed");
    assert.equal(codeOf(await raw.size(sha256("another"))), "file_absent");
    assert.equal(codeOf(await w.kept.keep(stream(bytes), sha256("another"))), "digest_mismatch");
    assert.equal(w.kept.known(sha256("another")), null);
  },

  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  "a file over its kind's limit is stopped there, by its bytes and not by its end": async (state, env) => {
    const w = await world(state, env);
    let pulled = 0;
    async function* picture() {
      for (; ; pulled += 1) yield pulled === 0 ? joined(PNG, bytesOf(5 * MiB - PNG.length, 1)) : bytesOf(5 * MiB, 2);
    }
    const kept = await w.kept.keep(picture(), null);
    assert.deepEqual(kept, { ok: false, code: "over_limit_image", bytes: 55 * MiB });
    assert.equal(CAPTURE_LIMITS.image, 50 * MiB);
    // One whose size is stated is refused with its first part, and dropped.
    const begun = await w.kept.begin(null, 60 * MiB);
    assert.equal(codeOf(await w.kept.part(begun, 0, joined(PNG, bytesOf(5 * MiB, 1)))), "over_limit_image");
    assert.equal(w.kept.held(begun), null);
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },

  // canon:57kkxv — An upload is one capture under the digest of the whole file
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a file in parts of any size is one file, given to be judged once it is read back": async (state, env) => {
    const w = await world(state, env);
    const parts = [bytesOf(6 * MiB, 1), bytesOf(5 * MiB + 77, 2), bytesOf(1000, 3)] as const;
    const whole = joined(...parts);
    const begun = await w.kept.begin(sha256(whole), whole.length);
    // A digest is taken by blocks of 64 bytes, and what fills none is kept as it is while more is to come.
    const last = Buffer.from(whole.slice(whole.length - (whole.length % 64))).toString("hex");
    const keepsLast = () => JSON.stringify(holding(state)).includes(last);
    assert.deepEqual(value(await w.kept.part(begun, 0, parts[0])), { parts: 1, bytes: parts[0].length });
    // The part last held may be given again; any other but the next is not kept.
    assert.deepEqual(value(await w.kept.part(begun, 0, parts[0])), { parts: 1, bytes: parts[0].length });
    assert.equal(value(await w.kept.part(begun, 2, parts[2])), null);
    value(await w.kept.part(begun, 1, parts[1]));
    value(await w.kept.part(begun, 2, parts[2]));
    assert.ok(keepsLast());
    const kept = value(await w.kept.finish(begun));
    assert.deepEqual(kept, { capture: sha256(whole), bytes: whole.length, kind: "other", format: null });
    // An answer that was lost is had again.
    assert.deepEqual(value(await w.kept.finish(begun)), kept);
    w.name(sha256(whole), asDocument(doc(1), "minutes.bin"));
    assert.deepEqual(w.given(), []);
    await w.settle();
    assert.ok(!keepsLast(), "the row of a finished upload outlives its file, and holds none of its bytes");
    const [{ position, ...given } = assert.fail("nothing was given"), ...more] = w.given();
    assert.deepEqual(more, []);
    assert.deepEqual(given, {
      at: "2026-12-22T09:30:00.000Z",
      capture: sha256(whole),
      bytes: whole.length,
      is: "document",
      document: doc(1),
      name: "minutes.bin",
      mediaType: null,
      fetched: false,
      sound: true,
    });
    assert.deepEqual(w.given(position), []);
    assert.deepEqual(value(await w.kept.read(sha256(whole), 6 * MiB - 5, 10)), whole.slice(6 * MiB - 5, 6 * MiB + 5));
    assert.deepEqual(await w.stored(), [sha256(whole)]);
  },

  "a file whose digest isn't known is made over as many calls as it takes": async (state, env) => {
    const w = await world(state, env);
    const parts = [bytesOf(40 * MiB, 1), bytesOf(30 * MiB, 2)];
    const { whole, calls } = await inParts(w, parts);
    assert.ok(calls > 1);
    await w.settle();
    assert.equal(w.kept.known(whole.capture)?.bytes, 70 * MiB);
    assert.deepEqual(await w.stored(), [whole.capture]);
    assert.equal(sha256(value(await w.kept.read(whole.capture, 0, 70 * MiB))), whole.capture);
  },

  "parts that are not the digest's bytes drop the file": async (state, env) => {
    const w = await world(state, env);
    const begun = await w.kept.begin(sha256("another"), null);
    value(await w.kept.part(begun, 0, bytesOf(5 * MiB, 1)));
    value(await w.kept.part(begun, 1, bytesOf(10, 2)));
    assert.equal(codeOf(await w.kept.finish(begun)), "digest_mismatch");
    assert.equal(w.kept.held(begun), null);
    // Asked again, it is said to be gone, and not to be wrong.
    assert.equal(codeOf(await w.kept.finish(begun)), "file_absent");
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },

  "an empty file finished is answered again, until it is cleared": async (state, env) => {
    const w = await world(state, env);
    const begun = await w.kept.begin(null, 0);
    const kept = value(await w.kept.finish(begun));
    assert.equal(kept?.capture, sha256(""));
    await w.settle();
    assert.deepEqual(value(await w.kept.finish(begun)), kept);
    await w.pass(DAY);
    assert.equal(codeOf(await w.kept.finish(begun)), "file_absent");
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "parts dropped, or left by a sender who went away, are cleared at once in an idle instance": async (state, env) => {
    const w = await world(state, env);
    const begun = await w.kept.begin(null, null);
    value(await w.kept.part(begun, 0, bytesOf(5 * MiB, 1)));
    await w.kept.drop(begun);
    assert.equal(w.alarm(), w.now());
    await w.settle();
    async function* broken() {
      yield bytesOf(6 * MiB, 1);
      throw new Error("the sender went away");
    }
    await assert.rejects(() => w.kept.keep(broken(), null), /went away/);
    assert.equal(w.alarm(), w.now());
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },

  "a part that went wrong in the bucket is put anew as its bytes come again": async (state, env) => {
    const w = await world(state, env);
    const parts = [bytesOf(5 * MiB, 1), bytesOf(MiB, 2)] as const;
    const other = await w.kept.begin(null, null);
    for (const [index, bytes] of parts.entries()) value(await w.kept.part(other, index, bytes));
    await w.spoil(sha256(parts[1]), bytesOf(MiB, 8));
    const { whole } = await inParts(w, parts, sha256(joined(...parts)));
    assert.equal(value(await w.kept.finish(other))?.capture, whole.capture);
  },

  "a whole that is not its digest's bytes is made again from its parts before it is given": async (state, env) => {
    const w = await world(state, env);
    const { whole } = await inParts(w, [bytesOf(5 * MiB, 1), bytesOf(MiB, 2)]);
    w.name(whole.capture, asDocument(doc(1)));
    await w.spoil(whole.capture, bytesOf(whole.bytes, 9));
    await w.settle();
    assert.deepEqual(
      w.given().map(({ sound }) => sound),
      [true],
    );
    assert.equal(sha256(value(await w.kept.read(whole.capture, 0, whole.bytes))), whole.capture);
    assert.deepEqual(await w.stored(), [whole.capture]);
  },

  "the same bytes come whole take the place of what was made of parts and not read back": async (state, env) => {
    const w = await world(state, env);
    const bytes = [bytesOf(5 * MiB, 1), bytesOf(10, 2)] as const;
    const { whole } = await inParts(w, bytes);
    w.name(whole.capture, asDocument(doc(1)));
    await w.spoil(whole.capture, bytesOf(whole.bytes, 9));
    value(await w.kept.keepOutside(joined(...bytes), whole.capture));
    assert.deepEqual(
      w.given().map(({ sound }) => sound),
      [true],
    );
    assert.equal(sha256(value(await w.kept.read(whole.capture, 0, whole.bytes))), whole.capture);
    await w.settle();
    assert.deepEqual(await w.stored(), [whole.capture]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "bytes that take the place of an altered file are not lost where they can't be put": async (state, env) => {
    const w = await world(state, env);
    const parts = [bytesOf(5 * MiB, 1), bytesOf(MiB, 2)] as const;
    const { whole } = await inParts(w, parts);
    w.name(whole.capture, asDocument(doc(1)));
    await w.spoil(whole.capture, bytesOf(whole.bytes, 9));
    await w.spoil(sha256(parts[1]), bytesOf(MiB, 8));
    await w.settle();
    w.bucket.after = async (method, key) => {
      if (method === "delete" && key.endsWith(whole.capture)) w.bucket.isDown = true;
    };
    assert.equal(codeOf(await w.kept.keepOutside(joined(...parts), whole.capture)), "files_unavailable");
    w.bucket.isDown = false;
    w.bucket.after = async () => {};
    await w.settle();
    assert.deepEqual(
      w.given().map(({ sound }) => sound),
      [true],
    );
    assert.equal(sha256(value(await w.kept.read(whole.capture, 0, whole.bytes))), whole.capture);
    assert.deepEqual(await w.stored(), [whole.capture]);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "one whose parts are not its bytes either is given as not sound, and again once the same bytes come": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const parts = [bytesOf(5 * MiB, 1), bytesOf(MiB, 2)] as const;
    const { whole } = await inParts(w, parts);
    w.name(whole.capture, asDocument(doc(1)));
    await w.spoil(whole.capture, bytesOf(whole.bytes, 9));
    await w.spoil(sha256(parts[1]), bytesOf(MiB, 8));
    await w.settle();
    const [first] = w.given();
    assert.equal(first?.sound, false);
    // What is held stays as it is.
    assert.deepEqual(value(await w.kept.read(whole.capture, 0, 100)), bytesOf(whole.bytes, 9).slice(0, 100));

    await inParts(w, parts, whole.capture);
    await w.settle();
    const [again, ...more] = w.given(first?.position ?? null);
    assert.deepEqual([again?.sound, again?.at, more.length], [true, first?.at, 0]);
    assert.equal(sha256(value(await w.kept.read(whole.capture, 0, whole.bytes))), whole.capture);
  },

  // canon:57kkxv — An upload is one capture under the digest of the whole file
  "the same bytes come again are put in the place of altered ones, as the judge of files knows of them": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    let answer: () => unknown = () => ({ use: "released" });
    value(registerFileUse(w.keeping, (() => answer()) as never));
    const words = [
      { says: { use: "held", code: "file_altered" }, isMended: true },
      // The judge can't be read.
      { says: null, isMended: true },
      // It has not found it yet, and nothing is read for that.
      { says: { use: "released" }, isMended: false },
    ];
    for (const [n, { says, isMended }] of words.entries())
      for (const way of ["whole", "parts"]) {
        const parts = [bytesOf(5 * MiB, 10 * n + 1), bytesOf(way.length, 10 * n + 2)] as const;
        answer = () => ({ use: "released" });
        const { whole } = await inParts(w, parts);
        w.name(whole.capture, asDocument(doc(1)));
        await w.settle();
        const last = w.given().at(-1)?.position ?? null;
        const wrong = bytesOf(whole.bytes, 99);
        await w.spoil(whole.capture, wrong);
        answer = () => says;
        if (way === "whole") value(await w.kept.keepOutside(joined(...parts), whole.capture));
        else await inParts(w, parts, whole.capture);
        await w.settle();
        const held = sha256(value(await w.kept.read(whole.capture, 0, whole.bytes)));
        const given = w.given(last).map(({ capture, sound }) => [capture, sound]);
        assert.deepEqual(
          [way, says, held, given],
          [way, says, isMended ? whole.capture : sha256(wrong), isMended ? [[whole.capture, true]] : []],
        );
      }
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "altered bytes are put again once by the same bytes come twice at once, and no read finds the file gone meanwhile":
    async (state, env) => {
      const w = await world(state, env);
      const bytes = text("The Board approved the lease.");
      const { capture } = value(await w.kept.keep(stream(bytes), null));
      w.name(capture, asDocument(doc(1)));
      w.name(capture, asDocument(doc(2)));
      const last = w.given().at(-1)?.position ?? null;
      await w.spoil(capture, text("The Board rejected the lease."));
      // Each document's file is judged apart, and one alone is known to be altered.
      const judge = (document: string) =>
        document === doc(2) ? { use: "held", code: "file_altered" } : { use: "released" };
      value(registerFileUse(w.keeping, judge as never));
      const done: string[] = [];
      const read: (string | undefined)[] = [];
      w.bucket.after = async (method, key) => {
        if (!key.endsWith(capture) || (method !== "delete" && method !== "put")) return;
        done.push(method);
        if (method === "delete") read.push(codeOf(await w.kept.read(capture, 0, 100)));
      };
      const kept = await Promise.all([w.kept.keep(stream(bytes), null), w.kept.keep(stream(bytes), null)]);
      assert.ok(kept.some(({ ok }) => ok));
      await w.settle();
      assert.deepEqual([done.filter((method) => method === "delete"), read], [["delete"], ["files_unavailable"]]);
      assert.deepEqual(value(await w.kept.read(capture, 0, 100)), bytes);
      assert.deepEqual(
        w.given(last).map(({ document, sound }) => [document, sound]),
        [
          [doc(1), true],
          [doc(2), true],
        ],
      );
      assert.deepEqual(await w.stored(), [capture]);
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "bytes put as their file was let go and cleared don't stay in the bucket, though the call that put them was cut off":
    async (state, env) => {
      const w = await world(state, env);
      value(registerFileUse(w.keeping, (() => ({ use: "held", code: "file_altered" })) as never));
      const document = doc(1);
      for (const was of ["new", "altered"]) {
        const bytes = text(`The Board approved the lease, a file that is ${was}.`);
        const capture = sha256(bytes);
        let isCleared = false;
        const letGo = async () => {
          w.name(capture, asDocument(document));
          w.letGo({ document, as: "document" });
          await w.settle();
          assert.deepEqual(await w.stored(), []);
          isCleared = true;
        };
        if (was === "altered") {
          value(await w.kept.keep(stream(bytes), null));
          w.name(capture, asDocument(document));
          await w.settle();
          await w.spoil(capture, text("The Board rejected the lease."));
        }
        let isFirst = true;
        const once = async (method: string, key: string) => {
          if (!isFirst || !key.endsWith(capture) || method !== (was === "new" ? "put" : "get")) return;
          isFirst = false;
          if (was === "new") value(await w.kept.keep(stream(bytes), null));
          await letGo();
        };
        if (was === "new") w.bucket.before = once;
        w.bucket.after = async (method, key) => {
          if (was === "altered") await once(method, key);
          if (isCleared && method === "put" && key.endsWith(capture)) throw new Error("the call was cut off");
        };
        assert.equal(codeOf(await w.kept.keep(stream(bytes), null)), "files_unavailable");
        w.bucket.before = async () => {};
        w.bucket.after = async () => {};
        await w.pass(2 * DAY);
        assert.deepEqual([was, w.kept.known(capture), await w.stored()], [was, null, []]);
      }
    },

  "an arrival that was refused keeps nothing: a file let go after it is cleared at the next run": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    value(registerFileUse(w.keeping, (() => ({ use: "held", code: "file_altered" })) as never));
    const bytes = text("The Board approved the lease.");
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    w.name(capture, asDocument(doc(1)));
    await w.settle();
    w.bucket.isDown = true;
    assert.equal(codeOf(await w.kept.keep(stream(bytes), null)), "files_unavailable");
    w.bucket.isDown = false;
    await w.pass(60_000);
    w.letGo({ document: doc(1), as: "document" });
    await w.settle();
    assert.deepEqual([w.kept.known(capture), await w.stored()], [null, []]);
    // Nor does a new file stay whose bytes were put, though the call that put them could not tell.
    w.bucket.after = async (method) => {
      if (method === "put") throw new Error("the answer was lost");
    };
    assert.equal(codeOf(await w.kept.keep(stream(bytes), null)), "files_unavailable");
    w.bucket.after = async () => {};
    assert.deepEqual(await w.stored(), [capture]);
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },

  "a file of one byte that was altered is never said to be absent, though its bytes can't be put again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = text("A");
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    w.name(capture, asDocument(doc(1)));
    await w.settle();
    await w.spoil(capture, text("B"));
    value(registerFileUse(w.keeping, (() => ({ use: "held", code: "file_altered" })) as never));
    w.bucket.after = async (method) => {
      if (method === "delete") w.bucket.isDown = true;
    };
    assert.equal(codeOf(await w.kept.keep(stream(bytes), null)), "files_unavailable");
    w.bucket.isDown = false;
    w.bucket.after = async () => {};
    const answers = async () => [codeOf(await w.kept.read(capture, 0, 1)), codeOf(await w.kept.size(capture))];
    assert.deepEqual(await answers(), ["files_unavailable", "files_unavailable"]);
    await w.settle();
    assert.deepEqual(await answers(), ["files_unavailable", "files_unavailable"]);
    value(await w.kept.keep(stream(bytes), null));
    assert.deepEqual(value(await w.kept.read(capture, 0, 1)), bytes);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file that came in one part, altered before it was finished, is not said to be sound": async (state, env) => {
    const w = await world(state, env);
    const bytes = text("The Board approved the lease.");
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    w.name(capture, asDocument(doc(1)));
    await w.settle();
    let answer: unknown = { use: "released" };
    value(registerFileUse(w.keeping, (() => answer) as never));
    const last = w.given().at(-1)?.position ?? null;
    const begun = await w.kept.begin(capture, null);
    value(await w.kept.part(begun, 0, bytes));
    await w.spoil(capture, text("The Board rejected the lease."));
    answer = { use: "held", code: "file_altered" };
    value(await w.kept.finish(begun));
    await w.settle();
    assert.deepEqual(
      w.given(last).map(({ sound }) => sound),
      [false],
    );
    // The next arrival puts it again, and it is given once for its part and its end.
    await inParts(w, [bytes], capture);
    assert.deepEqual(value(await w.kept.read(capture, 0, 100)), bytes);
    const again = w.given(last).map(({ position, sound }) => [position, sound]);
    assert.deepEqual(
      again.map(([, sound]) => sound),
      [true],
    );
    // Until the judge was woken for it, it says still that it is altered: one more arrival gives nothing more.
    value(await w.kept.keep(stream(bytes), null));
    assert.deepEqual(
      w.given(last).map(({ position, sound }) => [position, sound]),
      again,
    );
  },

  "two waiting copies of one document that are the same bytes are given once, and stay until both go": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { capture } = value(await w.kept.keep(stream(text("covered")), null));
    w.name(capture, waitingCopy("one"));
    w.name(capture, waitingCopy("two"));
    w.name(capture, { as: "entry", document: doc(2) });
    // Whoever judges files is woken for it at once.
    await armFiles(w.hold);
    assert.equal(w.alarm(), w.now());
    assert.deepEqual(
      w.given().map(({ is, document }) => [is, document]),
      [["waiting_copy", doc(1)]],
    );
    assert.deepEqual(namingOf(w.hold, capture), [
      { document: doc(1), as: "waiting_copy" },
      { document: doc(2), as: "entry" },
    ]);
    w.name(capture, { as: "document", document: doc(3), name: null, mediaType: null, fetched: false });
    const pair = [{ document: doc(3), source: doc(2) }];
    assert.deepEqual(
      [[doc(3)], [doc(2)], [doc(1)]].map((asked) => partsNamed(w.hold, asked)),
      [pair, pair, []],
    );
    w.letGo({ document: doc(3), as: "document" });
    w.letGo({ document: doc(1), as: "waiting_copy", copy: "one" });
    w.letGo({ document: doc(2), as: "entry" }, [capture]);
    await w.settle();
    assert.equal(w.given().length, 1);
    w.letGo({ document: doc(1), as: "waiting_copy", copy: null });
    await w.settle();
    assert.deepEqual([w.given(), namingOf(w.hold, capture), w.kept.known(capture)], [[], [], null]);
    assert.deepEqual(await w.stored(), []);
  },

  "a file is cleared a day after it was kept, or as its last name goes, but not within a day of being kept again":
    async (state, env) => {
      const w = await world(state, env);
      const keep = async (words: string) => value(await w.kept.keep(stream(text(words)), null)).capture;
      const [unnamed, worked, again] = [await keep("unnamed"), await keep("worked"), await keep("again")];
      // An idle instance is woken for it.
      assert.equal(w.alarm(), w.now() + DAY);
      w.name(worked, { as: "work", work: "request 1" });
      w.name(again, { as: "work", work: "request 1" });
      await w.pass(DAY - 1);
      assert.deepEqual(await w.stored(), [unnamed, worked, again].sort());
      assert.equal(await keep("again"), again);
      w.letGo({ work: "request 1" });
      await w.pass(1);
      assert.deepEqual(await w.stored(), [again]);
      await w.pass(DAY);
      assert.deepEqual(await w.stored(), []);
      // Nothing is filed without its bytes.
      assert.throws(() =>
        w.inOne((tx) => {
          nameFile(w.hold, tx, unnamed, asDocument(doc(1)));
        }),
      );
      assert.deepEqual(namingOf(w.hold, unnamed), []);
    },

  "a file kept again while it is being cleared is not lost": async (state, env) => {
    const w = await world(state, env);
    const bytes = text("once more");
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    let meanwhile: string | undefined;
    w.bucket.before = async (method) => {
      if (method === "delete" && meanwhile === undefined) {
        meanwhile = "";
        meanwhile = codeOf(await w.kept.keep(stream(bytes), null));
      }
    };
    await w.pass(DAY);
    assert.equal(meanwhile, "files_unavailable");
    assert.equal(w.kept.known(capture), null);
    value(await w.kept.keep(stream(bytes), null));
    w.name(capture, asDocument(doc(1)));
    await w.pass(2 * DAY);
    assert.deepEqual(value(await w.kept.read(capture, 0, 100)), bytes);
  },

  "bytes kept twice at once are held, though one keeping was cleared before the other had its answer": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = text("twice at once");
    let answer = () => {};
    const isAnswered = new Promise<void>((resolve) => (answer = resolve));
    let isPut = () => {};
    const wasPut = new Promise<void>((resolve) => (isPut = resolve));
    w.bucket.after = async (method) => {
      if (method !== "put") return;
      w.bucket.after = async () => {};
      isPut();
      await isAnswered;
    };
    const late = w.kept.keep(stream(bytes), null);
    await wasPut;
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    w.name(capture, { as: "work", work: "request 1" });
    w.letGo({ work: "request 1" });
    await w.settle();
    assert.deepEqual(await w.stored(), []);
    answer();
    value(await late);
    w.name(capture, asDocument(doc(1)));
    assert.deepEqual(value(await w.kept.read(capture, 0, 100)), bytes);
  },

  "a file never finished goes eight days after its last part": async (state, env) => {
    const w = await world(state, env);
    const begun = await w.kept.begin(sha256("a whole to come"), null);
    value(await w.kept.part(begun, 0, bytesOf(5 * MiB, 1)));
    // The same bytes, kept as a file of their own and cleared in its time, are not lost to the file they are a part of.
    const { capture } = value(await w.kept.keep(stream(bytesOf(5 * MiB, 1)), null));
    await w.pass(8 * DAY - 1);
    assert.deepEqual([w.kept.known(capture), await w.stored()], [null, [capture]]);
    assert.deepEqual(w.kept.held(begun), { parts: 1, bytes: 5 * MiB });
    await w.pass(1);
    assert.equal(w.kept.held(begun), null);
    assert.deepEqual(await w.stored(), []);
  },

  "a purge of a document clears the files that it alone named": async (state, env) => {
    const w = await world(state, env);
    const keep = async (words: string) => value(await w.kept.keep(stream(text(words)), null)).capture;
    const [alone, shared] = [await keep("alone"), await keep("shared")];
    for (const capture of [alone, shared]) w.name(capture, asDocument(doc(1)));
    w.name(shared, asDocument(doc(2)));
    await w.settle();
    await w.purge(doc(1));
    await armFiles(w.hold);
    assert.equal(w.alarm(), w.now());
    await w.settle();
    assert.deepEqual(await w.stored(), [shared]);
  },

  "what waits outside the record is held to no kind's limit, and stays until it is let go": async (state, env) => {
    const w = await world(state, env);
    const bytes = joined(PNG, bytesOf(CAPTURE_LIMITS.image, 1));
    assert.equal(codeOf(await w.kept.keepOutside(bytes, sha256("another"))), "digest_mismatch");
    const { capture } = value(await w.kept.keepOutside(bytes, sha256(bytes)));
    // A purge leaves it, as it leaves the inbox.
    await w.purge(null);
    await w.pass(2 * DAY);
    assert.equal(waitsOutside(w.hold, capture), true);
    assert.equal(w.kept.known(capture)?.bytes, bytes.length);
    assert.deepEqual(w.given(), []);
    w.letGo("outside", [capture]);
    await w.settle();
    assert.equal(waitsOutside(w.hold, capture), false);
    assert.deepEqual(await w.stored(), []);
  },

  "while the files can't be reached nothing is kept, and the act and the clearing are made again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = text("later");
    w.bucket.isDown = true;
    assert.equal(codeOf(await w.kept.keep(stream(bytes), null)), "files_unavailable");
    assert.equal(w.kept.known(sha256(bytes)), null);
    w.bucket.isDown = false;
    value(await w.kept.keep(stream(bytes), null));
    w.bucket.isDown = true;
    await w.pass(DAY);
    w.bucket.isDown = false;
    await w.pass(DAY);
    assert.deepEqual(await w.stored(), []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a file is out of use until its judge says otherwise at that moment": async (state, env) => {
    const w = await world(state, env);
    const capture = sha256("a part");
    const why = () => whyOutOfUse(w.hold, doc(1), capture);
    assert.equal(why(), "uses_unreadable");
    let answer = (): unknown => ({ use: "held", code: "threat_found" });
    value(
      registerFileUse(w.keeping, ((document: string, files: readonly Sha256Hex[]) => {
        assert.deepEqual([document, files], [doc(1), [capture]]);
        return answer();
      }) as never),
    );
    assert.equal(why(), "threat_found");
    answer = () => ({ use: "released" });
    assert.equal(why(), null);
    answer = () => {
      throw new Error("the judge is broken");
    };
    assert.equal(why(), "uses_unreadable");
    assert.equal(codeOf(registerFileUse(w.keeping, (() => null) as never)), "use_reader_registered");
  },

  "other files than the captured ones are refused at the start": async (state, env) => {
    const w = await world(state, env);
    assert.equal(codeOf(startCapturedFiles({ ...w.start, files: w.files("published") })), "files_unstartable");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back gives its files again under new positions, one not read back only once it is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const filed = value(await w.kept.keep(stream(text("filed")), null)).capture;
    w.name(filed, asDocument(doc(1), "filed.txt"));
    const waiting = text("a stranger's file");
    value(await w.kept.keepOutside(waiting, sha256(waiting)));
    const { whole } = await inParts(w, [bytesOf(5 * MiB, 1), bytesOf(10, 2)]);
    w.name(whole.capture, asDocument(doc(2)));
    const before = w.given();
    const copy = w.copy();
    assert.equal(JSON.stringify(copy.rows).includes(sha256(waiting)), false);

    const team = state.id.toString();
    await state.storage.deleteAll();
    const back = await world(state, env, team);
    putBack(storeContract, back.store, "@civicsmith/slice-restore", copy);
    rebuilt(capturedFilesRebuild(back.keeping));
    rebuilt(capturedFilesRebuild(back.keeping));
    const last = before.at(-1)?.position ?? null;
    assert.deepEqual(
      back.given(last).map(({ position: _, ...file }) => file),
      before.map(({ position: _, ...file }) => file),
    );
    assert.equal(back.given().length, 1);
    await back.settle();
    assert.deepEqual(
      back.given(last).map(({ capture, sound }) => [capture, sound]),
      [
        [filed, true],
        [whole.capture, true],
      ],
    );
  },

  "a file of a copy put back, not read back yet, is not removed as its bytes are kept again": async (state, env) => {
    const w = await world(state, env);
    const parts = [bytesOf(5 * MiB, 1), bytesOf(10, 2)] as const;
    const { whole } = await inParts(w, parts);
    w.name(whole.capture, asDocument(doc(1)));
    const copy = w.copy();
    const team = state.id.toString();
    await state.storage.deleteAll();
    const back = await world(state, env, team);
    putBack(storeContract, back.store, "@civicsmith/slice-restore", copy);
    rebuilt(capturedFilesRebuild(back.keeping));
    // No parts travel, so nothing could make it again.
    const removed: string[] = [];
    back.bucket.before = async (method, key) => {
      if (method === "delete") removed.push(key);
    };
    value(await back.kept.keepOutside(joined(...parts), whole.capture));
    assert.deepEqual(removed, []);
    assert.deepEqual(
      back.given().map(({ sound }) => sound),
      [true],
    );
  },
});
