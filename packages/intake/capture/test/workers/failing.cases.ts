// What does not go as it should: a start refused, files that cannot be reached, an archive that needs more memory than
// there is, and who is told where a member has left.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { openFiles, parseStoreName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  archiveEntries,
  beginUpload,
  expungeDocument,
  finishUpload,
  heldDocument,
  partsOf,
  putUploadPart,
  rawFiles,
  registerFileUse,
  registerRunReader,
  startCapture,
} from "../../contract.ts";
import {
  bytesOf,
  type CallerName,
  html,
  PAGE,
  refusedWith,
  stated,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

/** The team's files, which cannot be reached while `down` says so. */
async function failing(w: World, name: string) {
  const mode = { down: true };
  const bucket = new Proxy(w.env.FILES, {
    get: (target, key) => {
      const held = Reflect.get(target, key) as unknown;
      if (typeof held !== "function") return held;
      return (...given: readonly unknown[]) =>
        mode.down ? Promise.reject(new Error("the bucket is away")) : Reflect.apply(held, target, given);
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
