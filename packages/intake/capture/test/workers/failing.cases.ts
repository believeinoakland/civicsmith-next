// What does not go as it should: a start refused, files that cannot be reached, an archive that needs more memory than
// there is, and who is told where a member has left.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { hasFile, openFiles, parseStoreName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  archiveEntries,
  beginUpload,
  captureAddress,
  captureUnder,
  expungeDocument,
  finishUpload,
  heldAt,
  heldDocument,
  partsOf,
  putUploadPart,
  rawFiles,
  recordSourceStatus,
  registerFileUse,
  registerRunReader,
  type StandingOrder,
  startCapture,
  stateContentHash,
} from "../../contract.ts";
import {
  bytesOf,
  type CallerName,
  FACT,
  HOUR,
  html,
  id,
  NOTHING,
  PAGE,
  refusedWith,
  START,
  stated,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const asked = (address: string) =>
  ({
    address,
    page: "as_served",
    weighing: FACT,
    purpose: NOTHING,
    archiveSave: "declined",
    signIn: null,
  }) as const;

/** The team's files, which cannot be reached while `down` says so, or never answer from one use on. */
async function failing(w: World, name: string, silentFrom?: number) {
  const mode = { down: true, stopped: false };
  let uses = 0;
  const bucket = new Proxy(w.env.FILES, {
    get: (target, key) => {
      const held = Reflect.get(target, key) as unknown;
      if (typeof held !== "function") return held;
      return (...given: readonly unknown[]) => {
        uses += 1;
        if (silentFrom !== undefined) {
          mode.stopped ||= uses >= silentFrom;
          return mode.stopped ? new Promise(() => undefined) : Reflect.apply(held, target, given);
        }
        return mode.down ? Promise.reject(new Error("the bucket is away")) : Reflect.apply(held, target, given);
      };
    },
  });
  const files = value(openFiles(bucket, value(parseStoreName(name)), "captured"));
  Object.assign(w.start, { files });
  return mode;
}

export const Cases = casesObject({
  "a start with a slot already filled is refused, naming the package and its code": async (state, env) => {
    const w = await world(state, env);
    refusedWith(startCapture(w.start), "registration_refused", {
      package: "@civicsmith/kernel-record",
      packageCode: "edge_kind_taken",
    });
    refusedWith(
      registerFileUse(w.capturing, () => ({ use: "released" })),
      "use_reader_registered",
    );
    refusedWith(
      registerRunReader(w.capturing, () => null),
      "run_reader_registered",
    );
  },

  "while the team's files cannot be reached nothing is kept, and the act may be made again": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const { upload } = await w.done("ann", beginUpload, stated(bytesOf("a letter")));
    const mode = await failing(w, "away");
    const outcome = await w.capture("ann", PAGE);
    assert.equal(outcome.outcome === "not_captured" && outcome.why, "files_unavailable");
    const put = () => w.ask("ann", putUploadPart, { upload, index: 0, bytes: bytesOf("a letter") });
    refusedWith(await put(), "files_unavailable");
    mode.down = false;
    value(await put());
    mode.down = true;
    refusedWith(await w.ask("ann", finishUpload, { upload }), "files_unavailable");
    mode.down = false;
    const { capture } = await w.done("ann", finishUpload, { upload });
    mode.down = true;
    refusedWith(await rawFiles(w.capturing).read(capture, 0, 1), "files_unavailable");
    mode.down = false;
    assert.equal((await w.captured("ann", PAGE)).capture, sha256("the minutes"));
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a capture stopped at any use of the team's files is finished after a restart, and filed once": async (
    state,
    env,
  ) => {
    const page = html('<img src="/a.png"><p>the minutes</p>');
    const serve = (w: World) => {
      w.net.on(PAGE, { headers: { "content-type": "text/html" }, body: page });
      w.net.on("https://records.example.gov/a.png", { headers: { "content-type": "image/png" }, body: "a" });
    };
    let at = START;
    let stopped = 0;
    for (let use = 1; ; use += 1) {
      const w = await world(state, env, { startedAt: at });
      serve(w);
      // The bucket never answers from this use on: the platform took the object out of memory there.
      const mode = await failing(w, `team-${state.id}`, use);
      const address = `${PAGE}?use=${use}`;
      const served = html(`<img src="/a.png"><p>the minutes, ${use}</p>`);
      w.net.on(address, { headers: { "content-type": "text/html" }, body: served });
      let ended = false;
      void w.ask("ann", captureAddress, asked(address)).then(() => (ended = true));
      while (!ended && !mode.stopped) await new Promise((done) => setTimeout(done, 50));
      if (!mode.stopped) break;
      stopped += 1;
      at = w.clock.now() + HOUR;
      const again = await world(state, env, { startedAt: at });
      again.net.on(address, { headers: { "content-type": "text/html" }, body: served });
      serve(again);
      await again.settle();
      again.clock.advance(HOUR);
      await again.settle();
      const { items } = await again.done("ann", heldAt, { at: { address }, after: null, limit: 9 });
      assert.equal(items.length, 1, `stopped at use ${use}`);
      const parts = await again.done("ann", partsOf, { document: items[0]?.document ?? "", after: null, limit: 9 });
      assert.equal(parts.items[0]?.held?.capture, sha256("a"));
      assert.equal((await again.receipts("ann", sha256(served))).length, 1);
      assert.equal(await hasFile(again.files, sha256(served)), true);
      at = again.clock.now() + HOUR;
    }
    assert.ok(stopped >= 2, `${stopped} uses`);
  },

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "the same file captured twice at once is one document, and the second a sighting of it": async (state, env) => {
    const w = await world(state, env);
    w.net.on(/^https:\/\/records/, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const outcomes = await Promise.all([w.capture("ann", PAGE), w.capture("bo", `${PAGE}/copy`)]);
    assert.deepEqual(outcomes.map(({ outcome }) => outcome).sort(), ["already_held", "captured"]);
    const [upload, second] = [
      await w.uploaded("ann", bytesOf("a letter")),
      await w.uploaded("ann", bytesOf("a letter")),
    ];
    const filed = await Promise.all([upload, second].map((one) => w.done("ann", finishUpload, { upload: one })));
    assert.deepEqual(filed.map(({ outcome }) => outcome).sort(), ["already_held", "captured"]);
    assert.equal(new Set(filed.map(({ document }) => document)).size, 1);
    const twice = await w.uploaded("ann", bytesOf("another"));
    const ends = await Promise.all([1, 2].map(() => w.ask("ann", finishUpload, { upload: twice })));
    assert.deepEqual(ends.map((end) => (end.ok ? "filed" : end.code)).sort(), ["filed", "upload_unknown"]);
  },

  "a source that answers with nothing brings nothing in, and an empty file a member has is held": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "" });
    const outcome = await w.capture("ann", PAGE);
    assert.equal(outcome.outcome === "not_captured" && outcome.why, "source_failed");
    assert.equal(outcome.outcome === "not_captured" && outcome.reason, "empty");
    const held = value(await w.bring("ann", ""));
    assert.equal((await w.heldBy("bo", held.document)).bytes, 0);
  },

  // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
  "an archive that needs more memory than there is here is held whole, waits, and says so": async (state, env) => {
    const w = await world(state, env);
    // The head of a Zstandard frame that states a content, and asks for a window, of 64 MiB.
    const frame = Uint8Array.of(0x28, 0xb5, 0x2f, 0xfd, 0x80, 0x80, 0, 0, 0, 4, 0x09, 0, 0, 0x78);
    const { document } = value(await w.bring("ann", frame, { name: "roll.txt.zst" }));
    await w.settle();
    const listed = await w.done("ann", archiveEntries, { document, state: null, after: null, limit: 5 });
    assert.equal(listed.waits?.why, "needs_memory");
    assert.equal(listed.refused, null);
    assert.equal(w.alarm() === null || Date.parse(w.alarm() ?? "") > w.clock.now(), true);
  },

  "nothing is fetched, kept or changed in a call made for a member who is away": async (state, env) => {
    const w = await world(state, env);
    const { document } = value(await w.bring("ann", "a letter"));
    const away = await w.as("away");
    const status = () => w.inTx("ann", (tx) => recordSourceStatus(w.capturing, tx, away, id(document), "modified"));
    assert.throws(status, /away/);
    const hash = { of: "text", digest: sha256("a letter") } as const;
    assert.throws(() => w.inTx("ann", (tx) => stateContentHash(w.capturing, tx, away, id(document), hash)), /away/);
    const ordered = {
      ...asked(PAGE),
      directedBy: { directed: "act", kind: "sweep", act: id("SWEEP-1") } as const,
      look: null,
    };
    await assert.rejects(async () => captureUnder(w.capturing, away, ordered as unknown as StandingOrder), /away/);
    assert.equal((await w.heldBy("ann", document)).source, null);
    assert.deepEqual(w.net.asked(), []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until who judges files is known, a part of a page is out of use": async (state, env) => {
    const w = await world(state, env, { unready: true });
    w.net.on(PAGE, { headers: { "content-type": "text/html" }, body: html('<img src="/a.png">') });
    w.net.on("https://records.example.gov/a.png", { headers: { "content-type": "image/png" }, body: "a" });
    const { document } = await w.captured("ann", PAGE);
    const { items } = await w.done("ann", partsOf, { document, after: null, limit: 5 });
    assert.equal(items[0]?.heldFrom, "uses_unreadable");
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "once who brought a document in has left, its projects' owners or the administrators are told of its bytes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bring = async (who: CallerName, given = {}) => value(await w.bring(who, "the list", given)).document;
    const limited = await bring("bo", { limitedTo: [TIPS] });
    const open = await bring("bo");
    w.here.gone.add("bo");
    await w.done("ann", expungeDocument, { document: open, ground: { ground: "unlawful_to_hold" }, reason: "x" });
    const [told] = await w.items("ann");
    assert.deepEqual([told?.subject.id, told?.addressed], [limited, [{ to: "owners", project: TIPS }]]);
    assert.deepEqual(await w.items("adm"), []);
    refusedWith(await w.ask("adm", heldDocument, { document: limited }), "document_unknown");
  },
});
