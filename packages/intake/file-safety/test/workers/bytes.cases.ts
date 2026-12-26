// Whether a file's stored bytes are still those captured: what a reading of them whole answers, what moves a file from
// one state to another, and since when it is sound again.
import assert from "node:assert/strict";
import { limitToProjects } from "@civicsmith/intake-withholding";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { bindPackage, openStore, parseStoreName, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askDeeperCheck,
  captureReader,
  FILE_SAFETY_PACKAGE,
  judgeBytes,
  objectForUse,
  openOriginal,
  readForUse,
  soundSince,
  useChangesAfter,
  useReader,
  verdictNotes,
} from "../../contract.ts";
import {
  actor,
  at,
  bytesOf,
  DAY,
  HOUR,
  heldOpen,
  id,
  MINUTE,
  refusedWith,
  START,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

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
      // That reading says nothing of a later doubt, which costs another at once, and no more however often asked.
      const again = w.clock.now();
      for (let i = 0; i < 3; i += 1) assert.equal(value(await judge(w, document, again)), "captured");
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
    // So too one that no run has taken up yet, whose size alone tells.
    const arrived = await w.bring("ann", "the agenda");
    assert.equal(value(await judge(w, arrived, w.clock.now())), "altered");
    assert.equal(await w.why(arrived), "file_altered");
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file cut short in the store gives no range that the cut touches, and is held as altered by whoever asks for one":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const read = (offset: number, length: number) => (document: Id<string>) =>
        readForUse(w.safety, ann, document, null, { offset, length });
      const asks = [
        [read(0, 100), "file_not_in_use"],
        [read(10, 1), "file_not_in_use"],
        [(_: Id<string>, body: string) => captureReader(w.safety)(ann, sha256(body), 100), "document_not_in_use"],
      ] as const;
      for (const [i, [ask, code]] of asks.entries()) {
        const body = `the minutes ${i}`;
        const document = await w.scanned("ann", body);
        const { key } = value(await objectForUse(w.safety, ann, document, null));
        await env.FILES.put(key, bytesOf(body.slice(0, 6)));
        assert.deepEqual(
          value(await read(0, 6)(document)).bytes,
          bytesOf("the mi"),
          "what still stands there is given",
        );
        refusedWith(await ask(document, body), code);
        assert.equal(await w.why(document), "file_altered");
      }
    },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a capture of several documents that was cut short is refused at the first ask, held as altered in each": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const documents = [await w.scanned("ann", "the minutes"), await w.scanned("ann", "the minutes")];
    storage(w, "the mi");
    const read = captureReader(w.safety)(await w.as("ann"), sha256("the minutes"), 100);
    refusedWith(await read, "document_not_in_use", { items: [documents[0]], heldFor: "file_altered" });
    assert.deepEqual(await Promise.all(documents.map((document) => w.why(document))), ["file_altered", "file_altered"]);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a look at the structure of a file cut short notes that it was altered, in a scan and in a deeper check": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const checked = await w.scanned("ann", "the minutes");
    const { tool } = w.tools.set("metadefender-core");
    for (const one of ["clamav", "metadefender-core"])
      w.scanner.say(one, "the minutes", { result: "not-scanned", reason: "digest-mismatch" });
    value(await w.ask("ann", askDeeperCheck, { document: checked, file: null, tools: [tool] }));
    storage(w, "the mi");
    await w.settle();
    const never = await w.bring("ann", "the agenda");
    await w.fire();
    const said = async (document: Id<string>) =>
      (await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 9 })).items
        .filter(({ result }) => result === "not_scanned")
        .map(({ looked, why }) => [looked, why]);
    assert.deepEqual(await said(never), [["scan", "file_altered"]]);
    assert.deepEqual(await said(checked), [
      ["scan", "file_altered"],
      ["scan", "file_altered"],
      ["structure", "file_altered"],
    ]);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a doubt from an instant still to come is answered once that has come, by a reading begun since": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    for (const body of ["the minutes", LARGE]) {
      storage(w, body);
      const document = await w.scanned("ann", body);
      const ahead = w.clock.now() + HOUR;
      for (let i = 0; i < 2; i += 1) assert.equal(value(await judge(w, document, ahead)), "under_way");
      await w.pass(HOUR);
      assert.equal(value(await judge(w, document, ahead)), "captured");
    }
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document taken from the caller's sight while the storage was asked answers as one that is not held": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const whole = { offset: 0, length: 9 };
    const cy = await w.as("cy");
    const asks: readonly ((document: Id<string>) => Promise<object>)[] = [
      (document) => judgeBytes(w.safety, cy, document, null, at(w.clock.now())),
      (document) => readForUse(w.safety, cy, document, null, whole),
      (document) => objectForUse(w.safety, cy, document, null),
      (document) => openOriginal(w.safety, cy, { document, file: null }, ["own_device", "macros_off"]),
    ];
    const { raw } = w.start;
    for (const [i, ask] of asks.entries()) {
      Object.assign(w.start, { raw });
      const document = await w.scanned("ann", `minutes ${i}`);
      const limited = async () => {
        await w.done("ann", limitToProjects, { documents: [document], projects: [TIPS], reason: "I was asked to" });
        return { ok: false, code: "files_unavailable" } as const;
      };
      Object.assign(w.start, { raw: { size: limited, read: limited } });
      refusedWith(await ask(document), "document_unknown");
    }
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "what was read of other bytes counts no more once a look begun since has found the file whole": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const core = w.tools.set("metadefender-core");
    const document = await w.scanned("ann", LARGE);
    const stored = storage(w, LARGE);
    assert.equal(value(await judge(w, document, w.clock.now())), "under_way");
    // A piece is read of other bytes, and then the storage answers no more.
    stored.altered = true;
    stored.waits = async (offset) => {
      if (offset > 0) stored.code = "files_unavailable";
    };
    await w.fire();
    assert.equal(stored.read.length, 2);
    Object.assign(stored, { altered: false, waits: null, code: null });
    await w.done("ann", askDeeperCheck, { document, file: null, tools: [core.tool] });
    await w.settle();
    await w.pass(HOUR);
    const again = w.clock.now();
    assert.equal(value(await judge(w, document, again)), "under_way");
    await w.pass(HOUR);
    assert.equal(value(await judge(w, document, again)), "captured");
    assert.deepEqual(changesOf(w, document), ["released"]);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "the word of a scan begun while bytes were others doesn't withdraw the file once it was found whole since": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    const { ended, end } = heldOpen();
    w.scanner.answers.scan = async (targets) => {
      await ended;
      const other = { result: "not-scanned", reason: "digest-mismatch" } as const;
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, other)) };
    };
    await w.pass(WEEK);
    const stored = storage(w, "the minutes");
    stored.altered = true;
    w.clock.advance(MINUTE);
    assert.equal(value(await judge(w, document, w.clock.now())), "altered");
    stored.altered = false;
    delete w.scanner.answers.scan;
    await w.pass(DAY);
    assert.equal(await w.why(document), null);
    end();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await w.settle();
    assert.equal(await w.why(document), null);
    assert.deepEqual(changesOf(w, document), ["released", "withdrawn", "released"]);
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

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a file held as altered before its bytes had a table of their own is held on, and read when it was due": async (
    state,
    env,
  ) => {
    // The package as it was: without the two tables, and with files altered, given as not sound, and whole.
    const { tables } = FILE_SAFETY_PACKAGE;
    const since = tables.filter(({ name }) => ["bytes", "reading"].includes(name));
    assert.equal(since.length, 2);
    const before = { ...FILE_SAFETY_PACKAGE, tables: tables.filter((one) => !since.includes(one)) };
    const file = tables.find(({ name }) => name === "file") ?? assert.fail("no table of files");
    const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
    const store = value(
      openStore(state.storage, value(parseStoreName("oakland-team")), { now: () => START }, randomness),
    );
    const digest = sha256("the minutes");
    const held = (document: string, altered: string | null, due: number | null) =>
      sql`INSERT INTO ${file} (document, file, is_a, bytes, fetched, arrived, altered_at, due) VALUES (${document}, ${digest}, ${"document"}, 11, 0, ${at(START - DAY)}, ${altered}, ${due})`;
    const by = { producedBy: { component: before.name, version: "0.0.1" }, actor: actor("ann") };
    value(
      transact(value(bindPackage(store, before)), by, (tx) => {
        value(run(tx, held("DOC-altered", at(START - HOUR), START + HOUR)));
        value(run(tx, held("DOC-unsound", at(START - DAY), null)));
        value(run(tx, held("DOC-whole", null, START + WEEK)));
        return { ok: true as const, value: true };
      }),
    );

    const w = await world(state, env);
    storage(w, "the minutes");
    const why = (document: string) => {
      const use = useReader(w.safety)(id(document), [digest]);
      return use.use === "held" ? use.code : null;
    };
    const all = () => ["DOC-altered", "DOC-unsound", "DOC-whole"].map(why);
    assert.deepEqual(all(), ["file_altered", "file_altered", "awaiting_scan"]);
    await w.pass(2 * HOUR);
    assert.deepEqual(all(), [null, "file_altered", "awaiting_scan"]);
    assert.equal(soundSince(w.safety, id("DOC-altered"), digest), at(START + HOUR));
  },
});
